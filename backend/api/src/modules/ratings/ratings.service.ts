import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { Rating } from './ratings.entity';
import { User } from '../users/users.entity';
import { EvaluationCategory } from '../categories/evaluation-category.entity';
import { RatingWeight } from '../scoring/rating-weight.entity';
import { FraudService } from '../fraud/fraud.service';
import { ScoringService } from '../scoring/scoring.service';

const RATE_LIMIT_PER_HOUR = 20;
const COOLDOWN_MS         = 10 * 60_000;

@Injectable()
export class RatingsService {
  constructor(
    @InjectRepository(Rating)
    private ratingRepo: Repository<Rating>,

    @InjectRepository(User)
    private userRepo: Repository<User>,

    @InjectRepository(EvaluationCategory)
    private categoryRepo: Repository<EvaluationCategory>,

    @InjectRepository(RatingWeight)
    private ratingWeightRepo: Repository<RatingWeight>,

    private fraudService: FraudService,
    private scoringService: ScoringService,
  ) {}

  async create(data: {
    from_user_id:           number;
    to_user_id:             number;
    evaluation_category_id: number;
    score:                  number;
    source_type:            'employer' | 'peer' | 'client';
    context_type?:          string;
    interaction_frequency?: string;
    duration_months?:       number;
    company_id?:            number;
    employment_id?:         number;
    is_anonymous?:          boolean;
  }): Promise<Rating> {
    const { from_user_id, to_user_id, evaluation_category_id, score, source_type } = data;

    // ─── Validaciones ────────────────────────────────────────────────────────

    if (from_user_id === to_user_id)
      throw new BadRequestException('No podés votarte a vos mismo');

    const [fromUser, toUser, category] = await Promise.all([
      this.userRepo.findOne({ where: { id: from_user_id } }),
      this.userRepo.findOne({ where: { id: to_user_id } }),
      this.categoryRepo.findOne({ where: { id: evaluation_category_id, is_active: true } }),
    ]);

    if (!fromUser || fromUser.is_blocked)
      throw new BadRequestException('Usuario bloqueado o no encontrado');
    if (!toUser)
      throw new NotFoundException('Usuario destino no encontrado');
    if (!category)
      throw new BadRequestException('Categoría inválida o inactiva');

    const sourceHasWeight =
      (source_type === 'employer' && category.employer_weight > 0) ||
      (source_type === 'peer'     && category.peer_weight     > 0) ||
      (source_type === 'client'   && category.client_weight   > 0);

    if (!sourceHasWeight)
      throw new BadRequestException(`La fuente '${source_type}' no tiene peso en esta categoría`);

    // ─── Rate limit ──────────────────────────────────────────────────────────

    const recentCount = await this.ratingRepo.count({
      where: { from_user_id, created_at: MoreThan(new Date(Date.now() - 3_600_000)) },
    });
    if (recentCount >= RATE_LIMIT_PER_HOUR)
      throw new BadRequestException('Límite de votos por hora alcanzado');

    // ─── Cooldown ────────────────────────────────────────────────────────────

    const lastRating = await this.ratingRepo.findOne({
      where: { from_user_id, to_user_id },
      order: { created_at: 'DESC' },
    });
    if (lastRating && Date.now() - new Date(lastRating.created_at).getTime() < COOLDOWN_MS)
      throw new BadRequestException('Cooldown activo para este usuario');

    // ─── Relación verificada ─────────────────────────────────────────────────

    const verifiedRelationship = await this.checkVerifiedRelationship(from_user_id, to_user_id);

    // ─── Guardar rating ──────────────────────────────────────────────────────

    const saved: Rating = await this.ratingRepo.save(
      this.ratingRepo.create({ ...data, verified_relationship: verifiedRelationship }),
    ) as Rating;

    // ─── Snapshot de pesos ───────────────────────────────────────────────────

    const weightSnapshot = await this.scoringService.buildWeightSnapshot({
      fromUser,
      category,
      sourceType:  source_type,
      contextType: data.context_type ?? 'occasional',
      createdAt:   saved.created_at,
    });

    await this.ratingWeightRepo.save(
      this.ratingWeightRepo.create({
        rating_id:          saved.id,
        source_weight:      weightSnapshot.source_weight,
        trust_weight:       weightSnapshot.trust_weight,
        reliability_weight: weightSnapshot.reliability_weight,
        context_weight:     weightSnapshot.context_weight,
        time_weight:        weightSnapshot.time_weight,
        anomaly_weight:     weightSnapshot.anomaly_weight,
        final_weight:       weightSnapshot.final_weight,
      }),
    );

    // ─── Score de categoría ──────────────────────────────────────────────────

    const { weightedConsensus } = await this.scoringService.updateCategoryScore({
      toUserId:    to_user_id,
      categoryId:  evaluation_category_id,
      score,
      sourceType:  source_type,
      finalWeight: weightSnapshot.final_weight,
    });

    // ─── Datos de sesgo por fuente ───────────────────────────────────────────

    const sourceBias = await this.scoringService.getSourceBiasData(
      to_user_id,
      evaluation_category_id,
    );

    // ─── Rating inverso ──────────────────────────────────────────────────────

    const reverseRating = await this.ratingRepo.findOne({
      where: { from_user_id: to_user_id, to_user_id: from_user_id },
      order: { created_at: 'DESC' },
    });

    // ─── Historial reciente del emisor ───────────────────────────────────────

    const recentRatings = await this.ratingRepo.find({
      where: { from_user_id },
      order: { created_at: 'DESC' },
      take:  50,
    });

    // ─── Fraud checks ────────────────────────────────────────────────────────

    const { totalSeverity } = await this.fraudService.runChecks({
      savedRating:          saved,
      recentRatings,
      reverseRating,
      fromUser:             { id: from_user_id, company_id: fromUser.company_id },
      toUser:               { id: to_user_id,   company_id: toUser.company_id   },
      weightedConsensus,
      sourceType:           source_type,
      verifiedRelationship,
      sourceBias,
    });

    // Actualizar anomaly_weight si hubo flags
    if (totalSeverity > 0) {
      const anomalyWeight = 1 / (1 + totalSeverity);
      await this.ratingWeightRepo.update(saved.id, {
        anomaly_weight: anomalyWeight,
        final_weight:   weightSnapshot.final_weight * anomalyWeight,
      });
    }

    // ─── Fraud scores ────────────────────────────────────────────────────────

    const [riskFrom, riskTo] = await Promise.all([
      this.fraudService.getRiskScore(from_user_id),
      this.fraudService.getRiskScore(to_user_id),
    ]);

    await Promise.all([
      this.scoringService.updateFraudScore(from_user_id, riskFrom),
      this.scoringService.updateFraudScore(to_user_id,   riskTo),
    ]);

    // ─── Confiabilidad del votante ───────────────────────────────────────────

    await this.scoringService.updateVoterReliability({
      fromUserId:        from_user_id,
      voteScore:         score,
      weightedConsensus,
    });

    // ─── Performance score global del receptor ───────────────────────────────

    await this.scoringService.updatePerformanceScore(to_user_id);

    return saved;
  }

  private async checkVerifiedRelationship(
    fromUserId: number,
    toUserId:   number,
  ): Promise<boolean> {
    const result = await this.ratingRepo.manager.query(
      `SELECT 1
       FROM employments e1
       JOIN employments e2
         ON e1.company_id = e2.company_id
        AND e1.user_id    = $1
        AND e2.user_id    = $2
        AND e1.verification_level >= 1
        AND e2.verification_level >= 1
       LIMIT 1`,
      [fromUserId, toUserId],
    );
    return result.length > 0;
  }

  // ─── Evaluaciones del usuario ────────────────────────────────────────────────

  async getReceived(userId: number) {
    return this.ratingRepo
      .createQueryBuilder('r')
      .innerJoin(User, 'fromUser', 'fromUser.id = r.from_user_id')
      .innerJoin(EvaluationCategory, 'cat', 'cat.id = r.evaluation_category_id')
      .select('r.id', 'id')
      .addSelect('r.score', 'score')
      .addSelect('r.source_type', 'source_type')
      .addSelect('r.created_at', 'created_at')
      .addSelect('r.is_anonymous', 'is_anonymous')
      .addSelect('cat.name', 'category')
      .addSelect(`CASE WHEN r.is_anonymous THEN 'Anónimo' ELSE fromUser.name END`, 'from_name')
      .where('r.to_user_id = :userId', { userId })
      .orderBy('r.created_at', 'DESC')
      .getRawMany();
  }

  async getGiven(userId: number) {
    return this.ratingRepo
      .createQueryBuilder('r')
      .innerJoin(User, 'toUser', 'toUser.id = r.to_user_id')
      .innerJoin(EvaluationCategory, 'cat', 'cat.id = r.evaluation_category_id')
      .select('r.id', 'id')
      .addSelect('r.score', 'score')
      .addSelect('r.source_type', 'source_type')
      .addSelect('r.created_at', 'created_at')
      .addSelect('cat.name', 'category')
      .addSelect('toUser.name', 'to_name')
      .where('r.from_user_id = :userId', { userId })
      .orderBy('r.created_at', 'DESC')
      .getRawMany();
  }
}
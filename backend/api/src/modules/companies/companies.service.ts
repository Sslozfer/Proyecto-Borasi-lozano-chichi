import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Company } from './company.entity';
import { CreateCompanyDto, UpdateCompanyDto } from './companies.dto';

@Injectable()
export class CompaniesService {
  constructor(
    @InjectRepository(Company)
    private companyRepo: Repository<Company>,
  ) {}

  // ─── CRUD básico ─────────────────────────────────────────────────────────────

  async create(dto: CreateCompanyDto): Promise<Company> {
    if (dto.domain) {
      const existing = await this.companyRepo.findOne({
        where: { domain: dto.domain },
      });
      if (existing)
        throw new BadRequestException('Ya existe una empresa con ese dominio');
    }

    return this.companyRepo.save(
      this.companyRepo.create({ ...dto, verified: false }),
    ) as Promise<Company>;
  }

  async findOne(id: number): Promise<Company> {
    const company = await this.companyRepo.findOne({ where: { id } });
    if (!company) throw new NotFoundException('Empresa no encontrada');
    return company;
  }

  async findAll(): Promise<Company[]> {
    return this.companyRepo.find({ order: { name: 'ASC' } });
  }

  async update(id: number, dto: UpdateCompanyDto): Promise<Company> {
    const company = await this.findOne(id);

    if (dto.domain && dto.domain !== company.domain) {
      const existing = await this.companyRepo.findOne({ where: { domain: dto.domain } });
      if (existing)
        throw new BadRequestException('Ya existe una empresa con ese dominio');
      // Si cambia el dominio, pierde la verificación
      company.verified = false;
    }

    Object.assign(company, dto);
    return this.companyRepo.save(company) as Promise<Company>;
  }

  // ─── Verificación de dominio (admin) ─────────────────────────────────────────
  // En producción se haría con un registro DNS TXT o un archivo en el servidor.
  // Por ahora el admin lo verifica manualmente.

  async verifyDomain(id: number): Promise<Company> {
    const company = await this.findOne(id);

    if (!company.domain)
      throw new BadRequestException('La empresa no tiene dominio registrado');

    company.verified = true;
    return this.companyRepo.save(company) as Promise<Company>;
  }

  // ─── Búsqueda por dominio (usado en verificación de email de employments) ────

  async findByDomain(domain: string): Promise<Company | null> {
    const normalized = domain.toLowerCase().replace(/^www\./, '');
    return this.companyRepo.findOne({ where: { domain: normalized } });
  }
}

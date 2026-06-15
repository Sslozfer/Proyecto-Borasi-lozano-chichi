import { apiClient } from '@/lib/api-client';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface PublicProfile {
  id: number;
  name: string;
  performance_score: number;
  identity_verified: boolean;
  category_scores: { category: string; score: number; confidence: number; vote_count: number }[];
  employments: { company_name: string; role: string; start_date: string; end_date: string | null; verification_level: number }[];
}

export interface OwnProfile extends PublicProfile {
  email: string;
  role: string;
  job_search: unknown[];
}

export interface RankingEntry {
  id: number;
  name: string;
  performance_score: number;
}

export interface Category {
  id: number;
  job_type_id: number;
  name: string;
  description: string;
  employer_weight: number;
  peer_weight: number;
  client_weight: number;
  is_active: boolean;
}

export interface CreateRatingPayload {
  to_user_id: number;
  evaluation_category_id: number;
  score: number;
  source_type: 'employer' | 'peer' | 'client';
  context_type?: string;
  interaction_frequency?: string;
  duration_months?: number;
  company_id?: number;
}

export interface Company {
  id: number;
  name: string;
  domain: string | null;
  verified: boolean;
  company_score: number;
  internal_reputation: number;
  external_perception: number;
  contact_email: string | null;
}

export interface JobPost {
  id: number;
  job_type_id: number;
  title: string;
  description: string;
  location_label: string;
  modality: string;
  salary_min?: number;
  salary_max?: number;
  currency?: string;
  company_id: number;
  is_active: boolean;
  created_at: string;
}

export interface JobApplication {
  id: number;
  job_post_id: number;
  user_id: number;
  status: string;
  compatibility_score: number | null;
  rejection_reason: string | null;
  conditions_snapshot: Record<string, unknown> | null;
  auto_offer_expires_at: string | null;
  created_at: string;
}

// ─── Users ───────────────────────────────────────────────────────────────────
export const usersApi = {
  getMe:      ()         => apiClient.get<OwnProfile>('/users/me'),
  updateMe:   (data: { name?: string; email?: string }) => apiClient.patch<OwnProfile>('/users/me', data),
  getPublic:  (id: number) => apiClient.get<PublicProfile>(`/users/${id}`),
  getRanking: (jobTypeId?: number) =>
    apiClient.get<RankingEntry[]>('/users/ranking', { params: jobTypeId ? { jobTypeId } : undefined }),
};

// ─── Categories ───────────────────────────────────────────────────────────────
export interface JobType {
  id: number;
  name: string;
  description: string | null;
  is_active: boolean;
}

export const categoriesApi = {
  getAll:      ()              => apiClient.get<Category[]>('/categories'),
  getJobTypes: (active = true) => apiClient.get<JobType[]>('/categories/job-types', { params: { active } }),
  getByJobType: (jobTypeId: number) => apiClient.get<Category[]>('/categories/active', { params: { jobTypeId } }),
};

// ─── Ratings ─────────────────────────────────────────────────────────────────
export interface RatingEntry {
  id: number;
  score: number;
  source_type: string;
  category: string;
  created_at: string;
  from_name?: string;
  to_name?: string;
  is_anonymous?: boolean;
}

export const ratingsApi = {
  create:      (payload: CreateRatingPayload) => apiClient.post('/ratings', payload),
  getReceived: () => apiClient.get<RatingEntry[]>('/ratings/received'),
  getGiven:    () => apiClient.get<RatingEntry[]>('/ratings/given'),
};

// ─── Companies ────────────────────────────────────────────────────────────────
export const companiesApi = {
  getAll: ()           => apiClient.get<Company[]>('/companies'),
  getOne: (id: number) => apiClient.get<Company>(`/companies/${id}`),
};

// ─── Jobs (matching + hiring) ─────────────────────────────────────────────────
export const jobsApi = {
  getMyApplications: ()               => apiClient.get<JobApplication[]>('/hiring/my-applications'),
  apply:             (jobPostId: number) => apiClient.post<JobApplication>(`/hiring/apply/${jobPostId}`),
  withdraw:          (appId: number)  => apiClient.patch(`/hiring/applications/${appId}/withdraw`),
};

// ─── Publicaciones de empresa (matching/posts) ─────────────────────────────────
export interface CreateJobPostPayload {
  job_type_id: number;
  title: string;
  description?: string;
  salary_min?: number;
  salary_max?: number;
  currency?: string;
  modality?: 'remote' | 'onsite' | 'hybrid';
  location_label?: string;
}

export const jobPostsApi = {
  getMy:      () => apiClient.get<JobPost[]>('/matching/posts/my'),
  create:     (payload: CreateJobPostPayload) => apiClient.post<JobPost>('/matching/posts', payload),
  getCandidates: (postId: number) => apiClient.get<unknown[]>(`/matching/posts/${postId}/candidates`),
};

// ─── Postulaciones recibidas (empresa) ─────────────────────────────────────────
export const hiringApi = {
  getApplicationsForPost: (jobPostId: number) =>
    apiClient.get<JobApplication[]>(`/hiring/posts/${jobPostId}/applications`),
  reviewApplication: (appId: number, accept: boolean, reason?: string) =>
    apiClient.patch(`/hiring/applications/${appId}/review`, { accept, reason }),
};

// ─── Employments ──────────────────────────────────────────────────────────────
export interface CreateEmploymentPayload {
  company_id: number;
  role?: string;
  start_date?: string;
  end_date?: string;
}

export const employmentsApi = {
  create: (payload: CreateEmploymentPayload) => apiClient.post('/employments', payload),
};
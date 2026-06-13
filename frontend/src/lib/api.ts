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
  global_trust_score: number;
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
  name: string;
  description: string;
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
  description?: string;
  industry?: string;
  website?: string;
  reputation_score: number;
  verified: boolean;
}

export interface JobPost {
  id: number;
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
  created_at: string;
}

// ─── Users ───────────────────────────────────────────────────────────────────
export const usersApi = {
  getMe:      ()         => apiClient.get<OwnProfile>('/users/me'),
  getPublic:  (id: number) => apiClient.get<PublicProfile>(`/users/${id}`),
  getRanking: ()         => apiClient.get<RankingEntry[]>('/users/ranking'),
};

// ─── Categories ───────────────────────────────────────────────────────────────
export const categoriesApi = {
  getAll: () => apiClient.get<Category[]>('/categories'),
};

// ─── Ratings ─────────────────────────────────────────────────────────────────
export const ratingsApi = {
  create: (payload: CreateRatingPayload) => apiClient.post('/ratings', payload),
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

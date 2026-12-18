export type User = {
  user_id: string;
  name: string;
  email: string;
  created_at: string;
  email_verified?: boolean;
  timezone?: string;
};

export type AuthResponse = {
  user: User;
  access_token: string;
  token_type: string;
};

export type LearningContent = {
  content_id: number;
  theme: string;
  paragraph_text: string;
  difficulty_level: string;
  source_id?: string;
  source_title?: string;
  source_author?: string;
  licensed?: boolean;
  chunk_index?: number;
};

export type LibrarySearchMatch = {
  source_id: string;
  source_title: string;
  source_author?: string;
  theme: string;
  page_number: number;
  snippet: string;
  score: number;
};

export type SessionSource = {
  source_id?: string;
  source_title?: string;
  source_author?: string;
  theme?: string;
};

export type LibrarySearchResult = {
  query: string;
  matches: LibrarySearchMatch[];
};

export type SimplifiedLessonResult = {
  items: LearningContent[];
  sources: SessionSource[];
  mode: "ai" | "offline-theme-fallback";
  fallback_reason: string | null;
};

export type StreakState = {
  current_streak: number;
  longest_streak: number;
  last_active_date?: string;
};

export type ProgressSummary = {
  total_paragraphs_read: number;
  total_words_read?: number;
  total_reading_seconds?: number;
  completion_rate?: number;
  current_streak: number;
  longest_streak: number;
};

export type ChartPoint = {
  label: string;
  value: number;
};

export type AnalyticsOverview = {
  daily_activity: ChartPoint[];
  weekly_activity: ChartPoint[];
  monthly_activity: ChartPoint[];
  total_paragraphs_read: number;
  total_words_read?: number;
  total_reading_seconds?: number;
  completion_rate?: number;
  ai_requests_today?: number;
  ai_requests_last_30_days?: number;
  estimated_ai_cost_usd?: number;
};

export type OpsStatus = {
  checked_at: string;
  app: {
    public_app_url_configured: boolean;
    email_verification_required: boolean;
  };

  email: {
    enabled: boolean;
    provider: "brevo" | "resend" | "none";
    sender_valid: boolean;
    sender_domain: string | null;
  };
  ai: {
    enabled: boolean;
    model: string | null;
    fallback_model: string | null;
    moderation_model: string | null;
    moderation_fail_closed: boolean;
  };
  rate_limiter: {
    shared_required: boolean;
    local_fallback_allowed: boolean;
    trusted_proxy_header: string | null;
  };
};

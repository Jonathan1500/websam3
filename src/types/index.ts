export type ServiceCategory =
  | "wordpress"
  | "woocommerce"
  | "laravel"
  | "nextjs"
  | "ai"
  | "automation"
  | "fullstack"
  | "api"
  | "maintenance"
  | "other";

export type ProjectStatus =
  | "new"
  | "analyzing"
  | "quote_ready"
  | "contacted"
  | "negotiation"
  | "approved"
  | "rejected"
  | "development"
  | "completed";

export type QuoteStatus =
  | "draft"
  | "sent"
  | "viewed"
  | "accepted"
  | "rejected"
  | "expired";

export interface Service {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: ServiceCategory;
  icon: string;
  features: string[];
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Lead {
  id: string;
  name: string;
  company?: string;
  email: string;
  phone?: string;
  telegram_username?: string;
  service: ServiceCategory;
  technology?: string;
  budget_range?: string;
  deadline?: string;
  status: ProjectStatus;
  notes?: string;
  source: "web" | "telegram" | "admin";
  created_at: string;
  updated_at: string;
}

export interface Quote {
  id: string;
  lead_id: string;
  lead?: Lead;
  quote_number: string;
  status: QuoteStatus;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  notes?: string;
  valid_until: string;
  items: QuoteItem[];
  created_at: string;
  updated_at: string;
}

export interface QuoteItem {
  id: string;
  quote_id: string;
  description: string;
  hours: number;
  rate: number;
  amount: number;
}

export interface Project {
  id: string;
  lead_id: string;
  lead?: Lead;
  quote_id?: string;
  name: string;
  description: string;
  status: ProjectStatus;
  technology: string;
  estimated_hours: number;
  start_date?: string;
  end_date?: string;
  created_at: string;
  updated_at: string;
}

export interface Conversation {
  id: string;
  lead_id?: string;
  channel: "web" | "telegram";
  telegram_chat_id?: string;
  status: "active" | "closed";
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  role: "user" | "assistant" | "system";
  content: string;
  metadata?: Record<string, unknown>;
  created_at: string;
}

export interface AIAnalysis {
  id: string;
  lead_id: string;
  project_type?: string;
  suggested_tech?: string;
  complexity?: "low" | "medium" | "high";
  estimated_hours_min?: number;
  estimated_hours_max?: number;
  features?: string[];
  risks?: string[];
  dependencies?: string[];
  missing_info?: string[];
  raw_response?: string;
  created_at: string;
}

export interface PricingRule {
  id: string;
  technology: string;
  complexity: "low" | "medium" | "high";
  min_hours: number;
  max_hours: number;
  rate_multiplier: number;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Attachment {
  id: string;
  lead_id?: string;
  quote_id?: string;
  conversation_id?: string;
  filename: string;
  original_name: string;
  mime_type: string;
  size: number;
  storage_path: string;
  created_at: string;
}

export interface BotSession {
  id: string;
  telegram_chat_id: string;
  lead_id?: string;
  state: string;
  context: Record<string, unknown>;
  last_message_at: string;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  total_leads: number;
  new_leads: number;
  pending_quotes: number;
  active_projects: number;
  active_conversations: number;
  potential_revenue: number;
}

export interface Budget {
  id: string;
  company_id: string;
  client_id: string | null;
  created_by: string;
  client_name: string;
  client_document: string | null;
  client_phone: string | null;
  status: "draft" | "sent" | "accepted" | "rejected";
  total: number;
  public_token: string | null;
  acceptance_code: string | null;
  valid_until: string | null;
  payment_terms: string | null;
  created_at: string;
  updated_at: string;
}

export interface BudgetItem {
  id: string;
  budget_id: string;
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
  order_index: number;
  created_at: string;
}

export interface Client {
  id: string;
  company_id: string;
  name: string;
  document: string | null;
  phone: string | null;
  email: string | null;
  created_at: string;
  updated_at: string;
}

export interface Company {
  id: string;
  name: string;
  document: string | null;
  owner_id: string;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Database {
  public: {
    Tables: {
      budgets: { Row: Budget; Insert: Omit<Budget, "id" | "created_at" | "updated_at">; Update: Partial<Omit<Budget, "id">> };
      budget_items: { Row: BudgetItem; Insert: Omit<BudgetItem, "id" | "created_at">; Update: Partial<Omit<BudgetItem, "id">> };
      clients: { Row: Client; Insert: Omit<Client, "id" | "created_at" | "updated_at">; Update: Partial<Omit<Client, "id">> };
      companies: { Row: Company; Insert: Omit<Company, "id" | "created_at" | "updated_at">; Update: Partial<Omit<Company, "id">> };
      profiles: { Row: Profile; Insert: Omit<Profile, "created_at" | "updated_at">; Update: Partial<Omit<Profile, "id">> };
    };
  };
}

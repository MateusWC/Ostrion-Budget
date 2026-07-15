## budgets
- id (uuid)
- company_id (uuid)
- created_by (uuid)
- client_name (text)
- client_document (text)
- client_phone (text)
- status (text)
- total (numeric)
- created_at (timestamp)

## companies
- id (uuid)
- name (text)
- document (text)
- owner_id (uuid)
- created_at (timestamp)

## company_users
- id (uuid)
- company_id (uuid)
- user_id (uuid)
- role (text)
- created_at (timestamp)

## profiles
- id (uuid)
- name (text)
- created_at (timestamp)

## auth.users (Supabase Auth)
Tabela gerenciada pelo Supabase.

Campos principais usados pelo sistema:
- id (uuid)
- email (text)
- created_at (timestamp)

⚠️ Não modificar diretamente.

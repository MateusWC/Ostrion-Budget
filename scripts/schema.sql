-- ============================================================
-- Ostrion - Schema publico (versao open source, sem cobranca)
-- ============================================================
-- Aplicar no SQL Editor do Supabase, ou via scripts/run-migration.js.
-- O script e idempotente: pode ser executado novamente.
-- ============================================================

create extension if not exists "uuid-ossp";

-- ============================================================
-- 1. companies
-- ============================================================
create table if not exists public.companies (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  document text,
  owner_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Um usuario possui uma unica empresa (premissa do app)
create unique index if not exists companies_owner_id_key on public.companies(owner_id);

alter table public.companies enable row level security;

drop policy if exists "Usuarios veem suas proprias empresas" on public.companies;
create policy "Usuarios veem suas proprias empresas" on public.companies
  for select to authenticated
  using (owner_id = (select auth.uid()));

drop policy if exists "Usuarios podem criar empresa" on public.companies;
create policy "Usuarios podem criar empresa" on public.companies
  for insert to authenticated
  with check (owner_id = (select auth.uid()));

drop policy if exists "Usuarios podem editar suas empresas" on public.companies;
create policy "Usuarios podem editar suas empresas" on public.companies
  for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

-- ============================================================
-- 2. clients
-- ============================================================
create table if not exists public.clients (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid not null references public.companies(id) on delete cascade,
  name text not null,
  document text,
  phone text,
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.clients enable row level security;

drop policy if exists "Usuarios veem clientes da sua empresa" on public.clients;
create policy "Usuarios veem clientes da sua empresa" on public.clients
  for select to authenticated
  using (company_id in (select id from public.companies where owner_id = (select auth.uid())));

drop policy if exists "Usuarios podem criar clientes" on public.clients;
create policy "Usuarios podem criar clientes" on public.clients
  for insert to authenticated
  with check (company_id in (select id from public.companies where owner_id = (select auth.uid())));

drop policy if exists "Usuarios podem editar clientes" on public.clients;
create policy "Usuarios podem editar clientes" on public.clients
  for update to authenticated
  using (company_id in (select id from public.companies where owner_id = (select auth.uid())))
  with check (company_id in (select id from public.companies where owner_id = (select auth.uid())));

drop policy if exists "Usuarios podem deletar clientes" on public.clients;
create policy "Usuarios podem deletar clientes" on public.clients
  for delete to authenticated
  using (company_id in (select id from public.companies where owner_id = (select auth.uid())));

-- ============================================================
-- 3. budgets
-- ============================================================
create table if not exists public.budgets (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid not null references public.companies(id) on delete cascade,
  client_id uuid references public.clients(id) on delete set null,
  created_by uuid not null references auth.users(id),
  client_name text not null,
  client_document text,
  client_phone text,
  client_email text,
  status text not null default 'draft' check (status in ('draft', 'sent', 'accepted', 'rejected')),
  total numeric(12,2) not null default 0,
  discount numeric(12,2) not null default 0,
  public_token text unique,
  acceptance_code text,
  accept_attempts integer not null default 0,
  accept_locked_until timestamptz,
  valid_until date,
  payment_terms text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Corrige bancos criados com a versao antiga do schema
alter table public.budgets add column if not exists client_email text;
alter table public.budgets add column if not exists discount numeric(12,2) not null default 0;
alter table public.budgets add column if not exists acceptance_code text;
alter table public.budgets add column if not exists accept_attempts integer not null default 0;
alter table public.budgets add column if not exists accept_locked_until timestamptz;
alter table public.budgets add column if not exists notes text;

alter table public.budgets enable row level security;

drop policy if exists "Usuarios veem seus orcamentos" on public.budgets;
create policy "Usuarios veem seus orcamentos" on public.budgets
  for select to authenticated
  using (company_id in (select id from public.companies where owner_id = (select auth.uid())));

drop policy if exists "Usuarios podem criar orcamentos" on public.budgets;
create policy "Usuarios podem criar orcamentos" on public.budgets
  for insert to authenticated
  with check (company_id in (select id from public.companies where owner_id = (select auth.uid())));

drop policy if exists "Usuarios podem editar orcamentos" on public.budgets;
create policy "Usuarios podem editar orcamentos" on public.budgets
  for update to authenticated
  using (company_id in (select id from public.companies where owner_id = (select auth.uid())))
  with check (company_id in (select id from public.companies where owner_id = (select auth.uid())));

drop policy if exists "Usuarios podem deletar orcamentos" on public.budgets;
create policy "Usuarios podem deletar orcamentos" on public.budgets
  for delete to authenticated
  using (company_id in (select id from public.companies where owner_id = (select auth.uid())));

-- IMPORTANTE: nao criar policy de SELECT para "anon" nesta tabela.
-- O acesso publico e feito somente pelas funcoes abaixo, que exigem o token.

-- ============================================================
-- 4. budget_items
-- ============================================================
create table if not exists public.budget_items (
  id uuid primary key default uuid_generate_v4(),
  budget_id uuid not null references public.budgets(id) on delete cascade,
  description text not null,
  quantity numeric(10,2) not null default 1,
  unit_price numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  order_index integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.budget_items enable row level security;

drop policy if exists "Usuarios veem itens dos seus orcamentos" on public.budget_items;
create policy "Usuarios veem itens dos seus orcamentos" on public.budget_items
  for select to authenticated
  using (budget_id in (
    select id from public.budgets where company_id in (
      select id from public.companies where owner_id = (select auth.uid())
    )
  ));

drop policy if exists "Usuarios podem gerenciar itens" on public.budget_items;
create policy "Usuarios podem gerenciar itens" on public.budget_items
  for insert to authenticated
  with check (budget_id in (
    select id from public.budgets where company_id in (
      select id from public.companies where owner_id = (select auth.uid())
    )
  ));

drop policy if exists "Usuarios podem editar itens" on public.budget_items;
create policy "Usuarios podem editar itens" on public.budget_items
  for update to authenticated
  using (budget_id in (
    select id from public.budgets where company_id in (
      select id from public.companies where owner_id = (select auth.uid())
    )
  ))
  with check (budget_id in (
    select id from public.budgets where company_id in (
      select id from public.companies where owner_id = (select auth.uid())
    )
  ));

drop policy if exists "Usuarios podem deletar itens" on public.budget_items;
create policy "Usuarios podem deletar itens" on public.budget_items
  for delete to authenticated
  using (budget_id in (
    select id from public.budgets where company_id in (
      select id from public.companies where owner_id = (select auth.uid())
    )
  ));

-- ============================================================
-- 5. profiles
-- ============================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Usuarios veem seus perfis" on public.profiles;
create policy "Usuarios veem seus perfis" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));

drop policy if exists "Usuarios podem editar seus perfis" on public.profiles;
create policy "Usuarios podem editar seus perfis" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- ============================================================
-- 6. Trigger: cria profile + empresa no signup
-- ============================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
  v_company text;
begin
  v_name := nullif(new.raw_user_meta_data ->> 'full_name', '');

  insert into public.profiles (id, full_name)
  values (new.id, coalesce(v_name, new.email))
  on conflict (id) do nothing;

  v_company := case
    when v_name is not null then 'Empresa de ' || v_name
    else 'Minha Empresa'
  end;

  insert into public.companies (owner_id, name)
  values (new.id, v_company)
  on conflict (owner_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- ============================================================
-- 7. Acesso publico ao orcamento (somente via token)
-- ============================================================
-- Retorna apenas os campos necessarios para exibir o orcamento.
-- Nunca retorna acceptance_code, created_by ou outros dados internos.
create or replace function public.get_public_budget(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  b public.budgets;
begin
  if p_token is null or length(p_token) < 10 then
    return null;
  end if;

  select * into b
  from public.budgets
  where public_token = p_token
    and status in ('sent', 'accepted')
  limit 1;

  if not found then
    return null;
  end if;

  return jsonb_build_object(
    'budget', jsonb_build_object(
      'id', b.id,
      'client_name', b.client_name,
      'client_document', b.client_document,
      'client_phone', b.client_phone,
      'client_email', b.client_email,
      'status', b.status,
      'total', b.total,
      'discount', b.discount,
      'valid_until', b.valid_until,
      'payment_terms', b.payment_terms,
      'notes', b.notes,
      'created_at', b.created_at,
      'updated_at', b.updated_at
    ),
    'items', coalesce(
      (select jsonb_agg(to_jsonb(i) order by i.order_index)
       from public.budget_items i
       where i.budget_id = b.id),
      '[]'::jsonb
    ),
    'company', (
      select jsonb_build_object('name', c.name, 'document', c.document)
      from public.companies c
      where c.id = b.company_id
    )
  );
end;
$$;

-- Valida o codigo de seguranca no servidor e marca o orcamento como aceito.
-- Limita a 5 tentativas; depois disso bloqueia por 15 minutos.
create or replace function public.accept_public_budget(p_token text, p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_status text;
  v_code text;
  v_attempts integer;
  v_locked timestamptz;
begin
  select status, acceptance_code, accept_attempts, accept_locked_until
    into v_status, v_code, v_attempts, v_locked
  from public.budgets
  where public_token = p_token;

  if not found then
    return jsonb_build_object('accepted', false, 'error', 'Orcamento nao encontrado.');
  end if;

  if v_status = 'accepted' then
    return jsonb_build_object('accepted', true);
  end if;

  if v_status <> 'sent' then
    return jsonb_build_object('accepted', false, 'error', 'Este orcamento nao esta disponivel para aceite.');
  end if;

  if v_locked is not null and v_locked > now() then
    return jsonb_build_object(
      'accepted', false,
      'error', 'Muitas tentativas incorretas. Tente novamente em alguns minutos.'
    );
  end if;

  if p_code is null or p_code is distinct from v_code then
    v_attempts := coalesce(v_attempts, 0) + 1;

    update public.budgets
       set accept_attempts = v_attempts,
           accept_locked_until = case
             when v_attempts >= 5 then now() + interval '15 minutes'
             else accept_locked_until
           end
     where public_token = p_token;

    return jsonb_build_object('accepted', false, 'error', 'Codigo de seguranca incorreto.');
  end if;

  update public.budgets
     set status = 'accepted',
         accept_attempts = 0,
         accept_locked_until = null,
         updated_at = now()
   where public_token = p_token
     and status = 'sent';

  return jsonb_build_object('accepted', true);
end;
$$;

revoke all on function public.get_public_budget(text) from public;
revoke all on function public.accept_public_budget(text, text) from public;
grant execute on function public.get_public_budget(text) to anon, authenticated;
grant execute on function public.accept_public_budget(text, text) to anon, authenticated;

-- ============================================================
-- 8. Permissoes (RLS e a camada de autorizacao)
-- ============================================================
revoke all on public.companies, public.clients, public.budgets, public.budget_items, public.profiles from anon;
revoke all on public.companies, public.clients, public.budgets, public.budget_items, public.profiles from authenticated;

grant select, insert, update, delete on public.companies to authenticated;
grant select, insert, update, delete on public.clients to authenticated;
grant select, insert, update, delete on public.budgets to authenticated;
grant select, insert, update, delete on public.budget_items to authenticated;
grant select, insert, update on public.profiles to authenticated;

-- ============================================================
-- 9. Indices
-- ============================================================
create index if not exists idx_budgets_company_id on public.budgets(company_id);
create index if not exists idx_budgets_status on public.budgets(status);
create index if not exists idx_budgets_public_token on public.budgets(public_token);
create index if not exists idx_budget_items_budget_id on public.budget_items(budget_id);
create index if not exists idx_clients_company_id on public.clients(company_id);

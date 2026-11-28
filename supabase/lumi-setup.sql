-- Lumi Compass | Supabase SQL Editor setup
-- Run this entire file once in a fresh Supabase project. It installs the current
-- application schema, functions and policies. Then run seed.sql to add fictional data.
-- For an administrator, register an account you control and promote its profile
-- using the instructions in README.md.
begin;

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create schema if not exists lumi_private;
grant usage on schema lumi_private to anon, authenticated;

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text not null,
  name text not null check (char_length(name) <= 120),
  company_name text not null default '' check (char_length(company_name) <= 180),
  phone text not null default '' check (char_length(phone) <= 40),
  company_industry text not null default '' check (char_length(company_industry) <= 100),
  company_website text not null default '' check (char_length(company_website) <= 255),
  company_size text not null default '' check (char_length(company_size) <= 40),
  company_address text not null default '' check (char_length(company_address) <= 240),
  company_city text not null default '' check (char_length(company_city) <= 100),
  company_country text not null default '' check (char_length(company_country) <= 100),
  role text not null default 'customer' check (role in ('customer', 'admin')),
  is_active boolean not null default true
);
create table public.products (
  id integer generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 140),
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9_-]{0,79}$'),
  category text not null,
  is_active boolean not null default true
);
create table public.product_translations (
  id integer generated always as identity primary key,
  product integer not null references public.products on delete cascade,
  language text not null check (language in ('en', 'mm')),
  tagline text not null default '',
  summary text not null default '',
  description text not null default '',
  unique (product, language)
);
create table public.plans (
  id integer generated always as identity primary key,
  product integer not null references public.products,
  name text not null,
  price numeric(12,0) not null check (price >= 0),
  billing_cycle text not null check (billing_cycle in ('monthly', 'annual')),
  is_active boolean not null default true
);
create table public.manuals (
  id integer generated always as identity primary key,
  product integer not null references public.products,
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9_-]{0,79}$'),
  is_published boolean not null default false,
  published_at timestamptz,
  author_name text not null default 'Lumi'
);
create table public.insights (
  id integer generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9_-]{0,79}$'),
  is_published boolean not null default false,
  published_at timestamptz,
  author_name text not null default 'Lumi',
  image_url text check (image_url is null or (
    char_length(image_url) <= 2048
    and image_url ~ '^https://[^/@?#]+([/?#]|$)'
    and image_url !~ '[[:space:]]' and position(chr(92) in image_url) = 0
  ))
);
create table public.content_translations (
  id integer generated always as identity primary key,
  manual integer references public.manuals on delete cascade,
  insight integer references public.insights on delete cascade,
  language text not null check (language in ('en', 'mm')),
  title text not null default '',
  excerpt text not null default '',
  body text not null default '',
  check (num_nonnulls(manual, insight) = 1),
  unique (manual, language),
  unique (insight, language)
);

create table public.instances (
  id integer generated always as identity primary key,
  product integer not null references public.products,
  name text not null,
  code text not null unique,
  server_url text
  check (server_url is null or (
    char_length(server_url) <= 2048 and server_url !~ '[[:space:]]'
    and position(chr(92) in server_url) = 0
    and (server_url ~ '^https://[^/@?#]+([/?#]|$)'
      or server_url ~ '^http://(localhost|127[.]0[.]0[.]1)(:[0-9]+)?([/?#]|$)')
  )),
  description text not null default '',
  is_active boolean not null default true
);
create table public.subscription_requests (
  id integer generated always as identity primary key,
  customer uuid not null references public.profiles,
  plan integer not null references public.plans,
  message text not null default '' check (char_length(message) <= 2000),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
create unique index one_pending_request on public.subscription_requests (customer, plan) where status = 'pending';
create table public.subscriptions (
  id integer generated always as identity primary key,
  customer uuid not null references public.profiles,
  plan integer not null references public.plans,
  instance integer not null references public.instances,
  source_request integer unique references public.subscription_requests,
  status text not null default 'active' check (status in ('active', 'paused', 'cancelled')),
  start_date date not null default ((now() at time zone 'Asia/Yangon')::date),
  end_date date not null check (end_date >= start_date),
  workspace_label text not null default '' check (char_length(workspace_label) <= 80)
);
alter table public.subscription_requests
  add column subscription integer references public.subscriptions,
  add column previous_plan integer references public.plans,
  add constraint subscription_request_change_details check (
    (subscription is null and previous_plan is null)
    or (subscription is not null and previous_plan is not null and previous_plan <> plan)
  );
drop index public.one_pending_request;
create unique index one_pending_request on public.subscription_requests (customer, plan)
  where status = 'pending' and subscription is null;
create unique index one_pending_plan_change on public.subscription_requests (subscription)
  where status = 'pending' and subscription is not null;
create table public.support_tickets (
  id integer generated always as identity primary key,
  customer uuid not null references public.profiles,
  subject text not null check (char_length(subject) between 1 and 180),
  message text not null check (char_length(message) between 1 and 5000),
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved')),
  admin_response text not null default '' check (char_length(admin_response) <= 5000),
  created_at timestamptz not null default now()
);
create table public.support_ticket_messages (
  id integer generated always as identity primary key,
  ticket integer not null references public.support_tickets on delete cascade,
  author_id uuid references public.profiles on delete set null,
  author_role text not null check (author_role in ('customer', 'admin')),
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz default now()
);
create index support_ticket_messages_thread on public.support_ticket_messages (ticket, id);
create table public.inquiries (
  id integer generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) <= 254 and position('@' in email) > 1),
  company text not null default '' check (char_length(company) <= 180),
  subject text not null check (char_length(subject) between 1 and 180),
  message text not null check (char_length(message) between 1 and 5000),
  status text not null default 'new' check (status in ('new', 'reviewing', 'closed')),
  created_at timestamptz not null default now()
);
create table public.activity (
  id integer generated always as identity primary key,
  account uuid not null references public.profiles on delete cascade,
  action text not null,
  target text not null default '',
  created_at timestamptz not null default now()
);

create function lumi_private.create_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, name, company_name, phone)
  values (new.id, coalesce(new.email, ''), left(coalesce(new.raw_user_meta_data->>'name', new.email, ''), 120),
          left(coalesce(new.raw_user_meta_data->>'company_name', ''), 180),
          left(coalesce(new.raw_user_meta_data->>'phone', ''), 40));
  return new;
end;
$$;
create trigger lumi_create_profile after insert on auth.users
for each row execute function lumi_private.create_profile();

create function lumi_private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin' and is_active)
$$;
create function lumi_private.is_customer() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'customer' and is_active)
$$;

do $$
declare table_name text;
begin
  foreach table_name in array array['profiles','products','plans','product_translations','manuals','insights',
    'content_translations','instances','subscription_requests','subscriptions',
    'support_tickets','support_ticket_messages','inquiries','activity']
  loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format('revoke all on public.%I from public, anon, authenticated', table_name);
  end loop;
  foreach table_name in array array['products','plans','product_translations','manuals','insights',
    'content_translations','instances','subscriptions']
  loop
    execute format('grant select, insert, update on public.%I to authenticated', table_name);
    execute format('create policy admin_manage on public.%I for all to authenticated using ((select lumi_private.is_admin())) with check ((select lumi_private.is_admin()))', table_name);
  end loop;
end;
$$;

grant select on public.products, public.plans, public.product_translations,
  public.manuals, public.insights, public.content_translations to anon;
grant select on public.profiles, public.subscription_requests, public.support_tickets,
  public.inquiries, public.activity to authenticated;
grant insert (customer, subject, message), update (status) on public.support_tickets to authenticated;
grant select (id, ticket, author_role, body, created_at) on public.support_ticket_messages to authenticated;
grant insert (name,email,company,subject,message) on public.inquiries to anon, authenticated;
grant update (status) on public.inquiries to authenticated;
grant update (is_active, name, company_name, phone) on public.profiles to authenticated;

create policy public_products on public.products for select to anon, authenticated using (is_active);
create policy public_plans on public.plans for select to anon, authenticated
  using (is_active and exists (select 1 from public.products p where p.id = product and p.is_active));
create policy public_product_translations on public.product_translations for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product and p.is_active));
create policy public_manuals on public.manuals for select to anon, authenticated
  using (is_published and published_at <= now());
create policy public_insights on public.insights for select to anon, authenticated
  using (is_published and published_at <= now());
create policy public_content_translations on public.content_translations for select to anon, authenticated
  using (
    exists (select 1 from public.manuals m
      where m.id = manual and m.is_published and m.published_at <= now())
    or exists (select 1 from public.insights i
      where i.id = insight and i.is_published and i.published_at <= now())
  );
create policy own_profile on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy admin_profiles on public.profiles for select to authenticated using ((select lumi_private.is_admin()));
create policy admin_customer_profile on public.profiles for update to authenticated
  using ((select lumi_private.is_admin()) and role = 'customer') with check ((select lumi_private.is_admin()) and role = 'customer');
create policy own_requests on public.subscription_requests for select to authenticated
  using ((select lumi_private.is_admin()) or ((select lumi_private.is_customer()) and customer = (select auth.uid())));
create policy own_tickets on public.support_tickets for select to authenticated
  using ((select lumi_private.is_admin()) or ((select lumi_private.is_customer()) and customer = (select auth.uid())));
create policy create_ticket on public.support_tickets for insert to authenticated
  with check ((select lumi_private.is_customer()) and customer = (select auth.uid()) and status = 'open' and admin_response = '');
create policy respond_to_ticket on public.support_tickets for update to authenticated
  using ((select lumi_private.is_admin())) with check ((select lumi_private.is_admin()));
create policy read_ticket_messages on public.support_ticket_messages for select to authenticated
  using (exists (select 1 from public.support_tickets t where t.id = ticket));
create policy create_inquiry on public.inquiries for insert to anon, authenticated with check (status = 'new');
create policy read_inquiries on public.inquiries for select to authenticated using ((select lumi_private.is_admin()));
create policy review_inquiry on public.inquiries for update to authenticated
  using ((select lumi_private.is_admin())) with check ((select lumi_private.is_admin()));
create policy own_activity on public.activity for select to authenticated
  using ((select lumi_private.is_customer()) and account = (select auth.uid()));

create function public.lumi_post_ticket_message(p_ticket integer, p_body text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  sender uuid := auth.uid();
  sender_role text;
  thread_status text;
  reply public.support_ticket_messages;
  message_body text := regexp_replace(coalesce(p_body, ''), '^[[:space:]]+|[[:space:]]+$', '', 'g');
begin
  if lumi_private.is_admin() then sender_role := 'admin';
  elsif lumi_private.is_customer() then sender_role := 'customer';
  else raise insufficient_privilege;
  end if;

  select t.status into thread_status
  from public.support_tickets t
  where t.id = p_ticket and (sender_role = 'admin' or t.customer = sender)
  for update;
  if not found then raise no_data_found; end if;
  if thread_status = 'resolved' then
    raise exception 'This ticket is resolved. Support can reopen it before anyone replies.' using errcode = '55000';
  end if;
  if char_length(message_body) not between 1 and 5000 then
    raise exception 'Enter a reply between 1 and 5000 characters.' using errcode = '22023';
  end if;

  insert into public.support_ticket_messages (ticket, author_id, author_role, body, created_at)
  values (p_ticket, sender, sender_role, message_body, clock_timestamp())
  returning * into reply;
  return jsonb_build_object('id', reply.id, 'author_role', reply.author_role,
    'body', reply.body, 'created_at', reply.created_at);
end;
$$;

create function lumi_private.owns_subscription(p_id integer) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.subscriptions where id = p_id and customer = (select auth.uid()))
$$;

create function lumi_private.can_access(p_id integer) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.subscriptions s
    join public.plans pl on pl.id = s.plan
    join public.instances i on i.id = s.instance and i.product = pl.product
    join public.products p on p.id = pl.product
    join public.profiles c on c.id = s.customer
    where s.id = p_id and s.status = 'active'
      and s.start_date <= (now() at time zone 'Asia/Yangon')::date
      and s.end_date >= (now() at time zone 'Asia/Yangon')::date
      and pl.is_active and p.is_active and i.is_active and c.is_active
  )
$$;

create or replace function lumi_private.is_trial(p_plan public.plans) returns boolean
language sql immutable set search_path = '' as $$
  select p_plan.price = 0 and lower(p_plan.name) like '%trial%'
$$;

create or replace function lumi_private.last_service_day(p_start date, p_plan public.plans) returns date
language sql immutable set search_path = '' as $$
  select case
    when lumi_private.is_trial(p_plan) then p_start + 59
    when p_plan.billing_cycle = 'annual' then (p_start + interval '1 year')::date - 1
    else (p_start + interval '1 month')::date - 1
  end
$$;

create or replace function lumi_private.fill_subscription_end_date() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.end_date is null then
    select lumi_private.last_service_day(new.start_date, pl) into new.end_date
    from public.plans pl where pl.id = new.plan;
  end if;
  return new;
end;
$$;

create trigger subscription_end_date before insert or update of end_date on public.subscriptions
for each row execute function lumi_private.fill_subscription_end_date();

create function public.lumi_subscriptions() returns table (
  id integer, customer uuid, customer_name text, plan integer, plan_name text, price numeric,
  product_name text, product_slug text, instance integer, instance_name text, status text,
  start_date date, end_date date, can_access boolean,
  workspace_label text, instance_description text, server_url text,
  billing_cycle text, is_trial boolean
)
language sql stable security definer set search_path = '' as $$
  select s.id, s.customer, c.company_name, pl.id, pl.name, pl.price, p.name, p.slug, i.id, i.name,
         s.status, s.start_date, s.end_date, access.allowed, s.workspace_label,
         i.description, case when access.allowed then i.server_url end,
         pl.billing_cycle, lumi_private.is_trial(pl)
  from public.subscriptions s
  join public.profiles c on c.id = s.customer
  join public.plans pl on pl.id = s.plan
  join public.products p on p.id = pl.product
  join public.instances i on i.id = s.instance
  cross join lateral (select lumi_private.can_access(s.id) as allowed) access
  where (select lumi_private.is_admin()) or ((select lumi_private.is_customer()) and s.customer = (select auth.uid()))
  order by s.id desc
$$;

create function public.lumi_requests() returns table (
  id integer, customer_name text, plan integer, plan_name text, product_name text,
  message text, status text, created_at timestamptz,
  subscription integer, previous_plan_name text, workspace_name text,
  billing_cycle text, previous_billing_cycle text, is_trial boolean, previous_is_trial boolean
)
language sql stable security definer set search_path = '' as $$
  select r.id, c.company_name, pl.id, pl.name, p.name, r.message, r.status, r.created_at,
         r.subscription, previous.name, coalesce(nullif(s.workspace_label, ''), i.name),
         pl.billing_cycle, previous.billing_cycle, lumi_private.is_trial(pl),
         case when previous.id is not null then lumi_private.is_trial(previous) end
  from public.subscription_requests r
  join public.profiles c on c.id = r.customer
  join public.plans pl on pl.id = r.plan
  join public.products p on p.id = pl.product
  left join public.plans previous on previous.id = r.previous_plan
  left join public.subscriptions s on s.id = r.subscription
  left join public.instances i on i.id = s.instance
  where (select lumi_private.is_admin()) or ((select lumi_private.is_customer()) and r.customer = (select auth.uid()))
  order by r.id desc
$$;

create function public.lumi_update_profile(p_name text, p_company text, p_phone text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not lumi_private.is_customer() then raise insufficient_privilege; end if;
  if trim(coalesce(p_name, '')) = '' or trim(coalesce(p_company, '')) = '' then
    raise exception 'Name and company are required.' using errcode = '22023';
  end if;
  update public.profiles set name = trim(p_name), company_name = trim(p_company), phone = trim(coalesce(p_phone, ''))
    where id = auth.uid();
end;
$$;

create function public.lumi_update_profile(p_name text, p_company text, p_phone text, p_details jsonb)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.lumi_update_profile(p_name, p_company, p_phone);
  update public.profiles set
    company_industry = coalesce(trim(p_details->>'company_industry'), company_industry),
    company_website = coalesce(trim(p_details->>'company_website'), company_website),
    company_size = coalesce(trim(p_details->>'company_size'), company_size),
    company_address = coalesce(trim(p_details->>'company_address'), company_address),
    company_city = coalesce(trim(p_details->>'company_city'), company_city),
    company_country = coalesce(trim(p_details->>'company_country'), company_country)
  where id = auth.uid();
end;
$$;

create function public.lumi_submit_request(p_plan integer, p_message text) returns integer
language plpgsql security definer set search_path = '' as $$
declare request_id integer;
begin
  if not lumi_private.is_customer() then raise insufficient_privilege; end if;
  if not exists (select 1 from public.plans pl join public.products p on p.id = pl.product
    where pl.id = p_plan and pl.is_active and p.is_active) then
    raise exception 'This plan is unavailable.' using errcode = '22023';
  end if;
  insert into public.subscription_requests (customer, plan, message)
    values (auth.uid(), p_plan, coalesce(p_message, '')) returning id into request_id;
  insert into public.activity (account, action) values (auth.uid(), 'Requested an ERP subscription');
  return request_id;
exception when unique_violation then
  raise exception 'You already have a pending request for this plan.' using errcode = '23505';
end;
$$;

create function lumi_private.plan_change_target(p_subscription public.subscriptions, p_plan integer)
returns public.plans language plpgsql set search_path = '' as $$
declare selected_plan public.plans%rowtype;
begin
  if p_subscription.status = 'cancelled' then
    raise exception 'Cancelled subscriptions cannot change plans.' using errcode = '23505';
  end if;
  if p_plan = p_subscription.plan then
    raise exception 'Choose a different plan.' using errcode = '22023';
  end if;
  select pl.* into selected_plan
  from public.plans pl
  join public.products product on product.id = pl.product
  join public.instances instance on instance.product = product.id
  join public.profiles customer on customer.id = p_subscription.customer
  where instance.id = p_subscription.instance and pl.id = p_plan
    and pl.is_active and product.is_active and instance.is_active and customer.is_active and customer.role = 'customer'
  for share of pl, product, instance, customer;
  if not found then
    raise exception 'The selected plan or ERP instance is unavailable.' using errcode = '22023';
  end if;
  if lumi_private.is_trial(selected_plan) then
    raise exception 'Choose a regular plan for this subscription.' using errcode = '22023';
  end if;
  return selected_plan;
end;
$$;

create function public.lumi_submit_plan_change(p_subscription integer, p_expected_plan integer, p_plan integer, p_message text)
returns integer language plpgsql security definer set search_path = '' as $$
declare
  current_subscription public.subscriptions%rowtype;
  selected_plan public.plans%rowtype;
  request_id integer;
begin
  if not lumi_private.is_customer() then raise insufficient_privilege; end if;
  select * into current_subscription from public.subscriptions
    where id = p_subscription and customer = (select auth.uid()) for update;
  if not found then raise no_data_found; end if;
  if current_subscription.plan is distinct from p_expected_plan then
    raise exception 'This subscription plan has changed. Reload checkout to review the current plan.' using errcode = '23505';
  end if;
  if exists (select 1 from public.subscription_requests where subscription = p_subscription and status = 'pending') then
    raise exception 'This subscription already has a pending plan change request.' using errcode = '23505';
  end if;
  selected_plan := lumi_private.plan_change_target(current_subscription, p_plan);
  insert into public.subscription_requests (customer, plan, message, subscription, previous_plan)
    values (current_subscription.customer, selected_plan.id, coalesce(p_message, ''), current_subscription.id, current_subscription.plan)
    returning id into request_id;
  insert into public.activity (account, action, target)
    values (current_subscription.customer, 'Requested an ERP plan change', selected_plan.name);
  return request_id;
exception when unique_violation then
  raise exception 'This subscription already has a pending plan change request.' using errcode = '23505';
end;
$$;

create function public.lumi_review_request(p_id integer, p_instance integer, p_approve boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare pending public.subscription_requests%rowtype;
begin
  if not lumi_private.is_admin() then raise insufficient_privilege; end if;
  select * into pending from public.subscription_requests where id = p_id for update;
  if not found or pending.status <> 'pending' then
    raise exception 'This request is no longer pending.' using errcode = '23505';
  end if;
  if p_approve then
    if not exists (
      select 1 from public.plans pl
      join public.products p on p.id = pl.product
      join public.instances i on i.product = pl.product
      join public.profiles c on c.id = pending.customer
      where pl.id = pending.plan and i.id = p_instance
        and pl.is_active and p.is_active and i.is_active and c.is_active
    ) then raise exception 'Select an active instance for the requested product.' using errcode = '22023'; end if;
    insert into public.subscriptions (customer, plan, instance, source_request)
      values (pending.customer, pending.plan, p_instance, pending.id);
  end if;
  update public.subscription_requests set status = case when p_approve then 'approved' else 'rejected' end,
    reviewed_at = now() where id = pending.id;
  insert into public.activity (account, action)
    values (pending.customer, case when p_approve then 'Subscription request approved' else 'Subscription request rejected' end);
end;
$$;

create or replace function public.lumi_review_request(p_id integer, p_instance integer, p_approve boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  pending public.subscription_requests%rowtype;
  current_subscription public.subscriptions%rowtype;
  selected_plan public.plans%rowtype;
  today date := (now() at time zone 'Asia/Yangon')::date;
  event_label text;
begin
  if not lumi_private.is_admin() then raise insufficient_privilege; end if;
  select * into pending from public.subscription_requests where id = p_id for update;
  if not found or pending.status <> 'pending' then
    raise exception 'This request is no longer pending.' using errcode = '23505';
  end if;

  if pending.subscription is not null then
    if p_approve then
      select * into current_subscription from public.subscriptions
        where id = pending.subscription and customer = pending.customer for update;
      if not found or current_subscription.plan is distinct from pending.previous_plan then
        raise exception 'The subscription has changed since this request was submitted.' using errcode = '23505';
      end if;
      selected_plan := lumi_private.plan_change_target(current_subscription, pending.plan);
      update public.subscriptions set plan = selected_plan.id,
        end_date = greatest(current_subscription.end_date,
          lumi_private.last_service_day(greatest(today, current_subscription.start_date), selected_plan))
        where id = current_subscription.id;
    end if;
    event_label := case when p_approve then 'Plan change request approved' else 'Plan change request rejected' end;
  else
    if p_approve then
      if not exists (
        select 1 from public.plans pl
        join public.products p on p.id = pl.product
        join public.instances i on i.product = pl.product
        join public.profiles c on c.id = pending.customer
        where pl.id = pending.plan and i.id = p_instance
          and pl.is_active and p.is_active and i.is_active and c.is_active
      ) then raise exception 'Select an active instance for the requested product.' using errcode = '22023'; end if;
      insert into public.subscriptions (customer, plan, instance, source_request)
        values (pending.customer, pending.plan, p_instance, pending.id);
    end if;
    event_label := case when p_approve then 'Subscription request approved' else 'Subscription request rejected' end;
  end if;

  update public.subscription_requests set status = case when p_approve then 'approved' else 'rejected' end,
    reviewed_at = now() where id = pending.id;
  insert into public.activity (account, action) values (pending.customer, event_label);
end;
$$;

create function lumi_private.check_subscription_product() returns trigger
language plpgsql set search_path = '' as $$
begin
  if not exists (select 1 from public.plans pl join public.instances i on i.product = pl.product
      where pl.id = new.plan and i.id = new.instance) then
    raise exception 'The plan and instance must belong to the same product.' using errcode = '22023';
  end if;
  return new;
end;
$$;
create trigger subscription_product before insert or update of plan, instance on public.subscriptions
for each row execute function lumi_private.check_subscription_product();

create function lumi_private.lock_parent_product() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.product <> old.product and exists (
    select 1 from public.subscriptions where
      (tg_table_name = 'plans' and plan = old.id) or (tg_table_name = 'instances' and instance = old.id)
  ) then raise exception 'An assigned record cannot be moved to another product.' using errcode = '22023'; end if;
  return new;
end;
$$;
create trigger plan_product before update of product on public.plans
for each row execute function lumi_private.lock_parent_product();
create trigger instance_product before update of product on public.instances
for each row execute function lumi_private.lock_parent_product();

create function public.lumi_change_subscription(p_id integer, p_action text) returns void
language plpgsql security definer set search_path = '' as $$
declare previous text;
declare next_status text;
begin
  if not lumi_private.is_customer() then raise insufficient_privilege; end if;
  select status into previous from public.subscriptions where id = p_id and customer = auth.uid() for update;
  if not found then raise no_data_found; end if;
  next_status := case
    when p_action = 'pause' and previous = 'active' then 'paused'
    when p_action = 'resume' and previous = 'paused' then 'active'
    when p_action = 'cancel' and previous in ('active','paused') then 'cancelled'
  end;
  if next_status is null then raise exception 'This status change is unavailable.' using errcode = '23505'; end if;
  update public.subscriptions set status = next_status where id = p_id;
  insert into public.activity (account, action) values (auth.uid(), 'Subscription status: ' || next_status);
end;
$$;

create function public.lumi_service(p_id integer, p_action text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare service jsonb;
begin
  if not lumi_private.is_customer() then raise insufficient_privilege; end if;
  if not lumi_private.owns_subscription(p_id) then raise no_data_found; end if;
  if not lumi_private.can_access(p_id) then raise exception 'An active subscription is required.' using errcode = '42501'; end if;
  if p_action not in ('launch','open','bundle','export') then raise exception 'Unknown action.' using errcode = '22023'; end if;
  select jsonb_build_object('product', p.name, 'slug', p.slug,
    'plan', pl.name, 'instance', i.name, 'start_date', s.start_date, 'end_date', s.end_date)
  into service from public.subscriptions s
  join public.instances i on i.id = s.instance join public.plans pl on pl.id = s.plan join public.products p on p.id = pl.product
  where s.id = p_id;
  insert into public.activity (account, action, target) values (auth.uid(),
    case p_action
      when 'bundle' then 'Downloaded the sample access bundle'
      when 'export' then 'Exported subscription record'
      else 'Viewed assigned ERP service'
    end,
    service->>'product');
  return service;
end;
$$;

create function public.lumi_update_workspace_label(p_id integer, p_label text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not lumi_private.is_customer() then raise insufficient_privilege; end if;
  update public.subscriptions
  set workspace_label = trim(coalesce(p_label, ''))
  where id = p_id and customer = (select auth.uid());
  if not found then raise no_data_found; end if;
end;
$$;

create or replace function public.lumi_update_subscription_term(
  p_id integer, p_expected_plan integer, p_expected_end_date date, p_plan integer, p_months integer
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  subscription public.subscriptions%rowtype;
  selected_plan public.plans%rowtype;
  today date := (now() at time zone 'Asia/Yangon')::date;
  end_on date;
  new_plan integer;
  event_label text;
begin
  if not lumi_private.is_customer() then raise insufficient_privilege; end if;
  select * into subscription from public.subscriptions
  where id = p_id and customer = (select auth.uid()) for update;
  if not found then raise no_data_found; end if;
  if subscription.plan is distinct from p_expected_plan
    or subscription.end_date is distinct from p_expected_end_date then
    raise exception 'This subscription has changed. Refresh before making another change.' using errcode = '23505';
  end if;
  if subscription.status = 'cancelled' then
    raise exception 'Cancelled subscriptions cannot be changed.' using errcode = '23505';
  end if;
  if (p_plan is null) = (p_months is null) or p_plan = subscription.plan then
    raise exception 'Choose a different plan or an extension period.' using errcode = '22023';
  end if;

  select pl.* into selected_plan
  from public.plans pl
  join public.products product on product.id = pl.product
  join public.instances instance on instance.product = product.id
  where instance.id = subscription.instance and pl.id = coalesce(p_plan, subscription.plan)
    and pl.is_active and product.is_active and instance.is_active
  for share of pl, product, instance;
  if not found then raise exception 'The selected plan or ERP instance is unavailable.' using errcode = '22023'; end if;
  if lumi_private.is_trial(selected_plan) then
    raise exception 'Choose a regular plan to continue after a trial.' using errcode = '22023';
  end if;

  new_plan := selected_plan.id;
  if p_plan is not null then
    end_on := greatest(subscription.end_date,
      lumi_private.last_service_day(greatest(today, subscription.start_date), selected_plan));
    event_label := 'Changed ERP plan';
  else
    if not (case when selected_plan.billing_cycle = 'annual' then p_months in (12, 24, 36)
                 else p_months between 1 and 12 end) then
      raise exception 'Choose a valid extension for your billing cycle.' using errcode = '22023';
    end if;
    end_on := (greatest(subscription.end_date + 1, today) + make_interval(months => p_months))::date - 1;
    event_label := 'Extended ERP subscription';
  end if;

  update public.subscriptions set plan = new_plan, end_date = end_on where id = p_id;
  insert into public.activity (account, action, target)
    values (auth.uid(), event_label, selected_plan.name);
end;
$$;

-- Plan changes require a separate approval request; this signature only extends a subscription.
create or replace function public.lumi_update_subscription_term(
  p_id integer, p_expected_plan integer, p_expected_end_date date, p_plan integer, p_months integer
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  current_subscription public.subscriptions%rowtype;
  selected_plan public.plans%rowtype;
  today date := (now() at time zone 'Asia/Yangon')::date;
  end_on date;
begin
  if not lumi_private.is_customer() then raise insufficient_privilege; end if;
  if p_plan is not null then
    raise exception 'Submit plan changes through checkout for administrator approval.' using errcode = '22023';
  end if;
  select * into current_subscription from public.subscriptions
    where id = p_id and customer = (select auth.uid()) for update;
  if not found then raise no_data_found; end if;
  if current_subscription.plan is distinct from p_expected_plan
    or current_subscription.end_date is distinct from p_expected_end_date then
    raise exception 'This subscription has changed. Refresh before making another change.' using errcode = '23505';
  end if;
  if current_subscription.status = 'cancelled' then
    raise exception 'Cancelled subscriptions cannot be changed.' using errcode = '23505';
  end if;

  select pl.* into selected_plan
  from public.plans pl
  join public.products product on product.id = pl.product
  join public.instances instance on instance.product = product.id
  where instance.id = current_subscription.instance and pl.id = current_subscription.plan
    and pl.is_active and product.is_active and instance.is_active
  for share of pl, product, instance;
  if not found then raise exception 'The selected plan or ERP instance is unavailable.' using errcode = '22023'; end if;
  if lumi_private.is_trial(selected_plan) then
    raise exception 'Choose a regular plan to continue after a trial.' using errcode = '22023';
  end if;
  if p_months is null or not (case when selected_plan.billing_cycle = 'annual' then p_months in (12, 24, 36)
       else p_months between 1 and 12 end) then
    raise exception 'Choose a valid extension for your billing cycle.' using errcode = '22023';
  end if;
  end_on := (greatest(current_subscription.end_date + 1, today) + make_interval(months => p_months))::date - 1;
  update public.subscriptions set end_date = end_on where id = p_id;
  insert into public.activity (account, action, target)
    values (auth.uid(), 'Extended ERP subscription', selected_plan.name);
end;
$$;

revoke execute on all functions in schema lumi_private from public, anon, authenticated;
grant execute on function lumi_private.is_admin(), lumi_private.is_customer(), lumi_private.owns_subscription(integer) to authenticated;
revoke execute on function public.lumi_subscriptions(), public.lumi_requests(), public.lumi_update_profile(text,text,text),
  public.lumi_update_profile(text,text,text,jsonb),
  public.lumi_submit_request(integer,text), public.lumi_review_request(integer,integer,boolean),
  public.lumi_submit_plan_change(integer,integer,integer,text), public.lumi_post_ticket_message(integer,text),
  public.lumi_change_subscription(integer,text), public.lumi_service(integer,text),
  public.lumi_update_workspace_label(integer,text),
  public.lumi_update_subscription_term(integer,integer,date,integer,integer) from public, anon;
grant execute on function public.lumi_subscriptions(), public.lumi_requests(), public.lumi_update_profile(text,text,text),
  public.lumi_update_profile(text,text,text,jsonb),
  public.lumi_submit_request(integer,text), public.lumi_review_request(integer,integer,boolean),
  public.lumi_submit_plan_change(integer,integer,integer,text), public.lumi_post_ticket_message(integer,text),
  public.lumi_change_subscription(integer,text), public.lumi_service(integer,text),
  public.lumi_update_workspace_label(integer,text),
  public.lumi_update_subscription_term(integer,integer,date,integer,integer) to authenticated;


create or replace function lumi_private.product_editor_document(p_id integer) returns jsonb
language sql stable set search_path = '' as $$
  select to_jsonb(product) || jsonb_build_object(
    'product_translations', coalesce((
      select jsonb_agg(to_jsonb(translation) order by translation.language)
      from public.product_translations translation where translation.product = product.id
    ), '[]'::jsonb),
    'plans', coalesce((
      select jsonb_agg(to_jsonb(plan) order by plan.id)
      from public.plans plan where plan.product = product.id
    ), '[]'::jsonb)
  )
  from public.products product where product.id = p_id
$$;

create or replace function public.lumi_save_product(
  p_id integer, p_product jsonb, p_plans jsonb, p_previous jsonb
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  product_id integer := p_id;
  draft record;
  translations jsonb := p_product->'product_translations';
begin
  if not lumi_private.is_admin() then raise insufficient_privilege; end if;
  if jsonb_typeof(translations) is distinct from 'array' then
    raise exception 'Provide valid product translations.' using errcode = '22023';
  end if;
  if jsonb_typeof(p_plans) is distinct from 'array' then
    raise exception 'Add valid subscription plans.' using errcode = '22023';
  end if;

  if product_id is null then
    insert into public.products (name, slug, category, is_active)
    values (p_product->>'name', p_product->>'slug', p_product->>'category',
      (p_product->>'is_active')::boolean)
    returning id into product_id;
  else
    perform 1 from public.products where id = product_id for update;
    if not found then raise no_data_found; end if;
    perform 1 from public.plans where product = product_id order by id for update;
    perform 1 from public.product_translations where product = product_id order by id for update;
    if lumi_private.product_editor_document(product_id) is distinct from p_previous then
      raise exception 'This product or its plans have changed. Reopen the editor before saving.' using errcode = '40001';
    end if;
    update public.products
    set name = p_product->>'name', slug = p_product->>'slug',
        category = p_product->>'category', is_active = (p_product->>'is_active')::boolean
    where id = product_id;
  end if;

  insert into public.product_translations (product, language, tagline, summary, description)
  select product_id, t.language, t.tagline, t.summary, t.description
  from jsonb_to_recordset(translations)
    as t(language text, tagline text, summary text, description text)
  on conflict (product, language) do update
  set tagline = excluded.tagline, summary = excluded.summary, description = excluded.description;

  for draft in
    select * from jsonb_to_recordset(p_plans)
      as plan(id integer, name text, price numeric, billing_cycle text, is_active boolean)
  loop
    if nullif(btrim(draft.name), '') is null or draft.price is null or draft.price <> trunc(draft.price) then
      raise exception 'Enter a name and whole-number MMK price for each plan.' using errcode = '22023';
    end if;
    if draft.id is null then
      insert into public.plans (product, name, price, billing_cycle, is_active)
      values (product_id, btrim(draft.name), draft.price, draft.billing_cycle, draft.is_active);
    else
      update public.plans
      set name = btrim(draft.name), price = draft.price, billing_cycle = draft.billing_cycle, is_active = draft.is_active
      where id = draft.id and product = product_id;
      if not found then
        raise exception 'A plan does not belong to this product.' using errcode = '22023';
      end if;
    end if;
  end loop;

  return lumi_private.product_editor_document(product_id);
end;
$$;

revoke execute on function lumi_private.product_editor_document(integer) from public, anon, authenticated;
revoke execute on function public.lumi_save_product(integer,jsonb,jsonb,jsonb) from public, anon;
grant execute on function public.lumi_save_product(integer,jsonb,jsonb,jsonb) to authenticated;

notify pgrst, 'reload schema';
commit;

/*
Legacy copy retained temporarily for source history only. It is deliberately disabled:
run seed.sql after this setup script to populate sample data.

select pg_advisory_xact_lock(hashtextextended('lumi-academic-demo-seed', 0));

create temporary table lumi_seed_products on commit drop as
with sample(slug, name, category, tagline_en, tagline_mm, summary_en, summary_mm, description_en, description_mm) as (
  values
    ('lumi-logistic-compass', 'Lumi Logistics Compass', 'Logistics',
     'Follow every delivery from receiving to handover.', 'ကုန်လက်ခံချိန်မှ လက်လွှဲချိန်အထိ ပို့ဆောင်မှုတိုင်းကို စောင့်ကြည့်ပါ။',
     'Connect receiving, inventory and dispatch for Myanmar distributors and transport teams.', 'မြန်မာနိုင်ငံရှိ ဖြန့်ချိရေးနှင့် သယ်ယူပို့ဆောင်ရေးအဖွဲ့များအတွက် ကုန်လက်ခံခြင်း၊ ကုန်စာရင်းနှင့် ပို့ဆောင်ခြင်းတို့ကို ချိတ်ဆက်ပါ။',
     'Record incoming goods, allocate stock to orders and prepare a dispatch list. Supervisors can review late deliveries and confirm that each handover was recorded.', 'ဝင်လာသောကုန်ပစ္စည်းများကို မှတ်တမ်းတင်ပြီး အမှာစာများအတွက် ကုန်ပစ္စည်းခွဲဝေကာ ပို့ဆောင်ရန်စာရင်းကို ပြင်ဆင်ပါ။ ကြီးကြပ်သူများသည် နောက်ကျသောပို့ဆောင်မှုနှင့် လက်လွှဲမှတ်တမ်းများကို စစ်ဆေးနိုင်ပါသည်။'),
    ('warehouse-plus', 'Lumi Warehouse Plus', 'Warehouse',
     'Know what is on hand and where it is stored.', 'လက်ကျန်ပမာဏနှင့် သိုလှောင်နေရာကို သိရှိပါ။',
     'Track stock across branches, record transfers and compare cycle counts with expected balances.', 'ဆိုင်ခွဲများရှိ ကုန်လက်ကျန်ကို စောင့်ကြည့်ပြီး ကုန်ရွှေ့ပြောင်းမှုများကို မှတ်တမ်းတင်ကာ ရေတွက်ရရှိသည့်ပမာဏနှင့် စာရင်းလက်ကျန်ကို တိုက်ဆိုင်စစ်ဆေးပါ။',
     'Set up locations, receive items into labelled bins and record branch transfers. Use cycle counts to investigate discrepancies before approving stock adjustments.', 'သိုလှောင်နေရာများကို သတ်မှတ်ပြီး အမှတ်အသားပါသောနေရာများတွင် ကုန်လက်ခံပါ။ ဆိုင်ခွဲကြား ရွှေ့ပြောင်းမှုများကို မှတ်တမ်းတင်ပြီး လက်ကျန်ပြင်ဆင်ချက်မပြုမီ ကွာဟချက်ကို စစ်ဆေးပါ။'),
    ('fleet-tracking', 'Lumi Fleet Tracking', 'Fleet',
     'Plan routes and give every trip a clear owner.', 'ခရီးစဉ်များကို စီစဉ်ပြီး တာဝန်ခံကို သတ်မှတ်ပါ။',
     'Assign vehicles and drivers, record trip milestones and follow up on overdue maintenance.', 'ယာဉ်နှင့် ယာဉ်မောင်းများကို တာဝန်ပေးပါ။ ခရီးစဉ်အခြေအနေများကို မှတ်တမ်းတင်ပြီး နောက်ကျနေသော ပြုပြင်ထိန်းသိမ်းမှုများကို စစ်ဆေးပါ။',
     'Build a daily trip sheet and record departure, arrival and delivery exceptions. Review mileage and service dates before assigning a vehicle to the next trip.', 'နေ့စဉ်ခရီးစဉ်စာရင်းကို ပြင်ဆင်ပြီး ထွက်ခွာချိန်၊ ရောက်ရှိချိန်နှင့် ပို့ဆောင်မှုအခက်အခဲများကို မှတ်တမ်းတင်ပါ။ နောက်ခရီးစဉ်အတွက် ယာဉ်မသတ်မှတ်မီ ခရီးအကွာအဝေးနှင့် ပြုပြင်ထိန်းသိမ်းမည့်ရက်ကို စစ်ဆေးပါ။'),
    ('hr-payroll', 'Lumi HR & Payroll', 'Human Resources',
     'Bring attendance, leave and pay review together.', 'တက်ရောက်မှု၊ ခွင့်နှင့် လစာစစ်ဆေးမှုတို့ကို တစ်နေရာတည်းတွင် စီမံပါ။',
     'Organize staff records and attendance, then prepare a monthly payroll review in MMK.', 'ဝန်ထမ်းမှတ်တမ်းနှင့် တက်ရောက်မှုစာရင်းများကို စီမံပြီး မြန်မာကျပ်ဖြင့် လစဉ်လစာစာရင်းကို ပြင်ဆင်ပါ။',
     'Maintain employee and department records, review leave and attendance exceptions, and check a draft payroll summary before the finance team receives it.', 'ဝန်ထမ်းနှင့် ဌာနမှတ်တမ်းများကို ထိန်းသိမ်းပါ။ ခွင့်နှင့် တက်ရောက်မှုဆိုင်ရာ ကွာဟချက်များကို စစ်ဆေးပြီး ဘဏ္ဍာရေးအဖွဲ့ထံ မပို့မီ လစာမူကြမ်းကို ပြန်လည်စစ်ဆေးပါ။'),
    ('financial-suite', 'Lumi Financial Suite', 'Finance',
     'Connect invoices, payments and period-end reports.', 'ငွေတောင်းခံလွှာ၊ ငွေပေးချေမှုနှင့် စာရင်းပိတ်အစီရင်ခံစာများကို ချိတ်ဆက်ပါ။',
     'Record sales and supplier bills in MMK, track outstanding balances and review month-end reports.', 'ရောင်းချမှုနှင့် ပေးသွင်းသူငွေတောင်းခံလွှာများကို မြန်မာကျပ်ဖြင့် မှတ်တမ်းတင်ပြီး ကျန်ငွေနှင့် လကုန်အစီရင်ခံစာများကို စစ်ဆေးပါ။',
     'Create invoices and record receipts, match supplier bills to payments, and compare open balances with the underlying records at month-end.', 'ငွေတောင်းခံလွှာများကို ဖန်တီးပြီး ငွေလက်ခံမှုကို မှတ်တမ်းတင်ပါ။ ပေးသွင်းသူငွေတောင်းခံလွှာများနှင့် ပေးချေမှုများကို တိုက်ဆိုင်စစ်ဆေးပြီး လကုန်တွင် ကျန်ငွေများကို မူရင်းမှတ်တမ်းနှင့် နှိုင်းယှဉ်ပါ။')
)
select * from sample;

insert into public.products (slug, name, category)
select slug, name, category from pg_temp.lumi_seed_products
on conflict (slug) do nothing;

insert into public.product_translations (product, language, tagline, summary, description)
select product.id, t.language, t.tagline, t.summary, t.description
from pg_temp.lumi_seed_products sample
join public.products product on product.slug = sample.slug
cross join lateral (values
  ('en', sample.tagline_en, sample.summary_en, sample.description_en),
  ('mm', sample.tagline_mm, sample.summary_mm, sample.description_mm)
) as t(language, tagline, summary, description)
on conflict (product, language) do nothing;

with rates(product_slug, starter, business, business_annual) as (
  values
    ('lumi-logistic-compass', 45000, 90000, 960000),
    ('warehouse-plus',       40000, 80000, 840000),
    ('fleet-tracking',       35000, 70000, 720000),
    ('hr-payroll',           30000, 65000, 660000),
    ('financial-suite',      50000, 95000, 990000)
)
insert into public.plans (product, name, price, billing_cycle)
select p.id, offer.name, offer.price, offer.cycle
from rates r join public.products p on p.slug = r.product_slug
cross join lateral (values
  ('Free Trial', 0, 'monthly'),
  ('Starter', r.starter, 'monthly'),
  ('Business', r.business, 'monthly'),
  ('Business', r.business_annual, 'annual')
) as offer(name, price, cycle)
where not exists (
  select 1 from public.plans old
  where old.product = p.id and old.name = offer.name and old.billing_cycle = offer.cycle
);

with destinations(product_slug, name, code) as (
  values
    ('lumi-logistic-compass', 'Lumi Logistics Workspace', 'logistics-demo'),
    ('warehouse-plus', 'Lumi Warehouse Workspace', 'warehouse-demo'),
    ('fleet-tracking', 'Lumi Fleet Workspace', 'fleet-demo'),
    ('hr-payroll', 'Lumi HR & Payroll Workspace', 'hr-demo'),
    ('financial-suite', 'Lumi Finance Workspace', 'finance-demo')
)
insert into public.instances (product, name, code, description)
select p.id, d.name, d.code, 'Workspace assigned to customers subscribed to ' || p.name || '.'
from destinations d join public.products p on p.slug = d.product_slug
on conflict (code) do nothing;

-- Catalogue-specific English and Myanmar editorial content.
create temporary table lumi_seed_posts on commit drop as
with posts(kind, slug, product_slug, title_en, excerpt_en, body_en, title_mm, excerpt_mm, body_mm, published, age_days) as (
  values
    ('insight', 'choosing-your-first-erp', null,
     'Choosing your first ERP service', 'Start with one workflow your team wants to improve.',
     $body$Ask the people who do the work to list the information they enter more than once. Pick one task, such as receiving goods or recording payments, and write down how long it takes today.

Compare that task with the product details and guides. Request a trial and rehearse the workflow with sample records. Measure the time and errors again before choosing a paid plan.$body$,
     'မိမိလုပ်ငန်းအတွက် ERP ရွေးချယ်ခြင်း', 'တိုးတက်စေလိုသော လုပ်ငန်းစဉ်တစ်ခုမှ စတင်ပါ။',
     $body$ထပ်ခါထပ်ခါ ဖြည့်သွင်းနေရသော အချက်အလက်များကို ဝန်ထမ်းများနှင့်အတူ စာရင်းပြုစုပါ။ ကုန်လက်ခံခြင်း သို့မဟုတ် ငွေလက်ခံမှုကဲ့သို့ လုပ်ငန်းတစ်ခုကို ရွေးပြီး လက်ရှိကြာချိန်ကို မှတ်တမ်းတင်ပါ။

ERP လုပ်ဆောင်ချက်များကို နှိုင်းယှဉ်ပြီး နမူနာအချက်အလက်ဖြင့် စမ်းသပ်ပါ။ အခပေးအစီအစဉ် မရွေးချယ်မီ ရရှိလာသည့် ရလဒ်ကို တိုင်းတာပါ။$body$, true, 18),
    ('insight', 'getting-started', null,
     'Getting started with Lumi', 'Create an account, request a plan and open your assigned service.',
     $body$1. Register for a Lumi account with your email and password.

2. Open Features, choose an ERP product and request its Free Trial or a paid plan. The request appears in the customer portal while a Lumi administrator reviews it.

3. After approval, open My ERP services and choose the assigned service. Use the support tab if you need help finding the service or understanding the request status.$body$,
     'Lumi ကို စတင်အသုံးပြုခြင်း', 'အကောင့်ဖွင့်ပြီး အစီအစဉ်တောင်းဆိုကာ သတ်မှတ်ပေးထားသော ERP ကို ဖွင့်ပါ။',
     $body$၁။ အီးမေးလ်နှင့် စကားဝှက်ဖြင့် Lumi အကောင့်ဖွင့်ပါ။

၂။ ERP ထုတ်ကုန်တစ်ခုကို ရွေးပြီး အခမဲ့စမ်းသပ်မှု သို့မဟုတ် အခပေးအစီအစဉ်ကို တောင်းဆိုပါ။ စီမံသူ စစ်ဆေးနေစဉ် တောင်းဆိုမှုအခြေအနေကို ဖောက်သည်ပေါ်တယ်တွင် ကြည့်နိုင်ပါသည်။

၃။ အတည်ပြုပြီးပါက မိမိ ERP ဝန်ဆောင်မှုများမှ သတ်မှတ်ပေးထားသော ဝန်ဆောင်မှုကို ဖွင့်ပါ။ အကူအညီလိုလျှင် ပံ့ပိုးမှုတောင်းဆိုနိုင်ပါသည်။$body$, true, 16),
    ('insight', 'dispatch-handover-checklist', null,
     'A checklist for dispatch handovers', 'Give the warehouse and driver the same list of orders before departure.',
     $body$Prepare one dispatch list with order references, quantities and destinations. At the loading area, reconcile that list with the packed goods and flag any short shipment before departure.

At handover, record the time, the person receiving the shipment and any exceptions. Review incomplete handovers the following morning.$body$,
     'ကုန်ပို့ဆောင်မှု လက်လွှဲစစ်ဆေးစာရင်း', 'ကားမထွက်မီ ဂိုဒေါင်အဖွဲ့နှင့် ယာဉ်မောင်းကို အမှာစာတစ်မျိုးတည်း ပေးပါ။',
     $body$ပို့ဆောင်မှုစာရင်းတွင် အမှာစာနံပါတ်၊ အရေအတွက်နှင့် ခရီးဆုံးနေရာကို ထည့်ပါ။ ကုန်တင်ချိန်တွင် ထုပ်ပိုးထားသော ပစ္စည်းနှင့် တိုက်ဆိုင်စစ်ဆေးပြီး မပြည့်စုံမှုများကို မှတ်သားပါ။

လက်လွှဲချိန်၊ လက်ခံသူနှင့် ပုံမှန်မဟုတ်သောအချက်များကို မှတ်တမ်းတင်ပါ။ နောက်နေ့မနက်တွင် မပြီးသေးသော လက်လွှဲမှုများကို ပြန်စစ်ပါ။$body$, true, 12),
    ('manual', 'logistics-record-a-dispatch', 'lumi-logistic-compass',
     'Prepare a sample dispatch', 'Use one fictional order to connect receiving, inventory and dispatch.',
     $body$1. Record receipt of 20 boxes of a sample item and verify the available stock.

2. Reserve 6 boxes for a fictional customer order. Add the order to a dispatch list with a destination and vehicle reference.

3. Record the handover and verify that the remaining stock is 14 boxes. If the total differs, check the receipt and dispatch quantities before adjusting stock.$body$,
     'နမူနာကုန်ပို့ဆောင်မှု ပြင်ဆင်ခြင်း', 'နမူနာအမှာစာတစ်ခုဖြင့် ကုန်လက်ခံခြင်း၊ ကုန်စာရင်းနှင့် ပို့ဆောင်ခြင်းကို လေ့လာပါ။',
     $body$၁။ နမူနာပစ္စည်း သေတ္တာ ၂၀ လက်ခံရရှိကြောင်း မှတ်တမ်းတင်ပြီး ကုန်လက်ကျန်ကို စစ်ဆေးပါ။

၂။ နမူနာအမှာစာအတွက် သေတ္တာ ၆ လုံး သီးသန့်ထားပြီး ပို့ရန်နေရာနှင့် ယာဉ်အမှတ်ကို ထည့်ပါ။

၃။ လက်လွှဲမှုကို မှတ်တမ်းတင်ပြီး သေတ္တာ ၁၄ လုံး ကျန်ကြောင်း စစ်ဆေးပါ။$body$, true, 9),
    ('insight', 'cycle-counts-for-small-warehouses', null,
     'Cycle counts for a small warehouse', 'Count a small selection of stock every week to catch discrepancies sooner.',
     $body$Start with fast-moving items or bins that regularly show unexplained shortages. Count each chosen bin when movements can be paused, then compare the result with the recorded balance.

Before adjusting stock, look for unposted receipts, incomplete transfers or a misplaced carton. Record the reason so repeated discrepancies can be investigated.$body$,
     'ဂိုဒေါင်ငယ်အတွက် အလှည့်ကျ ကုန်ရေတွက်ခြင်း', 'ကွာဟချက်ကို စောစီးစွာ သိနိုင်ရန် အပတ်စဉ် ပစ္စည်းအနည်းငယ်ကို ရေတွက်ပါ။',
     $body$ရောင်းအားကောင်းသော ပစ္စည်း သို့မဟုတ် ကုန်လျော့နည်းမှု မကြာခဏဖြစ်သော နေရာမှ စတင်ပါ။ ကုန်ရွှေ့ပြောင်းမှု ခဏရပ်ချိန်တွင် ရေတွက်ပြီး စာရင်းလက်ကျန်နှင့် နှိုင်းယှဉ်ပါ။

လက်ကျန်မပြင်မီ မသွင်းရသေးသော အဝင်စာရင်း၊ မပြီးသေးသော ရွှေ့ပြောင်းမှုနှင့် နေရာလွဲနေသော ပစ္စည်းများကို စစ်ဆေးပါ။$body$, true, 11),
    ('manual', 'warehouse-transfer-between-branches', 'warehouse-plus',
     'Transfer stock between two branches', 'Follow a transfer from the sending branch to the receiving branch.',
     $body$1. Select the sending and receiving locations. Enter the item and a quantity of 10 cartons.

2. Record dispatch at the sending location. Leave the transfer open while the stock is in transit.

3. At the receiving location, count the cartons and complete the transfer. Record any difference before verifying both branch balances.$body$,
     'ဆိုင်ခွဲများကြား ကုန်ပစ္စည်း ရွှေ့ပြောင်းခြင်း', 'ပို့သည့်ဆိုင်ခွဲမှ လက်ခံသည့်ဆိုင်ခွဲအထိ ကုန်ရွှေ့ပြောင်းမှုကို လေ့လာပါ။',
     $body$၁။ ပို့သည့်နေရာနှင့် လက်ခံသည့်နေရာကို ရွေးပြီး ပစ္စည်းအမျိုးအစားနှင့် သေတ္တာ ၁၀ လုံးကို ထည့်ပါ။

၂။ ပို့သည့်နေရာမှ ကုန်ထုတ်ပို့မှုကို မှတ်တမ်းတင်ပါ။ လမ်းတွင်ရှိနေစဉ် ရွှေ့ပြောင်းမှုကို မပိတ်ပါနှင့်။

၃။ လက်ခံသည့်နေရာတွင် ပစ္စည်းရေတွက်ပြီး ရွှေ့ပြောင်းမှုကို အပြီးသတ်ပါ။ ကွာဟချက်ရှိပါက မှတ်တမ်းတင်ပါ။$body$, true, 8),
    ('insight', 'daily-fleet-trip-review', null,
     'What to check in a daily fleet review', 'Make delays and vehicle availability visible before planning tomorrow.',
     $body$Check planned trips against actual departures and arrivals. Group late trips by cause, such as loading delay, customer availability or a vehicle issue.

Before assigning tomorrow’s routes, review unavailable vehicles and upcoming service dates. Flag recurring conflicts for the dispatcher instead of reshuffling them every morning.$body$,
     'နေ့စဉ် ယာဉ်ခရီးစဉ် စစ်ဆေးခြင်း', 'နောက်နေ့ခရီးစဉ် မစီစဉ်မီ နောက်ကျမှုနှင့် ယာဉ်အသုံးပြုနိုင်မှုကို စစ်ဆေးပါ။',
     $body$စီစဉ်ထားသော ခရီးစဉ်များကို အမှန်တကယ် ထွက်ခွာချိန်နှင့် ရောက်ရှိချိန်တို့နှင့် နှိုင်းယှဉ်ပါ။ နောက်ကျမှုများကို အကြောင်းရင်းအလိုက် ခွဲခြားပါ။

နောက်နေ့ ယာဉ်များမသတ်မှတ်မီ အသုံးမပြုနိုင်သော ယာဉ်များနှင့် ပြုပြင်ထိန်းသိမ်းရမည့်ရက်များကို စစ်ဆေးပါ။$body$, true, 10),
    ('manual', 'fleet-plan-and-close-a-trip', 'fleet-tracking',
     'Plan and close a sample trip', 'Assign a vehicle and driver, then record the trip outcome.',
     $body$1. Create a sample trip with a departure date, destination, vehicle and driver.

2. Record actual departure and arrival. If a stop is skipped, add an exception for the dispatcher.

3. Enter ending mileage, close the trip and check whether the vehicle is due for maintenance.$body$,
     'နမူနာခရီးစဉ် စီစဉ်ပြီး အပြီးသတ်ခြင်း', 'ယာဉ်နှင့် ယာဉ်မောင်း သတ်မှတ်ပြီး ခရီးစဉ်ရလဒ်ကို မှတ်တမ်းတင်ပါ။',
     $body$၁။ ထွက်ခွာမည့်ရက်၊ ခရီးဆုံးနေရာ၊ ယာဉ်နှင့် ယာဉ်မောင်းပါသော နမူနာခရီးစဉ်တစ်ခု ဖန်တီးပါ။

၂။ အမှန်တကယ် ထွက်ခွာချိန်နှင့် ရောက်ရှိချိန်ကို မှတ်တမ်းတင်ပါ။ ရပ်နားရန်နေရာတစ်ခု ကျော်သွားပါက မှတ်ချက်ထည့်ပါ။

၃။ ခရီးဆုံး ယာဉ်မိုင်ကို ထည့်ပြီး ခရီးစဉ်ကို အပြီးသတ်ပါ။$body$, true, 7),
    ('insight', 'attendance-before-payroll', null,
     'Review attendance before preparing payroll', 'Resolve attendance exceptions and document approvals before the pay review.',
     $body$Ask supervisors to review missing check-ins and confirm leave before the payroll cutoff. Check that any attendance corrections refer to the right date and employee record.

Compare the draft payroll summary with the approved attendance report. Review unexplained changes with the relevant supervisor before handing the summary to finance.$body$,
     'လစာစာရင်းမပြင်ဆင်မီ တက်ရောက်မှု စစ်ဆေးခြင်း', 'လစာစာရင်းမစစ်မီ တက်ရောက်မှု ကွာဟချက်နှင့် အတည်ပြုချက်များကို စစ်ဆေးပါ။',
     $body$လစာစာရင်းပိတ်ရက်မတိုင်မီ ပျောက်နေသော တက်ရောက်မှုမှတ်တမ်းနှင့် ခွင့်များကို ကြီးကြပ်သူ စစ်ဆေးပါစေ။ ပြင်ဆင်ချက်တိုင်းတွင် ရက်စွဲနှင့် ဝန်ထမ်းမှန်ကန်ကြောင်း စစ်ဆေးပါ။

လစာမူကြမ်းကို အတည်ပြုထားသော တက်ရောက်မှုစာရင်းနှင့် နှိုင်းယှဉ်ပြီး ကွာဟချက်များကို ပြန်လည်စစ်ဆေးပါ။$body$, true, 6),
    ('manual', 'hr-prepare-a-payroll-review', 'hr-payroll',
     'Prepare a sample payroll review', 'Use fictional employee records to rehearse the monthly review.',
     $body$1. Add two sample employees and assign them to departments.

2. Enter sample attendance and one approved leave record. Resolve any missing dates before generating the draft summary.

3. Review the MMK totals and mark the draft ready for a second reviewer. Use fictional names and figures when testing this process.$body$,
     'နမူနာလစာစာရင်း ပြင်ဆင်ခြင်း', 'နမူနာဝန်ထမ်းမှတ်တမ်းများဖြင့် လစဉ်လစာ စစ်ဆေးပုံကို လေ့လာပါ။',
     $body$၁။ နမူနာဝန်ထမ်းနှစ်ဦးကို ထည့်ပြီး သက်ဆိုင်ရာဌာနများ သတ်မှတ်ပါ။

၂။ နမူနာတက်ရောက်မှုနှင့် အတည်ပြုပြီးသော ခွင့်တစ်ရက်ကို ထည့်ပါ။ လိုအပ်သောရက်စွဲများကို စစ်ပြီး မူကြမ်းထုတ်ပါ။

၃။ မြန်မာကျပ်ဖြင့် စုစုပေါင်းကို စစ်ဆေးပြီး ဒုတိယစစ်ဆေးသူထံ ပေးပို့ရန် ပြင်ဆင်ပါ။$body$, true, 5),
    ('insight', 'month-end-invoice-review', null,
     'Check open invoices before month-end', 'Identify missing receipts and overdue balances while there is time to follow up.',
     $body$Run an open-invoice list and group it by customer and due date. For each large or unusual balance, check whether there is a receipt awaiting entry or a partial payment to apply.

Compare the remaining total with the customer balances in your report and document any items the next reporting period needs to carry forward.$body$,
     'လကုန်မတိုင်မီ ကျန်ရှိသော ငွေတောင်းခံလွှာများ စစ်ဆေးခြင်း', 'ငွေလက်ခံမှတ်တမ်း လိုအပ်မှုနှင့် သတ်မှတ်ရက်ကျော်သွားသော ကျန်ငွေကို စောစီးစွာ သိရှိပါ။',
     $body$ငွေမရှင်းရသေးသော စာရင်းကို ဖောက်သည်နှင့် ပေးရန်ရက်အလိုက် ခွဲပါ။ ပမာဏများသော ကျန်ငွေများတွင် မထည့်ရသေးသော ငွေလက်ခံမှတ်တမ်း သို့မဟုတ် တစ်စိတ်တစ်ပိုင်းပေးချေမှု ရှိမရှိ စစ်ဆေးပါ။

ကျန်ငွေစုစုပေါင်းကို အစီရင်ခံစာနှင့် နှိုင်းယှဉ်ပြီး နောက်ကာလသို့ ဆက်လက်သယ်ဆောင်မည့် အချက်များကို မှတ်တမ်းတင်ပါ။$body$, true, 4),
    ('manual', 'finance-invoice-and-receipt', 'financial-suite',
     'Record a sample invoice and receipt', 'Follow a partial payment through to the remaining balance.',
     $body$1. Create a fictional sales invoice for 120,000 MMK with a customer reference and a due date.

2. Record a receipt for 80,000 MMK and allocate it to that invoice.

3. Check that 40,000 MMK remains open and appears in the customer balance report. Record the second receipt and verify that the balance clears.$body$,
     'နမူနာ ငွေတောင်းခံလွှာနှင့် ငွေလက်ခံမှု မှတ်တမ်းတင်ခြင်း', 'တစ်စိတ်တစ်ပိုင်းပေးချေပြီးနောက် ကျန်ငွေကို စစ်ဆေးပါ။',
     $body$၁။ ဖောက်သည်အမှတ်နှင့် ပေးရန်ရက်ပါသော ကျပ် ၁၂၀,၀၀၀ တန် နမူနာ ငွေတောင်းခံလွှာကို ပြုလုပ်ပါ။

၂။ ကျပ် ၈၀,၀၀၀ လက်ခံရရှိကြောင်း မှတ်တမ်းတင်ပြီး ထိုငွေတောင်းခံလွှာနှင့် ချိတ်ဆက်ပါ။

၃။ ကျန်ငွေ ကျပ် ၄၀,၀၀၀ ကို ဖောက်သည်လက်ကျန်စာရင်းတွင် စစ်ဆေးပါ။ ဒုတိယအကြိမ် လက်ခံမှုကို မှတ်တမ်းတင်ပြီး ကျန်ငွေ မရှိတော့ကြောင်း စစ်ဆေးပါ။$body$, true, 3),
    ('insight', 'planning-an-erp-pilot', null,
     'Planning an ERP pilot', 'Set a trial objective and decide how to measure it with your team.',
     $body$Choose a small team, a start date and one measurable outcome. Review the proposed checklist with the team before publishing this insight.$body$,
     'ERP စမ်းသပ်အသုံးပြုမှု စီစဉ်ခြင်း', 'စမ်းသပ်မှုရည်မှန်းချက်နှင့် တိုင်းတာမည့်နည်းလမ်းကို သတ်မှတ်ပါ။',
     $body$အဖွဲ့ငယ်တစ်ခု၊ စတင်မည့်ရက်နှင့် တိုင်းတာနိုင်သောရလဒ်တစ်ခုကို ရွေးချယ်ပါ။ မထုတ်ဝေမီ စစ်ဆေးစာရင်းကို အဖွဲ့နှင့် ပြန်လည်စစ်ဆေးပါ။$body$, false, 0)
)
select * from posts;

insert into public.manuals (product, slug, is_published, published_at)
select product.id, post.slug, post.published,
  case when post.published then now() - post.age_days * interval '1 day' end
from pg_temp.lumi_seed_posts post
join public.products product on product.slug = post.product_slug
where post.kind = 'manual'
on conflict (slug) do nothing;

insert into public.insights (slug, is_published, published_at)
select post.slug, post.published,
  case when post.published then now() - post.age_days * interval '1 day' end
from pg_temp.lumi_seed_posts post
where post.kind = 'insight'
on conflict (slug) do nothing;

-- Seed cover photos by slug. Keep URLs already entered by an editor.
with covers(slug, image_url) as (
  values
    -- https://unsplash.com/photos/a-group-of-people-sitting-around-a-conference-table-TcvZEb8cSJI
    ('choosing-your-first-erp', 'https://images.unsplash.com/photo-1716703435453-a7733d600d68?auto=format&fit=crop&w=1600&h=900&q=82'),
    -- https://unsplash.com/photos/person-working-on-a-laptop-at-a-desk-pPpUCaudT5Q
    ('getting-started', 'https://images.unsplash.com/photo-1768483538267-fce52de424d5?auto=format&fit=crop&w=1600&h=900&q=82'),
    -- https://unsplash.com/photos/a-forklift-driving-through-a-warehouse-filled-with-pallets-F2C_mSrb6iM
    ('dispatch-handover-checklist', 'https://images.unsplash.com/photo-1645736315000-6f788915923b?auto=format&fit=crop&w=1600&h=900&q=82'),
    -- https://unsplash.com/photos/a-warehouse-is-filled-with-shelves-and-boxes-M7G_m5XJ-go
    ('cycle-counts-for-small-warehouses', 'https://images.unsplash.com/photo-1749244768351-2726dc23d26c?auto=format&fit=crop&w=1600&h=900&q=82'),
    -- https://unsplash.com/photos/truck-on-highway-during-daytime-7eaFIKeo1MQ
    ('daily-fleet-trip-review', 'https://images.unsplash.com/photo-1501700493788-fa1a4fc9fe62?auto=format&fit=crop&w=1600&h=900&q=82'),
    -- https://unsplash.com/photos/two-colleagues-reviewing-documents-at-an-office-desk-zQXdDfmkevA
    ('attendance-before-payroll', 'https://images.unsplash.com/photo-1758611972678-bc3b29b4718f?auto=format&fit=crop&w=1600&h=900&q=82'),
    -- https://unsplash.com/photos/person-reviewing-documents-with-calculator-and-laptop-0oZpRxG5Hkk
    ('month-end-invoice-review', 'https://images.unsplash.com/photo-1772588627327-1eeddcf73c11?auto=format&fit=crop&w=1600&h=900&q=82'),
    -- https://unsplash.com/photos/a-white-board-with-sticky-notes-attached-to-it-BuD00MfwvFY
    ('planning-an-erp-pilot', 'https://images.unsplash.com/photo-1676277757211-ebd7fdeb3d5b?auto=format&fit=crop&w=1600&h=900&q=82')
)
update public.insights as insight
set image_url = covers.image_url
from covers
where insight.slug = covers.slug and insight.image_url is null;

-- Include the editorial expansion in newly seeded translations. A fingerprint
-- matches each expansion to the sample body it was written for.
with additions(kind, slug, language, original_body_md5, details) as (
  values
    ('insight', 'choosing-your-first-erp', 'en', 'df2c8c786d81f9b04b06dfbde83d83ae',
     $copy$## Map a real transaction

Choose a workflow that happens often enough to measure. For example, follow a delivery from the receiving team’s first entry to the report the supervisor checks at the end of the day. Note who enters or approves each step, which spreadsheet or paper record it replaces, and where staff need Burmese labels or instructions.

## Compare the same test in each trial

Give each trial the same sample data and include an exception, such as a delivery arriving with one carton missing. Ask two people who normally do the work to run it themselves. Record time, corrections and any step that requires a workaround. Check the monthly or annual price alongside the effort to prepare data and train the team.

## Make the decision with evidence

Choose one result the trial must meet, such as producing a correct stock report without re-entering the delivery. Keep the results and unresolved questions from each trial. Use that record when deciding which plan to request and which workflows to introduce next.$copy$),
    ('insight', 'choosing-your-first-erp', 'mm', '841e07fe7f49a91296723eda1b406bc3',
     $copy$## လက်တွေ့ လုပ်ငန်းတစ်ခုကို အစမှအဆုံး စစ်ဆေးပါ

ကုန်လက်ခံမှတ်တမ်း တင်သည့်အချိန်မှ ကြီးကြပ်သူ အစီရင်ခံစာ စစ်သည့်အချိန်အထိ လေ့လာပါ။ အဆင့်တိုင်းတွင် ဘယ်သူက ဖြည့်သွင်းပြီး ဘယ်သူက အတည်ပြုသည်၊ ဘယ်စာရင်းကို အစားထိုးရမည်၊ မြန်မာလို အညွှန်းလိုသည့် နေရာများကို မှတ်ပါ။

## တူညီသော နမူနာဖြင့် နှိုင်းယှဉ်ပါ

စမ်းသပ်မှုတိုင်းတွင် တူညီသော ကုန်စာရင်းနှင့် သေတ္တာတစ်လုံး လျော့ရောက်ခြင်းကဲ့သို့ ခြွင်းချက်တစ်ခု သုံးပါ။ လုပ်ငန်းတာဝန်ရှိသူ နှစ်ဦးကို ကိုယ်တိုင် စမ်းစေပြီး ကြာချိန်၊ ပြင်ဆင်ရသည့် အကြိမ်နှင့် အခက်အခဲတို့ကို မှတ်ပါ။ အစီအစဉ်စျေးနှုန်းအပြင် အချက်အလက် ပြင်ဆင်မှုနှင့် ဝန်ထမ်း သင်တန်းချိန်ကိုပါ ထည့်တွက်ပါ။

## ရလဒ်ကို အခြေခံ၍ ဆုံးဖြတ်ပါ

ကုန်လက်ခံချက်ကို ထပ်မထည့်ဘဲ လက်ကျန်စာရင်း မှန်ကန်စွာ ထုတ်နိုင်ခြင်းကဲ့သို့ ရည်မှန်းချက်တစ်ခု သတ်မှတ်ပါ။ ရလဒ်နှင့် ကျန်ရှိသော မေးခွန်းများကို မှတ်ထားပြီး အစီအစဉ်နှင့် နောက်ထပ် စမ်းသပ်မည့် လုပ်ငန်းစဉ်ကို ရွေးချယ်ပါ။$copy$),
    ('insight', 'getting-started', 'en', 'fa20a6cfc526b47e7ce0617f0afb3959',
     $copy$## Prepare your request

Decide which product fits the process you want to test. Compare its trial, monthly and annual options where available. In your request, describe the workflow and location in one or two sentences, such as testing stock transfers between two branches. Use fictional records while learning the process.

## Check the assigned workspace

Open Requests to see the decision. After approval, open My ERP services, choose the workspace and check the Subscription tab for the plan and last day of access. Use the server link in Overview when Lumi has configured it. You can change the display name in Settings to help your team distinguish its workspaces.

## Find the right help

Pick the manual for your assigned product and finish one example before moving to another workflow. If you cannot open the service, send a support ticket with the workspace name, the date and time, the step that failed and the message you saw. You can read the reply in your ticket history.$copy$),
    ('insight', 'getting-started', 'mm', '4ea0e7a3a12a592665bb3da9e2ec062b',
     $copy$## တောင်းဆိုချက်ကို ပြင်ဆင်ပါ

စမ်းသပ်လိုသည့် လုပ်ငန်းစဉ်နှင့် ကိုက်ညီသော ERP ထုတ်ကုန်ကို ရွေးပါ။ ရရှိနိုင်သည့် အခမဲ့၊ လစဉ်နှင့် နှစ်စဉ် အစီအစဉ်များကို နှိုင်းယှဉ်ပါ။ ဆိုင်ခွဲနှစ်ခုကြား ကုန်ရွှေ့ခြင်းကဲ့သို့ စမ်းသပ်လိုသော အလုပ်နှင့် နေရာကို တိုတို ရေးပေးပါ။

## သတ်မှတ်ထားသော ဝန်ဆောင်မှုကို စစ်ပါ

တောင်းဆိုချက်၏ အခြေအနေကို Requests တွင် ကြည့်ပါ။ အတည်ပြုပြီးပါက မိမိ ERP ဝန်ဆောင်မှုများမှ သက်ဆိုင်ရာ နေရာကို ရွေးပါ။ အစီအစဉ် တဘ်တွင် အမျိုးအစားနှင့် နောက်ဆုံး အသုံးပြုနိုင်မည့်ရက်ကို စစ်ပါ။ Lumi က သတ်မှတ်ပေးထားသော ဆာဗာလင့်ခ်ကို အကျဉ်းချုပ်တွင် တွေ့နိုင်ပါသည်။

## အကူအညီ ရယူပါ

သက်ဆိုင်ရာ ထုတ်ကုန် လမ်းညွှန်မှ နမူနာတစ်ခုကို အစမှအဆုံး လုပ်ကြည့်ပါ။ အခက်အခဲ ရှိပါက ERP ဝန်ဆောင်မှုအမည်၊ ဖြစ်ပွားသည့် ရက်နှင့် အချိန်၊ အဆင့်နှင့် ဖော်ပြသော စာသားတို့ကို အကူအညီ တောင်းဆိုချက်တွင် ထည့်ပါ။ အဖြေကို တောင်းဆိုချက် မှတ်တမ်းတွင် ကြည့်နိုင်ပါသည်။$copy$),
    ('insight', 'dispatch-handover-checklist', 'en', '04c143622832ca443e66a0e9837a6e66',
     $copy$## Give both shifts the same record

Use the dispatch reference to bring together the customer, destination, vehicle, assigned driver, planned departure and quantities loaded. Include the name of the outgoing contact and the person who will handle the next update. This helps the next shift tell a late departure from a missing status update.

## Rehearse an exception

If six cartons were planned and only five were loaded, record five as loaded and keep the remaining carton open for follow-up. Write the cause if it is known, who will confirm the balance and when they will check again. Put the same reference in any handover note or delivery confirmation.

## Check the handover at the next shift

The incoming shift should be able to tell what left, what remains and who owns the next action. Review recent handovers weekly and look for repeated gaps, such as missing departure times or unsigned counts. Keep one check on the list for each gap that regularly creates rework.$copy$),
    ('insight', 'dispatch-handover-checklist', 'mm', 'c997c4f42ad394a0a11c8889dc6aa430',
     $copy$## အဖွဲ့နှစ်ဖက် တူညီသော မှတ်တမ်းကို သုံးပါ

ကုန်ပို့ အမှတ်ဖြင့် ဖောက်သည်၊ ပို့ရန်နေရာ၊ ယာဉ်၊ ယာဉ်မောင်း၊ စီစဉ်ထားသည့် ထွက်ခွာချိန်နှင့် တင်ထားသော ပမာဏတို့ကို စုစည်းပါ။ တာဝန်လွှဲပေးသူနှင့် နောက်ဆုံးအခြေအနေ ပြန်တင်မည့်သူကို မှတ်ထားပါ။

## ခြွင်းချက်တစ်ခု စမ်းကြည့်ပါ

သေတ္တာ ၆ လုံး စီစဉ်ပြီး ၅ လုံးသာ တင်ရပါက တင်ပြီးပမာဏကို ၅ လုံးဟု မှတ်ပါ။ ကျန် ၁ လုံးကို ဘယ်သူ ဘယ်အချိန် စစ်ဆေးမည်နှင့် သိရှိထားသည့် အကြောင်းရင်းကို ရေးထားပါ။ လွှဲပြောင်းမှတ်တမ်းနှင့် ပို့ဆောင်ပြီးကြောင်း အတည်ပြုချက်တွင် တူညီသောအမှတ်ကို သုံးပါ။

## နောက်အဖွဲ့က ပြန်စစ်ပါ

ဘယ်ကုန် ထွက်သွားသည်၊ ဘယ်ကုန် ကျန်သည်နှင့် နောက်တစ်ဆင့်ကို ဘယ်သူ ဆောင်ရွက်မည်ဟု လွယ်ကူစွာ သိနိုင်ရပါမည်။ ထွက်ခွာချိန် ပျောက်ခြင်းကဲ့သို့ မကြာခဏဖြစ်သော အမှားများကို အပတ်စဉ် စစ်ပြီး လွှဲပြောင်းစာရင်းတွင် စစ်ဆေးချက် ထည့်ပါ။$copy$),
    ('manual', 'logistics-record-a-dispatch', 'en', '1422276c5d2d0b85b3074be62c52dd9a',
     $copy$## Before you begin

Open the assigned Logistics workspace and prepare a sample item, customer, delivery address and vehicle reference. Start the sample item with a balance of zero. Use cartons as the unit on both the receipt and the order. Keep the receipt, order and dispatch references together during the exercise.

## Confirm the expected result

After recording the receipt, check that the balance is 20 cartons. Reserve six for the order and verify the planned quantity before recording the handover. After dispatch, confirm six cartons on the dispatch record and 14 cartons physically on hand. Keep the handover date and the person who confirmed the quantity with the dispatch reference.

## If the balance differs

Reopen the receipt and dispatch and check the item code, unit, warehouse and posting status. If the handover is still pending, confirm whether the dispatch was recorded against the correct order. Review the original records before making a stock adjustment.$copy$),
    ('manual', 'logistics-record-a-dispatch', 'mm', '8af06c7e7dc82546f60422289a7ea3bc',
     $copy$## မစတင်မီ ပြင်ဆင်ပါ

သတ်မှတ်ပေးထားသော Logistics ဝန်ဆောင်မှုကို ဖွင့်ပါ။ နမူနာပစ္စည်း၊ ဖောက်သည်၊ ပို့ရန်လိပ်စာနှင့် ယာဉ်အမှတ် ပြင်ဆင်ပါ။ နမူနာပစ္စည်းကို လက်ကျန် သုညဖြင့် စတင်ပြီး အဝင်နှင့် အမှာစာ နှစ်ခုစလုံးတွင် သေတ္တာယူနစ်ကို သုံးပါ။

## မျှော်မှန်းရလဒ်ကို စစ်ပါ

ကုန်လက်ခံချက် တင်ပြီးလျှင် ၂၀ လုံး ရှိရပါမည်။ အမှာစာအတွက် ၆ လုံး သီးသန့်ထားပြီး မလွှဲပြောင်းမီ စီစဉ်ထားသော ပမာဏကို စစ်ပါ။ ကုန်ထွက်ပြီးလျှင် ထုတ်ပို့စာရင်းတွင် ၆ လုံး၊ လက်ကျန်တွင် ၁၄ လုံး ရှိသင့်ပါသည်။ ရက်နှင့် အတည်ပြုသူကို ထုတ်ပို့မှုအမှတ်ဖြင့် မှတ်ပါ။

## လက်ကျန် ကွာဟပါက

ကုန်လက်ခံမှုနှင့် ပို့ဆောင်မှုကို ပြန်ဖွင့်ပြီး ပစ္စည်းကုဒ်၊ ယူနစ်၊ ဂိုဒေါင်နှင့် အခြေအနေကို စစ်ပါ။ ကုန်လွှဲပြောင်းမှု မပြီးသေးပါက မှန်ကန်သော အမှာစာနှင့် ချိတ်ထားကြောင်း စစ်ပြီးမှ လက်ကျန် ပြင်ဆင်ပါ။$copy$),
    ('insight', 'cycle-counts-for-small-warehouses', 'en', '330995c4e2da90466d7206424c50df95',
     $copy$## Choose the items and the count window

Start with a handful of locations or fast-moving items. Record the item code, unit of measure, expected balance and time of the snapshot. Give the count to someone who can confirm what is physically in the bin before referring to the expected figure.

## Investigate a discrepancy

If the system shows 24 cartons and the team counts 22, confirm that both use cartons rather than individual units. Recount the bin and check unposted receipts, dispatches and transfers since the snapshot. If the variance remains, record the difference, reason if known and the person who approved the adjustment.

## Use the count to fix the process

Review repeated differences by item and location. For example, frequent shortages in a staging area may point to dispatches being recorded after goods leave. Change the recording step, then count the same items the following week to check whether the difference returns.$copy$),
    ('insight', 'cycle-counts-for-small-warehouses', 'mm', 'dc0198dee2ba06db91ef8cb542e29cc3',
     $copy$## ရေတွက်မည့် ပစ္စည်းနှင့် အချိန်ကို ရွေးပါ

အရောင်းသွက်သော ပစ္စည်း သို့မဟုတ် နေရာအနည်းငယ်ကို ရွေးပါ။ ပစ္စည်းကုဒ်၊ တိုင်းတာယူနစ်၊ စာရင်းလက်ကျန်နှင့် စာရင်းထုတ်ချိန်ကို မှတ်ပါ။ လက်တွေ့ရှိသည့် ပစ္စည်းကို အရင်ရေတွက်ပြီးမှ မျှော်မှန်းလက်ကျန်နှင့် တိုက်ဆိုင်ပါ။

## ကွာဟချက်ကို စစ်ဆေးပါ

စာရင်းတွင် သေတ္တာ ၂၄ လုံး ရှိပြီး ၂၂ လုံးသာ ရေတွက်မိလျှင် နှစ်ဖက်လုံး သေတ္တာယူနစ်ဖြင့် ရေတွက်ထားကြောင်း စစ်ပါ။ ပြန်ရေတွက်ပြီး စာရင်းထုတ်ချိန်နောက်ပိုင်း မသွင်းရသေးသော အဝင်၊ အထွက်နှင့် ရွှေ့ပြောင်းမှုတို့ကို စစ်ပါ။ ကွာဟနေသေးပါက ပမာဏ၊ အကြောင်းရင်းနှင့် အတည်ပြုသူကို မှတ်ပါ။

## ထပ်ဖြစ်သော အမှားကို လျှော့ချပါ

ပစ္စည်းနှင့် နေရာအလိုက် ကွာဟမှုများကို စုစည်းပါ။ ကုန်ပြင်ထားသည့် နေရာတွင် လျော့နေပါက ကုန်ထွက်ပြီးမှ စာရင်းတင်နေခြင်း ရှိမရှိ စစ်ပါ။ လုပ်ငန်းစဉ် ပြင်ပြီး နောက်အပတ်တွင် တူညီသည့် ပစ္စည်းကို ပြန်ရေတွက်ပါ။$copy$),
    ('manual', 'warehouse-transfer-between-branches', 'en', 'cd44a9180c92ae82850efc5938d3345a',
     $copy$## Before you begin

Choose two distinct branches, a sample item and one unit of measure. Start the exercise with 30 cartons at the sending branch and five at the receiving branch. Write down both balances and keep the transfer reference available to both teams.

## Verify each stage

Enter ten cartons and confirm the sending and receiving branches before recording dispatch. While the transfer is open, check the ten dispatched cartons against the transfer record. After the receiving team confirms ten, the expected balances are 20 cartons at the sending branch and 15 at the receiving branch.

## Handle a short receipt

If the receiving team counts nine cartons, check the item and unit and recount before completing the receipt. Record nine received and document the remaining carton for follow-up. Confirm the sending and receiving records use the same reference, then check whether the discrepancy is still open.$copy$),
    ('manual', 'warehouse-transfer-between-branches', 'mm', '65a573a9bb431adb6073af5666c3b0be',
     $copy$## မစတင်မီ ပြင်ဆင်ပါ

မတူညီသော ဆိုင်ခွဲနှစ်ခု၊ နမူနာပစ္စည်းနှင့် ယူနစ်တစ်မျိုး ရွေးပါ။ ပို့မည့်ဆိုင်ခွဲတွင် သေတ္တာ ၃၀ လုံး၊ လက်ခံမည့်ဆိုင်ခွဲတွင် ၅ လုံး ရှိသည့် နမူနာဖြင့် စတင်ပါ။ ဆိုင်ခွဲနှစ်ခု၏ လက်ကျန်နှင့် ရွှေ့ပြောင်းမှု အမှတ်ကို မှတ်ပါ။

## အဆင့်တိုင်းကို စစ်ပါ

သေတ္တာ ၁၀ လုံး ထည့်ပြီး ပို့မည့်နှင့် လက်ခံမည့် ဆိုင်ခွဲကို အတည်ပြုပါ။ ကုန်လမ်းတွင် ရှိစဉ် ထုတ်ပို့ထားသည့် ၁၀ လုံးကို ရွှေ့ပြောင်းစာရင်းနှင့် တိုက်ပါ။ ၁၀ လုံးလုံး လက်ခံရရှိပါက ပို့သည့်ဆိုင်ခွဲတွင် ၂၀ လုံးနှင့် လက်ခံသည့်ဆိုင်ခွဲတွင် ၁၅ လုံး ကျန်သင့်ပါသည်။

## အရေအတွက် လျော့ရောက်ပါက

၉ လုံးသာ ရေတွက်ရပါက ပစ္စည်းနှင့် ယူနစ်ကို အရင်စစ်ပြီး ပြန်ရေတွက်ပါ။ လက်ခံရရှိသည့် ၉ လုံးကို မှတ်ပြီး ကျန် ၁ လုံးကို ဆက်လက်စစ်ဆေးရန် ရေးထားပါ။ နှစ်ဖက်မှတ်တမ်းတွင် တူညီသော အမှတ် သုံးထားကြောင်း စစ်ပါ။$copy$),
    ('insight', 'daily-fleet-trip-review', 'en', '9af79a0a1a6898a5a785fb33b83b59b2',
     $copy$## Compare plan with actual trips

Start with the trips scheduled for the day and check which departed, arrived late or have missing updates. For a truck planned to leave at 08:00 that departed at 08:35, record the 35-minute delay and its cause. Keep exceptions with the trip reference so the dispatcher can confirm the detail later.

## Check availability before assigning routes

Review the open trips, vehicles marked unavailable and service dates before making the next schedule. Confirm whether a vehicle will be back before its next departure. Give each unresolved issue a named owner and a follow-up time.

## Look for recurring delays

Group exceptions by route, stop and cause over several days. If the same stop frequently delays a truck, compare arrival times with the customer’s receiving hours and agree a change before publishing the next schedule. Review the change in the following week’s trip records.$copy$),
    ('insight', 'daily-fleet-trip-review', 'mm', '732e8a2ed0b133e7f95819bfd9e2b29b',
     $copy$## စီစဉ်ထားသော ခရီးစဉ်နှင့် လက်တွေ့ကို နှိုင်းယှဉ်ပါ

ထွက်ခွာပြီးသော ခရီးစဉ်၊ နောက်ကျရောက်ရှိသော ခရီးစဉ်နှင့် အခြေအနေ မတင်ရသေးသော ခရီးစဉ်ကို ခွဲကြည့်ပါ။ ၀၈:၀၀ ထွက်ရန် စီစဉ်ထားပြီး ၀၈:၃၅ မှ ထွက်ပါက ၃၅ မိနစ် နောက်ကျမှုနှင့် အကြောင်းရင်းကို ခရီးစဉ်အမှတ်ဖြင့် မှတ်ပါ။

## ခရီးစဉ် မသတ်မှတ်မီ ယာဉ်အခြေအနေ စစ်ပါ

မပိတ်ရသေးသော ခရီးစဉ်၊ အသုံးမပြုနိုင်သော ယာဉ်နှင့် ပြုပြင်ရက်များကို ကြည့်ပါ။ နောက်ထွက်ခွာချိန်မတိုင်မီ ယာဉ်ပြန်ရောက်နိုင်ကြောင်း စစ်ပါ။ မပြီးသေးသည့် အလုပ်တိုင်းအတွက် တာဝန်ခံနှင့် ပြန်စစ်မည့်အချိန် ထားပါ။

## မကြာခဏ နောက်ကျသည့် အကြောင်းရင်းကို ရှာပါ

ရက်အနည်းငယ်စာ ခြွင်းချက်များကို လမ်းကြောင်း၊ ရပ်နားရာနှင့် အကြောင်းရင်းအလိုက် ခွဲပါ။ တစ်နေရာတည်းတွင် မကြာခဏ နောက်ကျပါက ရောက်ရှိချိန်နှင့် ဖောက်သည် ကုန်လက်ခံချိန်ကို တိုက်ဆိုင်ပြီး နောက်အစီအစဉ်တွင် ပြင်ဆင်ပါ။$copy$),
    ('manual', 'fleet-plan-and-close-a-trip', 'en', '95cf25769b8d3b06e64b2362056a744b',
     $copy$## Before you begin

Use an available demonstration vehicle and a fictional driver. Prepare one destination, two stops, a planned departure of 08:00 and an opening odometer reading of 41,200 km. Keep the vehicle identifier and trip reference handy for the closing review.

## Record what actually happened

Enter an actual departure of 08:15 and an arrival of 11:40. If the second stop was skipped, note which stop, the cause and the person who should follow up. Keep that exception on the same trip instead of changing the original plan.

## Verify the close

Enter an ending reading of 41,310 km and confirm that the trip distance is 110 km. Review completed trips and the vehicle’s current availability before assigning it again. If the ending reading is lower than the opening reading, check the vehicle identifier and both entries before closing.$copy$),
    ('manual', 'fleet-plan-and-close-a-trip', 'mm', '55b819b880e0c56c247857b4598833df',
     $copy$## မစတင်မီ ပြင်ဆင်ပါ

အသုံးပြုနိုင်သော နမူနာယာဉ်နှင့် နမူနာယာဉ်မောင်း ရွေးပါ။ ခရီးဆုံးနေရာ၊ ရပ်နားရာနှစ်ခု၊ မနက် ၀၈:၀၀ ထွက်မည့် အစီအစဉ်နှင့် စတင်မီတာ ၄၁,၂၀၀ ကီလိုမီတာ သတ်မှတ်ပါ။ ယာဉ်အမှတ်နှင့် ခရီးစဉ်အမှတ်ကို မှတ်ထားပါ။

## လက်တွေ့ ဖြစ်ပျက်မှုကို မှတ်ပါ

၀၈:၁၅ ထွက်ခွာပြီး ၁၁:၄၀ ရောက်ရှိကြောင်း ထည့်ပါ။ ဒုတိယ ရပ်နားရာကို ကျော်ခဲ့ပါက နေရာ၊ အကြောင်းရင်းနှင့် ဆက်လက်စစ်ဆေးမည့်သူကို ခရီးစဉ်တွင် မှတ်ပါ။

## ခရီးစဉ် ပိတ်သိမ်းမှုကို စစ်ပါ

နောက်ဆုံးမီတာ ၄၁,၃၁၀ ကီလိုမီတာ ထည့်ပြီး ခရီးအကွာအဝေး ၁၁၀ ကီလိုမီတာ ဖြစ်ကြောင်း စစ်ပါ။ ယာဉ်ကို ထပ်မံ သတ်မှတ်မီ ခရီးစဉ် ပြီးစီးမှုနှင့် ယာဉ်အခြေအနေကို စစ်ပါ။ နောက်ဆုံးမီတာက စတင်မီတာထက် နည်းနေပါက ယာဉ်အမှတ်နှင့် မီတာ နှစ်ခုလုံးကို ပြန်စစ်ပါ။$copy$),
    ('insight', 'attendance-before-payroll', 'en', 'ead5d68ed0f2e7268af811c4964e8207',
     $copy$## Agree on a review cutoff

Use the payroll period’s start and end dates when reviewing attendance. Ask each supervisor to confirm missing check-ins, overlapping leave and working days that need a correction. Record the employee reference, date, reason and approval on each change.

## Trace changes back to the source

Pick a fictional employee from the draft who has an unusual total. Check the attendance calendar and the approved leave date before comparing the draft amount. If a figure changes after a correction, record the reason and keep the updated draft available for the second reviewer.

## Hand off a clear review record

Give finance the period, employee count, draft total and list of unresolved items. Mark which records are ready for review and which still need action. Keeping each correction with its approval makes it easier to repeat the review next month.$copy$),
    ('insight', 'attendance-before-payroll', 'mm', 'fed63d214c06b017fe0a2959baed6015',
     $copy$## စစ်ဆေးမှု ပိတ်မည့်ရက် သတ်မှတ်ပါ

လစာကာလ၏ စတင်ရက်နှင့် ပြီးဆုံးရက်ကို အသုံးပြုပါ။ တက်ရောက်မှု မတင်ရသေးခြင်း၊ ရက်ထပ်နေသော ခွင့်နှင့် ပြင်ဆင်ရမည့် အလုပ်ရက်များကို ကြီးကြပ်သူက စစ်ဆေးပါစေ။ ပြင်ဆင်ချက်တိုင်းတွင် ဝန်ထမ်းအမှတ်၊ ရက်၊ အကြောင်းရင်းနှင့် အတည်ပြုချက်ကို မှတ်ပါ။

## ကွာဟချက်ကို မူလမှတ်တမ်းထိ လိုက်စစ်ပါ

လစာမူကြမ်းမှ ပုံမှန်နှင့် ကွာခြားသော နမူနာဝန်ထမ်းတစ်ဦးကို ရွေးပါ။ မူကြမ်းငွေပမာဏနှင့် မနှိုင်းယှဉ်မီ တက်ရောက်မှုနှင့် အတည်ပြုထားသော ခွင့်ရက်ကို စစ်ပါ။ ပမာဏပြောင်းပါက အကြောင်းရင်း ရေးထားပြီး ဒုတိယစစ်ဆေးသူကို မူကြမ်းအသစ် ပေးပါ။

## ဘဏ္ဍာရေးအဖွဲ့ထံ လွှဲပါ

ကာလ၊ ဝန်ထမ်းဦးရေ၊ မူကြမ်းစုစုပေါင်းနှင့် မဖြေရှင်းရသေးသော အချက်များကို အတူပို့ပါ။ စစ်ဆေးပြီးသည့် အချက်နှင့် ဆက်လုပ်ရန်လိုသည့် အချက်များကို ခွဲမှတ်ပါ။$copy$),
    ('manual', 'hr-prepare-a-payroll-review', 'en', '7f5d01a1b27ab08d01714c09d2007a04',
     $copy$## Before you begin

Choose one payroll month and two fictional employees in different departments. Check each employee reference and start date. Prepare one regular attendance record and one approved leave entry within that same month.

## Reconcile the draft

Review attendance dates before generating the draft for both employees. Open each employee’s draft and compare the entries with the approved attendance and leave register. Confirm that both employees appear once and that their individual MMK amounts add up to the draft total.

## Resolve an exception

If approved leave is missing from a draft, check the employee, dates and approval status before regenerating it. Give the second reviewer the updated total and a short note explaining the change. Keep the exercise at the draft stage.$copy$),
    ('manual', 'hr-prepare-a-payroll-review', 'mm', '374302f79d0222241246e777f3721450',
     $copy$## မစတင်မီ ပြင်ဆင်ပါ

လစာကာလ တစ်လနှင့် ဌာနမတူသော နမူနာဝန်ထမ်း နှစ်ဦး ရွေးပါ။ ဝန်ထမ်းအမှတ်နှင့် စတင်ရက်ကို စစ်ပါ။ ရွေးထားသောလအတွင်း ပုံမှန် တက်ရောက်မှုတစ်ခုနှင့် အတည်ပြုထားသည့် ခွင့်တစ်ခု ပြင်ဆင်ပါ။

## မူကြမ်းကို တိုက်ဆိုင် စစ်ပါ

မူကြမ်း မထုတ်မီ တက်ရောက်မှု ရက်စွဲများကို စစ်ပါ။ တစ်ဦးချင်း၏ မူကြမ်းကို တက်ရောက်မှုနှင့် ခွင့်စာရင်းတို့နှင့် နှိုင်းယှဉ်ပါ။ ဝန်ထမ်းတစ်ဦးစီ တစ်ကြိမ်သာ ပါဝင်ပြီး တစ်ဦးချင်း ကျပ်ငွေပမာဏများ ပေါင်းလျှင် မူကြမ်းစုစုပေါင်းနှင့် တူရပါမည်။

## ခြွင်းချက်ကို ဖြေရှင်းပါ

အတည်ပြုထားသော ခွင့် မူကြမ်းတွင် မပေါ်ပါက ဝန်ထမ်း၊ ရက်စွဲနှင့် အတည်ပြုမှုကို စစ်ပါ။ မူကြမ်း ပြန်ထုတ်ပြီး ပြောင်းလဲရသည့် အကြောင်းရင်းနှင့် စုစုပေါင်းအသစ်ကို ဒုတိယစစ်ဆေးသူထံ ပို့ပါ။$copy$),
    ('insight', 'month-end-invoice-review', 'en', '878722adda4f4f09c105f610111deece',
     $copy$## Review by due date

Set the reporting date before generating the open-invoice list. Sort balances into current and overdue amounts. For overdue items, confirm the invoice reference, the customer and the last contact before asking for a payment update.

## Check receipts against invoices

If an invoice for 120,000 MMK has a receipt for 80,000 MMK, the expected open balance is 40,000 MMK after allocation. If the account still shows 120,000 MMK outstanding, check whether the receipt is recorded but has not been matched to the invoice.

## Record what carries forward

Keep a list of unmatched receipts, disputes and balances that need follow-up. Give each item an owner and date. Compare the reviewed invoice total with the customer balances in the report before closing the period.$copy$),
    ('insight', 'month-end-invoice-review', 'mm', 'b25172cd90c5dff43c676db79dcc7e00',
     $copy$## ပေးရန်ရက်အလိုက် စစ်ပါ

ဖွင့်ထားသော ငွေတောင်းခံလွှာများကို မထုတ်မီ အစီရင်ခံမည့်ရက် သတ်မှတ်ပါ။ ရက်မကျော်သေးသောနှင့် ရက်ကျော်ပြီးသော လက်ကျန်များကို ခွဲပါ။ ရက်ကျော်နေပါက ငွေတောင်းခံလွှာအမှတ်၊ ဖောက်သည်နှင့် နောက်ဆုံး ဆက်သွယ်ချိန်ကို အရင်စစ်ပါ။

## ငွေလက်ခံချက်ကို ငွေတောင်းခံလွှာနှင့် တိုက်ပါ

ကျပ် ၁၂၀,၀၀၀ တန် ငွေတောင်းခံလွှာတွင် ကျပ် ၈၀,၀၀၀ လက်ခံရရှိပြီး ချိတ်ဆက်ထားပါက ကျပ် ၄၀,၀၀၀ ကျန်သင့်ပါသည်။ ကျပ် ၁၂၀,၀၀၀ ပဲ ကျန်နေသေးပါက ငွေလက်ခံချက်ရှိပြီး ငွေတောင်းခံလွှာနှင့် မချိတ်ဆက်ရသေးခြင်း ရှိမရှိ စစ်ပါ။

## နောက်ကာလအတွက် ကျန်အလုပ်များ မှတ်ပါ

မချိတ်ဆက်ရသေးသော ငွေလက်ခံချက်၊ အငြင်းပွားမှုနှင့် ပြန်လည်စစ်ရမည့် လက်ကျန်ငွေများကို စာရင်းပြုပါ။ တစ်ခုစီအတွက် တာဝန်ခံနှင့် ရက်သတ်မှတ်ပါ။ ကာလမပိတ်မီ စုစုပေါင်းကို ဖောက်သည် လက်ကျန်အစီရင်ခံစာနှင့် နှိုင်းယှဉ်ပါ။$copy$),
    ('manual', 'finance-invoice-and-receipt', 'en', '75d95ac728588c3331617d5f41404eb3',
     $copy$## Before you begin

Use a fictional customer and a fresh invoice reference. Set the invoice and due dates in the same reporting period for this exercise. Write down the invoice number and use it when allocating each receipt. Keep the amounts in MMK.

## Verify the two payments

After allocating the first receipt of 80,000 MMK, confirm the 40,000 MMK open balance and check that it appears against the correct customer. Use the same invoice reference when recording the second receipt for 40,000 MMK. Reopen the invoice and confirm that its balance is zero.

## If the receipt appears but the balance stays open

Check whether the receipt was recorded against the customer without being allocated to this invoice. Verify the invoice reference, receipt date and allocation amount before correcting the record. Re-run the customer balance report using an end date that includes both receipts.$copy$),
    ('manual', 'finance-invoice-and-receipt', 'mm', '2a0b6907b046509ac7822892e26bfdde',
     $copy$## မစတင်မီ ပြင်ဆင်ပါ

နမူနာ ဖောက်သည်နှင့် ငွေတောင်းခံလွှာအမှတ် အသစ်သုံးပါ။ စမ်းသပ်မှုအတွက် ငွေတောင်းခံရက်နှင့် ပေးရန်ရက်ကို အစီရင်ခံကာလ တစ်ခုတည်းအတွင်း ထားပါ။ ငွေလက်ခံချက်တိုင်း ချိတ်ဆက်ရာတွင် တူညီသော ငွေတောင်းခံလွှာအမှတ်ကို သုံးပါ။

## ငွေပေးချေမှု နှစ်ကြိမ်ကို စစ်ပါ

ကျပ် ၈၀,၀၀၀ ကို အရင် ချိတ်ဆက်ပြီးနောက် မှန်ကန်သော ဖောက်သည်တွင် ကျပ် ၄၀,၀၀၀ ကျန်ကြောင်း စစ်ပါ။ ဒုတိယ ကျပ် ၄၀,၀၀၀ ကို တူညီသော ငွေတောင်းခံလွှာအမှတ်ဖြင့် မှတ်ပါ။ ငွေတောင်းခံလွှာ ပြန်ဖွင့်ပြီး လက်ကျန် သုညဖြစ်ကြောင်း စစ်ဆေးပါ။

## ငွေလက်ခံချက် ရှိပြီး လက်ကျန် မပြောင်းပါက

ငွေလက်ခံချက်ကို ဖောက်သည်ထံ မှတ်ထားပြီး ငွေတောင်းခံလွှာနှင့် မချိတ်ဆက်ရသေးခြင်း ရှိမရှိ စစ်ပါ။ အမှတ်၊ ရက်စွဲနှင့် ချိတ်ဆက်သော ပမာဏကို စစ်ပြီးမှ ပြင်ပါ။ ငွေလက်ခံချက် နှစ်ခုလုံး ပါဝင်သည့် နောက်ဆုံးရက် သတ်မှတ်၍ လက်ကျန်အစီရင်ခံစာ ပြန်ထုတ်ပါ။$copy$),
    ('insight', 'planning-an-erp-pilot', 'en', '94673329aa0b1e04706221a49c09894c',
     $copy$## Define a small pilot

Name one site, one team and one regular workflow. Record how that team does the work today and pick a result you can measure, such as the minutes between goods arriving and the stock balance being updated. Assign one coordinator and a reviewer.

## Prepare repeatable examples

Use a small set of fictional items, customers and transactions. Include a normal transaction and an exception. For a warehouse pilot, try a full receipt and then a short delivery. Write down the expected result for both before the pilot starts.

## Decide what comes next

At the end of the trial, compare the results with the current process. List the tasks that worked, the training still needed and any open product questions. Use those findings to decide whether to extend the test, request a plan or adjust the workflow first.$copy$),
    ('insight', 'planning-an-erp-pilot', 'mm', 'b3d2210437838ae5cfe07d4487461c82',
     $copy$## စမ်းသပ်မည့် အပိုင်းကို သတ်မှတ်ပါ

နေရာတစ်ခု၊ အဖွဲ့တစ်ဖွဲ့နှင့် ပုံမှန်လုပ်ငန်းစဉ်တစ်ခုကို ရွေးပါ။ လက်ရှိ အလုပ်လုပ်ပုံကို မှတ်ပြီး ကုန်ရောက်ချိန်မှ လက်ကျန်ပြင်ပြီးချိန်အထိ ကြာချိန်ကဲ့သို့ တိုင်းတာနိုင်သော ရည်မှန်းချက် ထားပါ။ ညှိနှိုင်းသူနှင့် စစ်ဆေးသူကို သတ်မှတ်ပါ။

## ပြန်လုပ်နိုင်သော နမူနာများ ပြင်ပါ

နမူနာ ပစ္စည်း၊ ဖောက်သည်နှင့် အရောင်းအဝယ် အနည်းငယ် သုံးပါ။ ဂိုဒေါင် စမ်းသပ်မှုအတွက် ပစ္စည်းပြည့်ရောက်မှုနှင့် ပစ္စည်းလျော့ရောက်မှု နှစ်မျိုးလုံး ထည့်ပါ။ မစတင်မီ နှစ်မျိုးလုံးအတွက် မျှော်မှန်းရလဒ် ရေးထားပါ။

## နောက်တစ်ဆင့် ဆုံးဖြတ်ပါ

စမ်းသပ်ကာလကုန်ချိန်တွင် လက်ရှိ လုပ်ငန်းစဉ်နှင့် ရလဒ်ကို နှိုင်းယှဉ်ပါ။ အဆင်ပြေသော အလုပ်၊ သင်တန်းလိုသေးသော အပိုင်းနှင့် မေးလိုသေးသော အချက်များကို စာရင်းပြုပါ။ ထိုရလဒ်ဖြင့် ဆက်စမ်းမည်၊ အစီအစဉ်တောင်းမည် သို့မဟုတ် အရင်ပြင်ဆင်မည်ဟု ဆုံးဖြတ်ပါ။$copy$)
)
insert into public.content_translations (manual, insight, language, title, excerpt, body)
select manual.id, insight.id, t.language, t.title, t.excerpt,
  case when extra.details is null then t.body else t.body || E'\n\n' || extra.details end
from pg_temp.lumi_seed_posts post
left join public.manuals manual on post.kind = 'manual' and manual.slug = post.slug
left join public.insights insight on post.kind = 'insight' and insight.slug = post.slug
cross join lateral (values
  ('en', post.title_en, post.excerpt_en, post.body_en),
  ('mm', post.title_mm, post.excerpt_mm, post.body_mm)
) as t(language, title, excerpt, body)
left join additions extra on extra.kind = post.kind and extra.slug = post.slug
  and extra.language = t.language
  and extra.original_body_md5 = md5(replace(replace(t.body, E'\r\n', E'\n'),
    'before publishing this article', 'before publishing this insight'))
where manual.id is not null or insight.id is not null
on conflict do nothing;

-- Give each demo customer a separate generated password. Supabase Auth uses bcrypt.
-- The auth.users insert also runs the Lumi profile trigger. All demo profiles are customers.
create temporary table if not exists lumi_seed_passwords (
  email text primary key,
  initial_password text not null
);
truncate pg_temp.lumi_seed_passwords;

with sample(email, previous_email, name, company) as (
  values
    ('thiri.aung@ayeyar-distribution.example', 'logistics@lumi-demo.example', 'Thiri Aung', 'Ayeyar Demo Distribution'),
    ('naylin.htet@mandalay-warehouse.example', 'warehouse@lumi-demo.example', 'Nay Lin Htet', 'Mandalay Demo Warehouse'),
    ('maymyat.noe@bago-transport.example', 'fleet@lumi-demo.example', 'May Myat Noe', 'Bago Demo Transport'),
    ('zawmin.khant@yangon-trading.example', 'office@lumi-demo.example', 'Zaw Min Khant', 'Yangon Demo Trading')
), credentials as materialized (
  select sample.*, gen_random_uuid() as id, 'Lumi!7-' || replace(gen_random_uuid()::text, '-', '') as password
  from sample
  where not exists (
    select 1 from auth.users existing
    where lower(existing.email) = sample.email
      or (lower(existing.email) = sample.previous_email
          and existing.raw_app_meta_data @> '{"lumi_demo_customer":true}')
  )
), new_users as (
  insert into auth.users (
    id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
    confirmation_token, recovery_token, email_change_token_new, email_change,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at
  )
  select id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', email,
         extensions.crypt(password, extensions.gen_salt('bf', 10)), now(), '', '', '', '',
         '{"provider":"email","providers":["email"],"lumi_demo_customer":true}'::jsonb,
         jsonb_build_object('name', name, 'company_name', company), now(), now()
  from credentials
  on conflict do nothing
  returning id, email
), new_identities as (
  insert into auth.identities (provider_id, user_id, identity_data, provider, created_at, updated_at)
  select id::text, id, jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true),
         'email', now(), now()
  from new_users
  returning user_id
)
insert into pg_temp.lumi_seed_passwords (email, initial_password)
select c.email, c.password
from credentials c join new_identities i on i.user_id = c.id;

-- Resolve the app records against sample accounts and existing catalogue rows.
create temporary table lumi_seed_requests on commit drop as
with sample(email, product_slug, plan_name, cycle, instance_code, request_status, subscription_status, age_days, message) as (
  values
    ('thiri.aung@ayeyar-distribution.example', 'lumi-logistic-compass', 'Free Trial', 'monthly', 'logistics-demo', 'approved', 'active', 8,
     'We would like to test receiving and dispatch with one Yangon delivery route.'),
    ('naylin.htet@mandalay-warehouse.example', 'warehouse-plus', 'Business', 'monthly', 'warehouse-demo', 'approved', 'active', 14,
     'Our Mandalay team wants to record transfers between two branches.'),
    ('maymyat.noe@bago-transport.example', 'fleet-tracking', 'Starter', 'monthly', 'fleet-demo', 'approved', 'paused', 18,
     'We want to compare planned and actual arrivals on our Bago routes.'),
    ('zawmin.khant@yangon-trading.example', 'financial-suite', 'Business', 'annual', 'finance-demo', 'approved', 'active', 22,
     'Our finance team wants annual access to test invoicing and supplier balances.'),
    ('zawmin.khant@yangon-trading.example', 'hr-payroll', 'Free Trial', 'monthly', 'hr-demo', 'pending', null, 1,
     'Please enable a trial for our HR team to test attendance and payroll review.'),
    ('thiri.aung@ayeyar-distribution.example', 'fleet-tracking', 'Free Trial', 'monthly', 'fleet-demo', 'pending', null, 2,
     'We would like a separate trial to evaluate vehicle maintenance reminders.'),
    ('maymyat.noe@bago-transport.example', 'fleet-tracking', 'Business', 'annual', 'fleet-demo', 'rejected', null, 12,
     'This annual request was submitted before our team agreed on the plan.')
)
select customer.id as customer, plan.id as plan, instance.id as instance,
       sample.request_status, sample.subscription_status, sample.message,
       now() - sample.age_days * interval '1 day' as submitted_at
from sample
join auth.users account on account.email = sample.email and account.raw_app_meta_data @> '{"lumi_demo_customer":true}'
join public.profiles customer on customer.id = account.id and customer.role = 'customer'
join public.products p on p.slug = sample.product_slug
join public.instances instance on instance.code = sample.instance_code and instance.product = p.id
join lateral (
  select candidate.id from public.plans candidate
  where candidate.product = p.id and candidate.name = sample.plan_name and candidate.billing_cycle = sample.cycle
  order by candidate.id limit 1
) plan on true;

insert into public.subscription_requests (customer, plan, message, status, created_at, reviewed_at)
select s.customer, s.plan, s.message, s.request_status, s.submitted_at,
       case when s.request_status <> 'pending' then s.submitted_at + interval '6 hours' end
from pg_temp.lumi_seed_requests s
where not exists (
  select 1 from public.subscription_requests existing
  where existing.customer = s.customer and existing.plan = s.plan and existing.message = s.message
)
on conflict do nothing;

insert into public.subscriptions (customer, plan, instance, source_request, status, start_date)
select r.customer, r.plan, s.instance, r.id, s.subscription_status, approved.day
from pg_temp.lumi_seed_requests s
join public.subscription_requests r
  on r.customer = s.customer and r.plan = s.plan and r.message = s.message
cross join lateral (select (r.reviewed_at at time zone 'Asia/Yangon')::date as day) approved
where s.request_status = 'approved' and r.status = 'approved' and r.reviewed_at is not null
on conflict (source_request) do nothing;

with tickets(email, subject, message, status, reply, age_days) as (
  values
    ('thiri.aung@ayeyar-distribution.example', 'Opening the logistics trial',
     'Our supervisor can see the approved request. Where should we open the assigned workspace?',
     'resolved', 'Open My ERP services in the customer portal and find Lumi Logistics Workspace.', 6),
    ('naylin.htet@mandalay-warehouse.example', 'Recording an incomplete transfer',
     'Our practice transfer arrived with nine of ten cartons. Where do we record the difference?',
     'in_progress', 'Start with the branch transfer guide. We are preparing a walkthrough for the receiving team.', 3),
    ('maymyat.noe@bago-transport.example', 'Resume the fleet subscription',
     'We paused the subscription while our drivers were training. Can we resume from the portal?',
     'open', '', 2),
    ('zawmin.khant@yangon-trading.example', 'Finance access for our reviewer',
     'Where can our reviewer find the assigned ERP server address?',
     'open', '', 1)
)
insert into public.support_tickets (customer, subject, message, status, admin_response, created_at)
select p.id, t.subject, t.message, t.status, t.reply, now() - t.age_days * interval '1 day'
from tickets t
join auth.users a on a.email = t.email and a.raw_app_meta_data @> '{"lumi_demo_customer":true}'
join public.profiles p on p.id = a.id and p.role = 'customer'
where not exists (
  select 1 from public.support_tickets old where old.customer = p.id and old.subject = t.subject
);

with inquiries(name, email, company, subject, message, status, age_days) as (
  values
    ('Win Htet', 'retail-enquiry@lumi-demo.example', 'Pyay Demo Retail',
     'Warehouse trial for two branches', 'Can our staff review stock by branch in Myanmar language?', 'new', 1),
    ('Khin Su Wai', 'finance-enquiry@lumi-demo.example', 'Mawlamyine Demo Supplies',
     'Finance reporting in MMK', 'We would like to see how the finance service presents outstanding customer balances.', 'reviewing', 4),
    ('Hlaing Ko', 'fleet-enquiry@lumi-demo.example', 'Taunggyi Demo Delivery',
     'Fleet demo access', 'Please point us to the guide for preparing a sample daily trip.', 'closed', 10)
)
insert into public.inquiries (name, email, company, subject, message, status, created_at)
select i.name, i.email, i.company, i.subject, i.message, i.status, now() - i.age_days * interval '1 day'
from inquiries i
where not exists (select 1 from public.inquiries old where old.email = i.email and old.subject = i.subject);

with events as (
  select r.customer, 'Subscription request submitted' as action, r.message as target, r.created_at
  from pg_temp.lumi_seed_requests s
  join public.subscription_requests r on r.customer = s.customer and r.plan = s.plan and r.message = s.message
  union all
  select r.customer, 'Subscription request ' || r.status, r.message, r.reviewed_at
  from pg_temp.lumi_seed_requests s
  join public.subscription_requests r on r.customer = s.customer and r.plan = s.plan and r.message = s.message
  where s.request_status <> 'pending' and r.status = s.request_status and r.reviewed_at is not null
)
insert into public.activity (account, action, target, created_at)
select e.customer, e.action, e.target, e.created_at
from events e
where not exists (
  select 1 from public.activity old
  where old.account = e.customer and old.action = e.action and old.target = e.target
);

commit;

-- Return the one-time passwords for new sample customers only.
delete from pg_temp.lumi_seed_passwords
returning email, initial_password;
*/

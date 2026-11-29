-- Replies to customer inquiries, written and sent from the dashboard.
create table if not exists public.customer_inquiry_replies (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references public.customer_inquiries(id) on delete cascade,
  subject text not null,
  body text not null,
  attachments jsonb not null default '[]'::jsonb,
  sent_by uuid references auth.users(id) on delete set null,
  sent_by_name text,
  delivery_status text not null default 'pending'
    check (delivery_status in ('pending', 'sent', 'failed', 'skipped')),
  error_message text,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists customer_inquiry_replies_inquiry_idx
  on public.customer_inquiry_replies (inquiry_id, created_at);

-- Written and read only by the server (service role).
alter table public.customer_inquiry_replies enable row level security;

-- Private bucket for reply attachments; the dashboard shows them via signed URLs.
insert into storage.buckets (id, name, public, file_size_limit)
values ('inquiry-attachments', 'inquiry-attachments', false, 10485760)
on conflict (id) do nothing;

-- Live dashboard: new inquiries, orders, notifications and messages are pushed
-- to signed-in staff (row-level security still decides who sees which row).
do $$
declare
  t text;
begin
  foreach t in array array['admin_notifications', 'customer_inquiries', 'orders', 'staff_messages', 'support_tickets']
  loop
    if exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = t)
       and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t)
    then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

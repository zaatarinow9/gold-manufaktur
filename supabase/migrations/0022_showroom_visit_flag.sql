-- Some pieces can only be ordered after a talk in the showroom. When set, the
-- shop says so on the piece and the request e-mail flags it for the staff.
alter table public.products
  add column if not exists requires_showroom_visit boolean not null default false;

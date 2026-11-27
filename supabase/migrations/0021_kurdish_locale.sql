-- Kurdish (Kurmanji, "ku") as a sixth site language. Optional like the other
-- non-German texts; empty values fall back to German on the public site.
alter table public.categories
  add column if not exists name_ku text,
  add column if not exists description_ku text;

alter table public.products
  add column if not exists name_ku text,
  add column if not exists description_ku text;

alter table public.option_groups
  add column if not exists name_ku text;

alter table public.options
  add column if not exists label_ku text,
  add column if not exists help_text_ku text,
  add column if not exists placeholder_ku text;

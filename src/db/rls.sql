-- Row Level Security: every row is scoped by workspace_id.
create or replace function public.is_member(ws uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.member m where m.workspace_id = ws and m.user_id = auth.uid());
$$;

do $$
declare t text;
begin
  foreach t in array array['board','card','tag','card_tag','strategy','pillar','topic','board_column','custom_ai','chat','message','memory','routine','scheduled_post','product','customer','order','card_comment','discover_list','discover_list_item','creator_follow'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "%1$s_member_all" on public.%1$I', t);
    execute format('create policy "%1$s_member_all" on public.%1$I for all using (public.is_member(workspace_id)) with check (public.is_member(workspace_id))', t);
  end loop;
end $$;

alter table public.workspace enable row level security;
drop policy if exists "workspace_member_read" on public.workspace;
create policy "workspace_member_read" on public.workspace for select using (public.is_member(id));

alter table public.member enable row level security;
drop policy if exists "member_self_read" on public.member;
create policy "member_self_read" on public.member for select using (user_id = auth.uid());

-- Discover is global, read-only seed data.
alter table public.discover_post enable row level security;
drop policy if exists "discover_read_all" on public.discover_post;
create policy "discover_read_all" on public.discover_post for select using (true);

-- Published products are publicly readable (sales page).
drop policy if exists "product_public_read" on public.product;
create policy "product_public_read" on public.product for select using (status = 'published');

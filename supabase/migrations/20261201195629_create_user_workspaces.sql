-- Private per-user workspace storage.
-- RLS is the authorization boundary: each signed-in user can access only
-- the row whose user_id matches auth.uid(). No SECURITY DEFINER is used.

create table if not exists public.user_workspaces (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null,
  version bigint not null default 1 check (version > 0),
  updated_at timestamptz not null default now(),
  constraint user_workspaces_data_is_object check (jsonb_typeof(data) = 'object')
);

alter table public.user_workspaces enable row level security;

drop policy if exists "Users can read their own workspace" on public.user_workspaces;
create policy "Users can read their own workspace"
  on public.user_workspaces for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert their own workspace" on public.user_workspaces;
create policy "Users can insert their own workspace"
  on public.user_workspaces for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own workspace" on public.user_workspaces;
create policy "Users can update their own workspace"
  on public.user_workspaces for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on table public.user_workspaces from anon, authenticated;
grant select, insert, update on table public.user_workspaces to authenticated;

-- Optimistic versioned write. SECURITY INVOKER keeps RLS active for every
-- read/insert/update performed by this RPC.
create or replace function public.save_my_workspace(
  p_data jsonb,
  p_expected_version bigint
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  current_row public.user_workspaces%rowtype;
  current_user_id uuid := auth.uid();
begin
  if current_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  if p_data is null or jsonb_typeof(p_data) <> 'object' then
    raise exception 'Workspace data must be a JSON object' using errcode = '22023';
  end if;

  if octet_length(p_data::text) > 1048576 then
    raise exception 'Workspace data exceeds the 1 MB limit' using errcode = '22023';
  end if;

  select * into current_row
    from public.user_workspaces
    where user_id = current_user_id
    for update;

  if not found then
    if coalesce(p_expected_version, 0) <> 0 then
      return jsonb_build_object('ok', false, 'version', 0, 'data', null);
    end if;

    begin
      insert into public.user_workspaces (user_id, data, version, updated_at)
      values (current_user_id, p_data, 1, now());
      return jsonb_build_object('ok', true, 'version', 1);
    exception when unique_violation then
      select * into current_row
        from public.user_workspaces
        where user_id = current_user_id;
      return jsonb_build_object('ok', false, 'version', current_row.version, 'data', current_row.data);
    end;
  end if;

  if current_row.version <> p_expected_version then
    return jsonb_build_object(
      'ok', false,
      'version', current_row.version,
      'data', current_row.data
    );
  end if;

  update public.user_workspaces
    set data = p_data,
        version = current_row.version + 1,
        updated_at = now()
    where user_id = current_user_id;

  return jsonb_build_object('ok', true, 'version', current_row.version + 1);
end;
$$;

revoke all on function public.save_my_workspace(jsonb, bigint) from public, anon, authenticated;
grant execute on function public.save_my_workspace(jsonb, bigint) to authenticated;

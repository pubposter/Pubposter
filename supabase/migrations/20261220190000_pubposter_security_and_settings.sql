-- Pubposter: security and account settings hardening
-- Applied to the Supabase project pqxhylezcjpymzsdzvrl.
revoke execute on function public.pubposter_is_admin() from public, anon;
grant execute on function public.pubposter_is_admin() to authenticated;
revoke execute on function public.pubposter_new_user() from public, anon, authenticated;

create or replace function public.pubposter_update_client_settings(
  p_comptes jsonb default null,
  p_demande integer default null,
  p_demande_at timestamptz default null
) returns void
language plpgsql security definer set search_path = public
as $$
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if p_comptes is not null then
    if jsonb_typeof(p_comptes) <> 'array' then raise exception 'comptes must be a JSON array'; end if;
    update public.clients set comptes = p_comptes where user_id = auth.uid();
  end if;
  if p_demande is not null then
    if p_demande not in (10,50,100,500) then raise exception 'Invalid credit request'; end if;
    update public.clients set demande = p_demande, demande_at = coalesce(p_demande_at, now()) where user_id = auth.uid();
  end if;
end;
$$;
revoke all on function public.pubposter_update_client_settings(jsonb,integer,timestamptz) from public, anon;
grant execute on function public.pubposter_update_client_settings(jsonb,integer,timestamptz) to authenticated;

create or replace function public.consume_pubposter_credits(p_amount integer default 1)
returns integer language plpgsql security definer set search_path = public
as $$
declare new_balance integer;
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  if p_amount is null or p_amount < 1 or p_amount > 100 then raise exception 'invalid_amount'; end if;
  update public.clients set credits = credits - p_amount
  where user_id = auth.uid() and credits >= p_amount
  returning credits into new_balance;
  if new_balance is null then raise exception 'insufficient_credits'; end if;
  return new_balance;
end;
$$;
revoke all on function public.consume_pubposter_credits(integer) from public, anon;
grant execute on function public.consume_pubposter_credits(integer) to authenticated;

create or replace function public.pubposter_sync_client_stats()
returns trigger language plpgsql security definer set search_path = public
as $$
declare target uuid;
begin
  target := coalesce(new.user_id, old.user_id);
  update public.clients c
  set n_items = (select count(*)::integer from public.items i where i.user_id = target),
      pubs = (select coalesce(sum(coalesce((i.data->>'pubs')::integer,0)),0)::integer from public.items i where i.user_id = target)
  where c.user_id = target;
  return null;
end;
$$;
drop trigger if exists pubposter_items_stats on public.items;
create trigger pubposter_items_stats after insert or update or delete on public.items
for each row execute function public.pubposter_sync_client_stats();
revoke all on function public.pubposter_sync_client_stats() from public, anon, authenticated;

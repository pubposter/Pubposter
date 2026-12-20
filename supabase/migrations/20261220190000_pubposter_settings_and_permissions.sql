-- Pubposter: RPC de paramètres client (RLS + auth.uid)
create or replace function public.pubposter_update_client_settings(p_comptes jsonb default null,p_demande integer default null,p_demande_at timestamptz default null)
returns void language plpgsql security definer set search_path=public as $$
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 if p_comptes is not null then
  if jsonb_typeof(p_comptes)<>'array' then raise exception 'comptes must be a JSON array'; end if;
  update public.clients set comptes=p_comptes where user_id=auth.uid();
 end if;
 if p_demande is not null then
  if p_demande not in (10,50,100,500) then raise exception 'Invalid credit request'; end if;
  update public.clients set demande=p_demande,demande_at=coalesce(p_demande_at,now()) where user_id=auth.uid();
 end if;
end; $$;
revoke all on function public.pubposter_update_client_settings(jsonb,integer,timestamptz) from public,anon;
grant execute on function public.pubposter_update_client_settings(jsonb,integer,timestamptz) to authenticated;
revoke execute on function public.pubposter_is_admin() from public,anon;
grant execute on function public.pubposter_is_admin() to authenticated;
revoke execute on function public.pubposter_new_user() from public,anon,authenticated;

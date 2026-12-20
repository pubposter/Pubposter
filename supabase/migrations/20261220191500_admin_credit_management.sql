-- Pubposter: administrator-only credit top-up
create or replace function public.pubposter_admin_add_credits(p_user_id uuid,p_amount integer)
returns integer language plpgsql security definer set search_path=public as $$
declare balance integer;
begin
 if auth.uid() is null or not public.pubposter_is_admin() then raise exception 'admin_required'; end if;
 if p_amount not in (10,50,100,500) then raise exception 'invalid_amount'; end if;
 update public.clients set credits=credits+p_amount,plan=p_amount,demande=null,demande_at=null
 where user_id=p_user_id returning credits into balance;
 if balance is null then raise exception 'client_not_found'; end if;
 return balance;
end; $$;
revoke all on function public.pubposter_admin_add_credits(uuid,integer) from public,anon;
grant execute on function public.pubposter_admin_add_credits(uuid,integer) to authenticated;

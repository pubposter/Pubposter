create or replace function public.pubposter_mark_item_published(
  p_item_id text,
  p_amount integer,
  p_next_date date
) returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  new_balance integer;
  current_data jsonb;
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  if p_amount is null or p_amount < 1 or p_amount > 100 then raise exception 'invalid_amount'; end if;
  select data into current_data
    from public.items
   where user_id = auth.uid() and id = p_item_id
   for update;
  if current_data is null then raise exception 'item_not_found'; end if;
  update public.clients
     set credits = credits - p_amount
   where user_id = auth.uid() and credits >= p_amount
   returning credits into new_balance;
  if new_balance is null then raise exception 'insufficient_credits'; end if;
  update public.items
     set data = jsonb_set(
       jsonb_set(current_data, '{pubs}', to_jsonb(coalesce((current_data->>'pubs')::integer,0) + p_amount), true),
       '{next}', to_jsonb(p_next_date::text), true
     ),
     updated_at = now()
   where user_id = auth.uid() and id = p_item_id;
  return new_balance;
end;
$$;
revoke all on function public.pubposter_mark_item_published(text,integer,date) from public, anon;
grant execute on function public.pubposter_mark_item_published(text,integer,date) to authenticated;

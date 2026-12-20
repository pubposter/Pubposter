(() => {
  const URL='https://pqxhylezcjpymzsdzvrl.supabase.co';
  const KEY='sb_publishable_EqCg_2EpFArptJ6lfDr0mg_Y8-MPA2a';
  const client=window.supabase?.createClient(URL,KEY);
  document.addEventListener('click',async event=>{
    const button=event.target.closest('button[data-add][data-user]');
    if(!button)return;
    event.preventDefault();event.stopPropagation();event.stopImmediatePropagation();
    if(!client){alert('Connexion Supabase indisponible.');return}
    button.disabled=true;
    const {error}=await client.rpc('pubposter_admin_add_credits',{p_user_id:button.dataset.user,p_amount:Number(button.dataset.add)});
    if(error){alert('Recharge impossible : '+error.message);button.disabled=false;return}
    location.reload();
  },true);
})();
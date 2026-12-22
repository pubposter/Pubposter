(() => {
'use strict';
const URL='https://pqxhylezcjpymzsdzvrl.supabase.co';
const KEY='sb_publishable_EqCg_2EpFArptJ6lfDr0mg_Y8-MPA2a';
const sb=window.supabase?.createClient(URL,KEY);
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const id=()=>crypto.randomUUID();
const day=()=>new Date().toISOString().slice(0,10);
const date=s=>s?new Date(s+'T12:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'}):'—';
const plans=[{n:10,p:'9,90'},{n:50,p:'19,90'},{n:100,p:'25,90'},{n:500,p:'45,90'}];
let user=null,profile=null,client=null,items=[],admin=false,editing=null,photo=null,photos=[],accounts=[];
function toast(t){const e=$('#toast');e.textContent=t;e.hidden=false;setTimeout(()=>e.hidden=true,3200)}
function status(t,bad=false){$('#mode').textContent=t;$('#mode').classList.toggle('warn',bad)}
function openAuth(signup=false){$('#auth-box').hidden=false;$('#auth-shade').hidden=false;setAuth(signup?'signup':'login')}
function closeAuth(){$('#auth-box').hidden=true;$('#auth-shade').hidden=true}
function setAuth(m){$('#auth-title').textContent=m==='login'?'Connexion':'Créer un compte';$('#auth-submit').textContent=m==='login'?'Se connecter':'Créer mon compte';$('#auth-toggle').textContent=m==='login'?'Créer un compte':'J’ai déjà un compte';$('#auth-name').hidden=m==='login';$('#auth-name-label').hidden=m==='login';$('#auth-name').required=m==='signup';$('#auth-password').autocomplete=m==='login'?'current-password':'new-password';$('#auth-info').textContent=''}
function showView(v){if(!user&&['aujourdhui','annonces','messages','comptes','abonnement','admin'].includes(v)){openAuth();return}location.hash=v}
function render(){
 const count=items.length, due=items.filter(x=>(x.next||'')<=day()), pubs=items.reduce((a,x)=>a+Number(x.pubs||0),0);
 $('#cred').textContent=(client?.credits??0)+' crédits';
 $('#kpis').innerHTML=[[due.length,'annonces à traiter'],[client?.credits??0,'crédits restants'],[pubs,'publications réalisées']].map(([n,l])=>'<div class="kpi"><b>'+n+'</b>'+l+'</div>').join('');
 $('#d-title').textContent=due.length?'Vos annonces à publier':'Votre planning est à jour';
 $('#due').innerHTML=due.length?due.map(cardToday).join(''):'<p class="note">Aucune publication à faire aujourd’hui. Ajoutez une annonce pour commencer.</p>';
 $('#soon').innerHTML=items.filter(x=>(x.next||'')>day()).sort((a,b)=>a.next.localeCompare(b.next)).map(x=>'<div class="card"><div><b>'+esc(x.titre)+'</b><div class="meta">Prochaine date : '+date(x.next)+'</div></div></div>').join('')||'<p class="note">Aucune autre publication programmée.</p>';
 $('#list').innerHTML=items.length?items.map(x=>'<div class="card">'+((x.photos||(x.photo?[x.photo]:[])).filter(Boolean).length?'<div class="row">'+(x.photos||(x.photo?[x.photo]:[])).filter(Boolean).slice(0,6).map(src=>'<img src="'+src+'" alt="Photo de '+esc(x.titre)+'" style="width:68px;height:68px;object-fit:cover;border-radius:9px">').join('')+'</div>':'')+'<div><b>'+esc(x.titre)+'</b><div class="meta">'+esc(x.prix)+' € · '+esc((x.plats||[]).join(' / '))+' · prochaine : '+date(x.next)+'</div>'+(x.lbcUrl?'<p class="note"><a href="'+esc(x.lbcUrl)+'" target="_blank" rel="noopener">Ouvrir l’annonce Leboncoin ↗</a></p>':'')+'<div class="row"><button class="sm" data-open="'+esc(x.id)+'" data-platform="Leboncoin">Préparer sur Leboncoin</button><button class="ghost sm" data-edit="'+esc(x.id)+'">Modifier</button><button class="ghost sm" data-copy="'+esc(x.id)+'">Copier le texte</button><button class="ghost sm" data-del="'+esc(x.id)+'">Supprimer</button></div></div></div>').join(''):'<p class="note">Aucune annonce enregistrée.</p>';
 $('#cl').innerHTML=accounts.map(a=>'<div class="card"><div><b>'+esc(a.nom)+'</b><div class="meta">'+esc(a.plat)+' · connexion manuelle</div></div><div class="row"><button class="ghost sm" data-account-open="'+esc(a.plat)+'">Ouvrir '+esc(a.plat)+'</button><button class="ghost sm" data-account-del="'+esc(a.id)+'">Retirer</button></div></div>').join('')||'<p class="note">Ajoutez un compte Leboncoin ou Vinted.</p>';
 $('#f-compte').innerHTML='<option value="">Aucun compte associé</option>'+accounts.map(a=>'<option value="'+esc(a.id)+'">'+esc(a.nom)+'</option>').join('');
 $('#m-item').innerHTML=items.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.titre)+'</option>').join('');
 $('#a-cred').textContent=client?.credits??0;
 $('#a-plan').textContent=client?.demande?'Demande en attente : '+client.demande+' crédits.':'1 crédit = 1 publication. Demandez une recharge depuis votre espace.';
 $('#a-plans').innerHTML=plans.map(p=>'<div class="plan"><h3>'+p.n+' crédits</h3><div class="p">'+p.p+' €<small> / pack</small></div><button class="sm" data-buy="'+p.n+'">Demander</button></div>').join('');
 $('#a-note').textContent='Le paiement en ligne sera ajouté après validation de la version de lancement. Les demandes sont traitées par Pubposter.';
 if($('#n-adm'))$('#n-adm').hidden=!admin;$('#t-adm').hidden=!admin;
}
function cardToday(x){const places=(x.villes||[]).join(', ');return '<div class="card"><div><b>'+esc(x.titre)+'</b><div class="meta">'+esc(x.prix)+' € · '+esc(places)+'</div><p class="note">'+esc(x.desc||'')+'</p><div class="row">'+(x.plats||[]).map(p=>'<button class="sm" data-open="'+esc(x.id)+'" data-platform="'+esc(p)+'">Copier et ouvrir '+esc(p)+'</button>').join('')+'<button class="ghost sm" data-done="'+esc(x.id)+'">Marquer publié</button></div></div></div>'}
async function load(){
 if(!user)return;
 status('Chargement de votre espace sécurisé…');
 const [p,c,it]=await Promise.all([
  sb.from('profiles').select('*').eq('id',user.id).single(),
  sb.from('clients').select('*').eq('user_id',user.id).single(),
  sb.from('items').select('*').eq('user_id',user.id).order('updated_at',{ascending:false})
 ]);
 if(p.error||c.error||it.error){status('Impossible de charger votre espace. Réessayez.',true);toast((p.error||c.error||it.error).message);return}
 profile=p.data;client=c.data;admin=profile.role==='admin';accounts=Array.isArray(client.comptes)?client.comptes:[];
 items=(it.data||[]).map(r=>({...r.data,id:r.id}));
 $('#auth-open').hidden=true;$('#auth-out').hidden=false;
 status('Connecté · vos annonces sont enregistrées dans votre espace.');
 render();if(admin)await loadAdmin();route();
}
async function saveItem(x){
 const stored=[];
 for(const src of (x.photos||[])){
  if(typeof src==='string'&&src.startsWith('data:image/')){
   const blob=await (await fetch(src)).blob();
   const path=user.id+'/'+x.id+'/'+crypto.randomUUID()+'.jpg';
   const {error:uploadError}=await sb.storage.from('listing-photos').upload(path,blob,{contentType:'image/jpeg',upsert:false});
   if(uploadError)throw uploadError;
   const {data}=sb.storage.from('listing-photos').getPublicUrl(path);
   stored.push(data.publicUrl);
  }else if(typeof src==='string'&&src) stored.push(src);
 }
 x.photos=stored;x.photo=stored[0]||null;
 const {error}=await sb.from('items').upsert({id:x.id,user_id:user.id,data:x,updated_at:new Date().toISOString()});
 if(error)throw error;
 await load();
}
async function saveAccounts(){const {error}=await sb.rpc('pubposter_update_client_settings',{p_comptes:accounts,p_demande:null,p_demande_at:null});if(error)throw error;await load()}
async function loadAdmin(){
 const {data,error}=await sb.from('clients').select('*');
 if(error){toast(error.message);return}
 const list=data||[];
 $('#ad-kpis').innerHTML=[[list.length,'clients'],[list.reduce((s,x)=>s+(x.n_items||0),0),'annonces'],[list.reduce((s,x)=>s+(x.pubs||0),0),'publications'],[list.filter(x=>x.demande).length,'demandes de crédits']].map(([n,l])=>'<div class="kpi"><b>'+n+'</b>'+l+'</div>').join('');
 $('#ad-list').innerHTML=list.map(c=>'<div class="card"><div><b>Client '+esc(c.user_id.slice(0,8))+'</b><div class="meta">'+c.credits+' crédits · '+c.n_items+' annonces · '+(c.demande?'demande '+c.demande+' crédits':'aucune demande')+'</div><div class="row">'+plans.map(p=>'<button class="ghost sm" data-add="'+p.n+'" data-user="'+c.user_id+'">+ '+p.n+'</button>').join('')+'</div></div></div>').join('')||'<p>Aucun client pour le moment.</p>';
}
function route(){
 const h=location.hash.slice(1)||'accueil',app=['aujourdhui','annonces','messages','comptes','abonnement','admin'].includes(h);
 $$('[data-view]').forEach(x=>x.hidden=x.dataset.view!==(app?'app':'accueil'));
 if(app&&!user){openAuth();location.hash='accueil';return}
 if(h==='admin'&&!admin){location.hash='aujourdhui';return}
 $('#n-acc')?.classList.toggle('on',!app);$('#n-app')?.classList.toggle('on',app&&h!=='admin');$('#n-adm')?.classList.toggle('on',h==='admin');
 $$('[data-tab]').forEach(x=>x.hidden=x.dataset.tab!==h);$$('.tabs a').forEach(x=>x.classList.toggle('on',x.dataset.t===h));
 if(app)render();
}
function edit(x){
 editing=x?.id||null;photo=x?.photo||null;photos=x?.photos||(photo?[photo]:[]);
 $('#ed-h').textContent=x?'Modifier une annonce':'Nouvelle annonce';
 $('#f-titre').value=x?.titre||'';$('#f-prix').value=x?.prix??'';$('#f-cat').value=x?.cat||'';$('#f-desc').value=x?.desc||'';
 $('#f-lbc').checked=(x?.plats||['Leboncoin']).includes('Leboncoin');$('#f-vinted').checked=(x?.plats||[]).includes('Vinted');
 $('#f-ville-in').value=(x?.villes||[]).join(', ');$('#f-lbc-url').value=x?.lbcUrl||'';$('#f-freq').value=String(x?.freq||3);$('#f-compte').value=x?.compte||'';
 $('#f-photos').innerHTML=photos.map((src,i)=>'<div style="position:relative"><img src="'+src+'" alt="Photo '+(i+1)+'" style="width:82px;height:82px;object-fit:cover;border-radius:10px"><button type="button" class="ghost sm" data-photo-remove="'+i+'" style="position:absolute;right:2px;top:2px;padding:3px 7px">×</button></div>').join('');$('#f-photo').value='';$('#ed').hidden=false;
}
$('#auth-open').addEventListener('click',()=>openAuth());
$('#auth-close').addEventListener('click',closeAuth);$('#auth-shade').addEventListener('click',closeAuth);
$('#auth-toggle').addEventListener('click',()=>setAuth($('#auth-name').hidden?'signup':'login'));
$('#auth-form').addEventListener('submit',async e=>{
 e.preventDefault();const btn=$('#auth-submit');btn.disabled=true;const email=$('#auth-email').value.trim(),password=$('#auth-password').value;
 const r=$('#auth-name').hidden?await sb.auth.signInWithPassword({email,password}):await sb.auth.signUp({email,password,options:{data:{display_name:$('#auth-name').value.trim()},emailRedirectTo:'https://pubposter.github.io/Pubposter/'}});
 btn.disabled=false;if(r.error){$('#auth-info').textContent=r.error.message;return}
 if(!r.data.session){$('#auth-info').textContent='Compte créé. Vérifiez votre e-mail pour confirmer votre adresse, puis connectez-vous.';return}
 closeAuth();user=r.data.user;await load();
});
$('#auth-out').addEventListener('click',async()=>{await sb.auth.signOut();user=null;profile=null;client=null;items=[];admin=false;$('#auth-open').hidden=false;$('#auth-out').hidden=true;location.hash='accueil';status('Déconnecté. Vos annonces en ligne restent dans votre compte.');route()});
$('#lead')?.addEventListener('submit',e=>{e.preventDefault();$('#auth-email').value=$('#l-mail').value;openAuth(true)});
$('#bulk-import').addEventListener('click',async()=>{
 const file=$('#bulk-file').files?.[0];if(!file){toast('Choisis un fichier CSV.');return}
 const btn=$('#bulk-import');btn.disabled=true;btn.textContent='Import en cours…';
 try{
  const raw=await file.text();
  const first=(raw.split(/\r?\n/,1)[0]||'');
  const sep=(first.match(/;/g)||[]).length>=(first.match(/,/g)||[]).length?';':',';
  const parseLine=line=>{const out=[];let v='',q=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'&&q&&line[i+1]==='"'){v+='"';i++}else if(c==='"')q=!q;else if(c===sep&&!q){out.push(v.trim());v=''}else v+=c}out.push(v.trim());return out};
  const lines=raw.split(/\r?\n/).filter(x=>x.trim());if(lines.length<2)throw new Error('Le CSV doit contenir une ligne de titres et au moins une annonce.');
  const headers=parseLine(lines[0]).map(x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''));
  const ix=(...names)=>headers.findIndex(x=>names.includes(x));
  const ti=ix('titre','title'),pi=ix('prix','price'),di=ix('description','desc'),ci=ix('categorie','category','cat'),vi=ix('ville','city'),pl=ix('plateformes','platforms');
  if(ti<0)throw new Error('La première colonne doit être « titre ».');
  const rows=lines.slice(1).map(parseLine).filter(r=>r.some(Boolean)).map(r=>({id:id(),titre:(r[ti]||'').trim(),prix:Math.max(0,Number((r[pi]||'0').replace(',','.'))||0),desc:r[di]||'',cat:r[ci]||'',villes:vi>=0&&r[vi]?[r[vi]]:[],plats:pl>=0&&r[pl]?r[pl].split(/[|/]/).map(x=>x.trim()).filter(x=>['Leboncoin','Vinted'].includes(x)):['Leboncoin'],photos:[],photo:null,freq:3,compte:'',next:day(),pubs:0})).filter(x=>x.titre);
  if(!rows.length)throw new Error('Aucune annonce avec un titre valide.');
  if(rows.length>100)throw new Error('Maximum 100 annonces par import.');
  const payload=rows.map(x=>({id:x.id,user_id:user.id,data:x,updated_at:new Date().toISOString()}));
  const {error}=await sb.from('items').upsert(payload);if(error)throw error;
  await load();$('#bulk-file').value='';toast(rows.length+' annonces importées dans Pubposter.');
 }catch(err){toast(err.message||'Échec de l’import CSV.')}
 finally{btn.disabled=false;btn.textContent='Importer les annonces CSV'}
});
$('#new').addEventListener('click',()=>edit(null));$('#f-cancel').addEventListener('click',()=>$('#ed').hidden=true);
$('#f-agent').addEventListener('click',async()=>{
 let image=photos[0];
 if(!image){toast('Ajoute au moins une photo avant de lancer l’agent.');return}
 const btn=$('#f-agent'),out=$('#f-agent-result');
 btn.disabled=true;btn.textContent='🤖 Analyse de la photo…';out.textContent='L’agent examine le produit et prépare une proposition.';
 try{
  if(!image.startsWith('data:image/')){const response=await fetch(image);if(!response.ok)throw new Error('Impossible de charger cette photo.');const blob=await response.blob();image=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(blob)})}
  const {data,error}=await sb.functions.invoke('listing-agent',{body:{title:$('#f-titre').value,description:$('#f-desc').value,category:$('#f-cat').value,image}});
  if(error)throw error;if(data?.error)throw new Error(data.error);
  if(data.title)$('#f-titre').value=data.title;
  const q=data.image_search_query||data.product_summary||'';
  out.innerHTML='<b>Produit identifié :</b> '+esc(data.product_summary||'Analyse terminée')+(q?'<br><a href="https://www.google.com/search?tbm=isch&q='+encodeURIComponent(q)+'" target="_blank" rel="noopener">Voir des images de référence similaires ↗</a>':'')+'<br><span class="warn">Les images de référence ne remplacent pas les photos réelles de ton article.</span>';
  toast('Analyse terminée : vérifie le titre proposé.');
 }catch(err){out.textContent=err.message||'L’agent IA est indisponible.';toast(out.textContent)}
 finally{btn.disabled=false;btn.textContent='🤖 Analyser mon annonce avec l’agent IA'}
});
$('#f-ai-title').addEventListener('click',async()=>{
 const title=$('#f-titre').value.trim();if(!title){toast('Saisis d’abord le titre actuel.');return}
 const btn=$('#f-ai-title');btn.disabled=true;btn.textContent='✨ Amélioration…';
 try{const {data,error}=await sb.functions.invoke('rewrite-listing-title',{body:{title,description:$('#f-desc').value,category:$('#f-cat').value}});if(error)throw error;if(data?.error)throw new Error(data.error);if(!data?.title)throw new Error('Aucun titre reçu.');$('#f-titre').value=data.title;toast('Titre amélioré. Vérifie-le avant d’enregistrer.')}
 catch(err){toast(err.message||'Impossible de générer le titre')}
 finally{btn.disabled=false;btn.textContent='✨ Améliorer le titre avec l’IA'}
});

$('#f-photo').addEventListener('change',async e=>{
 const files=[...e.target.files].slice(0,Math.max(0,6-photos.length));
 for(const f of files){if(!f.type.startsWith('image/'))continue;const data=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(f)});const src=await new Promise(resolve=>{const im=new Image();im.onload=()=>{const k=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);resolve(c.toDataURL('image/jpeg',.78))};im.src=data});photos.push(src)}
 $('#f-photos').innerHTML=photos.map((src,i)=>'<div style="position:relative"><img src="'+src+'" alt="Photo '+(i+1)+'" style="width:82px;height:82px;object-fit:cover;border-radius:10px"><button type="button" class="ghost sm" data-photo-remove="'+i+'" style="position:absolute;right:2px;top:2px;padding:3px 7px">×</button></div>').join('');
 e.target.value='';
});
$('#ed').addEventListener('submit',async e=>{
 e.preventDefault();const plats=[...($('#f-lbc').checked?['Leboncoin']:[]),...($('#f-vinted').checked?['Vinted']:[])];if(!plats.length){toast('Choisissez au moins une plateforme');return}
 const villes=$('#f-ville-in').value.split(',').map(x=>x.trim()).filter(Boolean);
 const lbcUrl=$('#f-lbc-url').value.trim();if(lbcUrl&&!/^https:\/\/(www\.)?leboncoin\.fr\//i.test(lbcUrl)){toast('Colle un lien Leboncoin valide commençant par https://www.leboncoin.fr/');return}const x={id:editing||id(),titre:$('#f-titre').value.trim(),lbcUrl,photos,photo:photos[0]||null,prix:Number($('#f-prix').value)||0,cat:$('#f-cat').value.trim(),desc:$('#f-desc').value.trim(),plats,villes,freq:Number($('#f-freq').value),compte:$('#f-compte').value,next:editing?(items.find(i=>i.id===editing)?.next||day()):day(),pubs:editing?(items.find(i=>i.id===editing)?.pubs||0):0};
 try{$('#f-save').disabled=true;await saveItem(x);$('#ed').hidden=true;toast('Annonce enregistrée')}catch(err){toast(err.message)}finally{$('#f-save').disabled=false}
});
$('#cf').addEventListener('submit',async e=>{e.preventDefault();accounts.push({id:id(),nom:$('#c-nom').value.trim(),plat:$('#c-plat').value});try{await saveAccounts();$('#c-nom').value='';toast('Compte ajouté')}catch(err){toast(err.message)}});
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 try{
 if(d.photoRemove!==undefined){photos.splice(Number(d.photoRemove),1);$('#f-photos').innerHTML=photos.map((src,i)=>'<div style="position:relative"><img src="'+src+'" alt="Photo '+(i+1)+'" style="width:82px;height:82px;object-fit:cover;border-radius:10px"><button type="button" class="ghost sm" data-photo-remove="'+i+'" style="position:absolute;right:2px;top:2px;padding:3px 7px">×</button></div>').join('')}
 if(d.edit)edit(items.find(x=>x.id===d.edit));
 if(d.copy){const x=items.find(x=>x.id===d.copy);if(x)await navigator.clipboard.writeText(x.titre+'\n\n'+x.desc+'\n\nPrix : '+x.prix+' €');toast('Texte copié')}
 if(d.del){if(confirm('Supprimer cette annonce ?')){const {error}=await sb.from('items').delete().eq('user_id',user.id).eq('id',d.del);if(error)throw error;await load();toast('Annonce supprimée')}}
 if(d.accountOpen){window.open(d.accountOpen==='Vinted'?'https://www.vinted.fr/':'https://www.leboncoin.fr/','_blank','noopener')}
 if(d.accountDel){accounts=accounts.filter(x=>x.id!==d.accountDel);await saveAccounts()}
 if(d.open){const x=items.find(x=>x.id===d.open);await navigator.clipboard.writeText(x.titre+'\n\n'+x.desc+'\n\nPrix : '+x.prix+' €');window.open(d.platform==='Vinted'?'https://www.vinted.fr/items/new':'https://www.leboncoin.fr/deposer-une-annonce','_blank','noopener');toast('Texte copié : collez-le dans la plateforme')}
 if(d.done){const x=items.find(x=>x.id===d.done);if(!x)throw new Error('Annonce introuvable.');const n=(x.plats||[]).reduce((s,p)=>s+(p==='Leboncoin'?Math.max(1,(x.villes||[]).length):1),0);const next=new Date(Date.now()+Number(x.freq||3)*86400000).toISOString().slice(0,10);const {error}=await sb.rpc('pubposter_mark_item_published',{p_item_id:x.id,p_amount:n,p_next_date:next});if(error)throw error;await load();toast(n+' crédit(s) utilisé(s) · prochaine date : '+date(next))}
 if(d.buy){const {error}=await sb.rpc('pubposter_update_client_settings',{p_comptes:null,p_demande:Number(d.buy),p_demande_at:new Date().toISOString()});if(error)throw error;await load();toast('Demande envoyée')}
 }catch(err){toast(err.message||'Une erreur est survenue')}
});
$('#m-go').addEventListener('click',async()=>{
 const raw=$('#m-msg').value.trim(), item=items.find(x=>x.id===$('#m-item').value);
 if(!raw){toast('Collez d’abord le message de l’acheteur.');return}
 if(!item){toast('Sélectionnez une annonce.');return}
 const minRaw=$('#m-min').value.trim(), min=minRaw===''?null:Number(minRaw);
 if(min!==null&&(!Number.isFinite(min)||min<0||min>Number(item.prix))){toast('Le prix minimum doit être compris entre 0 et le prix affiché.');return}
 const btn=$('#m-go');btn.disabled=true;btn.textContent='✨ Préparation avec l’IA…';$('#m-out').value='';
 try{
  const {data,error}=await sb.functions.invoke('buyer-reply',{body:{buyer_message:raw,title:item.titre,description:item.desc,price:Number(item.prix),minimum_price:min}});
  if(error)throw error;if(data?.error)throw new Error(data.error);if(!data?.reply)throw new Error('Aucune réponse reçue.');
  $('#m-out').value=data.reply;toast('Réponse préparée. Relis-la avant de l’envoyer.');
 }catch(err){toast(err.message||'Impossible de préparer la réponse IA.')}
 finally{btn.disabled=false;btn.textContent='✨ Préparer une réponse avec l’IA'}
});
$('#m-copy').addEventListener('click',async()=>{if($('#m-out').value)await navigator.clipboard.writeText($('#m-out').value);toast('Réponse copiée')});
(async()=>{if(!sb){status('Connexion indisponible : bibliothèque Supabase non chargée.',true);return}const {data:{session}}=await sb.auth.getSession();if(session){user=session.user;await load()}else status('Bienvenue sur Pubposter. Créez votre compte pour commencer.');sb.auth.onAuthStateChange((_e,s)=>{if(s&&!user){user=s.user;load()}else if(!s&&user){user=null;route()}});route()})();
})();
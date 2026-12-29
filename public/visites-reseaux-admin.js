/* GREAT EXPERTIZ — Visites & réseaux, interface compatible avec admin.html */
(function(){
  'use strict';
  function esc(v){return String(v==null?'':v).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function base(){return location.href.split('?')[0].split('#')[0].replace(/[^\/]*$/,'');}
  function card(t,v,s){return '<div style="flex:1;min-width:100px;background:var(--paper-dim,#eef4f8);border-radius:10px;padding:10px"><div style="font-size:.72rem;color:var(--grey,#5b7285)">'+esc(t)+'</div><div style="font-size:1.4rem;font-weight:800">'+esc(v)+'</div><div style="font-size:.72rem;color:var(--grey,#5b7285)">'+esc(s||'')+'</div></div>';}
  function bars(rows){
    if(!rows||!rows.length)return '<div class="empty-state" style="padding:8px">Aucune donnée.</div>';
    var max=Math.max.apply(null,rows.map(function(r){return Number(r.visits)||0;}))||1;
    return rows.map(function(r){var w=Math.round((Number(r.visits)||0)/max*100);return '<div style="margin:6px 0"><div style="display:flex;justify-content:space-between;font-size:.85rem"><span>'+esc(r.name)+'</span><strong>'+r.visits+'</strong></div><div style="background:#e1ebf1;border-radius:6px;height:8px"><div style="width:'+w+'%;background:#0b9de0;height:8px;border-radius:6px"></div></div></div>';}).join('');
  }
  function request(action,extra,done){
    var params={action:action,key:typeof getKey==='function'?getKey():''};
    Object.keys(extra||{}).forEach(function(k){params[k]=extra[k];});
    if(typeof jsonpRequest!=='function'){done(null);return;}
    jsonpRequest(params,done);
  }
  function load(){
    var box=document.getElementById('audBody');if(!box)return;
    box.innerHTML='<div class="loading">Chargement…</div>';
    request('adminVisits',{},function(v){
      request('adminSocialList',{},function(s){render(v,s);});
    });
  }
  function render(v,s){
    var box=document.getElementById('audBody'),h='';
    if(!v||!v.ok){
      h+='<div class="empty-state">Les statistiques de visites ne sont pas disponibles : '+esc((v&&v.error&&!/inconnue|unauthorized/i.test(v.error))?v.error:'le module serveur Visites & réseaux doit être déployé.')+'</div>';
    }else{
      h+='<h3 style="margin:0 0 8px">Visites du site</h3><div style="display:flex;gap:8px;flex-wrap:wrap">'+card('Aujourd’hui',v.today.visits,v.today.uniques+' visiteur(s)')+card('7 jours',v.d7.visits,v.d7.uniques+' visiteur(s)')+card('30 jours',v.d30.visits,v.d30.uniques+' visiteur(s)')+'</div>';
      h+='<div style="font-size:.78rem;color:var(--grey,#5b7285);margin:6px 0 10px">'+(v.since?'Comptage depuis le '+esc(v.since)+'.':'Aucune visite enregistrée pour le moment.')+' Visiteurs uniques approximatifs.</div>';
      var max=Math.max.apply(null,(v.days||[]).map(function(d){return Number(d.visits)||0;}))||1;
      h+='<div style="display:flex;align-items:flex-end;gap:2px;height:90px;margin-bottom:4px">'+(v.days||[]).map(function(d){return '<div title="'+esc(d.d)+' : '+d.visits+'" style="flex:1;background:#0b9de0;border-radius:3px 3px 0 0;height:'+Math.max(2,Math.round((Number(d.visits)||0)/max*100))+'%"></div>';}).join('')+'</div><div style="font-size:.72rem;color:var(--grey,#5b7285);margin-bottom:12px">Visites par jour, 30 derniers jours</div>';
      h+='<h4 style="margin:10px 0 4px">Provenance (30 jours)</h4>'+bars(v.sources);
      h+='<h4 style="margin:14px 0 4px">Pages les plus vues (30 jours)</h4>'+bars(v.pages);
    }
    h+='<h3 style="margin:20px 0 8px">Mes réseaux affiliés</h3>';
    if(!s||!s.ok){
      h+='<div class="empty-state">Suivi des réseaux indisponible : vérifiez le module serveur.</div>';
    }else{
      var byName={};(s.networks||[]).forEach(function(n){byName[n.reseau]=n;});
      h+='<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:.88rem"><thead><tr><th style="text-align:left;padding:6px">Réseau</th><th style="text-align:right;padding:6px">Abonnés</th><th style="text-align:right;padding:6px">Évolution</th><th style="text-align:right;padding:6px">Visites (30 j)</th><th style="text-align:left;padding:6px">Lien suivi</th></tr></thead><tbody>';
      var src={};if(v&&v.ok)(v.sources||[]).forEach(function(x){src[x.name]=x.visits;});
      ['Facebook','Instagram','TikTok','WhatsApp','YouTube','LinkedIn','X','Autre'].forEach(function(name){
        var n=byName[name],key=name.toLowerCase(),vis=src[key]||0,ev='—';
        if(n&&n.prev!==null&&n.prev!==undefined){var diff=Number(n.abonnes)-Number(n.prev);ev=(diff>0?'+':'')+diff;}
        var link=base()+'index.html?src='+encodeURIComponent(key);
        h+='<tr style="border-top:1px solid #d6e4ec"><td style="padding:6px">'+esc(name)+'</td><td style="text-align:right;padding:6px">'+(n&&n.abonnes!==null?n.abonnes:'—')+'</td><td style="text-align:right;padding:6px">'+ev+'</td><td style="text-align:right;padding:6px">'+vis+'</td><td style="padding:6px"><button type="button" class="refresh-btn aud-copy" data-l="'+esc(link)+'">Copier</button></td></tr>';
      });
      h+='</tbody></table></div><div style="font-size:.75rem;color:var(--grey,#5b7285);margin-top:6px">Les abonnés sont saisis manuellement. Les visites par réseau sont indicatives : utilisez le lien suivi pour vos publications.</div>';
      h+='<div class="ge-dos-box" style="margin-top:10px"><strong>Mettre à jour les abonnés</strong><div class="row2" style="margin-top:8px"><div><label>Réseau</label><select id="audNet">'+['Facebook','Instagram','TikTok','WhatsApp','YouTube','LinkedIn','X','Autre'].map(function(n){return '<option>'+n+'</option>';}).join('')+'</select></div><div><label>Nombre d’abonnés</label><input id="audNb" type="number" min="0" inputmode="numeric"></div></div><div class="ge-actions"><button type="button" class="status-save" id="audSave">Enregistrer</button><span id="audMsg" style="font-size:.85rem"></span></div></div>';
    }
    box.innerHTML=h;
    [].forEach.call(box.querySelectorAll('.aud-copy'),function(b){b.addEventListener('click',function(){var link=b.getAttribute('data-l');if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(link).then(function(){b.textContent='Copié ✓';},function(){prompt('Copiez ce lien :',link);});}else prompt('Copiez ce lien :',link);});});
    var save=document.getElementById('audSave');
    if(save)save.addEventListener('click',function(){
      var amount=document.getElementById('audNb').value,msg=document.getElementById('audMsg');
      if(amount===''||Number(amount)<0||!Number.isInteger(Number(amount))){msg.style.color='#b3261e';msg.textContent='Indiquez un nombre entier valide.';return;}
      save.disabled=true;msg.textContent='Enregistrement…';
      request('adminSocialSave',{reseau:document.getElementById('audNet').value,abonnes:amount},function(r){
        if(r&&r.ok)load();else{save.disabled=false;msg.style.color='#b3261e';msg.textContent=(r&&r.error)||'Échec.';}
      });
    });
  }
  function init(){var refresh=document.getElementById('audRefresh');if(refresh)refresh.addEventListener('click',load);var exclude=document.getElementById('geAnalyticsExclude');if(exclude){try{exclude.checked=localStorage.getItem('geAnalyticsExclude')==='1';}catch(e){}exclude.addEventListener('change',function(){try{if(exclude.checked)localStorage.setItem('geAnalyticsExclude','1');else localStorage.removeItem('geAnalyticsExclude');}catch(e){}});}}
  window.GE_VISITS_ADMIN={load:load};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

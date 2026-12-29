/* GREAT EXPERTIZ — interface d'administration Visites & réseaux */
(function () {
  'use strict';
  function el(id){ return document.getElementById(id); }
  function esc(v){ return String(v == null ? '' : v).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  function request(action, extra, cb){
    if(typeof window.jsonpRequest !== 'function'){ cb(null); return; }
    var p={action:action,key:typeof window.getKey==='function'?window.getKey():''};
    Object.keys(extra||{}).forEach(function(k){p[k]=extra[k];});
    window.jsonpRequest(p,cb);
  }
  function renderStats(r){
    el('geVisitToday').textContent=r.today.visits;
    el('geVisitorToday').textContent='Visiteurs uniques approximatifs : '+r.today.visitors;
    el('geVisit7').textContent=r.last7.visits;
    el('geVisitor7').textContent='Visiteurs uniques approximatifs : '+r.last7.visitors;
    el('geVisit30').textContent=r.last30.visits;
    el('geVisitor30').textContent='Visiteurs uniques approximatifs : '+r.last30.visitors;
    var chart=el('geVisitsChart'), max=1;
    (r.chart||[]).forEach(function(x){max=Math.max(max,Number(x.visits)||0);});
    chart.innerHTML='';
    (r.chart||[]).forEach(function(x){
      var wrap=document.createElement('div');wrap.style.cssText='flex:1;min-width:2px;height:100%;display:flex;align-items:end;justify-content:center';
      var bar=document.createElement('div');bar.title=x.day+' : '+x.visits+' visite(s)';
      bar.style.cssText='width:100%;max-width:16px;min-height:2px;height:'+Math.max(2,(Number(x.visits)||0)/max*100)+'%;background:#27a9e1;border-radius:3px 3px 0 0';
      wrap.appendChild(bar);chart.appendChild(wrap);
    });
    var src=el('geVisitsSources');src.innerHTML='';
    if(!r.sources||!r.sources.length){src.textContent='Aucune provenance enregistrée pour le moment.';return;}
    r.sources.forEach(function(x){
      var line=document.createElement('div');line.style.cssText='display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid #e3edf3';
      var n=document.createElement('span');n.textContent=x.source;
      var v=document.createElement('strong');v.textContent=x.visits;
      line.appendChild(n);line.appendChild(v);src.appendChild(line);
    });
  }
  function loadVisits(){
    el('geVisitsChart').innerHTML='<div class="loading">Chargement…</div>';
    request('adminVisits',{},function(r){
      if(!r||!r.ok){el('geVisitsChart').textContent='Statistiques indisponibles. Vérifiez que le module serveur Visites & réseaux est déployé.';return;}
      renderStats(r);
    });
    loadSocial();
  }
  function loadSocial(){
    request('adminSocialList',{},function(r){
      var box=el('geSocialNetworks');box.innerHTML='';
      if(!r||!r.ok){box.textContent='Impossible de charger les réseaux. Vérifiez le module serveur.';return;}
      (r.networks||[]).forEach(function(n){
        var row=document.createElement('div');row.style.cssText='display:grid;grid-template-columns:minmax(90px,130px) 1fr;gap:8px;padding:10px 0;border-bottom:1px solid #e3edf3';
        var label=document.createElement('label');label.textContent=n.name;label.style.cssText='font-weight:700;align-self:center';
        var fields=document.createElement('div');
        var link=document.createElement('input');link.type='url';link.placeholder='https://…';link.value=n.url||'';link.maxLength=500;link.style.cssText='width:100%;padding:9px;border:1px solid #d6e4ec;margin-bottom:6px';
        var note=document.createElement('input');note.type='text';note.placeholder='Note facultative';note.value=n.note||'';note.maxLength=160;note.style.cssText='width:100%;padding:9px;border:1px solid #d6e4ec;margin-bottom:6px';
        var save=document.createElement('button');save.type='button';save.className='status-save';save.textContent='Enregistrer';
        save.addEventListener('click',function(){
          save.disabled=true;save.textContent='Enregistrement…';
          request('adminSocialSave',{id:n.id,url:link.value.trim(),note:note.value.trim()},function(res){
            save.disabled=false;save.textContent='Enregistrer';
            if(!res||!res.ok){alert(res&&res.error?res.error:'Enregistrement impossible.');return;}
            save.textContent='Enregistré ✓';setTimeout(function(){save.textContent='Enregistrer';},1400);
          });
        });
        fields.appendChild(link);fields.appendChild(note);fields.appendChild(save);row.appendChild(label);row.appendChild(fields);box.appendChild(row);
      });
    });
  }
  function init(){
    var refresh=el('geVisitsRefresh');if(refresh)refresh.addEventListener('click',loadVisits);
    var exclude=el('geAnalyticsExclude');
    if(exclude){
      try{exclude.checked=localStorage.getItem('geAnalyticsExclude')==='1';}catch(e){}
      exclude.addEventListener('change',function(){try{if(exclude.checked)localStorage.setItem('geAnalyticsExclude','1');else localStorage.removeItem('geAnalyticsExclude');}catch(e){}});
    }
  }
  window.GE_VISITS_ADMIN={load:loadVisits};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

/* GREAT EXPERTIZ — administration du réseau de partenaires et du parc */
(function(){
  'use strict';
  var partnerCache = [];
  function el(id){ return document.getElementById(id); }
  function api(params, done){
    params.key = getKey();
    jsonpRequest(params, function(result){ done(result); });
  }
  function statusOptions(values,current){
    return values.map(function(v){return '<option value="'+esc(v)+'"'+(v===current?' selected':'')+'>'+esc(v)+'</option>';}).join('');
  }
  function vehicleForm(partnerId){
    return '<details class="ge-vehicle-add"><summary>＋ Ajouter un véhicule ou un engin</summary>'+
      '<form class="ge-vehicle-form" data-partner="'+esc(partnerId)+'">'+
      '<div class="ge-vehicle-grid">'+
      '<label>Catégorie *<select name="category" required><option value="">Choisir</option><option>Utilitaire</option><option>Camion</option><option>Semi-remorque</option><option>Plateau / porte-char</option><option>Frigorifique</option><option>Engin de chantier</option><option>Autre</option></select></label>'+
      '<label>Type précis *<input name="type" required maxlength="100" placeholder="Ex. camion porteur 10T"></label>'+
      '<label>Marque / modèle<input name="model" maxlength="120"></label>'+
      '<label>Immatriculation<input name="registration" maxlength="40"></label>'+
      '<label>Capacité (tonnes)<input name="tonnes" type="number" min="0.1" step="0.1"></label>'+
      '<label>Volume (m³)<input name="volumeM3" type="number" min="0.1" step="0.1"></label>'+
      '<label>Zone d’intervention *<input name="zone" required maxlength="160" placeholder="Abidjan / intérieur du pays"></label>'+
      '<label>Disponibilité<select name="availability"><option>À confirmer</option><option>Immédiate</option><option>Sous 1 semaine</option><option>Sous 1 mois</option><option>Indisponible</option></select></label>'+
      '<label>Chauffeur fourni<select name="driver"><option>À confirmer</option><option>Oui</option><option>Non</option></select></label><label>Lien photo (HTTPS)<input name="photoUrl" type="url" placeholder="https://…"></label><label>Lien document (HTTPS)<input name="documentUrl" type="url" placeholder="https://…"></label>'+
      '</div><button type="submit" class="status-save">Enregistrer le véhicule</button><span class="ge-form-msg" aria-live="polite"></span></form></details>';
  }
  function renderVehicle(v){
    return '<div class="ge-vehicle-card"><div><strong>'+esc(v.type||'Véhicule')+'</strong> <small>'+esc(v.vehicleId)+'</small>'+
      '<p>'+esc(v.category)+' · '+esc(v.model||'Modèle non précisé')+' · '+esc(v.zone||'Zone à préciser')+'</p>'+
      '<p>Capacité : '+(v.tonnes?esc(v.tonnes)+' t':'—')+' / '+(v.volumeM3?esc(v.volumeM3)+' m³':'—')+' · Chauffeur : '+esc(v.driver)+'</p>'+
      '<p>Immatriculation : '+esc(v.registration||'Non renseignée')+' · Disponibilité : '+esc(v.availability)+'</p>'+
      '<p><strong>'+(v.eligible?'Affectable':'Non affectable')+'</strong> · Partenaire : '+esc(v.partnerStatus||'—')+'</p>'+
      (v.photoUrl?'<p><a href="'+esc(v.photoUrl)+'" target="_blank" rel="noopener">Voir la photo</a></p>':'')+
      (v.documentUrl?'<p><a href="'+esc(v.documentUrl)+'" target="_blank" rel="noopener">Voir le document</a></p>':'')+'</div>'+
      '<label class="ge-status">Statut <select data-vehicle-status="'+esc(v.vehicleId)+'">'+statusOptions(["À vérifier","Disponible","Indisponible","Suspendu","Refusé"],v.status)+'</select></label>'+
      '<button type="button" class="status-save" data-save-vehicle-status="'+esc(v.vehicleId)+'">Enregistrer</button>'+
      '<details class="ge-vehicle-edit"><summary>Modifier les caractéristiques</summary><form class="ge-vehicle-form ge-edit-form" data-vehicle="'+esc(v.vehicleId)+'"><div class="ge-vehicle-grid">'+
      '<label>Catégorie *<input name="category" required value="'+esc(v.category)+'"></label><label>Type *<input name="type" required value="'+esc(v.type)+'"></label>'+
      '<label>Marque / modèle<input name="model" value="'+esc(v.model)+'"></label><label>Immatriculation<input name="registration" value="'+esc(v.registration)+'"></label>'+
      '<label>Capacité (tonnes)<input name="tonnes" type="number" min="0.1" step="0.1" value="'+esc(v.tonnes)+'"></label><label>Volume (m³)<input name="volumeM3" type="number" min="0.1" step="0.1" value="'+esc(v.volumeM3)+'"></label>'+
      '<label>Zone *<input name="zone" required value="'+esc(v.zone)+'"></label><label>Disponibilité<select name="availability">'+statusOptions(["À confirmer","Immédiate","Sous 1 semaine","Sous 1 mois","Indisponible"],v.availability)+'</select></label>'+
      '<label>Chauffeur<select name="driver">'+statusOptions(["À confirmer","Oui","Non"],v.driver)+'</select></label><label>Lien photo (HTTPS)<input name="photoUrl" type="url" value="'+esc(v.photoUrl)+'"></label><label>Lien document (HTTPS)<input name="documentUrl" type="url" value="'+esc(v.documentUrl)+'"></label><label>Notes internes<input name="notes" value="'+esc(v.notes||'')+'"></label></div>'+
      '<button type="submit" class="status-save">Enregistrer les modifications</button><span class="ge-form-msg" aria-live="polite"></span></form></details></div>';
  }
  function loadVehicles(partnerId, target){
    target.innerHTML='<div class="loading">Chargement du parc…</div>';
    api({action:'adminListPartnerVehicles',partnerId:partnerId},function(r){
      if(!r||!r.ok){target.innerHTML='<div class="empty-state">Impossible de charger les véhicules.</div>';return;}
      var html=r.vehicles.length?r.vehicles.map(renderVehicle).join(''):'<p class="empty-state">Aucun véhicule enregistré pour ce partenaire.</p>';
      target.innerHTML=html+vehicleForm(partnerId);
    });
  }
  function renderPartner(p){
    return '<article class="ge-partner-card"><div class="ge-partner-head"><div><strong>'+esc(p.name)+'</strong><small>'+esc(p.partnerId)+' · Réf. '+esc(p.reference)+'</small>'+
      '<p>'+esc(p.type)+' · '+esc(p.phone)+' · '+esc(p.email||'E-mail non renseigné')+'</p><p>'+esc(p.commune)+' · Zones : '+esc(p.zones||'À préciser')+'</p></div>'+
      '<div class="ge-partner-actions"><label>Statut <select data-partner-status="'+esc(p.partnerId)+'">'+statusOptions(["À vérifier","Actif","Suspendu","Refusé"],p.status)+'</select></label>'+
      '<button type="button" class="status-save" data-save-partner-status="'+esc(p.partnerId)+'">Enregistrer</button><span class="ge-count">'+p.vehicleCount+' véhicule(s)</span></div></div>'+
      '<details class="ge-partner-edit"><summary>Modifier la fiche partenaire</summary><form class="ge-partner-form" data-partner="'+esc(p.partnerId)+'"><div class="ge-vehicle-grid">'+
      '<label>Type<select name="type">'+statusOptions(["À confirmer","Personne","Entreprise"],p.type)+'</select></label><label>Nom / raison sociale *<input name="name" required value="'+esc(p.name)+'"></label>'+
      '<label>Téléphone *<input name="phone" required value="'+esc(p.phone)+'"></label><label>E-mail<input name="email" type="email" value="'+esc(p.email)+'"></label>'+
      '<label>Commune de base *<input name="commune" required value="'+esc(p.commune)+'"></label><label>Zones d’intervention<input name="zones" value="'+esc(p.zones)+'"></label>'+
      '<label>Adresse<input name="address" value="'+esc(p.address)+'"></label><label>Notes internes<input name="notes" value="'+esc(p.notes)+'"></label></div>'+
      '<button type="submit" class="status-save">Enregistrer la fiche</button><span class="ge-form-msg" aria-live="polite"></span></form></details>'+
      '<div class="ge-vehicle-list" id="ge-vehicles-'+esc(p.partnerId)+'"><button type="button" class="status-save" data-load-vehicles="'+esc(p.partnerId)+'">Afficher le parc et gérer les véhicules</button></div></article>';
  }
  window.loadPartners=function(){
    var root=el('partnersContainer'); if(!root)return;
    root.innerHTML='<div class="loading">Chargement des partenaires…</div>';
    api({action:'adminListPartners'},function(r){
      if(!r||!r.ok){root.innerHTML='<div class="empty-state">Impossible de charger les partenaires. Vérifiez que le backend contenant le module Parc est déployé.</div>';return;}
      partnerCache=r.partners||[];
      if(r.setupRequired){root.innerHTML='<p>Le parc doit être initialisé une première fois. Cette opération crée uniquement les deux nouveaux onglets dédiés, sans modifier les autres données.</p><button type="button" class="status-save" id="geSetupPartnerSheets">Initialiser le parc partenaires</button>';return;}
      root.innerHTML=partnerCache.length?partnerCache.map(renderPartner).join(''):'<div class="empty-state">Aucun partenaire accepté pour le moment. Les candidatures acceptées seront ajoutées ici.</div>';
    });
  };
  document.addEventListener('click',function(e){
    if(e.target&&e.target.id==='geSetupPartnerSheets'){var setup=e.target;setup.disabled=true;api({action:'adminSetupPartnerSheets'},function(r){setup.disabled=false;if(r&&r.ok)loadPartners();else alert((r&&r.error)||'Initialisation impossible.');});return;}
    var load=e.target.closest('[data-load-vehicles]');
    if(load){var id=load.getAttribute('data-load-vehicles');loadVehicles(id,el('ge-vehicles-'+id));return;}
    var ps=e.target.closest('[data-save-partner-status]');
    if(ps){var pid=ps.getAttribute('data-save-partner-status'),sel=document.querySelector('[data-partner-status="'+pid+'"]');ps.disabled=true;api({action:'adminUpdatePartnerStatus',partnerId:pid,status:sel.value},function(r){ps.disabled=false;if(r&&r.ok){ps.textContent='Enregistré ✓';}else alert((r&&r.error)||'Mise à jour impossible.');});return;}
    var vs=e.target.closest('[data-save-vehicle-status]');
    if(vs){var vid=vs.getAttribute('data-save-vehicle-status'),vsel=document.querySelector('[data-vehicle-status="'+vid+'"]');vs.disabled=true;api({action:'adminUpdatePartnerVehicleStatus',vehicleId:vid,status:vsel.value},function(r){vs.disabled=false;if(r&&r.ok)vs.textContent='Enregistré ✓';else alert((r&&r.error)||'Mise à jour impossible.');});}
  });
  document.addEventListener('submit',function(e){
    var partnerForm=e.target.closest('.ge-partner-form');
    if(partnerForm){e.preventDefault();var pdata={action:'adminUpdatePartner',partnerId:partnerForm.getAttribute('data-partner')};Array.prototype.forEach.call(partnerForm.elements,function(x){if(x.name)pdata[x.name]=x.value;});var pbtn=partnerForm.querySelector('button[type="submit"]'),pmsg=partnerForm.querySelector('.ge-form-msg');pbtn.disabled=true;pmsg.textContent='Enregistrement…';api(pdata,function(r){pbtn.disabled=false;if(r&&r.ok){pmsg.textContent='Fiche mise à jour.';loadPartners();}else pmsg.textContent=(r&&r.error)||'Modification impossible.';});return;}
    var form=e.target.closest('.ge-vehicle-form');if(!form)return;e.preventDefault();
    var editId=form.getAttribute('data-vehicle');
    var data={action:editId?'adminUpdatePartnerVehicle':'adminSavePartnerVehicle',partnerId:form.getAttribute('data-partner')||'',vehicleId:editId||''};
    Array.prototype.forEach.call(form.elements,function(x){if(x.name)data[x.name]=x.value;});
    var btn=form.querySelector('button[type="submit"]'),msg=form.querySelector('.ge-form-msg');btn.disabled=true;msg.textContent='Enregistrement…';
    api(data,function(r){btn.disabled=false;if(r&&r.ok){msg.textContent=editId?'Modifications enregistrées.':'Véhicule enregistré ('+r.vehicleId+').';if(!editId)form.reset();var pid=form.getAttribute('data-partner')||'';var vehicleRoot=form.closest('.ge-vehicle-list');if(pid)loadVehicles(pid,el('ge-vehicles-'+pid));else if(vehicleRoot){var partnerCard=form.closest('.ge-partner-card');var partner=partnerCard&&partnerCard.querySelector('[data-load-vehicles]');if(partner)loadVehicles(partner.getAttribute('data-load-vehicles'),vehicleRoot);}loadPartners();}else msg.textContent=(r&&r.error)||'Enregistrement impossible.';});
  });
})();

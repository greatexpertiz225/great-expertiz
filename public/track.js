/* GREAT EXPERTIZ — suivi des visites (préparation, non activé)
 *
 * Ce fichier est volontairement autonome : aucune page ne le charge encore.
 * Il ne sera activé qu'après validation des paramètres exacts côté CodeV3.gs
 * et accord explicite avant l'ajout des balises dans index.html / commande.html.
 *
 * Contrat provisoire attendu côté serveur :
 *   GET ?action=visit&vid=...&page=...&src=...&ref=...&n=1&callback=...
 *
 * Le serveur doit traiter "src" et "referrer" comme des indications non vérifiées,
 * limiter les champs, ne jamais enregistrer d'adresse IP, et appliquer un anti-abus.
 */
(function () {
  'use strict';

  var SESSION_KEY = 'geVisitRecorded';
  var VISITOR_KEY = 'geAnalyticsVisitor';
  var EXCLUDE_KEY = 'geAnalyticsExclude';
  var CALLBACK_NAME = '__geVisitCallback';
  var MAX_SOURCE = 30;

  try {
    if (sessionStorage.getItem(SESSION_KEY) === '1') return;
    if (localStorage.getItem(EXCLUDE_KEY) === '1') return;
  } catch (storageError) {
    // Si le navigateur bloque le stockage, on n'envoie pas de suivi non dédupliqué.
    return;
  }

  var scriptUrl = window.GE_SCRIPT_URL;
  if (!scriptUrl || typeof scriptUrl !== 'string') return;

  function makeId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return 'ge-' + Date.now().toString(36) + '-' +
      Math.random().toString(36).slice(2, 14);
  }

  var visitorId;
  try {
    visitorId = localStorage.getItem(VISITOR_KEY);
    if (!visitorId) {
      visitorId = makeId();
      localStorage.setItem(VISITOR_KEY, visitorId);
    }
  } catch (storageError) {
    return;
  }

  function clean(value, max) {
    return String(value || '').replace(/[\x00-\x1f\x7f]/g, '').slice(0, max);
  }

  var source = '';
  try {
    var params = new URL(window.location.href).searchParams;
    source = clean(params.get('src') || params.get('utm_source'), MAX_SOURCE);
  } catch (e) {}

  var referrerDomain = '';
  try {
    if (document.referrer) referrerDomain = clean(new URL(document.referrer).hostname, 180);
  } catch (e) {}

  var page = clean(window.location.pathname || '/', 180);
  var endpoint;
  try {
    endpoint = new URL(scriptUrl);
    endpoint.searchParams.set('action', 'visit');
    endpoint.searchParams.set('vid', visitorId);
    endpoint.searchParams.set('page', page);
    if (source) endpoint.searchParams.set('src', source);
    if (referrerDomain) endpoint.searchParams.set('ref', referrerDomain);
    endpoint.searchParams.set('n', '1');
    endpoint.searchParams.set('callback', CALLBACK_NAME);
  } catch (e) {
    return;
  }

  // Une seule visite est comptée par onglet/session, même en passant de l'accueil
  // à la commande. Le callback confirme seulement que la route a répondu.
  window[CALLBACK_NAME] = function () {
    try { sessionStorage.setItem(SESSION_KEY, '1'); } catch (e) {}
    try { delete window[CALLBACK_NAME]; } catch (e) { window[CALLBACK_NAME] = undefined; }
  };

  var request = document.createElement('script');
  request.async = true;
  request.src = endpoint.toString();
  request.onerror = function () {
    try { delete window[CALLBACK_NAME]; } catch (e) { window[CALLBACK_NAME] = undefined; }
  };
  (document.head || document.documentElement).appendChild(request);
})();

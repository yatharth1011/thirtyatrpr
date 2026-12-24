/* What the new home page needs to run the older pages' features itself: Spectate and BR Tools in a box of their own
   (their real code, see share.py), and the shared Resources list. Firebase loads only when one of these needs it. */
var NATIVE = (function(){
'use strict';
var V = 'https://www.gstatic.com/firebasejs/12.19.0/firebase-', mods = null;
function firebase(){
  return mods || (mods = Promise.all(['app', 'auth', 'firestore'].map(function(n){ return import(V + n + '.js'); })).then(function(m){
    var o = {}; ['app', 'auth', 'firestore'].forEach(function(n, i){ o[V + n + '.js'] = m[i]; o[n] = m[i]; }); return o;
  }).catch(function(e){ mods = null; throw e; }));
}

/* ---- a whole page in a box ---- */
var boxes = {};
// kind: 'spectate' | 'br'. at: the tab to open on. moved(hash): the page changed its own tab.
function box(kind, at, moved){
  if(boxes[kind]) return boxes[kind];
  var host = document.createElement('div'), root = host.attachShadow({ mode: 'open' }), ready = [], b = boxes[kind] = { host: host, root: root };
  host.className = 'embed';
  root.innerHTML = '<style>' + EMBED.css[kind] + '</style>' + EMBED.html[kind];
  var doc = {
    getElementById: function(id){ return root.getElementById(id); }, querySelector: function(q){ return root.querySelector(q); }, querySelectorAll: function(q){ return root.querySelectorAll(q); },
    createElement: function(t){ return document.createElement(t); }, get activeElement(){ return root.activeElement; },
    addEventListener: function(n, f, o){ if(n === 'DOMContentLoaded') ready.push(f); else (/^thirty:/.test(n) ? document : root).addEventListener(n, f, o); }
  };
  var win = {
    get __liveOverlay(){ return window.__liveOverlay; },
    // "phone" means a narrow box here, not a narrow screen
    matchMedia: function(q){ var m = /^\(max-width:\s*(\d+)px\)$/.exec(q); return m ? { matches: host.clientWidth <= +m[1] } : matchMedia(q); }
  };
  var eng = Object.assign({}, ENGINE, { applyTheme: function(){}, mountThemeSwitcher: function(){} });
  var hist = { replaceState: function(a, t, h){ moved(h.slice(1)); } };
  var start = function(m){ EMBED.run[kind](doc, win, hist, kind === 'br' ? location : { hash: '#' + at }, eng, m); ready.forEach(function(f){ f(); }); };
  if(kind !== 'br') start();
  else { host.classList.add('loading'); firebase().then(function(m){ host.classList.remove('loading'); start(m); }).catch(function(e){ console.warn(e); delete boxes[kind]; host.classList.remove('loading'); root.innerHTML = '<style>' + EMBED.css[kind] + '</style><p>Couldn\'t reach the sign-in service. Check your connection, then open BR Tools again.</p>'; }); }
  return b;
}

/* ---- Resources: links the branch reps and the team share with everyone ----
   /resources/{id} = { title, url, course, note, createdBy, createdByName, createdAt }: anyone reads, a branch rep or someone
   on /resourceTeam/{entry} = { name, t } adds, and only the creator edits that list. firestore.rules decides, not this page. */
var res = { list: null, team: [], user: undefined, role: null, fail: false }, on = null, api = null, offTeam = null, offOwn = null;
var GOOD_LINK = /^https:\/\/(drive|docs)\.google\.com\/[^\s"<>\\]+$/;
function tell(){ if(on) on(); }
function entryOf(u){ var m = u && /^([^@]+)@iitrpr\.ac\.in$/i.exec(u.email || ''); return m ? m[1].toUpperCase() : null; }
function role(entry){ return entry === '2026AIB1099' ? 'creator' : (ENGINE.DATA.batchReps || []).some(function(r){ return r.reps.indexOf(entry) !== -1; }) ? 'br' : null; }
function open(paint){
  on = paint; if(api) return; api = {};
  firebase().then(function(m){
    var A = m.auth, F = m.firestore, app = m.app.getApps().length ? m.app.getApp() : m.app.initializeApp(EMBED.firebase), db = F.getFirestore(app), auth = A.getAuth(app);
    api = { A: A, F: F, db: db, auth: auth };
    F.onSnapshot(F.query(F.collection(db, 'resources'), F.orderBy('createdAt', 'desc'), F.limit(300)), function(s){
      res.fail = false; res.list = s.docs.map(function(d){ var r = Object.assign({ id: d.id }, d.data()), who = ENGINE.DATA.roster[r.createdBy]; if(who) r.createdByName = ENGINE.titleCase(who.name); return r; }).filter(function(r){ return GOOD_LINK.test(r.url); }); tell();
    }, function(e){ console.warn('resources:', e.code); res.fail = true; tell(); });
    A.onAuthStateChanged(auth, function(u){
      [offTeam, offOwn].forEach(function(f){ if(f) f(); }); offTeam = offOwn = null; res.team = [];
      var e = entryOf(u); res.user = u ? (e || 'other') : null; res.role = e && role(e); tell();
      if(res.role === 'creator') offTeam = F.onSnapshot(F.collection(db, 'resourceTeam'), function(s){ res.team = s.docs.map(function(d){ return { entry: d.id, name: d.data().name }; }); tell(); }, function(){});
      else if(e && !res.role) offOwn = F.onSnapshot(F.doc(db, 'resourceTeam', e), function(d){ res.role = d.exists() ? 'team' : null; tell(); }, function(){});
    });
  }).catch(function(e){ console.warn(e); api = null; res.fail = true; tell(); });
}
function need(){ if(!api || !api.F) throw Error('Not connected yet. Try again in a moment.'); return api; }
return {
  box: box, res: res, open: open, link: function(u){ u = String(u || '').trim(); return GOOD_LINK.test(u) ? u : ''; },
  signIn: function(){ var a = need(), p = new a.A.GoogleAuthProvider(); p.setCustomParameters({ hd: 'iitrpr.ac.in', prompt: 'select_account' }); return a.A.signInWithPopup(a.auth, p); },
  signOut: function(){ var a = need(); return a.A.signOut(a.auth); },
  add: function(d){ var a = need(), s = ENGINE.DATA.roster[res.user]; return a.F.addDoc(a.F.collection(a.db, 'resources'), { title: d.title.trim(), url: d.url.trim(), course: d.course || '', note: (d.note || '').trim(), createdBy: res.user, createdByName: s ? ENGINE.titleCase(s.name) : res.user, createdAt: a.F.serverTimestamp() }); },
  remove: function(id){ var a = need(); return a.F.deleteDoc(a.F.doc(a.db, 'resources', id)); },
  allow: function(entry){ var a = need(); return a.F.setDoc(a.F.doc(a.db, 'resourceTeam', entry), { name: ENGINE.titleCase(ENGINE.DATA.roster[entry].name), t: a.F.serverTimestamp() }); },
  disallow: function(entry){ var a = need(); return a.F.deleteDoc(a.F.doc(a.db, 'resourceTeam', entry)); }
};
})();

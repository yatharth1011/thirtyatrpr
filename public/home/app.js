/* Cards side by side instead of a long page, for the block home page and the boxes inside it (Free rooms, Courses). Styles: build/deck.css.
   A deck is a row of cards you swipe, with names above it to jump to one. */
var DECK = (function(){
'use strict';
function calm(){ return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches; }
function turns(id){ return '<span class="deck-turn"><button data-turn="' + id + '|-1" aria-label="Back" hidden>&#8249;</button><button data-turn="' + id + '|1" aria-label="More" hidden>&#8250;</button></span>'; }
function html(id, title, cards, more){ more = more || {};   // more: cls, at (the card to start on), quiet (no title)
  return '<div class="deck-head">' + (title ? '<h2>' + title + '</h2>' : '<span></span>') + turns(id) + '</div><div class="deck' + (more.cls ? ' ' + more.cls : '') + '" data-deck="' + id + '" data-at="' + (more.at || 0) + '" tabindex="0" role="group" aria-label="' + (title || 'Cards') + '">' + cards.join('') + '</div>'; }
function all(root){ return Array.prototype.slice.call(root.querySelectorAll('[data-deck]')); }
function named(root, id){ return all(root).filter(function(d){ return d.getAttribute('data-deck') === id; })[0]; }
function edge(d, c){ return c.offsetLeft - d.firstElementChild.offsetLeft; }
function where(d){ var best = 0, far = 1e9; Array.prototype.forEach.call(d.children, function(c, i){ var x = Math.abs(edge(d, c) - d.scrollLeft); if(x < far){ far = x; best = i; } }); return best; }
function go(d, i){ var c = d.children[Math.max(0, Math.min(d.children.length - 1, i))]; if(c) d.scrollTo({ left: edge(d, c), behavior: calm() ? 'auto' : 'smooth' }); }
function fit(root, d){
  var id = d.getAttribute('data-deck'), room = d.scrollWidth - d.clientWidth, h = 0; d.previousElementSibling.classList.toggle('still', room < 6);
  Array.prototype.forEach.call(root.querySelectorAll('[data-turn]'), function(b){ var t = b.getAttribute('data-turn').split('|'); if(t[0] !== id) return; b.hidden = room < 6; b.disabled = t[1] < 0 ? d.scrollLeft < 6 : d.scrollLeft > room - 6; });
  // As tall as the cards in view, so a long one further along leaves no gap here.
  if(d.clientWidth) Array.prototype.forEach.call(d.children, function(c){ var x = edge(d, c) - d.scrollLeft; if(x > -c.offsetWidth * .5 && x < d.clientWidth - c.offsetWidth * .5) h = Math.max(h, c.offsetHeight); }); if(h) d.style.height = h + 'px';
}
function fitAll(root){ all(root).forEach(function(d){ fit(root, d); }); }
// Repaints a page and leaves every deck where it was; a new one starts on its own card.
function keep(root, paint){
  var at = {}; all(root).forEach(function(d){ at[d.getAttribute('data-deck')] = d.scrollLeft; }); paint();
  all(root).forEach(function(d){ var id = d.getAttribute('data-deck'), c = d.children[+d.getAttribute('data-at')], x = id in at ? at[id] : c ? edge(d, c) : 0; if(Math.abs(d.scrollLeft - x) > 1) d.scrollLeft = x; fit(root, d); });
}
function watch(root){
  root.addEventListener('scroll', function(e){ var d = e.target; if(d.getAttribute && d.getAttribute('data-deck') && !d.__f) d.__f = requestAnimationFrame(function(){ d.__f = 0; fit(root, d); }); }, true);
  root.addEventListener('click', function(e){
    var b = e.target.closest('[data-turn], [data-card]'); if(!b) return; var turn = b.getAttribute('data-turn'), t = (turn || b.getAttribute('data-card')).split('|'), d = named(root, t[0]); if(!d) return;
    if(!turn) return go(d, +t[1]);
    var w = d.children[1] ? edge(d, d.children[1]) : d.clientWidth, n = Math.max(1, Math.floor((d.clientWidth + 12) / w)); go(d, where(d) + n * t[1]);
  });
  addEventListener('resize', function(){ fitAll(root); });
}
return { html: html, keep: keep, fit: fitAll, watch: watch };
})();
/* What the new home page needs to run the older pages' features itself: Spectate and BR Tools in a box of their own
   (their real code, see share.py), and the shared Resources list. Firebase loads only when one of these needs it. */
var NATIVE = (function(){
'use strict';
var V = 'https://www.gstatic.com/firebasejs/12.19.0/firebase-', mods = null;
function firebase(){
  return mods || (mods = Promise.all(['app', 'auth', 'firestore'].map(function(n){ return import(V + n + '.js'); })).then(function(m){
    var o = {}; ['app', 'auth', 'firestore'].forEach(function(n, i){ var x = n === 'auth' && APP && APP.google ? inApp(m[0], m[1], m[2]) : m[i]; o[V + n + '.js'] = x; o[n] = x; }); return o;
  }).catch(function(e){ mods = null; throw e; }));
}

/* ---- Google sign-in inside the Android app ----
   Google's own sign-in page refuses to open in an app, so Android asks which account and hands over its proof (Google.kt).
   Every feature here signs in with signInWithPopup and leaves with signOut, so swapping those two covers all of them.
   The entry number connected is kept in this place, so opening the app doesn't have to load Firebase to know it. 'out': logged out before Firebase could be told. */
var APP = window.ThirtyApp, KEEP = 'thirtyatrpr_google', asked = null, own = null;
function kept(v){ try { if(v == null) return localStorage.getItem(KEEP) || ''; if(v) localStorage.setItem(KEEP, v); else localStorage.removeItem(KEEP); } catch(e){} return v || ''; }
// On this computer, ?emu talks to the pretend sign-in and database instead (tests only).
var test = null;
function appOf(P, A, F){
  if(!(location.hostname === 'localhost' && /[?&]emu\b/.test(location.search))) return P.getApps().length ? P.getApp() : P.initializeApp(EMBED.firebase);
  if(!test){ test = P.initializeApp(Object.assign({}, EMBED.firebase, { projectId: 'demo-thirty' }), 'test'); A.connectAuthEmulator(A.getAuth(test), 'http://localhost:9099', { disableWarnings: true }); F.connectFirestoreEmulator(F.getFirestore(test), 'localhost', 8080); }
  return test;
}
function inApp(P, A, F){
  var app = appOf(P, A, F), auth = A.getAuth(app);
  own = { auth: auth, A: A };
  A.onAuthStateChanged(auth, function(u){ if(u && kept() === 'out') return void A.signOut(auth); kept(entryOf(u) || (kept() === 'out' ? 'out' : '')); if(window.PHONE) window.PHONE.again(); });
  return Object.assign({}, A, {
    signInWithPopup: function(){ if(asked) asked.no({ code: 'auth/cancelled-popup-request' }); return new Promise(function(yes, no){ asked = { yes: yes, no: no }; APP.google(); }); },
    signOut: function(){ kept(''); APP.googleOut(); return A.signOut(auth); }
  });
}
// The app's answer: Google's proof of who this is, or nothing if they changed their mind. Settles with the entry number.
function google(token){
  var a = asked; asked = null; if(!token){ if(a) a.no({ code: 'auth/popup-closed-by-user' }); return Promise.resolve(''); }
  return firebase().then(function(){ kept(''); return own.A.signInWithCredential(own.auth, own.A.GoogleAuthProvider.credential(token)); }).then(function(r){
    var e = entryOf(r.user); if(!e) return own.A.signOut(own.auth).then(function(){ throw { code: 'auth/not-institute' }; }); kept(e); if(a) a.yes(r); return phoneOf(e).then(function(n){ mine(e, n); return e; }, function(){ return e; });
  }).catch(function(e){ if(a) a.no(e); throw e; });
}
/* ---- phone numbers ----
   /phones/{entry} = { n: '+919876543210', t }: typed by its owner, not checked by a code. Anyone signed in with an institute account can look up one person;
   nobody can fetch the list (firestore.rules). Nobody has to give one: the app asks once and takes no for an answer. */
var MINE = 'thirtyatrpr_phone', nums = {}, going = {};
// n '': there is none any more, so a number kept here goes too, and the app doesn't ask for a new one.
function mine(e, n){ try { if(n) localStorage.setItem(MINE, e + ' ' + n); else if(n === '' && (localStorage.getItem(MINE) || '').indexOf(e + ' ') === 0){ localStorage.removeItem(MINE); noPhone(true); } var l = (localStorage.getItem(MINE) || '').split(' '); return l[0] === kept() ? l[1] || '' : ''; } catch(x){ return n || ''; } }
var NOTEL = 'thirtyatrpr_nophone';
function noPhone(yes){ try { if(yes) localStorage.setItem(NOTEL, kept()); return localStorage.getItem(NOTEL) === kept(); } catch(x){ return !!yes; } }
function base(){ return firebase().then(function(m){ var app = appOf(m.app, m.auth, m.firestore), auth = m.auth.getAuth(app); return auth.authStateReady().then(function(){ return { F: m.firestore, db: m.firestore.getFirestore(app), A: m.auth, auth: auth, who: known(entryOf(auth.currentUser)) }; }); }); }
function known(e){ if(!APP) try { if(e) localStorage.setItem(KEEP, e); else localStorage.removeItem(KEEP); } catch(x){} return e; }   // in a browser too, so a page needn't load Firebase to learn that nobody is signed in
// '' when they haven't given one; fails with code 'sign-in' for someone not signed in.
function phoneOf(e){ if(nums[e] != null) return Promise.resolve(nums[e]); if(going[e]) return going[e]; going[e] = base().then(function(b){ if(!b.who) throw { code: 'sign-in' }; return b.F.getDoc(b.F.doc(b.db, 'phones', e)); }).then(function(d){ nums[e] = d.exists() ? d.data().n : ''; if(e === kept()) mine(e, nums[e]); return nums[e]; });
  going[e].catch(function(){}).then(function(){ delete going[e]; }); return going[e]; }
// How many people open this each day, for /analytics: one more on the day's total, and a mark that this account is in it, so nobody counts twice.
// Only totals can be read. The marks can't be, and those older than two days are cleared by whoever comes next.
var COUNTED = 'thirtyatrpr_counted';
function count(kinds){
  var here = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), emu = here && /[?&]emu\b/.test(location.search), day = Math.floor((Date.now() + 198e5) / 864e5), had = '';
  if(here && !emu) return; try { had = localStorage.getItem(COUNTED) || ''; } catch(x){} if(had.indexOf(day + ' ') !== 0) had = day + ' '; kinds = kinds.filter(function(k){ return had.indexOf(k) < 0; }); if(!kinds.length) return;
  base().then(function(b){ var u = b.auth.currentUser; if(!b.who || !u) return; return u.getIdToken().then(function(t){
    var at = function(p){ return (emu ? 'http://127.0.0.1:9000/uses' + p + '.json?ns=demo-thirty-default-rtdb&' : 'https://thirtyatrpr-default-rtdb.asia-southeast1.firebasedatabase.app/uses' + p + '.json?') + 'auth=' + t; };
    kinds.forEach(function(k){ var o = {}; o['n/' + k + '/' + day] = { '.sv': { increment: 1 } }; o['who/' + k + '/' + day + '/' + u.uid] = true;
      fetch(at(''), { method: 'PATCH', body: JSON.stringify(o) }).then(function(r){ if(r.ok || r.status === 401){ had += k + ' '; try { localStorage.setItem(COUNTED, had); } catch(x){} } if(r.ok && Math.random() < .1) fetch(at('/who/' + k + '/' + (day - 2)), { method: 'DELETE' }).catch(function(){}); }).catch(function(){}); });
  }); }).catch(function(){});
}
var atHand = null;   // asked for early, so Google's window opens in the same moment as the press
function who(){ return base().then(function(b){ atHand = b; return b.who; }); }
function comeIn(){ return enter().then(function(r){ var e = known(entryOf(r.user)); if(e) return e; return base().then(function(b){ return b.A.signOut(b.auth); }).then(function(){ throw { code: 'auth/not-institute' }; }); }); }
function enter(){ return (atHand ? { then: function(f){ return f(atHand); } } : base()).then(function(b){ var p = new b.A.GoogleAuthProvider(); p.setCustomParameters({ hd: 'iitrpr.ac.in', prompt: 'select_account' }); return b.A.signInWithPopup(b.auth, p); }); }
// Indian mobile numbers only.
function phoneIn(v){ v = String(v).replace(/[\s().-]/g, '').replace(/^00/, '+'); var m = /^(?:\+?91|0)?([6-9]\d{9})$/.exec(v); return m ? '+91' + m[1] : ''; }
function phoneOut(n){ return n.replace(/^(\+91)(\d{5})(\d{5})$/, '$1 $2 $3'); }
function setPhone(v){
  var n = phoneIn(v); if(!n) return Promise.reject({ code: 'number' });
  return Promise.race([base().then(function(b){ if(!b.who) throw { code: 'sign-in' }; return b.F.setDoc(b.F.doc(b.db, 'phones', b.who), { n: n, t: b.F.serverTimestamp() }).then(function(){ nums[b.who] = n; mine(b.who, n); return n; }); }), new Promise(function(y, no){ setTimeout(function(){ no({ code: 'slow' }); }, 15000); })]);
}
/* ---- how people look: /skins/{entry} = { k: their block figure in twelve letters, f: how it sits for its photo in five, p: their Google photo, t }, asked for only by someone signed in ---- */
var PHOTO = /^https:\/\/lh3\.googleusercontent\.com\/[\w\/=.-]{1,400}$/;
function photo(u){ return u && PHOTO.test(u) ? u : ''; }
function skinOf(e){ return base().then(function(b){ if(!b.who) throw { code: 'sign-in' }; return b.F.getDoc(b.F.doc(b.db, 'skins', e)); }).then(function(d){ d = d.exists() ? d.data() : {}; return { k: d.k || '', f: d.f || '', p: photo(d.p) }; }); }
function setSkin(e, l){ return base().then(function(b){ if(b.who !== e) throw { code: 'sign-in' }; return b.F.setDoc(b.F.doc(b.db, 'skins', e), Object.assign({ t: b.F.serverTimestamp() }, l), { merge: true }); }); }
// Where someone lives and eats: /homes/{entry} = { h, m, t }. Only they can read it.
function homeOf(e){ return base().then(function(b){ if(b.who !== e) throw { code: 'sign-in' }; return b.F.getDoc(b.F.doc(b.db, 'homes', e)); }).then(function(d){ d = d.exists() ? d.data() : null; return d && { h: d.h, m: d.m }; }); }
function setHome(e, l){ return base().then(function(b){ if(b.who !== e) throw { code: 'sign-in' }; return b.F.setDoc(b.F.doc(b.db, 'homes', e), { h: l.h, m: l.m, t: b.F.serverTimestamp() }); }); }
// Takes your own number off your profile.
function dropPhone(){
  return Promise.race([base().then(function(b){ if(!b.who) throw { code: 'sign-in' }; return b.F.deleteDoc(b.F.doc(b.db, 'phones', b.who)).then(function(){ nums[b.who] = ''; mine(b.who, ''); noPhone(true); }); }), new Promise(function(y, no){ setTimeout(function(){ no({ code: 'slow' }); }, 15000); })]);
}
// Someone's squads: /squads/{entry} = { s: text, t }. Only they can read it.
function squadsOf(e){ return base().then(function(b){ if(b.who !== e) throw { code: 'sign-in' }; return b.F.getDoc(b.F.doc(b.db, 'squads', e)); }).then(function(d){ return d.exists() ? d.data().s : ''; }); }
function setSquads(e, s){ return base().then(function(b){ if(b.who !== e) throw { code: 'sign-in' }; return b.F.setDoc(b.F.doc(b.db, 'squads', e), { s: s, t: b.F.serverTimestamp() }); }); }
// Someone's attendance marks: /marks/{entry} = { s: text, t }. Only they can read it. join(what is online) gives what it should be; two devices at once take turns.
function syncMarks(e, join){ return base().then(function(b){ if(b.who !== e) throw { code: 'sign-in' }; var at = b.F.doc(b.db, 'marks', e);
  return b.F.runTransaction(b.db, function(t){ return t.get(at).then(function(d){ var raw = d.exists() ? d.data().s : '', s = join(raw); if(s && s !== raw) t.set(at, { s: s, t: b.F.serverTimestamp() }); }); }); }); }
// Squads everyone in them has: /sharedSquads/{id} = { name, members, by, t }.
function inSquads(f){ return base().then(function(b){ if(!b.who) throw { code: 'sign-in' }; return f(b.F, b.db, function(id){ return b.F.doc(b.db, 'sharedSquads', id); }); }); }
function squadsWith(e){ return inSquads(function(F, db){ return F.getDocs(F.query(F.collection(db, 'sharedSquads'), F.where('members', 'array-contains', e), F.limit(60))); }).then(function(s){ return s.docs.map(function(d){ return Object.assign({ id: d.id }, d.data()); }); }); }
function putSquad(id, g){ return inSquads(function(F, db, at){ return F.setDoc(at(id), Object.assign({ t: F.serverTimestamp() }, g)); }); }
function dropSquad(id){ return inSquads(function(F, db, at){ return F.deleteDoc(at(id)); }); }
function leaveSquad(id, e){ return inSquads(function(F, db, at){ return F.updateDoc(at(id), { members: F.arrayRemove(e), t: F.serverTimestamp() }); }); }
// The newest version of the app, in the slices the database keeps it in (firestore.rules decides who may have it). part(sha, i, of, base64) for each, in order.
function appFile(part){ return base().then(async function(b){ if(!b.who) throw { code: 'sign-in' }; var at = function(id){ return b.F.getDoc(b.F.doc(b.db, 'appFiles', id)); }, d = await at('now'); if(!d.exists()) return; d = d.data(); for(var i = 0; i < d.parts.length; i++){ var x = await at(d.parts[i]); if(!x.exists()) return; part(d.sha, i, d.parts.length, x.data().b.toBase64()); } }); }
function myPhoto(){ return base().then(function(b){ var u = b.auth.currentUser; return photo(u && u.photoURL); }); }
// Logging out has to work without a connection too, so it is written down first.
function leave(){ teamOff(); if(!APP && kept()){ kept(''); return Promise.race([base().then(function(b){ return b.A.signOut(b.auth); }), new Promise(function(r){ setTimeout(r, 2500); })]).catch(function(){}).then(function(){ kept(''); }); } if(!APP || !APP.google || !kept()) return Promise.resolve(); kept('out'); APP.googleOut(); return Promise.race([firebase().then(function(){ return own.A.signOut(own.auth); }).then(function(){ kept(''); }), new Promise(function(r){ setTimeout(r, 2500); })]).catch(function(){}); }

/* ---- what only the team may see ----
   /team/draft = { v, data: JSON }: firestore.rules lets in the people on the app's team list. It is kept on this device and looked for again once a day, and goes when they may no longer see it. */
var TEAMS = 'thirtyatrpr_team', teamHas = (function(){ try { return JSON.parse(localStorage.getItem(TEAMS) || 'null'); } catch(e){ return null; } })();
function teamOff(){ teamHas = null; try { localStorage.removeItem(TEAMS); } catch(e){} }
// Settles with true when something new was kept, so the page has to be opened again.
// Someone signed in gets it by themselves: asked once a day, and not again once they chose to stop showing it.
var ASKED = 'thirtyatrpr_team_asked';
function stamp(v){ try { if(v != null) localStorage.setItem(ASKED, v); return localStorage.getItem(ASKED) || ''; } catch(e){ return 'off'; } }
function team(ask){
  var self = !ask && !teamHas && !!kept() && kept() !== 'out' && stamp() !== 'off' && !(Date.now() - +stamp() < 864e5);
  if(!ask && !self && !(teamHas && Date.now() - teamHas.at > 18e5)) return Promise.resolve(false); if(ask || self) stamp(Date.now());
  return base().then(function(b){ return b.who || !ask ? b : enter().then(base); }).then(function(b){
    if(!b.who){ if(ask) throw { code: 'not-institute' }; var had = !!teamHas; teamOff(); return had; }
    return b.F.getDoc(b.F.doc(b.db, 'team', 'draft')).then(function(d){
      if(!d.exists()){ if(ask) throw { code: 'nothing' }; var had = !!teamHas; teamOff(); return had; }
      var x = d.data(), was = teamHas && teamHas.v; teamHas = { v: x.v, at: Date.now(), data: JSON.parse(x.data) }; localStorage.setItem(TEAMS, JSON.stringify(teamHas)); return was !== x.v;
    }, function(e){ if(e.code === 'permission-denied'){ var had = !!teamHas; teamOff(); if(!ask) return had; } throw e; });
  });
}

/* ---- announcements: /news/now, one document with all of them (firestore.rules) ----
   Kept on this device too, so the last ones show at once and without a connection. */
var NEWS = 'thirtyatrpr_news', newsHas = (function(){ try { return JSON.parse(localStorage.getItem(NEWS) || 'null') || []; } catch(e){ return []; } })();
function news(){
  return base().then(function(b){ if(!b.who) throw { code: 'sign-in' }; return b.F.getDoc(b.F.doc(b.db, 'news', 'now')); }).then(function(d){
    var all = d.exists() ? d.data().docs : {}; newsHas = Object.keys(all).map(function(id){ var n = all[id]; return { id: id, h: n.h, b: n.b, to: n.to, by: n.by, f: n.f, at: n.at && n.at.toMillis ? n.at.toMillis() : Date.now() }; }).sort(function(a, b){ return b.at - a.at; });
    try { localStorage.setItem(NEWS, JSON.stringify(newsHas.slice(0, 40))); } catch(e){} return newsHas;
  });
}
function newsPut(id, n){ return base().then(function(b){
  var F = b.F, ref = F.doc(b.db, 'news', 'now'), docs = {}; docs[id] = n ? Object.assign({ at: F.serverTimestamp(), by: b.who }, n) : F.deleteField();
  return F.setDoc(ref, { docs: docs, last: id }, { mergeFields: [new F.FieldPath('docs', id), 'last'] }); }).then(function(){ return Promise.all([n ? ENGINE.nudge() : null, news()]); }).then(function(r){ return r[0]; }); }
// w: the announcer's figure as a picture, for other people's notifications.
function announce(n, w){ var id = ''; while(id.length < 16) id += Math.random().toString(36).slice(2); id = id.slice(0, 16);
  return base().then(function(b){ if(!b.who) throw { code: 'sign-in' }; return w && b.F.setDoc(b.F.doc(b.db, 'faces', b.who), { w: w, t: b.F.serverTimestamp() }); }).then(function(){ return newsPut(id, n); }); }

/* ---- opening times ----
   /hours/now (firestore.rules): one document, so an opening costs one read. The last one read stays on the device. */
var HOURS = 'thirtyatrpr_hours';
function keptDoc(key){ try { return JSON.parse(localStorage.getItem(key)) || null; } catch(e){ return null; } }
function readDoc(where, key){ return base().then(function(b){ if(!b.who) throw { code: 'sign-in' }; return b.F.getDoc(b.F.doc(b.db, where, 'now')); }).then(function(d){
  d = d.exists() ? d.data() : {}; Object.keys(d.docs || {}).forEach(function(id){ var x = d.docs[id]; x.at = x.at && x.at.toMillis ? x.at.toMillis() : Date.now(); });
  try { localStorage.setItem(key, JSON.stringify(d)); } catch(e){} return d; }); }
function hours(){ return readDoc('hours', HOURS); }
function setHours(id, o){ return base().then(function(b){ var F = b.F, docs = {}; docs[id] = o ? { w: o.w, e: o.e || '', x: o.x || '', at: F.serverTimestamp() } : F.deleteField();
  return F.setDoc(F.doc(b.db, 'hours', 'now'), { docs: docs, last: id }, { mergeFields: [new F.FieldPath('docs', id), 'last'] }); }).then(hours); }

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
    createElement: function(t){ return document.createElement(t); }, dispatchEvent: function(e){ return document.dispatchEvent(e); }, get activeElement(){ return root.activeElement; },
    addEventListener: function(n, f, o){ if(n === 'DOMContentLoaded') ready.push(f); else (/^thirty:/.test(n) ? document : root).addEventListener(n, f, o); }
  };
  var win = {
    get __liveOverlay(){ return window.__liveOverlay; }, get __brGo(){ return window.__brGo; }, set __brGo(v){ window.__brGo = v; },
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

/* ---- Resources: links to notes and papers ----
   /resources/{id} = { title, url, course, note, credit: [entry numbers], createdBy, createdByName, createdAt }: anyone reads, anyone
   with an IIT Ropar account adds under their own name, and they or the creator remove. firestore.rules decides, not this page. */
var res = { list: null, user: undefined, role: null, fail: false }, on = null, api = null;
var GOOD_LINK = /^https:\/\/(drive|docs)\.google\.com\/[^\s"<>\\]+$/;
function tell(){ if(on) on(); }
function entryOf(u){ var m = u && /^([^@]+)@iitrpr\.ac\.in$/i.exec(u.email || ''); return m ? m[1].toUpperCase() : null; }
function role(entry){ return entry === '2026AIB1099' ? 'creator' : (ENGINE.DATA.batchReps || []).some(function(r){ return r.reps.indexOf(entry) !== -1; }) ? 'br' : null; }
function open(paint){
  on = paint; if(api) return; api = {};
  firebase().then(function(m){
    var A = m.auth, F = m.firestore, app = appOf(m.app, A, F), db = F.getFirestore(app), auth = A.getAuth(app);
    api = { A: A, F: F, db: db, auth: auth };
    F.onSnapshot(F.query(F.collection(db, 'resources'), F.orderBy('createdAt', 'desc'), F.limit(300)), function(s){
      res.fail = false; res.list = s.docs.map(function(d){ var r = Object.assign({ id: d.id }, d.data()), who = ENGINE.DATA.roster[r.createdBy]; r.createdByName = who ? ENGINE.titleCase(who.name) : r.createdBy; r.credit = (r.credit || []).filter(function(e){ return ENGINE.DATA.roster[e]; }); return r; }).filter(function(r){ return GOOD_LINK.test(r.url); }); tell();
    }, function(e){ console.warn('resources:', e.code); res.fail = true; tell(); });
    A.onAuthStateChanged(auth, function(u){
      var e = entryOf(u); res.user = u ? (e || 'other') : null; res.role = e && role(e); tell();
    });
  }).catch(function(e){ console.warn(e); api = null; res.fail = true; tell(); });
}
function need(){ if(!api || !api.F) throw Error('Not connected yet. Try again in a moment.'); return api; }
// The game's live positions (Realtime Database): loaded only when someone chooses to play together. Settles once the sign-in state is known.
function live(){
  return Promise.all([firebase(), import(V + 'database.js')]).then(function(l){
    var m = l[0], R = l[1], app = m.app.getApps().length ? m.app.getApp() : m.app.initializeApp(EMBED.firebase), auth = m.auth.getAuth(app);
    return auth.authStateReady().then(function(){ return { R: R, db: R.getDatabase(app, 'https://thirtyatrpr-default-rtdb.asia-southeast1.firebasedatabase.app'), auth: auth, who: function(){ return entryOf(auth.currentUser); },
      signIn: function(){ var p = new m.auth.GoogleAuthProvider(); p.setCustomParameters({ hd: 'iitrpr.ac.in', prompt: 'select_account' }); return m.auth.signInWithPopup(auth, p); } }; });
  });
}
return {
  hours: hours, hoursKept: function(){ return keptDoc(HOURS); }, setHours: setHours,
  role: role, news: news, newsKept: function(){ return newsHas; }, announce: announce, unannounce: function(id){ return newsPut(id, null); },
  count: count, team: team, teamOff: function(){ teamOff(); stamp('off'); }, live: live, google: google, leave: leave, account: function(){ var k = kept(); return k === 'out' ? '' : k; }, phoneOf: phoneOf, noPhone: noPhone, enter: enter, who: who, comeIn: comeIn, skinOf: skinOf, setSkin: setSkin, myPhoto: myPhoto, appFile: appFile, homeOf: homeOf, setHome: setHome, squadsOf: squadsOf, setSquads: setSquads, syncMarks: syncMarks, squadsWith: squadsWith, putSquad: putSquad, dropSquad: dropSquad, leaveSquad: leaveSquad, setPhone: setPhone, dropPhone: dropPhone, phoneOut: phoneOut, phone: function(){ return mine(); }, numberOf: function(e){ return nums[e]; }, box: box, res: res, open: open, link: function(u){ u = String(u || '').trim(); return GOOD_LINK.test(u) ? u : ''; },
  signIn: function(){ var a = need(), p = new a.A.GoogleAuthProvider(); p.setCustomParameters({ hd: 'iitrpr.ac.in', prompt: 'select_account' }); return a.A.signInWithPopup(a.auth, p); },
  signOut: function(){ var a = need(); return a.A.signOut(a.auth); },
  add: function(d){ var a = need(), s = ENGINE.DATA.roster[res.user]; return a.F.addDoc(a.F.collection(a.db, 'resources'), { title: d.title.trim(), url: d.url.trim(), course: d.course || '', note: (d.note || '').trim(), credit: d.credit || [], createdBy: res.user, createdByName: s ? ENGINE.titleCase(s.name) : res.user, createdAt: a.F.serverTimestamp() }); },
  remove: function(id){ var a = need(); return a.F.deleteDoc(a.F.doc(a.db, 'resources', id)); }
};
})();
// Greetings on the day card. Each list belongs to one case (the hour, the weather, the season, the month, the day, a festival, the moon, how your
// day stands) and the page draws from every case that is true right now, never one you saw lately. English, short enough for one line on a phone,
// and nothing that could be untrue: weather lines need live weather, class lines need your timetable.
// The name goes where @ is, or after a comma at the end.
var GREET = (function(){
var L = {
/* ---- the hour ---- */
late: 'Still up|Up past midnight|Burning the midnight oil|The campus is asleep|Night owl|Quiet hours|Can\'t sleep, @?|One more page, @?|Late one tonight|Just us and the lamps|The corridors are empty|Rest soon|Tomorrow can wait|Hello from the small hours|The guards say hi|Hush, the wing is asleep|Sleep is calling|Almost another day|Midnight club|A very early good morning|Bed is right there|Mind the squeaky door|Dreams are waiting|No one else is awake|Lights low',
dawn: 'You beat the sun|First light|Early riser|Up with the birds|The day is brand new|Good early morning|Before everyone else|Dawn suits you|The sky is waking up|First one up, @?|The mess isn\'t open yet|Morning, early bird|The best quiet hour|Fresh start|The sun is on its way|Hello, first light|The track is all yours|A whole day ahead|Up before the alarm, @?|The birds got here first',
morning: 'Good morning|Morning|Rise and shine|Hello, sunshine|Slept well, @?|Breakfast first|Had breakfast, @?|A fresh day|Ready when you are|Top of the morning|Bright and early|New day, new page|Up and about|Wakey wakey|Tea or coffee, @?|Off we go|Good to see you|Here comes the day|Today looks good on you|Shoes on|Hello again|Lovely to have you back|Start easy|Water bottle filled, @?|ID card with you, @?|Let\'s have a good one|What a morning',
forenoon: 'Hello|Good going|The day is in full swing|Halfway to lunch|Morning still counts|How\'s it going, @?|Nice to see you|Keep it rolling|Tea break, @?|Well into the day|Almost lunch|You\'re doing fine|Second wind|Looking sharp|A good hour to be you|Hello there|In the thick of it|Steady as you go|Good things before noon|Lunch is getting closer',
noon: 'Lunchtime|Good afternoon|Had lunch, @?|Smells like lunch|Time to eat|Halfway through the day|Noon already|Hungry, @?|Take a proper break|Plates are out|A seat in the mess awaits|Eat something good|Midday already|Pause for lunch|The sun is at the top|Second helping, @?|Lunch first, then the rest|Refuel time|Save a seat|Break time',
afternoon: 'Good afternoon|Afternoon|Hello again|The home stretch|Stay awake, @|Tea o\'clock soon|A slow golden hour|Still going strong|Nearly evening|Power nap, @?|The second half|Halfway and then some|Hang in there|You\'ve got this|A stretch would help|Drink some water|Afternoon, champ|Good to have you here|Snack time, @?|Eyes open|Not long now|Coasting towards evening|How was lunch, @?|Hello, afternoon person',
evening: 'Good evening|Evening|Snacks, @?|Out for a walk, @?|The day is winding down|Golden light outside|How was today, @?|Nice evening|The courts are filling up|Game on, @?|Tea with friends, @?|Time to breathe|Well earned evening|The lamps are coming on|Hello, evening|Step outside a while|Bag down, feet up|You made it to evening|Catch the last light|Good to see you|Call home, @?|Canteen run, @?|The best part of the day|Unwind a little',
night: 'Good evening|Dinner done, @?|Hello, night|A calm night to you|Settling in, @?|Winding down|The lamps are on|How did today go, @?|Quiet night|Night walk, @?|Pack for tomorrow|Tomorrow is sorted|Time for a good book|Hello, night owl|The day is done|Easy evening|Feet up|Rest well tonight|One last look, @?|Alarm set, @?|A soft landing|The hostel is buzzing|Late snack, @?|That was a full day',
/* ---- the weather, as it is now ---- */
clearday: 'Blue skies|Not a cloud up there|Sunny side up|What a clear day|The sky is showing off|Sunglasses weather|Sun\'s out|Bright out there|Hello, sunshine|A blue sky kind of day|Perfect for the lawns|Good light outside|The sun says hi|A day for the garden|Clear skies ahead',
clearnight: 'Look up|The stars are out|Clear sky tonight|A sky full of stars|Star night|The stars say hello|Good night for stargazing|Not a cloud tonight|The sky is wide open|Step out and look up|Starlight on the Spiral',
cloud: 'A cloudy hello|Clouds on duty|Soft light today|The sun is hiding|Grey sky, bright you|Cloud cover|Gentle light out|A cosy sort of sky|The sky is thinking|Pillow sky|No sunglasses today|Clouds are passing by|A muted kind of day|The clouds dropped in',
partly: 'Sun and clouds|A bit of both up there|Clouds drifting by|Cotton clouds|Sun, then shade|A painter\'s sky|Peekaboo sun|The clouds are strolling|Nice sky today|Spot a shape up there',
rain: 'Take an umbrella|Rainy hello|Mind the puddles|It\'s pouring stories|Rain on the roof|Pakora weather|Chai weather|Keep your notes dry|Stay dry|The rain says hi|Puddle season|Umbrella up|Listen to that rain|Raincoat day|Wet shoes club|The campus is getting a wash|Window seat weather|Run between the drops',
drizzle: 'Just a drizzle|A light sprinkle|Drizzle and chai|A few drops out there|Barely an umbrella|Soft rain today|The air smells good|Misty drops|A gentle rain|Hood up',
storm: 'Thunder out there|Stay indoors|Big sky noises|Wait this one out|Stormy hello|Lightning about|Inside is best|Keep off the open ground|What a storm|Hold on to your umbrella|Close the windows|The sky is loud',
fog: 'Foggy hello|Where did the campus go|Lost in the mist|Follow the lamps|Fog on the road|Cycle slowly|A cloud came down|Hidden campus today|Can\'t see the Spiral|Walk, don\'t race|Mystery morning|Mind the road|The fog is thick|Somewhere in the white',
wind: 'Hold on to your notes|Windy out there|Hair day cancelled|The trees are dancing|Kite weather|A breezy hello|Lean into it|What a wind|Blown in by the wind|Zip up|The flags are flying|Paper planes would love this',
hot: 'Stay in the shade|Drink water|It\'s hot out there|Find a fan|Too hot to rush|Nimbu paani time|Shade is a friend|Cold water first|Summer means business|Walk on the shady side|Carry a bottle|Ice cream excuse|Melting, @?|Keep cool|A cap would help',
warm: 'Warm out there|T-shirt weather|Nice and warm|A lazy sort of warm|Roll up your sleeves|Something cold, @?|Warm hello|Sun on your back',
mild: 'Lovely out there|Just right outside|Walk weather|Couldn\'t ask for better|Windows open|Fresh air calls|Perfect weather|Step out for a bit|No jacket needed|Good day for the lawns',
chill: 'A little chilly|Hoodie weather|Grab a jacket|Crisp out there|Something warm, @?|Nip in the air|Layer up|Chai would help|Hands in pockets|Sleeves down|Cool outside|Sweater time',
cold: 'Brr|It\'s freezing out|Blanket weather|Find the sunny spot|Warm hands, @?|Two pairs of socks|Hot chai, quick|Bundle up|Cold out there|Muffler on|Razai weather|Steam from every cup|Gloves would be wise|Winter is serious today|Stay warm|Heater envy|Five more minutes in bed|Your breath is showing',
/* ---- the season ---- */
winter: 'Winter hello|Peanuts and sunshine|Gajar halwa season|Sit in the sun a while|Sweater weather|Winter mornings|Hello from the cold|Soup season|Woollens on|Sarson da saag season|Short days, long chats|Rewri and gajak season|Slow winter sun|Winter looks good on you',
spring: 'Spring is here|The flowers are out|Everything is blooming|Hello, spring|The garden is showing off|New leaves|Smell the flowers|Colour is back|The campus is in bloom|Lawn season|Spring in your step|Petals on the path',
summer: 'Summer hello|Mango season|Long bright days|Hello, summer|Cold lassi, @?|The sun stays late|Shade and mangoes|Summer evenings are best|Kulfi season|Evenings were made for this|Water, hat, go|Watermelon season',
monsoon: 'Monsoon hello|The hills are green|Everything is green|Smell that earth|Frogs on the footpath|Umbrella season|Green as far as you see|Bhutta season|Monsoon magic|Keep an umbrella near|Clouds over the hills',
autumn: 'Autumn hello|The air has turned|Golden days|Crisp evenings are back|Festive season|The heat is over|Hello, autumn|Lights and sweets season|Perfect evenings|The first cool breeze|Leaves are turning|Best time of the year',
/* ---- the month ---- */
m1: 'Hello, January|A new year, a new page|Fresh notebook month|January suits you|New year energy|Is it really a new year, @?|Kites and cold hands|A clean slate|January sun is gold', m2: 'Hello, February|The short month|February flies|Blink and it\'s March|Almost spring|Flowers by the path|The sun is warmer already|Twenty-eight good days', m3: 'Hello, March|March on|Colours are coming|Spring has settled in|Jackets off soon|March forward|The lawns are perfect|Bright March days', m4: 'Hello, April|Wheat is turning gold|April already|Harvest season|Golden fields outside|Warm days are back|April showers, maybe|Nearly there', m5: 'Hello, May|May it go well|Mangoes are near|May the shade be with you|Long May days|Make it a good May|Sunny side of May', m6: 'Hello, June|Longest days of the year|June sun is strong|Mango month|Waiting for the rains|June, take it slow|Half the year is done', m7: 'Hello, July|The rains are here|Green July|Second half of the year|July skies|Clouds rolling in|Fresh and green', m8: 'Hello, August|August rain|A green August|Flags and kites|August already|Lush out there|Deep green days', m9: 'Hello, September|The rains are leaving|September skies|Softer sun now|September feels fresh|Evenings are cooling|A lighter breeze', m10: 'Hello, October|October light|Best month for a walk|Festive October|Golden October|Cool evenings again|October air|Lights are going up', m11: 'Hello, November|Sweaters are back|November sun|First chilly mornings|Cosy November|Soft winter light|November already', m12: 'Hello, December|Last page of the year|December sun is precious|Year\'s end is near|Cosy December|One more for the year|December mornings|What a year|Wrap up warm|The year is nearly done',
/* ---- the day of the week ---- */
d0: 'Happy Sunday|Slow Sunday|Sunday is for rest|Laundry day, @?|Sleep in, @?|Sunday breakfast|Nothing urgent today|A lazy Sunday|Call home today|Sunday sunshine|Reset day|Easy like Sunday', d1: 'Happy Monday|New week|Monday, but better|Fresh week ahead|Hello, Monday|Let\'s start well|Week one step at a time|Monday looks good|Back to it|A clean week', d2: 'Happy Tuesday|Tuesday already|Finding the rhythm|Hello, Tuesday|Week is warming up|Tuesday, steady|One day down|Good old Tuesday', d3: 'Happy Wednesday|Middle of the week|Halfway there|Over the hump|Hello, Wednesday|Midweek hello|The week is turning|Wednesday, nice', d4: 'Happy Thursday|Almost Friday|Hello, Thursday|One more push|Thursday feels good|Nearly the weekend|Friday\'s neighbour|So close now', d5: 'Happy Friday|Friday at last|Hello, Friday|Weekend is loading|Friday feeling|Last lap of the week|Finish strong|You made it to Friday|Plans tonight, @?|Friday, finally', d6: 'Happy Saturday|Weekend mode|Hello, Saturday|Saturday is yours|Explore a little|Big breakfast day|No rush today|Go play|Saturday sunshine|Plans today, @?',
/* ---- how your day stands (only with a timetable) ---- */
first: 'First class soon|Class is coming up|Bag packed, @?|Time to get going|The day begins soon|Walk or cycle, @?|Head out in a bit|Seats at the front are free', between: 'A little gap|Breather|Between classes|Stretch your legs|Free for a bit|Use it or nap it|Quick chai, @?|A pocket of time', inclass: 'Class is on|Notebook out|Listening, @?|You\'re in class|Phone down soon|Learn something good', done: 'All done for today|Classes are over|You did it|The rest is yours|Freedom|That\'s a wrap|Well done today|Nothing left but fun|Day complete', none: 'No classes today|The day is yours|A free day|Nowhere to be|Open calendar|Do something fun|Free as a bird', exam: 'All the best|You\'re ready|Deep breath|Read the question twice|Trust your work|Go get it|You know this|Good luck', break_: 'Enjoy the break|Happy holidays|Break mode|Home food, @?|Rest up|No alarms today|Recharge time|The campus misses you|Time off well earned|Say hi to everyone at home|Holiday hello|Sleep all you like|Back soon|Nothing due today|Ghar ka khana, @?|Quiet campus today', soon: 'Classes are near|New semester soon|Nearly time to pack|See you on campus soon|Last days of the break|Ready for Semester 2, @?|Bags out soon|A new timetable is coming',
/* ---- the moon ---- */
full: 'Full moon tonight|Moonlit campus|Look at that moon|The moon is huge|Bright night out|Moonlight walk, @?|The moon came to say hi', thin: 'A thin moon tonight|Crescent up there|A sliver of moon|Spot the little moon', dark: 'No moon tonight|Darkest sky, best stars|The stars have the stage',
/* ---- days with a name ---- */
newyear: 'Happy New Year|A new year begins|First page of the year|Here\'s to a good one|Day one|A year full of good', eve: 'Last day of the year|See you next year|One for the road|The year is nearly done|Countdown tonight|What a year it was', lohri: 'Happy Lohri|Bonfire tonight|Rewri and moongphali|Warm Lohri wishes', republic: 'Happy Republic Day|Jai Hind|Salute the flag|Proud day', science: 'Happy Science Day|Stay curious|Ask one more why', holi: 'Happy Holi|Colours everywhere|Mind the balloons|Gujiya time|Wear old clothes', pi: 'Happy Pi Day|3.14159 hellos|Go round in circles', baisakhi: 'Happy Baisakhi|Golden harvest wishes|Baisakhi cheer', earth: 'Happy Earth Day|Hug a campus tree|Walk today', yoga: 'Happy Yoga Day|Breathe in|Stretch a little', independence: 'Happy Independence Day|Jai Hind|The flag is high|Freedom day', teachers: 'Happy Teachers\' Day|Thank a teacher today|Say thanks in class', engineers: 'Happy Engineers\' Day|Your day, engineer|Build something', gandhi: 'Happy Gandhi Jayanti|Kindness first today|Be the change', diwali: 'Happy Diwali|Lights everywhere|Sweets first|A bright Diwali|Light a diya', children: 'Happy Children\'s Day|Be a kid today|Play today', christmas: 'Merry Christmas|Plum cake, @?|Jingle all the way|Christmas cheer', friends: 'Happy Friendship Day|Text an old friend|Friends first today',
hostel: 'Greetings from #|# says hi|All well in #, @?|Warm wishes to #|How\'s #, @?'
};
Object.keys(L).forEach(function(k){ L[k] = L[k].split('|'); });
var DAYS = { '01-01': 'newyear', '01-02': 'newyear', '01-13': 'lohri', '01-26': 'republic', '02-28': 'science', '03-14': 'pi', '04-14': 'baisakhi', '04-22': 'earth', '06-21': 'yoga', '08-15': 'independence', '09-05': 'teachers', '09-15': 'engineers', '10-02': 'gandhi', '11-14': 'children', '12-25': 'christmas', '12-31': 'eve',
  '2027-03-22': 'holi', '2027-10-29': 'diwali', '2028-03-11': 'holi', '2028-10-17': 'diwali', '2029-03-01': 'holi', '2029-11-05': 'diwali', '2030-03-20': 'holi', '2030-10-26': 'diwali' };
// now: { iso, min, sky (live weather or null), light, state, hostel }. Gives the true cases, each with how often it should speak.
function cases(o){
  var h = o.min / 60, m = +o.iso.slice(5, 7), d = +o.iso.slice(8), w = new Date(o.iso + 'T12:00:00Z').getUTCDay(), c = [], put = function(k, n){ if(L[k]) c.push([k, n]); }, day = DAYS[o.iso] || DAYS[o.iso.slice(5)], s = o.sky, l = o.light, dark = l && l.night > .8;
  put(h < 4 ? 'late' : h < 6.5 ? 'dawn' : h < 10.5 ? 'morning' : h < 12 ? 'forenoon' : h < 14 ? 'noon' : h < 17 ? 'afternoon' : h < 20 ? 'evening' : 'night', 5);
  if(day) put(day, 14); else if(m === 8 && w === 0 && d < 8) put('friends', 8);
  put(m === 12 || m === 1 ? 'winter' : m < 4 ? 'spring' : m < 7 ? 'summer' : m < 9 || (m === 9 && d < 16) ? 'monsoon' : 'autumn', 2); put('m' + m, 2); put('d' + w, 2.5);
  if(s && s.live){
    if(s.storm) put('storm', 9); else if(s.rain > .3) put('rain', 7); else if(s.rain) put('drizzle', 6); else if(s.fog > .5) put('fog', 7); else if(s.kmh >= 28) put('wind', 6); else if(s.cloud > .75) put('cloud', 2.5); else if(s.cloud > .3) put('partly', 2); else put(dark ? 'clearnight' : l && l.up ? 'clearday' : '', 3);
    if(s.temp != null && !s.rain) put(s.temp >= 36 ? 'hot' : s.temp >= 28 ? 'warm' : s.temp >= 20 ? 'mild' : s.temp > 8 ? 'chill' : 'cold', s.temp >= 36 || s.temp <= 8 ? 4 : 2);
    if(l && dark && s.cloud < .5 && s.fog < .3){ if(l.moonAlt > 8) put(l.moonLit > .97 ? 'full' : l.moonLit < .2 ? 'thin' : '', 4); else if(l.moonLit < .03) put('dark', 2); }
  }
  put(o.state, o.state === 'exam' ? 14 : 3.5); if(o.hostel && !away(o)) put('hostel', .7); return c;
}
// In the break most people are at home, so nothing about the mess, the courts or tomorrow's bag.
var HERE = /mess|court|wing|corridor|campus|canteen|spiral|garden|lawn|hostel|guard|track|squeaky|ID card|pack for|bag down|tomorrow is|notes|friends/i;
var AM = /morning|breakfast|alarm|sleep in|slept|early bird/i, PM = /evening|dinner/i, SUN = /\bsun\b|sunny|sunshine|shade|sunglasses/i, HOURS = ['late', 'dawn', 'morning', 'forenoon', 'noon', 'afternoon', 'evening', 'night'];
function fits(g, h){ return !(AM.test(g) && (h < 4 || h >= 12) || PM.test(g) && h < 15 || SUN.test(g) && (h < 6 || h >= 18.5)); }
function away(o){ return o.state === 'break_' || o.state === 'soon'; }
function pick(o, seen, room, rnd){   // seen: the last ones shown; room: how many letters fit beside the name
  rnd = rnd || Math.random; var c = cases(o).map(function(x){ return [L[x[0]].filter(function(g){ return seen.indexOf(g) < 0 && g.length <= room && !(away(o) && x[0] !== o.state && HERE.test(g)) && (HOURS.indexOf(x[0]) >= 0 || fits(g, o.min / 60)); }), x[1]]; }).filter(function(x){ return x[0].length; }), all = c.reduce(function(a, x){ return a + x[1]; }, 0), r = rnd() * all, i = 0;
  while(i < c.length - 1 && (r -= c[i][1]) > 0) i++; return c.length ? c[i][0][Math.floor(rnd() * c[i][0].length)] : 'Hello';
}
function say(g, name, hostel){ g = g.replace('#', hostel || 'the hostel'); return g.indexOf('@') >= 0 ? g.replace('@', name) : g + ', ' + name; }
return { pick: pick, say: say, cases: cases, L: L };
})();
// WhatsApp stickers with your own character, for the Android app. Each is a place on campus that was drawn and cut out beforehand
// (public/stickers, made by build/stickers_bake.mjs); only the character is drawn here, by the same scene from the same spot, and laid into it.
var STICKERS = (function(){
var T=['#f2bd7c','#e2a06f','#c98a55','#a8693c'],N='#1c1b3a';
var L=o=>Object.assign({skin:T[0],cut:'side',hair:'#2a1c16',face:'',extra:'',wear:'tee',top:'#3b6fe0',trim:'#ffd21f',low:'long',legs:'#34406e',shoe:'#f4f1e8',bag:''},o);
var at=(k,P,x,y,z,a=0,az=0)=>k.mul(k.joint(P,x,y,z,0,az),k.place(0,0,0,a,1));
var hand=(k,P,name,i)=>{var s=i?1:-1,a=k.ARMS[name][i];return k.joint(k.joint(P,s*.66,1.9,0,a[0],s*a[1]),0,-.44,0,a[2],s*a[3])};
var SET=[
{id:'on-my-way',say:['On my way'],c:'#ffd21f',h:1.5,tall:4.5,pitch:.34,draw(k,P){P=at(k,P,0,0,0,-.28);var b=k.b;
 b('#8a5a2b',5.1,.5,2.5,0,.25,0,P);b('#6f4521',.28,1.9,2.6,-2.55,0,0,P);b('#6f4521',.28,1.25,2.6,2.55,0,0,P);b('#f4f1e8',4.9,.36,2.36,0,.75,0,P);b('#ffffff',1.15,.4,1.9,-1.85,1.05,-.1,P);b('#d9dff2',1.16,.1,1.91,-1.85,1.1,-.1,P);
 var Q=k.joint(P,1.18,1.95,-.1,0,Math.PI/2);k.dress(Q,L({cut:'curly',top:'#35b44a',trim:'#f4f1e8'}),{t:1,on:true,arms:'bedphone',mood:'calm',head:[.1,.12,0]});
 b('#ea3f2e',3,1.72,1.9,.98,1.08,-.05,P);b('#ffd21f',.16,1.74,1.92,-.1,1.08,-.05,P);b('#c02414',3.02,.14,1.94,.98,1.06,-.05,P);[.55,1.35,2.15].forEach(x=>b('#ff6a55',.3,1.74,1.92,x,1.08,-.05,P))}},
{id:'five-more-minutes',say:['5 more','minutes'],c:'#ffffff',h:1.55,tall:3.9,pitch:.16,zzz:1,draw(k,P){P=at(k,P,0,0,0,.18);var b=k.b;
 var Q=k.joint(P,0,-.05,-.12,.34,0);k.dress(Q,L({skin:T[1],cut:'wolf',hair:'#3a2417',wear:'hoodie',top:'#8a54d6',trim:'#f4f1e8'}),{t:1,on:true,pose:'',arms:'table',mood:'sleep',head:[.1,.16,.24]});
 b('#c98d4f',3.5,.18,1.5,0,1.18,.95,P);b('#a5713a',3.5,.1,.08,0,1.14,1.7,P);b('#8a5a2b',.16,1.2,.16,-1.55,0,1.5,P);b('#8a5a2b',.16,1.2,.16,1.55,0,1.5,P);
 b('#3b6fe0',1.1,.16,.8,-1.0,1.36,1.05,P);b('#f4f1e8',1.02,.06,.76,-1.0,1.52,1.05,P);b('#ea3f2e',1.04,.15,.78,-.98,1.58,1.05,P);
 var C=at(k,P,1.18,1.36,1.15,-.25);b('#ea3f2e',.78,.72,.34,0,.1,0,C);b('#f4f1e8',.58,.52,.04,0,.2,.18,C);b(N,.05,.22,.03,0,.44,.21,C);b(N,.2,.05,.03,.08,.44,.21,C);b('#ffd21f',.26,.2,.26,-.25,.84,0,C);b('#ffd21f',.26,.2,.26,.25,.84,0,C);b(N,.12,.14,.2,-.26,0,0,C);b(N,.12,.14,.2,.26,0,0,C)}},
{id:'im-cooked',say:["I'm cooked"],c:'#ff8a1f',h:1.55,tall:4.35,pitch:.2,draw(k,P){P=at(k,P,0,0,0,.2);var b=k.b;
 k.dress(k.joint(P,0,.3,0,0,0),L({skin:T[0],cut:'spike',hair:'#1f1712',extra:'glasses',wear:'shirt',top:'#9fc4ff',trim:'#3b6fe0'}),{t:1,on:true,arms:'shrug',mood:'wow',head:[0,-.04,.08]});
 var pot='#3a3f55',pd='#2b2f42';[[2.5,1.7],[2.1,2.1],[1.7,2.5]].forEach(v=>{b(pot,v[0],1.15,v[1],0,.5,0,P)});[[2.7,1.8],[2.25,2.25],[1.8,2.7]].forEach(v=>b('#6b7391',v[0],.16,v[1],0,1.6,0,P));[[2.2,1.45],[1.45,2.2],[1.85,1.85]].forEach(v=>b('#ff9a3a',v[0],.05,v[1],0,1.74,0,P));
 b(pd,.5,.22,.5,-1.5,1.2,0,P);b(pd,.5,.22,.5,1.5,1.2,0,P);[[-.75,.75],[.8,.6],[.55,.85],[-.5,.95]].forEach((v,i)=>b('#ffd9a0',.2+i%2*.08,.14,.2,v[0],1.77,v[1],P));
 b('#6f4521',2.6,.22,.3,0,0,.5,P);b('#8a5a2b',.3,.2,2.2,.3,.06,0,P);
 [[-1.1,.9,.9],[-.65,1.15,.6],[-.2,1.2,.95],[.3,1.2,.65],[.75,1.1,1],[1.15,.85,.7],[-1.3,.2,.6],[1.35,.2,.75]].forEach(v=>{b('#ea3f2e',.42,v[2]*.62,.3,v[0],.05,v[1],P);b('#ff8a1f',.32,v[2]*.78,.28,v[0],.05,v[1]+.06,P);b('#ffd21f',.18,v[2]*.46,.28,v[0],.05,v[1]+.13,P)})}},
{id:'maggi',say:['Maggi?'],c:'#ffd21f',h:1.72,tall:3.35,pitch:.2,steam:[.5,.47],draw(k,P){P=at(k,P,0,0,0,-.14);var b=k.b;k.dress(P,L({skin:T[1],cut:'long',hair:'#2a1c16',wear:'hoodie',top:'#f0559b',trim:'#ffffff'}),{t:1,on:true,arms:'hold',mood:'',head:[.05,.02,-.08]});
 var B=at(k,P,0,.92,.98);[[1.05,.7],[.7,1.05],[.9,.9]].forEach(v=>b('#ea3f2e',v[0],.4,v[1],0,0,0,B));[[1.2,.8],[.8,1.2],[1.02,1.02]].forEach(v=>b('#ff6a55',v[0],.14,v[1],0,.38,0,B));
 [[-.3,.1],[.02,.28],[.3,.02],[-.1,-.2],[.2,-.3],[-.32,-.22],[.3,.3],[-.28,.36]].forEach((v,i)=>{b(i%2?'#ffd667':'#f5b93a',.36,.16+i%3*.05,.3,v[0],.44,v[1],B)});[[-.15,.2],[.2,.15],[.05,-.1]].forEach(v=>b('#3fa455',.1,.06,.1,v[0],.66,v[1],B));
 var K=k.joint(B,.3,.5,.1,-.25,-.42);b('#c7cede',.07,1.0,.07,0,0,0,K);b('#c7cede',.24,.1,.07,0,0,0,K)}},
{id:'mess-again',say:['Mess food,','again?'],c:'#ffffff',h:1.7,tall:3.45,pitch:.3,draw(k,P){P=at(k,P,0,0,0,.14);var b=k.b;k.dress(P,L({skin:T[0],cut:'none',cut:'turban',hair:'#1f1712',face:'beard',wear:'stripe',top:'#35b44a',trim:'#ff8a1f'}),{t:1,on:true,arms:'hold',mood:'calm',head:[.1,.16,.14]});
 var B=at(k,P,0,1,1);b('#aeb7cc',1.95,.08,1.2,0,0,0,B);b('#c9d1e2',1.95,.16,.08,0,0,.6,B);b('#c9d1e2',1.95,.16,.08,0,0,-.6,B);b('#c9d1e2',.08,.16,1.2,-.97,0,0,B);b('#c9d1e2',.08,.16,1.2,.97,0,0,B);b('#c9d1e2',.05,.14,1.15,-.25,.04,0,B);b('#c9d1e2',.7,.14,.05,-.6,.04,0,B);
 b('#f2a51f',.56,.14,.44,-.6,.06,-.3,B);b('#4f8f3a',.56,.14,.44,-.6,.06,.3,B);[[-.72,.32],[-.5,.24],[-.6,.42]].forEach(v=>b('#f4f1e8',.13,.07,.13,v[0],.18,v[1],B));b('#fbf8ee',.56,.22,.95,.1,.06,0,B);b('#fffdf5',.36,.12,.6,.1,.26,0,B);[0,1,2].forEach(i=>{b('#e3b573',.48,.07,.8,.64+i*.02,.07+i*.07,0,B);b('#b9803f',.12,.02,.14,.55+i*.1,.145+i*.07,.1-i*.15,B)})}},
{id:'submitted-1159',say:['Submitted','at 11:59'],c:'#7ee08a',h:1.62,tall:4.25,pitch:.18,draw(k,P){P=at(k,P,0,0,0,.42);k.dress(P,L({skin:T[2],cut:'curly',hair:'#1f1712',extra:'phones',wear:'hoodie',top:'#12a5a0',trim:'#ffd21f'}),{t:1,on:true,pose:'desk',arms:'cheer',mood:'',head:[-.28,-.06,-.08]});
 var b=k.b;b('#ea3f2e',.34,.4,.34,-.72,1.54,1.3,P);b('#5a3218',.26,.04,.26,-.72,1.92,1.3,P);b('#ea3f2e',.1,.22,.1,-.94,1.62,1.3,P)}},
{id:'wait-for-me',say:['Wait for me!'],c:'#ffd21f',h:1.5,tall:4.05,pitch:.1,wind:1,draw(k,P){P=at(k,P,-.1,0,0,1.02);k.cycle(P,k.dye('#ea3f2e'));k.dress(k.joint(P,0,.52,-.3,.14,0),L({skin:T[1],cut:'pony',hair:'#2a1c16',wear:'tee',top:'#38aef0',trim:'#ffd21f',bag:'#ff8a1f'}),{t:1,on:true,ride:1,sw:.55,mood:'wow',head:[-.45,0,0]})}},
{id:'got-it',say:['Got it'],c:'#7ee08a',h:2.02,tall:2.75,draw(k,P){P=at(k,P,-.05,0,0,-.22);k.dress(P,L({skin:T[1],cut:'scarf',hair:'#1f1712',wear:'kurta',top:'#ffb733',trim:'#8a54d6'}),{t:1,on:true,arms:'thumb',mood:'wink',head:[-.05,0,-.1]})}},
{id:'nope',say:['Nope'],c:'#ff6a55',h:2.02,tall:2.75,draw(k,P){P=at(k,P,0,0,0,.2);k.dress(P,L({skin:T[3],cut:'flat',hair:'#14100d',extra:'shades',wear:'jacket',top:'#2b2f42',trim:'#ea3f2e'}),{t:1,on:true,arms:'cross',mood:'calm',head:[-.3,.02,.1]})}},
{id:'no-idea',say:['No idea'],c:'#ffffff',h:1.98,tall:2.85,draw(k,P){P=at(k,P,0,0,0,-.12);k.dress(P,L({skin:T[0],cut:'bun',hair:'#4a2c1a',extra:'glasses',wear:'stripe',top:'#ff8a1f',trim:'#ffffff'}),{t:1,on:true,arms:'shrug',mood:'calm',head:[.1,-.04,.2]})}},
{id:'let-me-think',say:['Let me think'],c:'#9fe0ff',h:2.02,tall:2.75,dots:1,draw(k,P){P=at(k,P,0,0,0,-.2);k.dress(P,L({skin:T[2],cut:'side',hair:'#1f1712',face:'moustache',wear:'shirt',top:'#f4f1e8',trim:'#3b6fe0'}),{t:1,on:true,arms:'think',mood:'calm',head:[.3,-.14,-.08]})}},
{id:'congrats',say:['Congrats!'],c:'#ffd21f',h:1.95,tall:3.9,confetti:1,draw(k,P){var b=k.b;P=at(k,P,0,0,0,.1);k.dress(P,L({skin:T[0],cut:'wolf',hair:'#2a1c16',wear:'tee',top:'#ea3f2e',trim:'#ffffff'}),{t:1,on:true,arms:'lift',mood:'',head:[0,-.1,0]});
 var C=at(k,P,0,3.25,.25),g='#ffc21f',d='#d99400';b('#6f4521',.72,.2,.5,0,0,0,C);b(d,.4,.12,.3,0,.2,0,C);b(g,.18,.3,.18,0,.3,0,C);b(g,.5,.16,.42,0,.56,0,C);b(g,.82,.56,.6,0,.7,0,C);b('#ffe27a',.92,.12,.7,0,1.24,0,C);b('#fff3c0',.12,.4,.03,-.24,.78,.31,C);[-1,1].forEach(s=>{b(d,.2,.1,.14,s*.5,1.1,0,C);b(d,.1,.42,.14,s*.6,.76,0,C);b(d,.2,.1,.14,s*.5,.7,0,C)})}},
{id:'thank-you',say:['Thank you'],c:'#ffb3d6',h:2.02,tall:2.75,hearts:1,draw(k,P){P=at(k,P,0,0,0,.12);k.dress(P,L({skin:T[1],cut:'long',hair:'#1f1712',wear:'kurta',top:'#8a54d6',trim:'#ffd21f',low:'skirt'}),{t:1,on:true,arms:'namaste',mood:'',head:[-.05,.12,.08]})}},
{id:'so-cold',say:['So cold'],c:'#9fe0ff',h:1.75,tall:3.5,snow:1,draw(k,P){var b=k.b;P=at(k,P,0,0,0,-.16);k.dress(P,L({skin:T[0],cut:'cap',hair:'#2a1c16',extra:'phones',wear:'hoodie',top:'#3b6fe0',trim:'#ea3f2e'}),{t:1,on:true,arms:'calm',mood:'wow',head:[.06,.04,-.1]});
 var q='#d8a24a',r='#b57f2c';b(q,1.95,1.95,1.15,0,.12,0,P);b(q,2.15,1.0,1.35,0,.02,0,P);b(r,1.5,.36,1.2,0,1.78,.02,P);b(r,.16,2,.06,.18,.1,.66,P);b(r,2.17,.14,1.37,0,.3,0,P);b('#f0c87c',1.97,.14,1.17,0,1.3,0,P);b('#f0c87c',1.97,.14,1.17,0,.98,0,P)}},
{id:'chai',say:['Chai?'],c:'#ffb066',h:2.0,tall:2.95,steam:[.71,.36],draw(k,P){var b=k.b;P=at(k,P,-.15,0,0,-.18);k.dress(P,L({skin:T[2],cut:'flat',hair:'#1f1712',face:'beard',wear:'kurta',top:'#f4f1e8',trim:'#35b44a'}),{t:1,on:true,arms:'offer',mood:'',head:[-.12,0,-.1]});
 var H=hand(k,P,'offer',1),p=[H[12]-H[4]*.72,H[13]-H[5]*.72,H[14]-H[6]*.72],s=.19,C=k.place(p[0],p[1],p[2],0,s);b('#e9edf6',.5,.1,.5,0,.05,.12,C);b('#c8732b',.44,.5,.44,0,.15,.12,C);b('#f3d3a4',.46,.1,.46,0,.62,.12,C);b('#ffffff',.06,.5,.03,-.14,.16,.35,C)}},
{id:'where-are-you',say:['Where are you?'],c:'#ffffff',h:2.02,tall:2.85,draw(k,P){P=at(k,P,0,0,0,-.25);k.dress(P,L({skin:T[0],cut:'flat',hair:'#4a2c1a',wear:'jacket',top:'#35b44a',trim:'#ffd21f',bag:'#3b6fe0'}),{t:1,on:true,arms:'phone',mood:'wow',head:[.1,.04,0]})}},
{id:'class-cancelled',say:['Class','cancelled!'],c:'#ffd21f',h:1.75,tall:4.35,papers:1,draw(k,P){P=at(k,P,0,.25,0,.2);k.dress(P,L({skin:T[1],cut:'pony',hair:'#1f1712',wear:'stripe',top:'#f0559b',trim:'#ffffff',legs:'#3a4f86',bag:'#12a5a0'}),{t:1,on:true,sw:.75,arms:'cheer',mood:'',head:[-.05,-.12,-.1]})}},
{id:'something-is-coming',say:["Something's",'coming'],c:'#ffd21f',h:1.62,tall:3.6,pitch:.14,glow:1,draw(k,P){var b=k.b;P=at(k,P,0,0,0,-.1);k.dress(P,L({skin:T[1],cut:'side',hair:'#1f1712',wear:'hoodie',top:'#4b3fd0',trim:'#ffd21f'}),{t:1,on:true,arms:'hold',mood:'wink',head:[.02,.04,-.12]});
 var B=at(k,P,0,.72,1.02,.12);b('#8a54d6',1.3,1,1.1,0,0,0,B);b('#a878ee',1.44,.26,1.24,0,1,0,B);b('#6b3fb5',1.32,.12,1.12,0,0,0,B);
 ['.###.','#...#','...#.','..#..','.....','..#..'].forEach((r,y)=>[...r].forEach((c,x)=>c==='#'&&b('#ffd21f',.125,.125,.05,(x-2)*.125,.76-y*.125,.57,B)))}},
];
var by={};SET.forEach(s=>by[s.id]=s);
// More poses of our people, in the same blocks.
var EXTRA={
 game(k,P){P=at(k,P,0,0,0,-.15);k.dress(P,L({skin:T[2],cut:'flat',hair:'#14100d',wear:'tee',top:'#ff8a1f',trim:'#ffffff',low:'shorts'}),{t:1,on:true,arms:'lift',mood:'',head:[0,-.12,0]});var C=at(k,P,0,3.0,.1),b=k.b;[[1,.64,.64],[.64,1,.64],[.64,.64,1],[.86,.86,.86]].forEach(v=>b('#f07a1a',v[0],v[1],v[2],0,(1-v[1])/2,0,C));b('#1c1b3a',1.02,.07,.66,0,.47,0,C);b('#1c1b3a',.07,1.02,.66,0,-.01,0,C);b('#1c1b3a',.66,.07,1.02,0,.47,0,C);b('#1c1b3a',.07,.66,1.02,0,.17,0,C)},
 works(k,P){by['submitted-1159'].draw(k,P)},
 back(k,P){k.dress(at(k,P,0,0,0,.1),L({skin:T[1],cut:'wolf',hair:'#2a1c16',wear:'hoodie',top:'#ffd21f',trim:'#1c1b3a',bag:'#ea3f2e'}),{t:1,on:true,arms:'cheer',mood:'',head:[0,-.1,.08]})},
 free(k,P){k.dress(at(k,P,0,.3,0,-.15),L({skin:T[0],cut:'pony',hair:'#4a2c1a',wear:'tee',top:'#35b44a',trim:'#ffd21f',low:'shorts'}),{t:1,on:true,sw:.8,arms:'cheer',mood:'',head:[0,-.1,-.1]})},
 treat(k,P){k.dress(at(k,P,0,0,0,.1),L({skin:T[3],cut:'curly',hair:'#14100d',wear:'stripe',top:'#ea3f2e',trim:'#ffffff'}),{t:1,on:true,arms:'peace',mood:'wink',head:[-.1,0,.1]})},
 baithak(k,P){k.dress(at(k,P,0,0,0,.72),L({skin:T[1],cut:'spike',hair:'#1f1712',wear:'jacket',top:'#3b6fe0',trim:'#ffd21f'}),{t:1,on:true,pose:'sit',arms:'peace',mood:'',head:[-.55,0,.08]})},
 bye(k,P){k.dress(at(k,P,0,0,0,-.1),L({skin:T[0],cut:'bun',hair:'#1f1712',extra:'shades',wear:'jacket',top:'#f0559b',trim:'#ffffff',bag:'#3b6fe0'}),{t:1,on:true,arms:'wave',mood:'',head:[-.05,0,-.1]})}};
var D_=n=>(k,P)=>by[n].draw(k,P);
// at: where the person stands [x, z, floor]; s: how big; dx: moved aside (to the right of the picture); w, back, front, top: how much of the place is kept; aim: height the camera looks at
var LIST=[
{id:'we-are-back',emo:'🥳',say:["We're",'back!'],c:'#ffd21f',at:[442.8,131.8,.1],yaw:0,s:0.4,dx:0,dz:-0.55,up:0.14,w:2.8,back:1.5,front:1,sky:'gold',occ:1,draw:EXTRA.back},
{id:'chai',emo:'☕',say:['Chai?'],c:'#ffb066',at:[503.3,168.6,0],yaw:4,s:0.42,dx:0.62,w:3.3,back:5,front:.6,sky:'dusk',draw:D_('chai')},
{id:'maggi',emo:'🍜',say:['Maggi?'],c:'#ffd21f',at:[323.7,177.2,0],yaw:84,s:0.4,dx:-0.5,w:3.2,back:5.8,front:.6,draw:D_('maggi')},
{id:'mess-again',emo:'😑',say:['Mess','again?'],c:'#ffffff',at:[276.1,206,0],yaw:180,s:0.8,w:6.4,back:7,front:.6,top:99,dx:1.5,draw:D_('mess-again')},
{id:'your-treat',emo:'🍔',say:['Your treat!'],c:'#ff8fb8',at:[320.5,186.3,0],yaw:4,s:0.38,dx:-0.95,w:3.7,back:4.2,front:.5,draw:EXTRA.treat},
{id:'five-more-minutes',emo:'😴',say:['5 more','minutes'],c:'#ffffff',at:[442,212,0],yaw:6,s:0.8,w:5,back:4.8,front:0.8,top:99,sky:'rise',draw:D_('five-more-minutes')},
{id:'class-cancelled',emo:'🎉',say:['Class','cancelled!'],c:'#ffd21f',at:[461.2,218.6,0],yaw:322,s:2,w:12.5,back:14,front:2,top:99,sky:'gold',draw:D_('class-cancelled')},
{id:'wait-for-me',emo:'🚲',say:['Wait for me!'],c:'#ffd21f',at:[393.2,177.6,0],yaw:240,s:0.56,w:4.8,back:6,front:.7,top:3,draw:D_('wait-for-me')},
{id:'on-my-way',emo:'🛌',say:['On my way'],c:'#ffd21f',at:[240.2,217.9,0],yaw:70,s:0.72,w:6.2,back:6.5,front:1,top:99,sky:'rise',draw:D_('on-my-way')},
{id:'my-cgpa',emo:'📉',say:['My CGPA'],c:'#9fe0ff',at:[441.5,109.4,0],yaw:0,s:.9,dx:1.3,w:5.2,back:4,front:.9,sky:'gold',draw:D_('no-idea')},
{id:'game',emo:'🏀',say:['Game?'],c:'#ff8a1f',at:[420.3,361,0],yaw:180,s:0.62,w:4.6,back:5,front:.8,sky:'gold',draw:EXTRA.game},
{id:'see-you',emo:'👋',say:['See you!'],c:'#ffb3d6',at:[429.3,58.6,0],yaw:172,s:1,dx:1.9,w:7,back:5,front:3,dz:2.2,sky:'gold',draw:EXTRA.bye},
{id:'congrats',emo:'🏆',say:['Congrats!'],c:'#ffd21f',confetti:1,at:[399.4,94.5,.48],yaw:270,s:0.85,w:6.6,back:3.6,front:1.6,lap:-14,draw:D_('congrats')},
{id:'let-me-think',emo:'🤔',say:['Let me','think'],c:'#9fe0ff',at:[371.75,201.7,0],yaw:10,s:0.3,dx:0.5,w:1.9,back:1.25,front:0.5,top:3,aim:-.9,sky:'rise',draw:D_('let-me-think')},
{id:'weekend',emo:'🤩',say:['Weekend!'],c:'#7ee08a',at:[573.7,125,0],yaw:12,s:0.42,dx:-.3,w:3.8,back:3.3,front:.6,draw:EXTRA.free},
{id:'canteen',emo:'👍',say:['Canteen?'],c:'#7ee08a',at:[305.6,209.2,0],yaw:270,s:1.1,w:8,back:9,front:1.9,top:99,dx:2.9,dz:0.5,draw:D_('got-it')},
{id:'not-coming',emo:'🤒',say:['Not coming'],c:'#9fe0ff',at:[346.6,193.6,0],yaw:80,s:0.95,w:7.4,back:5,front:1.2,top:99,draw:D_('so-cold')},
{id:'it-works',emo:'💻',say:['It works!'],c:'#7ee08a',at:[514.45,136.8,0],yaw:170,s:.5,w:3.5,back:4,front:1,top:2.25,lap:16,draw:EXTRA.works},
{id:'im-cooked',emo:'🔥',say:["I'm cooked"],c:'#ff8a1f',at:[361.7,138.4,0],yaw:190,s:.48,w:4,back:4,front:1,top:2.35,lap:16,draw:D_('im-cooked')},
{id:'nope',emo:'🙅',say:['Nope'],c:'#ff6a55',at:[391,146,0],yaw:170,s:.5,w:3.7,back:4,front:.7,top:2.15,lap:16,draw:D_('nope')},
{id:'where-are-you',emo:'📱',say:['Where','are you?'],c:'#ffffff',at:[334.4,180.9,0],yaw:278,s:0.62,w:4.8,back:3.4,front:.6,top:99,dx:1.15,draw:D_('where-are-you')},
{id:'baithak',emo:'🤝',say:['Baithak?'],c:'#ffd21f',sky:'gold',at:[323.25,177.42,.02],yaw:46,s:.215,dx:.222,dz:.23,w:1.28,back:.63,front:.63,land:.17,aim:.38,pitch:.1,draw:EXTRA.baithak},
{id:'thank-you',emo:'🙏',say:['Thank you'],c:'#ffb3d6',hearts:1,at:[435.5,175,0],yaw:186,s:.46,w:3.5,back:7,front:.7,top:2.6,lap:16,draw:D_('thank-you')}
].map(p=>{var a=p.yaw*Math.PI/180,m=(p.front-p.back)/2,q=p.at,s=Math.sin(a),c=Math.cos(a),X=q[0]+s*m,Z=q[1]+c*m;
 p.cast=k=>p.draw(k,k.place(q[0]+c*(p.dx||0)+s*(p.dz||0),q[2]+(p.up||0),q[1]-s*(p.dx||0)+c*(p.dz||0),a,p.s));
 return Object.assign(p,{x:X,z:Z,cut:[X,Z,p.w/2,(p.front+p.back)/2,a,p.w*.02],d:p.w*2.9+(p.front+p.back)/2,h:p.aim||p.w*.33,pitch:p.pitch||.1})});


var ARMS_ = { hold:[[-.35,.06,-1.25,-.28],[-.35,.06,-1.25,-.28]], bedphone:[[-.7,.1,-.9,-.2],[-1.05,0,-.75,-.25,'phone']], table:[[-.9,.3,-.55,-1.2],[-.9,.3,-.55,-1.2]], lift:[[-.15,2.62,-.1,.42,'open'],[-.15,2.62,-.1,.42,'open']], namaste:[[-.5,.12,-1.55,-.72],[-.5,.12,-1.55,-.72]], offer:[[0,.1,-.12,0],[-.55,.5,-1.15,.1]] };
// The light of each: noon from behind the camera, or low and golden, or an early morning, or dusk.
LIST.forEach(function(p){
  var S = p.sky || '', a = p.yaw * Math.PI / 180 + (S === 'rise' ? .95 : S === 'gold' ? -1 : -.65), h = S === 'rise' || S === 'gold' ? .42 : .7, r = Math.sqrt(1 - h * h);
  p.light = { dir: [Math.sin(a) * r, h, Math.cos(a) * r], sun: S === 'gold' ? [1.35, .78, .36] : S === 'rise' ? [1.2, .84, .56] : S === 'dusk' ? [.62, .42, .34] : [.68, .61, .48], amb: S === 'gold' ? [.6, .5, .56] : S === 'rise' ? [.6, .55, .64] : S === 'dusk' ? [.56, .5, .7] : [.54, .59, .69], night: 0 };
});
function one(u){ return new Promise(function(ok, no){ var i = new Image(); i.onload = function(){ ok(i); }; i.onerror = no; i.src = u; }); }
// The white edge every sticker has, round all that is on it, and the size WhatsApp wants: 512 by 512, under 100 KB.
function edged(c){
  var n = c.width, s = document.createElement('canvas'), e = s.getContext('2d'), o = document.createElement('canvas'), g = o.getContext('2d'), f = document.createElement('canvas'), k = f.getContext('2d'), i; s.width = s.height = o.width = o.height = n; f.width = f.height = 512;
  e.drawImage(c, 0, 0); e.globalCompositeOperation = 'source-in'; e.fillStyle = '#fff'; e.fillRect(0, 0, n, n);
  for(i = 0; i < 40; i++) g.drawImage(s, Math.cos(i / 40 * 6.2832) * n / 64, Math.sin(i / 40 * 6.2832) * n / 64);
  g.drawImage(c, 0, 0); k.imageSmoothingQuality = 'high'; k.drawImage(o, 0, 0, 512, 512); return f;
}
function small(c){ for(var q = .9, u; q > .3; q -= .1){ u = c.toDataURL('image/webp', q); if(u.length * .75 < 97000) break; } return u; }
function wearing(k, look){ if(!look) return k; var o = Object.assign({}, k); o.dress = function(P, c, x){ k.dress(P, look, x); }; return o; }
function cast(world, p, look, n){ return world.cast({ x: p.x, z: p.z, d: p.d, yaw: p.yaw * Math.PI / 180, pitch: p.pitch, h: p.h }, p.light, n, ARMS_, function(k){ p.cast(wearing(k, look)); }); }
function make(world, p, look, at){
  return Promise.all([one('/stickers/' + p.id + '.webp?v=' + at.v), one('/stickers/' + p.id + '-top.webp?v=' + at.v)]).then(function(l){
    var c = document.createElement('canvas'), g = c.getContext('2d'), b = at[p.id]; c.width = c.height = 1024; g.imageSmoothingQuality = 'high'; g.drawImage(l[0], 0, 0, 1024, 1024); g.drawImage(cast(world, p, look, 700), b[0], b[1], b[2], b[2]); g.drawImage(l[1], 0, 0, 1024, 1024); return small(edged(c)); });
}
return { LIST: LIST, ARMS: ARMS_, cast: cast, make: make, edged: edged, small: small };
})();
/* The home page: the campus as a block world (world.js), what's on now, and every feature as its own app.
   The time slider, the way back to now and the live card follow Arinjay Garg's Cockpit. Attendance follows Yatharth
   Garg's and Arshdeep Singh's ideas. Full credits: build/team.json, shown in the Team app. */
(function(){
'use strict';
var E = ENGINE, D = E.DATA, esc = E.escapeHtml, T = E.toHHMM;
// This page shows semester 2 (build/sem2.json). Until its timetable is in, TT is false and the apps that need one say so.
var TT = Object.keys(D.timetable).some(function(k){ return D.timetable[k].length; }), NO_TT = 'The Semester 2 timetable isn\'t here yet.';
function inTerm(iso){ var x = D.calendar.examWeeks; return iso >= D.calendar.classesStart && iso <= x[x.length - 1].end; }

/* ================= attendance (no DOM: tested by verify_all.js) =================
   The last UG handbook's rule (the new one, not out on 31 December 2026, may change it): at least 75% of the classes actually held, with lectures, tutorials and practicals of a course
   counted together, one unit each. Each kind is also counted by itself (Prathmesh Jamdade's idea). */
var NEED = 0.75, ATT_KEY = 'thirtyatrpr_attendance';
var NOT_A_CLASS = /exam|quiz|deadline|evaluation|viva|presentation|project|nss|ismp/i;
function counts(it){ return !(it.sMin == null || !it.subject || NOT_A_CLASS.test(it.category || '') || /-(MID|END)SEM$|QUIZ/.test(it.subject)); }
function kindOf_(sub){ return /-TUT/i.test(sub) ? 'Tutorials' : /lab/i.test(sub) ? 'Labs' : 'Lectures'; }
function sessionKey(iso, it){ return iso + '|' + it.subject + '|' + it.sMin; }
function sessionsOf(student){
  var out = [], cal = D.calendar;
  for(var iso = cal.classesStart; iso <= cal.classesEnd; iso = E.addDaysISO(iso, 1)){
    E.studentDay(student, iso).items.forEach(function(it){
      if(!counts(it)) return;
      out.push({ key: sessionKey(iso, it), kind: kindOf_(it.subject), iso: iso, s: it.sMin, e: it.eMin, code: E.baseCode(it.subject) || it.subject, title: it.title, name: coded(it), venue: it.venue });
    });
  }
  return out;
}
// marks: { key: 'a' attended | 'm' missed | 'x' not held }. An unmarked class counts as one you attended or will attend.
function attendance(sessions, marks, iso, min){
  var by = {};
  sessions.forEach(function(s){
    var c = by[s.code] || (by[s.code] = { code: s.code, a: 0, m: 0, unmarked: 0, ahead: 0, total: 0, kinds: {} });
    var v = marks[s.key], n = s.kind || 'Lectures', k = c.kinds[n] || (c.kinds[n] = { name: n, a: 0, m: 0, unmarked: 0, ahead: 0, total: 0 });
    if(v === 'x') return;
    var w = v === 'a' ? 'a' : v === 'm' ? 'm' : s.iso < iso || (s.iso === iso && s.e <= min) ? 'unmarked' : 'ahead';
    [c, k].forEach(function(q){ q.total++; q[w]++; });
  });
  return Object.keys(by).sort().map(function(k){
    var c = by[k], marked = c.a + c.m;
    c.pct = marked ? c.a / marked * 100 : null; c.kinds = ['Lectures', 'Tutorials', 'Labs'].map(function(n){ return c.kinds[n]; }).filter(function(q){ return q && q.total; });
    c.canMiss = c.total - Math.ceil(c.total * NEED - 1e-9) - c.m;   // below 0: 75% is out of reach
    return c;
  });
}
if(typeof window !== 'undefined') window.__home = { onComputer: onComputer, six: six, ENGINE: E, DATA: D, sessionsOf: sessionsOf, attendance: attendance, sit: sit, cutouts: cutouts, shoot: function(l, w, h){ return map3.portraits(l, w, h); }, isLetter: isLetter };
if(typeof document === 'undefined' || !document.getElementById) return;

/* ================= state ================= */
function $(id){ return document.getElementById(id); }
function load(k, d){ try { return JSON.parse(localStorage.getItem(k)) || d; } catch(e){ return d; } }
function store(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
var me = null, view = { iso: E.todayISO(), t: null }, live = 'wait', cal = null, sessCache = null, undo = null;
// Who you are comes from the Google account, never typed. In the app, Android signs in and tells us (phone.js).
try { me = D.roster[window.ThirtyApp ? localStorage.getItem('thirtyatrpr_entry') : NATIVE.account()] || null; if(me) localStorage.setItem('thirtyatrpr_entry', me.entry); } catch(e){}
var FROM = 7 * 60, TO = 22 * 60;
// The dashboard's own code (build/share.py lifts it out of app3.js): meals, study halls, squads, people.
var RHYTHM = 'thirtyatrpr_rhythm', S = SHARED({ paint: function(){ if(started) renderAll(); } }), stale = true, started = false, seeing = null;
Object.assign(S.settings, load(RHYTHM, {}));
S.state.TODAY = E.todayISO(); S.state.loginEntry = me && me.entry;
function who(){ return seeing || me; }
// The college's list decides everyone's elective. Someone it doesn't name picks their own, kept on this device for this semester.
var PICK = 'thirtyatrpr_elective', TERM = D.term || 'Semester 1';
function myElective(code){
  if(!me || (me.hsElective && !me.pickedElective)) return;
  if(code != null) store(PICK, { e: me.entry, term: TERM, code: code });
  var p = load(PICK, null); p = p && p.e === me.entry && p.term === TERM && D.electives.some(function(x){ return x.code === p.code; }) ? p.code : null;
  me.hsElective = p; me.pickedElective = !!p;
  E.setOverlay(D.liveOverlay); S.fresh(); stale = true; sessCache = null;   // days worked out before the pick are wrong now
}
// One card for each elective, in a colour of its own; the one that's yours turns yellow.
var EL_C = ['#1f66b8', '#a8322a', '#2d7038', '#7a45b8', '#a04a14'];
function electiveRoom(x){ var v = (x.sessions || []).map(function(s){ return s.venue; }).filter(function(a, i, l){ return a && l.indexOf(a) === i; }); return v.length === 1 ? v[0] : ''; }
function electiveCards(){ return '<div class="electives">' + D.electives.map(function(x, i){ var on = !!me && x.code === me.hsElective; return '<button style="--c:' + EL_C[i % EL_C.length] + '" data-elective="' + esc(x.code) + '" aria-pressed="' + on + '"><b>' + esc(x.code) + (on ? '<em>Yours</em>' : '') + '</b><span>' + esc(x.title) + '</span><small>' + esc([x.instructor, electiveRoom(x)].filter(Boolean).join(' \u00b7 ')) + '</small></button>'; }).join('') + '</div>'; }
function electiveHtml(){
  return !me || me.hsElective || !D.electives.length || D.draft ? '' : '<div class="notice"><b>Which elective is yours?</b><p>' + (TERM === 'Semester 1' ? 'The college\'s list doesn\'t have yours, so it\'s missing from your days. Pick it here.' : 'You choose it on AIMS. Once you have, pick it here too so it shows in your days.') + ' You can change it in Settings.</p>' + electiveCards() + '</div>';
}
// Where the official timetable leaves someone out or puts two classes in one room, sem2.json has the likeliest answer: the class says so on its card, and why when it is opened.
function guessOf(it, s){ var c = s && it.subject ? (D.checks || []).filter(function(c){ return c.subject === it.subject && (!c.day || c.day === E.weekdayNameOf(view.iso) || c.day === E.dayContext(view.iso).classWd) && ((c.who || []).indexOf(s.entry) >= 0 || (c.el || []).indexOf(s.hsElective) >= 0 || (c.div || []).indexOf(s.division) >= 0); })[0] : null; return c || null; }
function daysOf(s){
  if(stale || S.state.student !== s || S.state.loginEntry !== (me && me.entry)){ S.state.student = s; S.state.loginEntry = me && me.entry; S.state.DAYS = S.buildDays(s); stale = false; }
  return S.state.DAYS;
}
function dayOf(s, iso){ return daysOf(s).filter(function(d){ return d.d === iso; })[0] || null; }
function isRep(){ if(!me) return false; var x = S.personRolesFor(me.entry); return x.isCreator || !!x.brRecs.length; }
function aka(){ return me ? S.currentNameAliases[me.entry] || S.titleCaseFirstName(me.name) : ''; }
function nameOf(s){ return S.CONTRIBUTOR_NAME_OVERRIDE[s.entry] || E.titleCase(s.name); }
function person(e, words){ var s = D.roster[e]; return '<a href="#person/' + e + '">' + esc(words || (s ? S.titleCaseFirstName(s.name) : e)) + '</a>'; }
function andList(l){ return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]; }
function nowT(){ return view.t == null ? E.nowMinutes() : view.t; }
function isLive(){ return view.t == null && view.iso === E.todayISO(); }
function longDay(iso){ return E.isoToDate(iso).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }); }
function shortDay(iso){ return E.isoToDate(iso).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); }
function daysTo(iso){ return Math.round((E.isoToDate(iso) - E.isoToDate(E.todayISO())) / 864e5); }
// The timetable is never shown without the branch reps' live changes, same rule as the dashboard.
function needsLive(iso){ return TT && live !== 'ok' && live !== 'saved' && E.dayContext(iso).baseClasses; }
function timed(iso){ return me && !needsLive(iso) ? E.studentDay(me, iso).items.filter(function(i){ return i.sMin != null; }) : []; }
function sessions(){ if(!sessCache || sessCache.v !== E.overlayVersion() || sessCache.e !== me.entry) sessCache = { v: E.overlayVersion(), e: me.entry, list: sessionsOf(me) }; return sessCache.list; }
// What the Android app saw by itself: { key: { v: 'a' there | 'n' elsewhere, n: classmates' phones heard, own: by its own location, place } }
var AUTO_KEY = 'thirtyatrpr_attendance_auto';
function autos(){ return load(AUTO_KEY, {})[me.entry] || {}; }
function autoSays(x, v){
  if(!x) return ''; if(x.v === 'n') return v ? '' : 'Your phone seemed to be somewhere else. Were you there?'; if(v !== 'a') return '';
  return 'Marked by your phone: ' + (x.own ? 'at the ' + x.place + (x.n ? ', with ' + x.n + (x.n === 1 ? ' classmate\'s phone' : ' classmates\' phones') + ' nearby' : '') : 'next to ' + x.n + (x.n === 1 ? ' classmate\'s phone' : ' classmates\' phones') + ' in class');
}
function marks(){ return load(ATT_KEY, {})[me.entry] || {}; }
/* Marks follow their owner's account in /marks/{entry} = { s: text, t }, which nobody else can read. Each has the second it was last changed, so whichever
   device spoke last about a class decides, one taken off stays off, and what was marked without a connection is not lost.
   1: marked by hand before there were times, 0: marked by the phone itself, so a mark made by hand always wins over the phone's. */
var MARKS_AT = 'thirtyatrpr_marks', mkEdits = 0, mkWait = 0, mkBusy = false;   // { entry: { k: { class: when }, up: all saved, at: when looked } }
function markTimes(e){ return load(MARKS_AT, {})[e] || { k: {} }; }
function saveTimes(e, x){ var all = load(MARKS_AT, {}); all[e] = x; store(MARKS_AT, all); }
function saveMarks(m, auto){   // auto: the classes among them the phone marked itself
  var all = load(ATT_KEY, {}), old = all[me.entry] || {}, x = markTimes(me.entry), now = Math.floor(Date.now() / 1000);
  Object.keys(Object.assign({}, old, m)).forEach(function(k){ if((old[k] || '') !== (m[k] || '')) x.k[k] = auto && auto[k] ? 0 : Math.max(now, (x.k[k] || 0) + 1); });
  all[me.entry] = m; store(ATT_KEY, all); x.up = false; saveTimes(me.entry, x); mkEdits++; clearTimeout(mkWait); mkWait = setTimeout(syncMarks, 1500);
}
// Each: { class: [mark, or '' for one taken off, when] }. The same time on both: the first one's stays.
function joinMarks(a, b){ var o = {}; [a, b].forEach(function(x){ Object.keys(x).forEach(function(k){ if(!o[k] || x[k][1] > o[k][1]) o[k] = x[k]; }); }); return o; }
function readMarks(s){ var o = {}, x = {}; try { x = JSON.parse(s) || {}; } catch(e){} Object.keys(x).forEach(function(k){ var m = /^([amx-])([0-9a-z]+)$/.exec(x[k]); if(m) o[k] = [m[1] === '-' ? '' : m[1], parseInt(m[2], 36)]; }); return o; }
function writeMarks(o){ var l = Object.keys(o).sort(), x = {}; l.slice(-1200).forEach(function(k){ x[k] = (o[k][0] || '-') + o[k][1].toString(36); }); return l.length ? JSON.stringify(x) : ''; }   // the oldest go first, should there ever be too many
function marksHere(e){
  var m = load(ATT_KEY, {})[e] || {}, t = markTimes(e).k, saw = load(AUTO_KEY, {})[e] || {}, o = {};
  Object.keys(Object.assign({}, m, t)).forEach(function(k){ o[k] = [m[k] || '', k in t ? t[k] : (saw[k] || {}).v === 'a' ? 0 : 1]; }); return o;
}
// now: Attendance is open, so look again even if it was looked a little while ago.
function syncMarks(now){
  var e = me && me.entry, n = mkEdits, x = e && markTimes(e), got; if(!e || mkBusy || PHONE.planning || NATIVE.account() !== e || x.up && Date.now() - (x.at || 0) < (now === true ? 1e3 : 3e5)) return; mkBusy = true;
  NATIVE.syncMarks(e, function(raw){ got = joinMarks(readMarks(raw), marksHere(e)); return writeMarks(got); }).then(function(){
    mkBusy = false; got = joinMarks(got, marksHere(e));   // with anything marked while it was saving
    var all = load(ATT_KEY, {}), m = {}, k = {}; Object.keys(got).forEach(function(c){ if(got[c][0]) m[c] = got[c][0]; k[c] = got[c][1]; });
    var same = function(o){ return JSON.stringify(Object.keys(o).sort().map(function(c){ return [c, o[c]]; })); }, news = same(all[e] || {}) !== same(m), was = x.up;
    all[e] = m; store(ATT_KEY, all); saveTimes(e, { k: k, up: n === mkEdits, at: Date.now() }); if(n !== mkEdits) mkWait = setTimeout(syncMarks, 1500);
    if(!me || me.entry !== e || !started) return; if(news){ undo = null; renderAll(); } else if(!was && openId === 'attendance') renderApp();
  }).catch(function(err){ mkBusy = false; console.warn('marks', err.code || err); });
}
function marksSay(){ return markTimes(me.entry).up ? 'Your marks are saved to your Google account, so they\'re on every device you log in to. Only you can see them.' : 'Your marks are on this device for now. They save to your Google account when you\'re connected.'; }

// Private notes on a class: Prathmesh Jamdade's idea. Kept on this device.
var NOTE_KEY = 'thirtyatrpr_notes';
function notes(){ var n = load(NOTE_KEY, {})[me.entry] || {}; return { c: n.c || {}, l: n.l || {} }; }
function saveNote(kind, key, v){ var all = load(NOTE_KEY, {}), n = notes(); if(v.trim()) n[kind][key] = v; else delete n[kind][key]; all[me.entry] = n; store(NOTE_KEY, all); }
function noteKey(it, iso){ return iso + '|' + it.subject + '|' + it.sMin; }
function safeLink(v){ v = String(v || '').trim(); if(v && !/^[a-z][a-z0-9+.-]*:/i.test(v)) v = 'https://' + v; try { var u = new URL(v); return /^https?:$/.test(u.protocol) && /\./.test(u.hostname) ? u.href : ''; } catch(e){ return ''; } }

/* ================= light ================= */
// The sun, moon and weather over Ropar come from build/sky.js. `now` uses the latest reading; other hours use the forecast.
var air = null, lit = null;
function lookUp(t, iso){ air = SKY.at(iso, t, isLive()); lit = SKY.light(iso, t, air); return lit; }
// Low sun or low moon in a clear enough sky: the wide view turns to face it.
function nazaara(){ return !lit || air.fog > .5 ? null : lit.alt > -6 && lit.alt < 9 && air.cloud < .85 ? lit.az : lit.alt < -8 && lit.moonAlt > 3 && lit.moonAlt < 11 && lit.moonLit > .15 && air.cloud < .6 ? lit.moonAz : null; }

/* ================= the campus ================= */
// Which building a room is in. Rooms the college hasn't placed (G12, "LAB") get no pin rather than a guess.
function placeOf(v){
  v = String(v || '').toUpperCase();
  if(/TINKER|\bB-?004\b/.test(v)) return 'tink';   // in SAB, but a door of its own, and nobody has shown us its inside
  return /SRC|LHC|\bM[1-6]\b/.test(v) ? 'lhc' : /SENATE/.test(v) ? 'senate' : /AUDI/.test(v) ? 'aud' : /^CS[- ]?(\d|SH|LAB)/.test(v) ? 'cse' : /^EE-?(\d|SH)|^PHYSICS LAB/.test(v) ? 'ee' : /^ME-?(\d|SH)/.test(v) ? 'me' : /^CY[- ]?(\d|SH|LAB)/.test(v) ? 'chem' : /^S-?\d|^HGK|SAB|KHORANA/.test(v) ? 'sab' : null;
}
// Which kind of place each one is; anything not named here is around campus.
var SORT = {}; [['Hostels', 'satluj beas chenab brahma raavi chint'], ['Eat', 'mess1 mess2 kerala juice cafe burger maggi amul bake duc chai backyard'], ['Study', 'lhc sab saba sabb sabc lib cse ee me chem crf work tink aud'], ['Play', 'football cricket courts badm scourt hcourt fcourt hockey pav sac kids']].forEach(function(g){ g[1].split(' ').forEach(function(k){ SORT[k] = g[0]; }); });
var KIND = { senate: 'admin' }, TILT = 'ontouchstart' in window ? .72 : .62;
var map3 = null, places = {}, spot = null, sign = null, signOff = 0;
var calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
// Everywhere else to eat, and the big building it is by.
// What a place to eat sells, typed from a photo of its board (build/outlets.json). A price nobody could read says so.
function menuSeen(m){ return 'Prices from the menu on ' + E.isoToDate(m.seen).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) + '. They may have changed.'; }
function menuHtml(id){
  var m = D.outlets[id], p = places[id];
  return '<div class="spots one"><div style="--c:' + (SIGN[id] || '#4a3f9a') + '">' + (map3 ? '<span class="pic" data-view="' + id + '|' + Math.floor(nowT() / 15) * 15 + '"></span>' : '') + '<span class="on"><b>' + esc(p ? p[0] : id) + '</b><small>' + menuSeen(m) + '</small></span></div></div>' + (map3 ? '<div class="acts first"><button class="btn" data-place="' + id + '">Show on the map</button></div>' : '') +
    m.groups.map(function(g){ return '<h2>' + esc(g.name) + '</h2><table class="menu' + (g.sizes ? ' sizes' : '') + '">' + (g.sizes ? '<thead><tr><td></td>' + g.sizes.map(function(s){ return '<th scope="col">' + s + '</th>'; }).join('') + '</tr></thead>' : '') + '<tbody>' + g.items.map(function(x){ return '<tr><th scope="row">' + esc(x[0]) + '</th>' + x.slice(1).map(function(c){ return c == null ? '<td class="ask">Ask there</td>' : '<td>\u20b9' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>'; }).join('');
}
// Each place in the colour of its own sign, with white words on it.
var SIGN = { kerala: '#b3301f', juice: '#1f66b8', cafe: '#a8481a', burger: '#8a3b12', maggi: '#a52a1c', amul: '#b02a45', bake: '#7a5330', duc: '#0f7060', chai: '#9a4a1e', backyard: '#3a7038' };
var EAT_AT = { kerala: 9, juice: 9, cafe: 9 };   // three doors in one building: close enough to see whose it is
function spotSay(x){ var m = (D.outlets || {})[x.id]; return m ? m.sells + ', from \u20b9' + Math.min.apply(0, [].concat.apply([], m.groups.map(function(g){ return [].concat.apply([], g.items.map(function(i){ return i.slice(1).filter(Boolean); })); }))) : x.near; }
function eatCard(x){ return '<button data-' + (x.menu ? 'menu' : 'place') + '="' + x.id + '" style="--c:' + (SIGN[x.id] || '#4a3f9a') + '"><span class="pic" data-view="' + x.id + '|' + Math.floor(nowT() / 15) * 15 + '"></span><span class="on"><b>' + esc(x.name) + '</b><small>' + esc(spotSay(x)) + (function(h){ return h ? '<span class="when"><b>' + esc(h.say) + '</b>' + esc(h.all) + '</span>' : ''; })(foodSay(x.id)) + '</small><em class="' + (x.menu ? 'menu' : '') + '">' + (x.menu ? 'See the menu' : 'Show on the map') + '</em></span></button>'; }
function eats(){
  var big = 'lhc sab lib sac cse ee me chem admin satluj beas chenab brahma raavi chint mess1 mess2 gate spiral aud med'.split(' '), at = { duc: 'Inside SAB' };
  return Object.keys(places).filter(function(k){ return SORT[k] === 'Eat' && !/^mess/.test(k); }).map(function(k){ var p = places[k], n = big.map(function(b){ return [Math.hypot(places[b][1] - p[1], places[b][2] - p[2]), places[b][6]]; }).sort(function(a, b){ return a[0] - b[0]; })[0]; return { id: k, name: p[0], menu: !!(D.outlets || {})[k], near: at[k] || (n[0] < 75 ? 'Near ' + n[1] : '') }; }).sort(function(a, b){ return b.menu - a.menu || (a.name < b.name ? -1 : 1); });   // the ones with a menu first
}
function freeSpace(){   // the part of the screen nothing covers
  if(PHONE.on && !(openId && !PHONE.own(openId)) && !(setup && !PHONE.setup)){ var o = PHONE.free(); if(!openId && !setup && !$('pin').hidden) o.y -= 2 * Math.max(0, Math.min(118, o.h - 6) - o.h / 2) / innerHeight; return o; }   // the sign over the building needs room under the app's name
  var w = innerWidth, h = innerHeight, l = 0, r = w, t = 56, b = h, box;
  if(setup && !$('setup').hidden){ box = $('setup').querySelector('section').getBoundingClientRect(); var say = $('setup').querySelector('.say'); if(box.left > w * .3) r = box.left; else { b = box.top; t = say.offsetTop + say.offsetHeight; } return { x: (l + r) / w - 1, y: 1 - (t + b) / h, w: r - l, h: Math.max(60, b - t) }; }
  if(openId){ box = $('app').getBoundingClientRect(); if(box.left > w * .3) r = box.left; else b = Math.max(t + 60, Math.min(h, $('panel').offsetTop + $('app').offsetTop)); }
  else if(down) b = h - PEEK;
  else { box = $('now'); b = Math.min(h, $('tray').offsetTop); if(box.offsetWidth < w * .6) l = box.offsetLeft + box.offsetWidth; else { b = Math.min(b, box.offsetTop);   // where the card rests, even while it is still sliding there
    t = Math.min(110, b * .58); } }
  return { x: (l + r) / w - 1, y: 1 - (t + b) / h, w: r - l, h: b - t };
}
// The side of a building its entrance is on, turned a little so its shape shows.
function facingDoor(p){ var x = p[3] - p[1], z = p[4] - p[2]; return Math.hypot(x, z) < 1.6 ? .42 : Math.abs(z) >= Math.abs(x) * .7 ? (z < 0 ? Math.PI - .42 : .42) : x > 0 ? Math.PI / 2 - .42 : -Math.PI / 2 + .42; }
// mine: the view was chosen by the visitor (moved by hand, or a place they opened), so the menu and the window's size may only reframe it.
var mine = false, framed = null;
function ownSpot(){ return places[spot] ? spot : null; }
// The same middle of the picture, put in the middle of the part of the screen that is free now: further back when there is less room, closer when there is more.
function reframe(ms){
  if(GAME.on()) return;
  if(!map3 || (openId && openId !== 'map') || indoors || !(mine || map3.following())) return lookAt(openId ? openPlace() : ownSpot(), ms);
  var f = freeSpace(), k = framed && map3.cam.pitch > .12 ? Math.max(.5, Math.min(2, Math.sqrt(framed.h / f.h))) : 1; framed = f;
  map3.look({ d: Math.max(22, Math.min(900, map3.far() * k)), follow: map3.following() }, f, ms);
}
function lookAt(id, ms, extra){
  if(GAME.on()) return; if(setup) return aimSetup(ms); var set = openId && !extra && !indoors && setting(); if(set && !(innerWidth > 760 && $('app').offsetWidth > innerWidth * .8)){ mine = false; framed = freeSpace(); return aimStage(set, ms); }
  if(indoors && !openId && !extra && indoors === spot && (id === spot || !id)) return fitRoom();   // the card moved or the window changed size
  if(indoors) leaveRoom();
  if(!map3 || (openId && innerWidth > 760 && $('app').offsetWidth > innerWidth * .8)) return;
  var p = places[id], f = freeSpace(), wide = !p, to = p ? { x: p[1], z: p[2] } : { x: 421, z: 170 };
  var tall = innerWidth / innerHeight < .8, room = Math.min(f.h / innerHeight / (tall ? .36 : .8), 1.1);
  if(wide && tall){ to.x = 410; to.z = down ? 178 : 208; }   // the buildings, not the fields beyond them, in the middle
  to.d = (wide ? (tall ? (PHONE.on && f.h < innerHeight * .6 ? 270 : 330) : 310) : tall ? 215 : 185) / Math.max(.75, room); to.yaw = wide ? .3 : facingDoor(p); to.pitch = wide ? (tall ? .5 : .18) : TILT;
  var n = wide ? nazaara() : null; if(n != null){ to.yaw = -n; if(!tall) to.pitch = Math.max(.1, .17 - Math.max(0, (lit.alt > -6 ? lit.alt : lit.moonAlt) - 2) * .012); to.d *= 1.1; }
  if(wide && !tall) f = { x: f.x, y: f.y - .12 };   // room for the sky; a phone's strip is too short for it, so the campus gets the middle
  for(var k in extra) to[k] = extra[k];
  while(to.yaw - map3.cam.yaw > Math.PI) to.yaw -= 2 * Math.PI; while(map3.cam.yaw - to.yaw > Math.PI) to.yaw += 2 * Math.PI;
  map3.look(to, f, ms); mine = openId ? openId === 'map' && !!(id || extra) && !(extra && extra.follow) : extra ? !extra.follow : id !== ownSpot(); framed = f;
}
/* ---- where the student probably is: in class, at a meal, on the way, or at their hostel ---- */
var LIVE_AT = 'thirtyatrpr_hostel', HOSTELS = ['satluj', 'beas', 'chenab', 'brahma', 'raavi', 'chint'], live_ = load(LIVE_AT, null), leaving = false;   // { h: hostel or 'away', m: mess, e: whose, up: saved online, at: when }. Kept in /homes/{entry} too, which only they can read
function hostel(){ return live_ && places[live_.h] ? live_.h : null; }
function mess(){
  if(live_ && places[live_.m]) return live_.m; var h = places[hostel()]; if(!h) return 'mess1';
  var d = function(m){ return Math.hypot(places[m][3] - h[3], places[m][4] - h[4]); }; return d('mess2') < d('mess1') ? 'mess2' : 'mess1';
}
function busySpot(){
  var t = nowT(), items = timed(view.iso), on = items.filter(function(i){ return t >= i.sMin && t < i.eMin; })[0], next = items.filter(function(i){ return i.sMin > t; })[0], before = items.filter(function(i){ return i.eMin <= t; }).pop();
  var meal = me && !needsLive(view.iso) && E.mealWindows(view.iso).filter(function(w){ return t >= w.s && t < w.e; })[0], h = hostel(), id, from = before && placeOf(before.venue);
  var cls = function(i){ id = placeOf(i.venue); return id && places[id] ? { id: id, it: i, tag: E.baseCode(i.subject) || i.title, sub: i.venue, color: i.color, from: from } : { id: null, from: from }; };
  if(on) return cls(on);
  var near = next && next.sMin - t <= (h ? 60 : 1440) && cls(next), term = items.length || inTerm(view.iso);
  if(near && near.id && next.sMin - t <= 10) return near;
  if(meal && term && places[mess()]) return { id: mess(), tag: meal.label[0].toUpperCase() + meal.label.slice(1), sub: 'Probably at ' + places[mess()][6].replace(' Mess', ''), color: '#ff9226', from: from };
  if(near && near.id) return near;
  if(h && term) return { id: h, tag: places[h][6], sub: next ? next.sMin - t > 10 ? 'Free till ' + T(next.sMin) : (E.baseCode(next.subject) || next.title) + ' at ' + T(next.sMin) : items.length ? 'Done for the day' : 'Your hostel', color: '#35b44a', from: from };
  return { id: null, from: from };
}
function goTo(first){   // the student heads there by the entrances, and the camera goes along
  if(!map3) return; if(GAME.on()){ GAME.aim(places[busySpot().id]); return; }
  var b = busySpot(), key = b.id || 'none', h = places[hostel()], out = leaving && h; leaving = false;
  $('pin').hidden = !b.id || !!openId;
  if(b.id) setHtml($('pin'), '<b style="--c:' + b.color + '">' + esc(b.tag) + '<span>' + esc(b.sub) + '</span></b>');
  var other = roomOf('lhc'); hall = b.id === 'lhc' ? b.sub || '' : '';
  if(key === spot && !first && !out){ if(indoors && roomOf('lhc') !== other) fitRoom(); return; }
  var was = spot, c = places.spiral; spot = key; map3.glow(b.id && (KIND[b.id] || b.id)); if(indoors && !b.id) leaveRoom(); setTimeout(roomUi, 0);   // no door to look through until they arrive at the next one
  if(!b.id){   // nothing on: out of the hostel by day, for a stroll to the Spiral
    var day = nowT() >= 360 && nowT() < 1320; if(!openId) lookAt(null, first ? 0 : 1100);
    if(h && (out || first && day)){ map3.stand(h[3], h[4]); map3.go(c[3], c[4] + 4, null, true); } else if(h && first) map3.inside(); else map3.stand(c[3], c[4] + 4);
    return;
  }
  var d = places[b.id], s = out ? h : places[was] || places[b.from !== b.id && b.from] || h || places.mess1;
  if(out && b.id === hostel()){ map3.stand(h[3], h[4]); if(!openId) lookAt(b.id, 900); spot = key; setTimeout(function(){ if(spot === key && !map3.running()) map3.inside(); }, 3000); return; }
  if(first || out || !was || was === 'none' || !map3.me.on) map3.stand(s[3], s[4]);
  if(first) lookAt(null, 0);
  map3.go(d[3], d[4], function(){ map3.inside(); if(!openId && !mine) lookAt(b.id, 900); arrived(b.id); });   // someone looking elsewhere is left there
  if(!openId) lookAt(b.id, 900, map3.running() ? { x: map3.me.x, z: map3.me.z, follow: true, d: innerWidth < innerHeight ? 150 : 120 } : null);
}
/* ---- the first time: a few questions with the whole screen, asked on the campus itself ----
   You make your own skin on the grass by SAB, then fly past the hostels and the messes to pick yours. Settings opens each one again. */
var HOSTEL_VIEW = { satluj: [680, 704, 58, 195, .42], beas: [391, 722, 58, 165, .42], chenab: [159, 728, 58, 195, .42], brahma: [345, 1100, 46, 70, .36], raavi: [932, 1124, 60, 200, .45], chint: [690, 962, 44, 110, .4] };   // the side you walk in
var MESSES = ['mess1', 'mess2'], setup = null;   // { q: the questions, i: the one on screen, k: the skin being made, tab, at: the place being looked at }
// Whose character this device holds: the student's, or a senior's from the team. Seniors have no timetable here, but they look like themselves all the same.
function known(e){ return !!D.roster[e] || TEAM_LIST.indexOf(e) >= 0; }
function myId(){ var e = me ? me.entry : NATIVE.account(); return e && known(e) ? e : ''; }
function begin(q, photo_){
  if(!me) q = q.filter(function(x){ return x === 'skin'; });
  if(!map3 || !myId() || GAME.on() || !q.length) return; var back = openId === 'settings' || openId === 'person' ? location.hash : ''; if(openId) location.hash = ''; if(indoors) leaveRoom(); if(down) setDown(false); mine = false; skyward = false;
  setup = { back: back, q: q, i: 0, tab: 0, k: mySkin() || fresh(myId(), hers()), f: mySit(), n: 0 }; if(photo_) setup.tab = PARTS.length - 1; ask();
}
function ask(){
  var id = setup.q[setup.i]; if(id === 'skin' && !mySkin() && !setup.n) setup.k = roll(); setup.at = id === 'hostel' ? hostel() || HOSTELS[0] : id === 'mess' ? mess() : ''; document.documentElement.classList.add('setup'); $('home').inert = true; $('names').hidden = $('pin').hidden = true;
  drawSetup(true); dressStage(); lookAt(null, 1500); PHONE.push();
}
function drawSetup(anew){ if(PHONE.on && PHONE.setup) return; var el = $('setup'); el.hidden = false; el.innerHTML = setupHtml(question()); if(anew){ el.querySelector('h1').focus({ preventScroll: true }); el.classList.remove('in'); void el.offsetWidth; el.classList.add('in'); } framed = null; }
// The question on screen, in one shape for the page and the app.
function question(){
  if(!setup || setup.hello) return null; var id = setup.q[setup.i], last = setup.i === setup.q.length - 1, o = { kind: id, step: setup.i, of: setup.q.length };
  if(id === 'skin'){
    var tab = PARTS[setup.tab], shot = setup.tab === PARTS.length - 1; Object.assign(o, { title: shot ? 'Your photo' : 'Make your skin', text: '', go: last ? 'Done' : 'That\'s me', skip: mySkin() ? 'Cancel' : 'Not now', tabs: PARTS.map(function(t){ return t.name; }), tab: setup.tab, 
      photo: shot && map3 ? sit([{ look: Object.assign({ home: hex6(dressed(myId()).shirt) }, wear(setup.k, myId(), dressed(myId()))), f: setup.f }])[0] : '',
      parts: (shot && (myFace() || {}).p ? [{ at: 20, name: 'What people see', words: SITS[0] }] : []).concat(tab.parts).filter(function(p){ return !p.slide || !PHONE.on || PHONE.slides; }).map(function(p){ var cur = parseInt(p.at < 20 ? setup.k[p.at] : setup.f[p.at - 20], 36); return { at: p.at, name: p.name, cur: cur, slide: p.slide ? { n: p.slide, say: T(cur * 40), sky: SKIES() } : null, words: p.words || [], colours: p.colours ? p.colours.map(function(c){ return c === 'branch' ? hex6(dressed(myId()).shirt) : c === 'group' ? hex6(dressed(myId()).cap) : c; }) : [] }; }) });
  } else { var l = id === 'hostel' ? HOSTELS : MESSES;
    Object.assign(o, { title: id === 'hostel' ? 'Which hostel do you live in?' : 'Which mess do you eat in?', text: '', go: (id === 'hostel' ? 'I live in ' : 'I eat in ') + places[setup.at][6].replace(' Mess', ''), skip: id === 'hostel' ? (live_ ? 'Cancel' : 'I live somewhere else') : 'I\'m not sure yet', all: l.map(function(k){ return { id: k, name: places[k][6].replace(' Mess', '') }; }), cur: setup.at }); }
  return o;
}
var skies; function SKIES(){ if(!skies){ skies = []; for(var i = 0; i < 36; i++) skies.push(lightAt(i * 40)[0].sky[1]); } return skies; }   // the sky low down through the day, for the slider
function setupHtml(o){
  var dots = o.of > 1 ? '<span class="dots" aria-label="Step ' + (o.step + 1) + ' of ' + o.of + '">' + setup.q.map(function(x, i){ return '<i' + (i <= o.step ? ' class="on"' : '') + '></i>'; }).join('') + '</span>' : '';
  return '<div class="say">' + dots + '<h1 tabindex="-1">' + esc(o.title) + '</h1>' + (o.text ? '<p>' + esc(o.text) + '</p>' : '') + '</div><section class="box"><div class="in">' +
    (o.kind === 'skin' ? '<div class="tabs2" role="group" aria-label="What to change">' + o.tabs.map(function(t, i){ return '<button data-set="tab" data-a="' + i + '" aria-pressed="' + (i === o.tab) + '">' + t + '</button>'; }).join('') + '</div>' + (o.photo ? '<img class="pfp shot" alt="Your photo" src="' + o.photo + '">' : '') + '<div class="parts">' +
        o.parts.map(function(p){ if(p.slide) return '<h2>' + p.name + ' <small id="sitTime">' + p.slide.say + '</small></h2><input type="range" class="dayline" data-slide="' + p.at + '" min="0" max="' + (p.slide.n - 1) + '" value="' + p.cur + '" aria-label="' + p.name + '" aria-valuetext="' + p.slide.say + '" style="background-image:linear-gradient(90deg,' + p.slide.sky.join(',') + ')">'; return '<h2>' + p.name + '</h2><div class="opts" role="group" aria-label="' + p.name + '">' + p.words.map(function(w, i){ return '<button class="chip" data-set="part" data-a="' + p.at + '" data-b="' + i + '" aria-pressed="' + (i === p.cur) + '">' + w + '</button>'; }).join('') +
          p.colours.map(function(c, i){ return '<button class="dye" data-set="part" data-a="' + p.at + '" data-b="' + i + '" aria-pressed="' + (i === p.cur) + '" aria-label="' + p.name + ' ' + (i + 1) + (c ? '' : ', none') + '" style="--c:' + (c || 'transparent') + '">' + (c ? '' : '\u2715') + '</button>'; }).join('') + '</div>'; }).join('') + '</div>'
      : '<div class="opts halls">' + o.all.map(function(x){ return '<button class="chip" data-set="see" data-a="' + x.id + '" aria-pressed="' + (x.id === o.cur) + '">' + esc(x.name) + '</button>'; }).join('') + '</div>') +
    '<div class="acts"><button class="btn go" data-set="go">' + esc(o.go) + '</button>' + (o.kind === 'skin' ? '<button class="btn" data-set="dice">Surprise me</button>' : '') + '<button class="link" data-set="skip">' + esc(o.skip) + '</button></div>' + '</div></section>';
}
var slid = 0;
function setSetup(what, a, b){
  if(what === 'in') return comeIn();
  if(!setup || setup.hello) return; var id = setup.q[setup.i], put = function(at, v){ setup.n++; if(at >= 20){ at -= 20; if(+at === 5 && what === 'part') setup.f = setup.f.slice(0, 4) + '1' + setup.f.slice(5); setup.f = setup.f.slice(0, at) + (+v).toString(36) + setup.f.slice(+at + 1); return; } setup.k = setup.k.slice(0, at) + (+v).toString(36) + setup.k.slice(+at + 1); };
  if(what === 'part' && +a === 25 && PHONE.on){ put(25, b); clearTimeout(slid); slid = setTimeout(function(){ if(setup) PHONE.push(); }, 60); return; }   // under a finger only the hour it rests on is drawn
  if(what === 'tab') setup.tab = +a; else if(what === 'part') put(+a, b); else if(what === 'dice'){ PARTS.forEach(function(t){ t.parts.forEach(function(p){ if(p.at) put(p.at, Math.floor(Math.random() * (p.slide || (p.words || p.colours).length))); }); }); suits().forEach(function(p){ put(p[0], p[1][Math.floor(Math.random() * p[1].length)]); }); } else if(what === 'face') setup.tab = PARTS.length - 1;   // never the colour of your skin
  else if(what === 'see' && places[a]){ setup.at = a; lookAt(null, 1300); }
  else if(what === 'go' || what === 'skip'){
    if(id === 'skin'){ if(what === 'go') saveSkin(setup.k, setup.f); else if(!mySkin()) noSkin(); }
    else if(id === 'hostel'){ if(what === 'go' || !live_){ liveAt(what === 'go' ? setup.at : 'away', live_ && live_.m || ''); leaving = !!hostel(); if(what === 'go' && setup.q.indexOf('mess') < 0) setup.q.splice(setup.i + 1, 0, 'mess'); if(what !== 'go') setup.q = setup.q.filter(function(x){ return x !== 'mess'; }); } }
    else { liveAt(live_ ? live_.h : 'away', what === 'go' ? setup.at : live_ && live_.m || 'near'); }
    if(++setup.i < setup.q.length) return ask(); return settled();
  }
  if(what === 'slide'){ put(25, a); var o_ = question(), im = $('setup').querySelector('.shot'), sl = $('setup').querySelector('.dayline'); setup.f = setup.f.slice(0, 4) + '1' + setup.f.slice(5); o_ = question(); im.src = o_.photo; $('sitTime').textContent = T(a * 40); sl.setAttribute('aria-valuetext', T(a * 40)); $('setup').querySelectorAll('[data-a="24"]').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.b === '1'); }); return; }
  var list = $('setup').querySelector('.parts'), top = list && list.scrollTop, f = document.activeElement, sel = f && f.dataset && f.dataset.set && '[data-set="' + f.dataset.set + '"]' + (f.dataset.a != null ? '[data-a="' + f.dataset.a + '"]' : '') + (f.dataset.b != null ? '[data-b="' + f.dataset.b + '"]' : '');
  drawSetup(); list = $('setup').querySelector('.parts'); if(list && what !== 'tab') list.scrollTop = top; f = sel && $('setup').querySelector(sel); if(f) f.focus({ preventScroll: true });
  dressStage(); PHONE.push();
}
function settled(){ var back = setup.back, wasGate = !!setup.gate; setup = null; document.documentElement.classList.remove('setup'); $('home').inert = false; $('setup').hidden = true; $('setup').textContent = ''; dressStage(); if(map3){ if(spot === 'none' || !places[spot] || leaving) goTo(false); lookAt(ownSpot(), 1600); } showNames(); renderAll(); if(back) location.hash = back; else if(!wasGate && asked1) setTimeout(maybeStartTour, 600); }
// The app's sign-in stands in front of the campus too: someone waves from the grass until it is done.
var settling = false;   // between signing in and the first question: the app keeps its own screens back until it is known what to ask
function hello_(on){
  if(on === !!(setup && setup.hello)) return; if(on){ if(setup) return; setup = { hello: true, q: [], i: 0 }; if(map3){ dressStage(); lookAt(null, 0); } return; }
  settling = true; PHONE.push(); foundSkin(myId()).then(function(){ settling = false; if(!setup || !setup.hello) return PHONE.push(); setup = null; if(map3) dressStage(); firstAsk(); if(!setup && map3) lookAt(ownSpot(), 1200); PHONE.push(); });
}
// A skin, hostel or mess chosen on another device is looked for before asking, for a few seconds at most.
function foundSkin(e){
  var home = !!D.roster[e] && !live_; if(!e || skinKept(e) && !home || NATIVE.account() !== e) return Promise.resolve(); askedSkin = true;
  return Promise.race([Promise.all([skinKept(e) ? 0 : NATIVE.skinOf(e).then(function(l){ if(SKIN_OK.test(l.k) && !skinKept(e)) keepSkin(e, l.k, true, l.f); }).catch(function(){}), !home ? 0 : NATIVE.homeOf(e).then(function(l){ if(l && !live_) homeIs(e, l); }).catch(function(){})]), new Promise(function(r){ setTimeout(r, 3500); })]);
}
// The website's first screen: nothing opens before signing in. Firebase is fetched while it is read, because browsers only allow Google's window right after a press.
var gateSay = '', gateBusy = false;
function gate(){
  setup = { hello: true, gate: true, q: [], i: 0 }; document.documentElement.classList.add('setup', 'gate'); $('home').inert = true; $('names').hidden = $('pin').hidden = true; drawGate(); $('setup').classList.add('in');
  NATIVE.who().then(function(e){ if(e) entered(e); }, function(){});
}
function onComputer(n){ n = n || navigator; return !/iPhone|iPad|iPod|Android|Mobile/i.test(n.userAgent || '') && !(/Mac/i.test(n.platform || n.userAgent || '') && n.maxTouchPoints > 1); }   // an iPad calls itself a Mac
function drawGate(){ var el = $('setup'); el.hidden = false; el.innerHTML = '<div class="say"><h1 tabindex="-1">Welcome to campus</h1><p>Use your institute account, the one that ends in @iitrpr.ac.in</p></div><section class="box"><div class="in"><button class="btn go wide goog" data-set="in"' + (gateBusy ? ' disabled' : '') + '>' + (gateBusy ? 'Connecting\u2026' : 'Continue with Google') + '</button><p class="err" role="alert">' + esc(gateSay) + '</p></div></section>'; }
function comeIn(){
  if(gateBusy) return; gateBusy = true; gateSay = ''; drawGate();
  NATIVE.comeIn().then(entered, function(x){ console.warn('google', x.code || x); gateBusy = false; gateSay = x.code === 'auth/not-institute' ? 'That isn\'t your institute account. Choose the one that ends in @iitrpr.ac.in.' : /popup-closed|cancelled/.test(x.code) ? '' : x.code === 'auth/popup-blocked' ? 'Your browser blocked Google\'s window. Press the button again.' : 'Google sign-in didn\'t work. Check your connection and try again.'; if(setup && setup.gate) drawGate(); });
}
// Signed in: the skin made on another device is looked for first, so nobody is asked twice.
function entered(e){
  if(!setup || !setup.gate || setup.done) return; if(live_ && live_.e && live_.e !== e) live_ = null; setup.done = gateBusy = true; drawGate(); var listed = !!D.roster[e];
  foundSkin(known(e) ? e : '').then(function(){
    askedSkin = true; gateBusy = false; document.documentElement.classList.remove('gate'); settled(); if(listed) login(e); else renderAll(); firstAsk();
  });
}
var askedSkin = false, asked1 = false;   // asked1: it is known whether there is anything left to ask at the start
function firstAsk(){
  var e = myId(); if(!e || !map3 || openId || setup || GAME.on()) return;
  if(!askedSkin && (!skinKept(e) || me && !live_) && NATIVE.account() === e) return void foundSkin(e).then(firstAsk);
  var q = [];
  if(!me); else if(!live_) q.push('hostel', 'mess'); else if(hostel() && !live_.m) q.push('mess');
  if(!skinKept(e) && !(PHONE.on && !PHONE.skins)) q.push('skin');   // after the hostel, which says how the first one looks; apps before 3.2 can't show the skin maker
  begin(q); asked1 = true; PHONE.push();
  if(!setup) setTimeout(maybeStartTour, 500);
}
// The day card and the apps slide down to a strip, so the campus has the whole screen.
var down = false, PEEK = 54;
function dropBy(){ return innerHeight - PEEK - $('now').offsetTop; }
function setDown(on){
  down = on; $('home').classList.toggle('down', on); $('home').style.transform = on ? 'translateY(' + dropBy() + 'px)' : '';
  [$('tray'), $('nowText'), $('scrub').parentNode, $('backNow')].forEach(function(el){ el.inert = on; });
  var g = $('grab'); g.setAttribute('aria-expanded', !on); g.setAttribute('aria-label', on ? 'Bring the day card back' : 'Hide this card and see the whole map');
  if(!openId) reframe(500);
}
function swipes(){
  var c = $('now'), from = null, dy = 0, moved = false;
  c.addEventListener('pointerdown', function(e){ if(e.button || e.target.id === 'scrub') return; from = { y: e.clientY, x: e.clientX, t: e.timeStamp, id: e.pointerId }; dy = 0; moved = false; });
  addEventListener('pointermove', function(e){
    if(!from || e.pointerId !== from.id) return; dy = e.clientY - from.y;
    if(!moved){ if(Math.abs(dy) < 8 || Math.abs(dy) < Math.abs(e.clientX - from.x)) return; moved = true; $('home').classList.add('drag'); try { c.setPointerCapture(e.pointerId); } catch(x){} }
    var m = dropBy(); $('home').style.transform = 'translateY(' + Math.max(0, Math.min(m, (down ? m : 0) + dy)) + 'px)';
  });
  var end = function(e){
    if(!from) return; var fast = Math.abs(dy) / Math.max(1, e.timeStamp - from.t) > .45; from = null; $('home').classList.remove('drag');
    if(moved) setDown(e.type !== 'pointercancel' && (Math.abs(dy) > 70 || fast) ? dy > 0 : down);
    setTimeout(function(){ moved = false; }, 0);
  };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
  c.addEventListener('click', function(e){ if(moved){ e.stopPropagation(); e.preventDefault(); } else if(e.target.closest('#grab') || (down && !e.target.closest('button'))) setDown(!down); }, true);
}
/* ---- inside: once the student is through the door of a place that has been built, the page can show its room ---- */
var indoors = null, stayOut = false, roomGo = 0, hall = '';
function roomOf(id){ return id === 'lhc' && /SRC-?1\d\d/i.test(hall) ? 'lhc1' : id; }   // SRC-1xx are the flat first-floor rooms
function roomHere(){ return !openId && map3 && places[spot] && !map3.running() && !map3.me.on && (map3.rooms() || {})[spot] ? spot : null; }
// As large as the free part of the screen allows. The numbers are how wide and tall a room looks from its own camera.
function fitRoom(){
  var f = freeSpace(), m = Math.min(1, innerWidth / innerHeight / .8), low = f.h < 260 && innerWidth < 760;
  if(low){ var b = PHONE.on ? ((1 - f.y) * innerHeight + f.h) / 2 : $('now').getBoundingClientRect().top; f = { x: 0, y: 1 - (50 + b) / innerHeight, w: innerWidth, h: b - 50 }; }   // a phone's strip: the card already says what the pin does, so the room gets its space
  $('pin').hidden = low; map3.room(roomOf(indoors), Math.max(1.11 * m * innerHeight / (.96 * f.w), (low ? .52 : .6) * m * innerHeight / f.h), f, low ? .45 : 0);
}
function enterRoom(id){
  if(GAME.on()) return;
  if(!map3 || !(map3.rooms() || {})[id]) return; var c = $('world');
  c.classList.add('dip');
  setTimeout(function(){ if(openId || roomGo !== id){ c.classList.remove('dip'); return; } indoors = id; fitRoom(); c.classList.add('room'); c.classList.remove('dip'); $('names').hidden = true; roomUi(); }, calm ? 0 : 260);
  roomGo = id;
}
function leaveRoom(){ roomGo = 0; if(!indoors) return; indoors = null; $('pin').hidden = !!openId || !places[spot]; map3.room(null); $('world').classList.remove('room', 'dip'); roomUi(); showNames(); }
function arrived(id){   // give the visitor a moment to see the door before stepping in
  roomUi(); if(stayOut || mine || !roomHere()) return; setTimeout(function(){ if(roomHere() === id && !indoors && !stayOut && !mine && !setup) enterRoom(id); }, 1500);
}
// The sun, moon and stars hang where they really are. Nothing on the page points them out: dragging the view up finds them, and only then
// does a way back show.
var skyward = false;
function skyUi(){ $('skyBtn').hidden = !map3 || !!indoors || !!openId || !skyward; }
function lookDown(){ skyward = false; lookAt(places[spot] ? spot : null, 1200); skyUi(); }
var starSet = null, starEls = null;
function starNames(){ return (starSet = starSet || SKY.stars()).names; }
function drawStarNames(){
  var box = $('stars'), on = map3.cam.pitch < .12 && !setup && !openId && lit && lit.night > .8 && air.cloud < .8 && air.fog < .5; if(box.hidden === on) box.hidden = !on; if(!on) return;
  if(!starEls) starEls = starNames().map(function(n){ var el = document.createElement('span'); el.textContent = n.name; box.appendChild(el); return { el: el, dir: n.dir }; });
  starEls.forEach(function(n){ var p = map3.star(n.dir), ok = p && p.x > 0 && p.x < innerWidth && p.y > 60 && p.y < innerHeight; n.el.style.visibility = ok ? '' : 'hidden'; if(ok) n.el.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px) translate(-50%,22px)'; });
}
function roomUi(){ skyUi(); var b = $('roomBtn'), id = indoors || roomHere(); b.hidden = !id; b.textContent = indoors ? 'Go outside' : 'Look inside'; $('namesBtn').hidden = !map3 || !!indoors; if(map3) $('world').setAttribute('data-room', indoors || ''); }
function showSign(name, x, y, z){ sign = { x: x, y: y, z: z }; $('sign').textContent = name; $('sign').hidden = false; clearTimeout(signOff); signOff = setTimeout(function(){ sign = null; $('sign').hidden = true; }, 3200); map3.redraw(); }
function pinTo(el, x, y, z, min){ var p = map3.project(x, y, z); if(p && min) p.y = Math.max(min, p.y); if(p && el.id === 'sign' && p.x > 0 && p.x < innerWidth) p.x = Math.max(10, Math.min(p.x, innerWidth - 10 - el.offsetWidth));   // a long name stays whole
  if(p) el.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px) scale(var(--pin, 1))'; }
// Place names over the campus: the important ones first, and none on top of another.
var namesOn = false, nameEls = null, nameOnly = null;
function drawNames(){
  var box = $('names'); if(box.hidden) return;
  if(!nameEls){ nameEls = Object.keys(places).sort(function(a, b){ return places[a][5] - places[b][5]; }).map(function(k){ var el = document.createElement('span'), p = places[k]; el.textContent = p[6]; box.appendChild(el); return { id: k, el: el, x: p[1], y: map3.roof(p[1], p[2], 1) + 1.5, z: p[2], w: el.offsetWidth / 2 + 5 }; }); }
  var used = [], w = innerWidth, h = innerHeight;
  nameEls.forEach(function(n){
    var p = map3.project(n.x, n.y, n.z), ok = p && !(nameOnly && !nameOnly(n.id)) && !(sign && Math.hypot(sign.x - n.x, sign.z - n.z) < 1) && p.x > 0 && p.x < w && p.y > 60 && p.y < h && !used.some(function(u){ return Math.abs(u.x - p.x) < u.w + n.w && Math.abs(u.y - p.y) < 23; });
    if(ok){ used.push({ x: p.x, y: p.y, w: n.w }); n.el.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px) translate(-50%,-100%)'; }
    n.el.style.visibility = ok ? '' : 'hidden'; n.at = ok ? p : null;
  });
}
function nameAt(x, y){ var n = !$('names').hidden && nameEls && nameEls.filter(function(n){ return n.at && Math.abs(n.at.x - x) < n.w && y > n.at.y - 30 && y < n.at.y + 6; })[0]; return n ? { id: n.id, name: places[n.id][0], x: n.x, h: n.y - 1.5, z: n.z } : null; }
function repBtn(){ $('brBtn').hidden = !TT || !isRep(); }
function showNames(){ $('namesBtn').hidden = !map3 || !!indoors; var on = !!map3 && !indoors && (namesOn && !shown && !setup || openId === 'map'); $('names').hidden = !on; $('namesBtn').setAttribute('aria-pressed', namesOn); if(on) map3.redraw(); }
// The student is easy to lose once the map has been moved: a small face waits at the edge nearest to them, and a tap brings them back.
function finder(){
  var el = $('finder'), m = map3.me, p = places[spot], x = m.on ? m.x : p && p[1], z = m.on ? m.z : p && p[2], show = !indoors && !openId && x != null; if(!show){ el.hidden = true; return; }
  var f = freeSpace(), cx = (f.x + 1) / 2 * innerWidth, cy = (1 - f.y) / 2 * innerHeight, q = map3.project(x, 1, z), dx, dy, c = map3.cam;
  if(q){ dx = q.x - cx; dy = q.y - cy; } else { dx = (x - c.x) * Math.cos(c.yaw) - (z - c.z) * Math.sin(c.yaw); dy = 1e3; }   // behind you
  var a = f.w / 2 - 34, b = Math.max(30, f.h / 2 - 30), k = Math.max(Math.abs(dx) / a, Math.abs(dy) / b); el.hidden = k <= 1; if(k <= 1) return;
  el.style.transform = 'translate(' + (cx + dx / k).toFixed(1) + 'px,' + (cy + dy / k).toFixed(1) + 'px) translate(-50%,-50%)'; el.style.setProperty('--to', Math.atan2(dy, dx).toFixed(2) + 'rad');
}
function onFrame(){
  if(GAME.on()) return GAME.frame();
  finder();
  if(indoors){ var m = map3.rooms()[roomOf(indoors)].me; if(!$('pin').hidden) pinTo($('pin'), m[0], m[1] + 3.4, m[2], innerHeight < 700 && innerWidth < 760 ? 122 : 156); return; }
  drawNames(); drawTags(); drawStarNames(); if((map3.cam.pitch < .06) !== skyward){ skyward = !skyward; skyUi(); }
  if(spot && places[spot]) pinTo($('pin'), places[spot][1], map3.roof(places[spot][1], places[spot][2]) + 2, places[spot][2], innerHeight < 700 && innerWidth < 760 ? 122 : 156); if(sign) pinTo($('sign'), sign.x, sign.y, sign.z); }
function startMap(){
  if(PHONE.planning) return;   // opened by the app in the background, only to read the coming classes
  var got = fetch('/home/campus.json?v=b37cdab2ce').then(function(r){ if(!r.ok) throw 0; return r.json(); }); try { WORLD.warm($('world')); } catch(e){}
  got.then(function(d){
    places = d.places; if(places.maggi) places.maggi[0] = 'Nescafe / Maggi Point'; map3 = WORLD; if(PHONE.on) WORLD.lean();
    if(!WORLD.init($('world'), d, { calm: calm, onframe: onFrame })){ map3 = null; noCampus = true; faces(); setTimeout(maybeStartTour, 1200); return; }
    WORLD.graphics(load(GFX, 'auto'), function(){ var n = $('gfxNote'); if(n) n.textContent = gfxNote(); }); starNames(); WORLD.stars(starSet); WORLD.size(innerWidth, innerHeight); moveTime(); if(PHONE.on){ $('world').style.transition = 'none'; setTimeout(function(){ $('world').style.transition = ''; }, 900); } $('world').classList.add('in'); goTo(true);   // the app fades its own picture out over it
     if(setup){ shown = ''; dressStage(); lookAt(null, 0); } else { showNames(); if(openId) lookAt(openPlace(), 0); } suit(); faces(); setTimeout(syncSkin, 4000); setTimeout(syncHome, 5000); setTimeout(firstAsk, 900);
    setTimeout(function(){ fetch('/home/around.json?v=f40b044582').then(function(r){ return r.ok ? r.json() : null; }).then(function(l){ if(l) WORLD.land(l); }).catch(function(){}); }, PHONE.on ? 1100 : 0);   // in the app, after the opening has cleared
  }).catch(function(e){ map3 = null; noCampus = true; if(e) console.warn(e); faces(); setTimeout(maybeStartTour, 1200); });
  // Fingers work as in Google Maps: one moves the map; two pinch, twist to turn it, and slide up or down together to tilt it. A finger that
  // starts in the sky looks around instead. A mouse turns the campus and slides it with Shift or the right button. Tap a building for its name.
  var cv = $('world'), from = null, moved = 0, two = null, pts = {}, sky = false, how = '', was = null, spun = 0;
  var pair = function(){ var k = Object.keys(pts), a = pts[k[0]], b = pts[k[1]]; return k.length === 2 ? { g: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1, x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2, a: Math.atan2(b.clientY - a.clientY, b.clientX - a.clientX), ay: a.clientY, by: b.clientY, w: Math.abs(a.clientX - b.clientX) } : null; };
  // Two fingers side by side, both going up or both going down, tilt. Anything else holds the map. Settled once per touch, after a few pixels.
  var kind = function(p){
    var a = p.ay - was.ay, b = p.by - was.by, far = Math.max(Math.abs(a), Math.abs(b), Math.abs(p.x - was.x), Math.abs(p.g - was.g)); if(far < 12) return '';
    if(was.w > Math.abs(was.ay - was.by) && a * b >= 0 && Math.abs(p.y - was.y) > 1.5 * Math.max(Math.abs(p.x - was.x), Math.abs(p.g - was.g) / 2)) return Math.min(Math.abs(a), Math.abs(b)) > 4 ? 'tilt' : far > 30 ? 'hold' : '';
    return 'hold';
  };
  var TWIST = .14;   // about 8 degrees before the map starts to turn, so a plain pinch keeps it straight
  // A phone doesn't always say when a finger lifts (a system swipe, a switch to another app). The first finger of a new touch clears any left over.
  cv.addEventListener('pointerdown', function(e){ if(e.isPrimary) pts = {}; pts[e.pointerId] = e; from = { x: e.clientX, y: e.clientY }; moved = 0; two = was = pair(); how = ''; spun = 0; if(!two && map3) sky = !map3.ground(e.clientX, e.clientY); try { cv.setPointerCapture(e.pointerId); } catch(x){} });
  cv.addEventListener('pointermove', function(e){
    if(!map3) return;
    if(!pts[e.pointerId] && shown){ cv.style.cursor = whoAt(e.clientX, e.clientY) ? 'pointer' : 'grab'; return; }
    if(!pts[e.pointerId]){ var h = map3.pick(e.clientX, e.clientY); cv.style.cursor = h && h.name ? 'pointer' : 'grab'; return; }
    pts[e.pointerId] = e; var p = pair();
    if(p){ mine = true; moved = 99; if(!how){ how = two ? kind(p) : ''; if(!how) return; }
      if(shown) map3.zoom(two.g / p.g); else if(how === 'tilt') map3.turn(0, (p.y - two.y) * .006);
      else { var d = p.a - two.a, was2 = spun; d = Math.atan2(Math.sin(d), Math.cos(d)); spun += d; if(Math.abs(was2) < TWIST){ d = Math.abs(spun) < TWIST ? 0 : spun - Math.sign(spun) * TWIST; if(d) spun = Math.sign(spun) * 9; } else spun = was2; map3.hold(two, p, p.g / two.g, d, 0); }
      two = p; return; }
    var dx = e.clientX - from.x, dy = e.clientY - from.y; moved += Math.abs(dx) + Math.abs(dy); var old = from; from = { x: e.clientX, y: e.clientY };
    if(moved > 6){ mine = true; cv.style.cursor = 'grabbing'; if(shown){ var pitch = map3.cam.pitch; map3.turn(-dx * .006, Math.max(.03, Math.min(1.1, pitch + dy * .004)) - pitch); } else if(e.pointerType !== 'mouse' && !sky) map3.hold(old, from, 1, 0, 0); else if(e.shiftKey || e.buttons === 2) map3.pan(dx, dy); else map3.turn(-dx * .006, dy * .004); }   // with Shift or the right button a mouse slides it
  });
  var up = function(e){ delete pts[e.pointerId]; if(moved <= 6 && e.type === 'pointerup' && map3){ var h = shown ? null : nameAt(e.clientX, e.clientY) || map3.pick(e.clientX, e.clientY); if(shown) touchStage(e.clientX, e.clientY); if(h && h.name) showSign(h.name, h.x, h.h + 1, h.z); if(openId === 'map' && (PHONE.on || h && places[h.id])){ walk.b = h && places[h.id] ? h.id : ''; map3.glow(walk.b || null); tell(); showWalkPath(); } } var l = Object.keys(pts)[0]; if(l) from = { x: pts[l].clientX, y: pts[l].clientY }; two = null; how = ''; if(l && map3) sky = !map3.ground(from.x, from.y); cv.style.cursor = 'grab'; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); addEventListener('blur', function(){ pts = {}; two = null; });
  // Two fingers on a touchpad slide the campus and pinching zooms it; a mouse wheel zooms. A wheel moves in whole notches (120), which a
  // touchpad reports as three times its pixels or not at all. The first event of a gesture decides for the rest of it.
  var wheelAt = 0, pad = false;
  cv.addEventListener('wheel', function(e){
    if(!map3) return; mine = true; e.preventDefault(); var d = e.wheelDeltaY, y = Math.max(-60, Math.min(60, e.deltaY));
    if(e.ctrlKey || e.metaKey) return map3.zoom(Math.exp(y * .01));
    if(e.timeStamp - wheelAt > 250) pad = e.deltaMode === 0 && (e.deltaX !== 0 || (d ? d % 120 !== 0 || Math.abs(d + 3 * e.deltaY) < .01 : Math.abs(e.deltaY) < 50)); else if(e.deltaX !== 0 && e.deltaMode === 0 && !e.shiftKey) pad = true;
    wheelAt = e.timeStamp; if(pad) map3.pan(-e.deltaX, -e.deltaY); else map3.zoom(Math.exp(y * .002));
  }, { passive: false });
  var grip = 1; cv.addEventListener('gesturestart', function(e){ e.preventDefault(); grip = 1; }); cv.addEventListener('gesturechange', function(e){ e.preventDefault(); if(map3 && !Object.keys(pts).length){ mine = true; map3.zoom(grip / e.scale); grip = e.scale; } });   // Safari's own pinch
  cv.addEventListener('contextmenu', function(e){ e.preventDefault(); });
}

/* ================= the day ================= */
function drawDay(){
  var at = function(t){ return Math.max(0, Math.min(100, (t - FROM) / (TO - FROM) * 100)); };
  setHtml($('track'), timed(view.iso).map(function(i){ return '<i style="left:' + at(i.sMin).toFixed(2) + '%;width:' + (at(i.eMin) - at(i.sMin)).toFixed(2) + '%;--c:' + i.color + '"></i>'; }).join(''));
  moveTime();
}
// Dragging the sun: the light glides after the finger in every frame, and the words follow only when they have something new to say.
var glide = null, sunT = null;
function slideTo(m, cards){
  var t = Math.round(m / 5) * 5, was = glide; if(calm || !map3 || sunT == null){ view.t = t; moveTime(); return; }
  view.t = t; thumbAt(m); map3.under(cards || (PHONE.on ? null : [$('now'), $('tray')].map(function(el){ var b = el.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }))); if(!was){ glide = { said: 0, last: performance.now(), day: view.iso }; requestAnimationFrame(glideOn); } glide.to = m;
}
function glideOn(n){
  var g = glide; if(!g) return; if(g.day !== view.iso) return void (glide = null); var d = g.to - sunT, end = Math.abs(d) < .4; sunT = end ? g.to : sunT + d * (1 - Math.exp(-Math.max(0, Math.min(60, n - g.last)) / 55)); g.last = n;
  relight(sunT, true); if(g.t !== view.t && n - g.said > 130){ g.t = view.t; g.said = n; words(true); }
  if(!end) g.rest = 0; else if(!g.rest) g.rest = n; if(end && (g.off || n - g.rest > 260)){ glide = null; moveTime(); return; }
  requestAnimationFrame(glideOn);   // the student and the camera set off once the finger rests
}
function letGo(){ if(glide) glide.off = true; renderTiles(); }   // the finger is up
function thumbAt(t){ $('thumb').style.left = Math.max(0, Math.min(1, (t - FROM) / (TO - FROM))) * 100 + '%'; }
function moveTime(){ glide = null; sunT = nowT(); relight(sunT); words(); }
function relight(t, bit){
  var l = lookUp(t, view.iso);
  document.documentElement.style.setProperty('--sky1', l.sky[0]); document.documentElement.style.setProperty('--sky2', l.sky[1]);
  document.body.classList.toggle('dark', l.night > .5); dress(l.night > .5);
  if(map3) map3.light(l, air, bit);
}
function words(bit){
  var t = nowT(), l = lit, s = $('scrub');
  $('wx').hidden = !air.live; setHtml($('wx'), (air.temp == null ? '' : air.temp + '\u00b0 ') + air.name + (air.trial ? ' (trying)' : '') + (air.kmh == null ? '' : '<span>' + (air.kmh < 2 ? 'No wind' : 'Wind ' + air.kmh + ' km/h' + (air.gustKmh > air.kmh + 8 ? ', gusts ' + air.gustKmh : '')) + '</span>')); $('wx').title = (air.kmh > 1 ? 'Wind from the ' + air.from + '. ' : '') + 'Tap to try another sky';
  if(!bit){ s.value = t; thumbAt(t); } s.setAttribute('aria-valuetext', T(t)); setHtml($('thumb'), ICONS(l.up ? 'sun' : 'moon'));
  $('clock').textContent = T(t); $('dayName').textContent = view.iso === E.todayISO() ? 'Today' : shortDay(view.iso);
  $('backNow').hidden = isLive();
  squadTick(); nowText(); if(bit) $('pin').hidden = true; else goTo(); skyUi(); PHONE.push(); if(bit) return;
  var n = nazaara(), face = n == null ? '' : n.toFixed(1); if(map3 && !openId && !skyward && spot === 'none' && facing !== face && !(mine && isLive())) lookAt(null, facing == null ? 0 : 1600); facing = face;
}
var facing = null;
function setHtml(el, h){ if(el.__h !== h){ el.innerHTML = h; el.__h = h; } }
function left(m){ var h = Math.floor(m / 60); return (h ? h + '\u00a0h' : '') + (h && m % 60 ? ' ' : '') + (m % 60 || !h ? m % 60 + '\u00a0min' : ''); }
// SRC-0xx rooms are on the ground floor, SRC-1xx on the first.
function ven(v){ if(/^https?:/i.test(v || '')) return 'Online'; var m = /^SRC-?([01])\d\d/i.exec(v || ''), o = /^M-?([1-6])\b/i.exec(v || ''); if(o) return esc(v) + ' (SRC-00' + o[1] + ', ground floor)'; if(/^Venue TBC/.test(v || '')) return 'Hall not announced yet' + esc(v.slice(9)); return esc(v) + (m ? (m[1] === '0' ? ' (ground floor)' : ' (first floor)') : ''); }
// What the college's room list says about a room. A phone shows it only once the class is opened.
function roomDesc(v){ var l = D.venueLegend[(v || '').replace(/[\s\-()]/g, '').toUpperCase()]; return l ? l.desc : ''; }
function whoTeaches(it){ return it.ta ? 'TA: ' + it.ta : it.instructor || ''; }
function meetOf(it){ return safeLink(it.link || (/^https?:/i.test(it.venue || '') ? it.venue : '')); }
function linkOf(it, cls){ var l = meetOf(it); return l ? '<a' + (cls ? ' class="' + cls + '"' : '') + ' href="' + esc(l) + '" target="_blank" rel="noopener">' + esc(it.linkLabel || (it.link ? 'Open material' : 'Join online')) + '</a>' : ''; }
var NO_HALL = 'The seating sheet doesn\'t name your hall yet. Ask the Academic Section or your branch rep.';
function whereTill(it){ return (it.venue ? ven(it.venue) + ', ' : '') + 'until ' + T(it.eMin); }
// One local log. A prediction advances only the date in this calculation.
function bathMine(){ return !!me && NATIVE.account() === me.entry; }
function bathKey(){ return 'thirtyatrpr_bath_' + me.entry; }
function bathRead(){ return load(bathKey(), { n: 0, log: [] }); }
function bathChange(action){
  if(!bathMine()) return;
  var x = bathRead(), today = E.todayISO();
  if(action === 'log' && x.n && x.log[0] !== today) x.log.unshift(today);
  else if(action === 'undo' && x.log[0] === today) x.log.shift();
  else if(action === 'more' || action === 'less' || action === 'start') x.n = Math.max(1, Math.min(14, (x.n || 1) + (action === 'more' ? 1 : action === 'less' ? -1 : 0)));
  else return;
  store(bathKey(), x);
  // A timetable refresh can hold up the full Android plan. Stop today's reminder immediately.
  if(action === 'log' && window.ThirtyApp && window.ThirtyApp.bathDone) window.ThirtyApp.bathDone();
  nowText(); if(openId === 'bath') renderApp(); PHONE.push();
}
// Half an hour after its start a bath is still on, so the page agrees with the reminder that has just rung (now - 30 below).
// Keep the longest uninterrupted part of service. Earlier wins equal lengths.
function bathMeal(m, busy, s){
  var a = m.s, best = null;
  function gap(b){ if(b - a >= 60 && (!best || b - a > best.e - best.s)) best = { s: a, e: b, label: m.label }; }
  busy.concat([{ s: s, e: s + 60 }]).sort(function(x, y){ return x.s - y.s; }).forEach(function(x){
    gap(Math.min(x.s, m.e)); a = Math.max(a, x.e);
  });
  gap(m.e); return best;
}
function bathSlot(busy, meals, temp, from){
  var best = null;
  for(var s = Math.max(420, Math.ceil(from / 15) * 15); s <= 1200; s += 15){
    if(E.overlaps(busy, s, s + 60)) continue;
    var eat = [];
    if(!meals.every(function(m){
      if(s >= m.e || s + 60 <= m.s) return true;
      var gap = bathMeal(m, busy, s); if(gap) eat.push(gap); return !!gap;
    })) continue;
    // Integrate the two straight segments on either side of the hour.
    var h = Math.floor(s / 60), f = s / 60 - h, mid = temp[h + 1];
    var mean = mid + ((temp[h] - mid) * (1 - f) * (1 - f) + (f ? (temp[h + 2] - mid) * f * f : 0)) / 2;
    if(!best || mean > best.mean + 1e-9) best = { s: s, mean: mean, eat: eat };
  }
  return best;
}
// The gap is a rough one: a bath may come a little before or after its due day when that day is warmer.
// Every day away from it costs half a degree, so a hair's difference moves nothing. The span is counted from the last bath, or from the day this was set up, so a missed one never keeps sliding.
function bathPlan(x, today, now, forecast){
  var due = x.log.length ? E.addDaysISO(x.log[0], x.n) : x.since || today, slack = x.n < 2 ? 0 : Math.max(1, Math.round(x.n / 4));
  var p = { rows: [], strip: [], note: '', taken: x.log[0] === today }, days = [], slots = {}, say = {};
  for(var d = today; forecast(d); d = E.addDaysISO(d, 1)) days.push(d);
  function slot(iso){
    if(!(iso in slots)){
      var busy = E.busyIntervals(me, iso), meals = E.mealWindows(iso);
      slots[iso] = { busy: busy, meals: meals, best: bathSlot(busy, meals, forecast(iso), iso === today ? now - 30 : 0) };
    }
    return slots[iso].best;
  }
  function off(a, b){ return Math.round(Math.abs(Date.parse(a) - Date.parse(b)) / 864e5); }
  var end = days[days.length - 1];
  var last = x.log[0];
  while(end && due <= end){
    var from = E.addDaysISO(due, -slack), to = E.addDaysISO(due, slack), pick = null, top = -99;
    if(last && from < E.addDaysISO(last, Math.min(x.n, 2))) from = E.addDaysISO(last, Math.min(x.n, 2));   // never two days running, unless it is every day
    if(from < today) from = today;
    if(to < from) to = from;
    days.forEach(function(iso){
      if(iso < from || iso > to && pick || p.wait) return;
      if(needsLive(iso)){ if(!pick) p.wait = true; return; }
      var b = slot(iso); if(!b){ if(iso >= due) say[iso] = 'No free hour'; return; }
      var worth = b.mean - off(iso, due) / 2;
      if(worth > top + 1e-9){ top = worth; pick = iso; }
    });
    if(!pick){ due = E.addDaysISO(end, 1); break; }
    for(var k in say) if(k > pick) delete say[k];
    var best = slots[pick].best, s = best.s, deg = Math.round(best.mean) + '°', title = 'Bath at ' + T(s);
    say[pick] = title + ' · ' + deg;
    if(!p.next){
      p.next = pick; p.head = longDay(pick) + ' · ' + say[pick]; p.title = title; p.sub = deg + ', the warmest free hour';
      var t = Date.parse(pick + 'T00:00:00+05:30') + s * 60000, was = slots[due] && slots[due].best, more = was ? Math.round(best.mean - was.mean) : 0;
      p.alarm = { t: t, until: t + 3600000, h: 'Bath time', b: "It's " + p.sub + ' today' };
      if(pick !== due && more > 0) p.note = more + '° warmer than ' + shortDay(due) + '.';
      else if(pick > today && say[today] === 'No free hour') p.note = 'No free hour left today.';
      best.eat.forEach(function(g){ p.note += (p.note ? ' ' : '') + g.label[0].toUpperCase() + g.label.slice(1) + ': ' + T(g.s) + ' to ' + T(g.e) + '.'; });
      for(var i = 7, temp = forecast(pick), day = slots[pick]; i < 21; i++){
        var a = i * 60, mark = s < a + 60 && s + 60 > a ? 'Bath' : E.overlaps(day.busy, a, a + 60) ? 'Class' : E.overlaps(day.meals, a, a + 60) ? 'Meal' : '';
        p.strip.push({ time: T(a).replace(':00', ''), temp: Math.round(temp[i]) + '°', mark: mark });
      }
    }
    last = pick; due = E.addDaysISO(pick, x.n);
  }
  p.rows = days.filter(function(iso){ return !p.wait || iso < due || say[iso]; }).map(function(iso){ return { day: shortDay(iso), say: say[iso] || (iso === today && p.taken ? 'Bath taken' : 'No bath') }; });
  if(!p.next){
    if(!p.rows.length && due === today && now > 1230){
      p.note = 'No free hour left today.'; due = E.addDaysISO(today, 1);
    }
    p.head = 'Due ' + longDay(due);
    p.note += (p.note ? ' ' : '') + (p.wait ? 'Waiting for timetable changes.' : 'No forecast for that day yet.');
  }
  return p;
}
// The map can repaint many times a second while the time slider moves.
var bathMemo;
function bathData(){
  if(!bathMine()) return null;
  var x = bathRead(), today = E.todayISO(), now = E.nowMinutes();
  if(x.n && !x.since){ x.since = today; store(bathKey(), x); }
  var key = [today, now, me.hsElective, E.overlayVersion(), live, x.n, x.log.slice(0, 5)].join();
  if(bathMemo && bathMemo.key === key) return bathMemo.data;
  var p = x.n ? bathPlan(x, today, now, SKY.temperatures) : { head: 'How often do you want a bath?', rows: [], strip: [] };
  p.n = x.n; p.history = x.log.slice(0, 5).map(longDay); p.frequency = x.n > 1 ? 'One bath about every ' + x.n + ' days' : 'One bath every day';
  p.hours = p.next ? shortDay(p.next) + ', hour by hour' : ''; p.later = (x.n > 1 ? 'A bath can move a little to land on a warmer day. ' : '') + 'Later days can change with the forecast and your timetable.';
  bathMemo = { key: key, data: p }; return p;
}
function bathBody(){
  var p = bathData(); if(!p) return '';
  function button(k, label, disabled){ return '<button class="btn" data-bath="' + k + '"' + (disabled ? ' disabled' : '') + '>' + label + '</button>'; }
  var h = '<h2>' + p.head + '</h2>' + (p.note ? '<p>' + p.note + '</p>' : '');
  if(p.n) h += '<p>' + (p.taken ? 'Bath taken ' + button('undo', 'Undo') : button('log', 'I took a bath')) + '</p>';
  if(p.rows.length) h += '<h3>Coming days</h3><p>' + p.later + '</p>' + p.rows.map(function(r){ return '<div class="bath-day"><span>' + r.day + '</span><b>' + r.say + '</b></div>'; }).join('');
  if(p.strip.length) h += '<h3>' + shortDay(p.next) + ', hour by hour</h3><div class="bath-hours">' + p.strip.map(function(x){ return '<span data-mark="' + x.mark + '">' + x.time + '<b>' + x.temp + '</b>' + (x.mark || '&nbsp;') + '</span>'; }).join('') + '</div>';
  h += '<h3>' + p.frequency + '</h3><div class="bath-step">' + button('less', '−', p.n <= 1) + '<b>' + (p.n || 1) + '</b>' + button('more', '+', p.n >= 14) + (p.n ? '' : button('start', 'Set every day')) + '</div>';
  return h + (p.history.length ? '<h3>Recent baths</h3>' + p.history.join('<br>') : '');
}
// End bath
function nowText(){
  var t = nowT(), items = timed(view.iso), box = $('nowText'), ctx = E.dayContext(view.iso), h;
  var on = items.filter(function(i){ return t >= i.sMin && t < i.eMin; })[0], next = items.filter(function(i){ return i.sMin > t; })[0];
  if(!me) h = PHONE.on && D.debug ? '<h2>Where\'s your next class?</h2><p>Log in and the student on the map will run there.</p><a class="btn" href="#timetable">Log in</a>' : '<h2>Welcome to campus</h2>' + noMe();
  else if(needsLive(view.iso)) h = live === 'fail' ? '<h2>Can\'t check for changes</h2><p>Your timetable is hidden because a class may have moved. Check your connection.</p><button class="btn" data-act="reload">Try again</button>'
    : '<h2>Checking for changes</h2><p>Getting the latest room and time changes from your branch reps.</p>';
  else if(on) h = '<h2>' + esc(on.title) + '</h2><p>' + whereTill(on) + '. ' + left(on.eMin - t) + ' left.' + (next ? '<br>Next: ' + esc(next.code || next.title) + ' at ' + T(next.sMin) + (next.venue ? ', ' + ven(next.venue) : '') : '<br>Nothing after this.') + '</p>';
  else if(next) h = '<h2>Free for ' + left(next.sMin - t) + '</h2><p>Next: ' + esc(next.title.length > 34 ? E.baseCode(next.subject) || next.title : next.title) + ' at ' + T(next.sMin) + (next.venue ? ', ' + ven(next.venue) : '') + '</p>';
  else if(items.length) h = '<h2>Done for the day</h2><p>' + items.length + (items.length === 1 ? ' class is' : ' classes are') + ' behind you.</p>';
  else h = '<h2>' + (E.dayContext(view.iso).examLabel ? 'Exams' : inTerm(view.iso) ? 'No classes' : 'Semester break') + '</h2><p>' +
    (ctx.note ? esc(ctx.note.replace(/ — no class.*$/, '')) + '. ' : '') + (view.iso < D.calendar.classesStart ? 'Semester 2 classes start on ' + longDay(D.calendar.classesStart) + '.' : TT ? '' : NO_TT) + '</p>' +
    (TT && (D.debug || view.iso < D.calendar.classesStart) ? '<button class="btn" data-act="classday">' + (D.debug ? 'Try it on a class day' : 'See your first day') + '</button>' : '');
  var show = on || next, note = me && show && !needsLive(view.iso) && notes().c[noteKey(show, view.iso)];
  if(note) h += '<p class="note">' + esc(note) + '</p>';
  if(show && !needsLive(view.iso) && linkOf(show)) h += '<p>' + linkOf(show, 'btn') + '</p>';
  if(me && !needsLive(view.iso) && electiveHtml()) h += '<p class="todo-in"><a class="todo" href="#settings/elective" id="pickElective" data-word="Pick your elective">' + ICONS('courses') + '<span><b>Pick your elective</b><small>It\'s missing from your timetable</small></span><i aria-hidden="true">\u203a</i></a></p>';
  if(live === 'saved' && !needsLive(view.iso) && show) h += '<p class="note">' + savedLine() + '</p>';
  setHtml(box, h); alarmBar();
}

/* ================= the apps ================= */
// A full day from the last teaching weeks, for trying the page out of term.
function busyDay(){
  var best = null;
  for(var i = 0; i < 21; i++){ var iso = E.addDaysISO(D.calendar.classesEnd, -i), n = E.studentDay(me, iso).items.filter(function(x){ return x.sMin != null; }); if(!best || n.length > best.n.length) best = { iso: iso, n: n }; }
  return { iso: best.iso, t: best.n.length ? best.n[Math.floor(best.n.length / 2)].sMin + 15 : 675 };
}
// Your own first class of the semester, and the moment it starts.
function firstDay(){
  for(var iso = D.calendar.classesStart; iso <= D.calendar.classesEnd; iso = E.addDaysISO(iso, 1)){ var l = timed(iso); if(l.length) return { iso: iso, t: l[0].sMin }; }
  return { iso: D.calendar.classesStart, t: 540 };
}
function nextDayWith(){ for(var i = 1, iso = view.iso; i <= 14; i++){ iso = E.addDaysISO(iso, 1); var l = timed(iso); if(l.length) return { iso: iso, items: l }; } return null; }
function exams(){
  var out = [];
  Object.keys(D.dateOverrides).sort().forEach(function(iso){ E.studentDay(me, iso).items.forEach(function(it){ if(/^(exam|quiz|lab exam|viva)$/i.test(it.category || '')) out.push({ iso: iso, it: it }); }); });
  return out;
}
function menuFor(iso){ return (D.mess.menus || []).filter(function(m){ return iso >= m.validFrom && iso <= m.validTo; })[0]; }
function monthName(iso){ return E.isoToDate(iso).toLocaleDateString('en-GB', { month: 'long' }); }
function squads(){ var g = load('thirtyatrpr_groups', []); return Array.isArray(g) ? g : []; }
// Everything on the road in order, and how many of them are behind you.
function road(){
  var today = E.todayISO(), all = exams().map(function(x){ var c = (x.it.category || '') + ' ' + x.it.title; return { iso: x.iso, kind: /end.?sem/i.test(c) ? 'castle' : /mid.?sem/i.test(c) ? 'tower' : 'flag', name: String(x.it.title).replace(/ \u2014 /, ': '), done: x.iso < today }; }).sort(function(a, b){ return a.iso < b.iso ? -1 : 1; });
  if(!all.some(function(x){ return !x.done; })) all = all.concat((D.dates || []).filter(function(d){ return d.exam && (d.to || d.from) >= today; }).map(function(d){ return { iso: d.from, kind: /end/i.test(d.text) ? 'castle' : 'tower', name: d.text, done: false }; }));
  var n = all.filter(function(x){ return x.done; }).length, next = all[n], d = next ? daysTo(next.iso) : 0;
  all.forEach(function(x){ x.day = shortDay(x.iso).replace(/^\w+,? /, ''); });
  return { all: all, at: n, say: !all.length ? '' : !next ? 'All ' + n + ' done!' : d > 1 ? d + ' days to go' : d === 1 ? 'Tomorrow!' : d ? 'On now' : 'Today!' };
}
function datesHtml(examsOnly){
  var today = E.todayISO(), soon = false;
  return '<div class="dates">' + D.dates.filter(function(d){ return !examsOnly || d.exam; }).map(function(d){
    var gone = (d.to || d.from) < today, next = !gone && !soon, n = daysTo(d.from), x = shortDay(d.from).replace(/^\w+,? /, '').split(' '); if(next) soon = true;
    return '<div class="leaf-row' + (gone ? ' past' : '') + (next ? ' next' : '') + '"><time class="leaf' + (d.exam ? ' exam' : /no classes/i.test(d.text) ? ' off' : '') + '"><small>' + x[1] + '</small><b>' + x[0] + '</b></time><div><b>' + esc(d.text) + '</b><small>' + (d.to ? 'Till ' + shortDay(d.to) : E.weekdayNameOf(d.from)) + '</small></div>' + (next ? '<em>' + (n > 1 ? 'in ' + n + ' days' : n === 1 ? 'tomorrow' : 'today') + '</em>' : '') + '</div>'; }).join('') + '</div>';
}
function noTT(what){ return '<h2>Not yet</h2><p>' + NO_TT + ' ' + what + '</p>'; }
var WAITS = { rooms: 'Free rooms open up here once it is, so nobody walks to a room that\'s taken.', time: 'Finding a time that suits everyone needs it too.', day: 'You\'ll be able to look at any branch or group once it is.', courses: 'Who takes and teaches each course shows here once it is.' };
function courseList(){ return D.dates ? Object.keys(D.courseNames).map(function(c){ return { code: c, title: D.courseNames[c] }; }) : E.COURSES.filter(function(c){ return c.fresher; }); }
// The squad on the day on show: each one's classes, when all of them are free, and what has no time yet. Worked out once.
var plan_ = null, plans = 0;
function squadPlan(g){
  var k = [g.members.join(), view.iso, E.overlayVersion(), live].join('|'); if(plan_ && plan_.k === k) return plan_;
  var tl = !TT || needsLive(view.iso) ? null : S.groupTimeline(g.members, view.iso), names = S.groupShortNames(g.members);
  plan_ = { k: k, n: ++plans, tl: tl, people: g.members.map(function(e){ var l = []; if(tl) tl.timeline.forEach(function(x){ x.rows.forEach(function(r){ if(r.who.indexOf(e) >= 0) l.push({ s: x.sMin, e: r.eMin, title: r.title, code: r.code, venue: r.venue, color: r.color || '#8a90a8' }); }); }); return { e: e, name: names[e], busy: l }; }) }; return plan_;
}
function busyAt(p, t){ return p.busy.filter(function(b){ return t >= b.s && t < b.e; })[0]; }
function squadNow(g){ var t = nowT(); return squadPlan(g).people.filter(function(p){ return D.roster[p.e]; }).map(function(p){ return { s: D.roster[p.e], on: busyAt(p, t) }; }); }
// A class is a block in its course's colour: when, what, who, where, and its building from our own campus. Longer classes are taller.
function clock2(m){ var x = T(m).split(' '); return '<b>' + x[0] + '</b> ' + (x[1] || ''); }
// A class goes by its course code, with the course's name under it (Prathmesh Jamdade's idea). What a rep has named keeps that name.
function coded(it){
  var full = String(it.title), c = E.baseCode(it.subject), n = c && E.courseName(c), k = kindOf_(it.subject || '');
  if(!n || full !== E.courseName(it.subject) || /SEM|VIVA|QUIZ/.test(it.subject)) return { t: full.replace(/^[A-Z]{2,3}\d{3} \u2014 /, ''), n: '' };
  return { t: c + (k === 'Tutorials' ? ' Tutorial' : k === 'Labs' ? ' Lab' : ''), n: n };
}
// What is behind and ahead in one course, or in one kind of its classes.
function tally(c){ return [c.a + ' attended', c.m + ' missed'].concat(c.unmarked ? c.unmarked + ' not marked' : [], c.ahead ? c.ahead + ' to come' : []).join(', '); }
function brick(it, own, st, t){
  var n = own ? notes() : null, k = noteKey(it, view.iso), at = viewOf(it.venue), long = it.eMin - it.sMin, desc = roomDesc(it.venue), guess = guessOf(it, own ? me : who());
  var face = '<time>' + clock2(it.sMin) + '<small>' + left(long) + '</small></time><div class="face" style="min-height:' + Math.round(Math.max(78, Math.min(168, long * 1.3))) + 'px">' + (at && st !== 'past' ? '<span class="view" data-view="' + at + '|' + (st === 'on' ? Math.floor(t / 15) * 15 : (it.sMin + it.eMin) / 2) + '"></span>' : '') + '<div class="says">' +
    '<b class="what">' + esc(coded(it).t) + '</b>' + (coded(it).n ? '<small>' + esc(coded(it).n) + '</small>' : '') + (whoTeaches(it) ? '<small>' + esc(whoTeaches(it)) + '</small>' : '') +
    '<span class="spot">' + (it.venue ? '<b>' + ven(it.venue) + '</b>' : '') + '<i>till ' + T(it.eMin) + '</i>' + (st === 'on' ? '<em>' + left(it.eMin - t) + ' left</em>' : '') + '</span>' + (it.venueMovedFrom ? '<small class="moved">Moved from ' + esc(it.venueMovedFrom) + '</small>' : '') + (guess ? '<small class="moved">' + esc(guess.tag || 'Our best guess') + '</small>' : '') + (/^Venue TBC/.test(it.venue || '') ? '<small>' + NO_HALL + '</small>' : !it.venue && it.subject && TT && !D.debug ? '<small>Room not given yet</small>' : '') +
    (own && n.c[k] ? '<p class="memo">' + esc(n.c[k]) + '</p>' : '') + '</div>' + (st === 'on' ? '<span class="gone-by"><i style="width:' + Math.round((t - it.sMin) / long * 100) + '%"></i></span>' : '') + '</div>';
  var cls = 'brick ' + st, look = ' style="--c:' + it.color + '"';
  if(!own) return '<div class="' + cls + '"' + look + '><div class="row3">' + face + '</div>' + (linkOf(it) ? '<div class="edit">' + linkOf(it) + '</div>' : '') + '</div>';
  return '<details class="' + cls + '"' + look + ' data-k="' + esc(k) + '"' + (openNote === k ? ' open' : '') + '><summary class="row3">' + face + '</summary><div class="edit">' + (guess ? '<p class="why">' + esc(guess.text) + '</p>' : '') + (desc ? '<small>' + esc(it.venue + ': ' + desc) + '</small>' : '') +
    '<label>Note for this class<textarea class="input" rows="2" maxlength="600" data-note="' + esc(k) + '" placeholder="What was taught, or what to bring">' + esc(n.c[k] || '') + '</textarea></label>' +
    linkOf(it) + '<small>Only you can see your note. It stays on this device.</small>' + (own && isRep() && it.subject && it.sMin != null ? '<div class="acts"><a class="btn" href="#br/' + encodeURIComponent(view.iso + '|' + it.sMin + '|' + it.subject) + '">Change this class for everyone</a></div>' : '') + '</div></details>';
}
// Pictures of the buildings from the campus itself, each in the sun and weather of its own class's hour, and in high graphics where the campus is.
// How far off, and from which side nothing hides them. They are drawn a few at a time, once the blocks have landed, and kept.
var VIEWS = { fest: [30, 300, .3], admin: [56, 180, .3, 441.5, 153.3], util: [40, 200], med: [40, 200], sbi: [40, 200], kids: [34, 250, .34], badm: [16, 200, .5], hcourt: [30, 180, .34], bom: [30, 160, .3], lib: [40, 20, .3], gate: [38, 180, .22], spiral: [34, 180, .2], mandir: [10, 60, .35], director: [34, 200], football: [58, 20, .5], cricket: [66, 330, .42], hockey: [54, 330, .5], pav: [30, 20, .24], courts: [44, 330, .45], lhc: [37, 255, .32], sab: [80, 315], aud: [44, 315], tink: [42, 180], senate: [42, 315], cse: [46, 45], ee: [46, 225], me: [46, 135], chem: [46, 45], sac: [36, 45], lhc1: [5.5, 297, .36, 392.95, 187] }, seen = {}, viewing = 0;
function viewOf(venue){ var id = placeOf(venue); return id === 'lhc' && /(SRC|LHC)[- ]?1\d\d/i.test(venue) ? 'lhc1' : id; }   // a first floor lecture hall shows the open stairs that lead up to it
function aimAt(id){ var h = HOSTEL_VIEW[id], p = places[id]; if(MESSES.indexOf(id) >= 0) return [50, facingDoor(p) * 180 / Math.PI, .34, p[1], p[2]]; if(EAT_AT[id]) return [EAT_AT[id], facingDoor(p) * 180 / Math.PI, .2, (p[1] + p[3]) / 2, (p[2] + p[4]) / 2]; if(SORT[id] === 'Eat') return id === 'amul' ? [8.5, 205, .2, p[1], p[2] - 1] : [id === 'duc' ? 40 : 13, facingDoor(p) * 180 / Math.PI, .3, p[1], p[2]]; return h ? [h[2], h[3], h[4], (h[0] + 1100) / 6, (h[1] + 160) / 6] : VIEWS[id] || [50, 45]; }
function restView(){ return { id: hostel() || 'sac', t: view.iso === E.todayISO() ? Math.floor(nowT() / 15) * 15 : 720 }; }   // a day off shows your own hostel, in the light it has now
function viewKey(id, t, iso){ iso = iso || view.iso; var sky = SKY.at(iso, t, iso === E.todayISO() && isLive() && Math.abs(t - nowT()) < 30); return { sky: sky, k: [id, iso, t, sky.name, Math.round(sky.cloud * 5), !!map3 && map3.graphics.state() === 'on'].join() }; }
function fillViews(){
  if(!map3) return; var need = [], high = map3.graphics.state() === 'on';
  var box = $('appBody').querySelector('.embed'), all = [].slice.call($('appBody').querySelectorAll('[data-view]')).concat(box && box.shadowRoot ? [].slice.call(box.shadowRoot.querySelectorAll('[data-view]')) : []);
  all.forEach(function(e){
    var x = e.getAttribute('data-view').split('|'), v = viewKey(x[0], +x[1]), k = v.k; if(!places[x[0]] && !VIEWS[x[0]]) return;
    if(k in seen){ e.style.backgroundImage = seen[k]; e.classList.add('in'); } else if(need.length < 2 && !need.some(function(n){ return n.k === k; })) need.push({ k: k, id: x[0], t: +x[1], sky: v.sky });
  });
  clearTimeout(viewing); if(need.length) viewing = setTimeout(function(){ if(!openId) return; shootViews(need, high); fillViews(); }, dropping ? 450 : 40);
}
function shootViews(need, high){
  if(Object.keys(seen).length > 60) seen = {};
  var big = need.some(function(n){ return SORT[n.id] === 'Eat' && !/^mess/.test(n.id); });   // shown the full width of the screen
  try {
    var l = need.map(function(n){ return SKY.light(n.iso || view.iso, n.t, n.sky); });
    map3.shots(need.map(function(n, i){ var p = places[n.id], v = aimAt(n.id), d = v[0], w = v[1] * Math.PI / 180, k = n.id === 'sac' || v[3] ? 0 : d * .05; return { x: (v[3] || p[1]) - Math.cos(w) * k, z: (v[4] || p[2]) + Math.sin(w) * k, d: d, yaw: w, pitch: v[2] || .24, light: l[i], sky: n.sky }; }), l[0], big ? 640 : 320, big ? 416 : 208, high, need[0].sky).forEach(function(c, i){
      var o = document.createElement('canvas'), g = o.getContext('2d'), f; o.width = c.width; o.height = c.height; f = g.createLinearGradient(0, 0, 0, o.height); f.addColorStop(0, l[i].sky[0]); f.addColorStop(1, l[i].sky[1]); g.fillStyle = f; g.fillRect(0, 0, o.width, o.height); g.drawImage(c, 0, 0);
      var url = o.toDataURL('image/jpeg', .94); seen[need[i].k] = 'url(' + url + ')'; PHONE.picture(need[i].k, url); });
  } catch(e){ console.warn(e); }
  need.forEach(function(n){ if(!(n.k in seen)) seen[n.k] = ''; });
}
// The week as seven blocks, each stacked with that day's classes.
function weekBar(s){
  var off = (E.isoToDate(view.iso).getDay() + 6) % 7, mon = E.addDaysISO(view.iso, -off), today = E.todayISO(), h = '';
  for(var i = 0; i < 7; i++){
    var iso = E.addDaysISO(mon, i), l = needsLive(iso) ? [] : E.studentDay(s, iso).items.filter(function(x){ return x.sMin != null; });
    h += '<button data-pick="' + iso + '" class="' + (iso === today ? 'today' : '') + '" aria-pressed="' + (iso === view.iso) + '" aria-label="' + longDay(iso) + (l.length ? ', ' + l.length + (l.length === 1 ? ' class' : ' classes') : '') + '"><small>' + 'MTWTFSS'[i] + '</small><b>' + +iso.slice(8) + '</b><span>' + l.slice(0, 8).map(function(x){ return '<i style="--c:' + x.color + '"></i>'; }).join('') + '</span></button>';
  }
  return '<div class="days"><button class="icon-btn" data-pick="' + E.addDaysISO(view.iso, -7) + '" aria-label="Previous week">&#8249;</button><button class="date" data-act="cal" aria-expanded="' + calOpen + '" title="Pick a date">' + longDay(view.iso) + '</button><button class="icon-btn" data-pick="' + E.addDaysISO(view.iso, 7) + '" aria-label="Next week">&#8250;</button>' + (view.iso === today ? '' : '<button class="chip" data-pick="' + today + '">Today</button>') + '</div>' + (calOpen ? calHtml() : '') + '<div class="week">' + h + '</div>';
}
function dayBar(){ return '<div class="days"><button class="icon-btn" data-day="-1" aria-label="Previous day">&#8249;</button><button class="date" data-act="cal" aria-expanded="' + calOpen + '" title="Pick a date">' + longDay(view.iso) + '</button><button class="icon-btn" data-day="1" aria-label="Next day">&#8250;</button>' + (view.iso === E.todayISO() ? '' : '<button class="chip" data-pick="' + E.todayISO() + '">Today</button>') + '</div>' + (calOpen ? calHtml() : ''); }
function waiting(){ return '<p>' + (live === 'fail' ? 'Can\'t check for live changes right now, so the timetable stays hidden. Check your connection and reload.' : 'Checking for live changes…') + '</p>'; }

var APPS = [
  { id: 'timetable', c: '#2f86e0', badge: function(){ if(needsLive(view.iso)) return ''; var t = nowT(), n = timed(view.iso).filter(function(i){ return i.eMin > t; }).length; return n ? n + ' left' : ''; }, hint: 'Your classes, rooms and notes', name: 'Timetable', me: true, words: 'class classes schedule day week lecture lab tutorial today tomorrow note notes material slides drive',
    body: ttBody },
  { id: 'map', c: '#35b44a', name: 'Campus map', words: 'map campus way direction hostel building mess gate walk where guest',
    body: function(){ return '<p>' + (TILT > .7 ? 'Move the map with one finger. Pinch with two to zoom, twist them to turn it, and slide both up or down to tilt it.' : 'Drag to turn the campus. Slide it with the right mouse button, or two fingers on a touchpad. Pinch or use the wheel to zoom.') + ' Tap a building for its name.</p><p>The sun, moon and weather follow Ropar right now. Tap the weather under the clock to try other skies. Weather by <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>, haze and fog from Chandigarh airport\'s reports through <a href="https://mesonet.agron.iastate.edu/" target="_blank" rel="noopener">Iowa State University</a>. The land around the campus comes from <a href="https://esa-worldcover.org/" target="_blank" rel="noopener">ESA WorldCover</a> 2021 (CC BY 4.0, contains modified Copernicus Sentinel data) and the hills from <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener">Terrain Tiles</a>.</p>' + walkHtml(); } },
  { id: 'attendance', c: '#ffc21a', badge: function(){ var m = marks(), l = sessions().filter(function(s){ return m[s.key] === 'a' || m[s.key] === 'm'; }), a = l.filter(function(s){ return m[s.key] === 'a'; }).length; return l.length ? Math.floor(a / l.length * 100) + '%' : ''; }, hint: 'How many more classes you can miss', name: 'Attendance', me: true, words: 'attendance bunk miss skip 75 percent present absent calculator tracker',
    body: attBody },
  { id: 'mess', c: '#ff8a1f', badge: function(){ var t = nowT(), w = E.mealWindows(view.iso).filter(function(x){ return t >= x.s && t < x.e; })[0]; return w && menuFor(view.iso) ? w.label[0].toUpperCase() + w.label.slice(1) : ''; }, name: 'Food', words: 'food mess menu breakfast lunch dinner eat hungry canteen cafe juice burger maggi nescafe amul chai coffee snacks timings',
    body: function(){
      if((D.outlets || {})[openArg]) return menuHtml(openArg);
      var m = menuFor(view.iso), wd = E.weekdayNameOf(view.iso), last = D.mess.menus[D.mess.menus.length - 1];
      return dayBar() + (m ? m.assumed && m.note ? '<p class="quiet">' + m.note + '</p>' : '' : !onTeam() ? '' : '<p>There is no menu for this day yet, so these are only the timings. ' + (last && view.iso > last.validTo ? 'The last menu ran until ' + E.isoToDate(last.validTo).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) + '. If you have the new one, send it in the group.' : last ? '' : 'If you have the new menu, send it in the group.') + '</p>') +
        E.mealWindows(view.iso).map(function(w){ return '<div class="meal"><b>' + w.label[0].toUpperCase() + w.label.slice(1) + '</b><span>' + T(w.s) + ' to ' + T(w.e) + '</span>' + (m ? '<div>' + esc((m[w.label][wd] || []).join(', ')) + '</div>' : '') + '</div>'; }).join('') +
        (me ? '<div class="set"><div><b>Show meals in my timetable</b><small>Fits 30 min to eat and 15 to wind down between your classes</small></div>' + toggle('mess', S.messItemsOn(), 'Show meals in my timetable') + '</div>' : '') +
        (map3 ? '<h2>Eat around campus</h2><div class="spots">' + eats().map(eatCard).join('') + '</div>' : '') + foodTimes(); } },
  { id: 'exams', c: '#ea3f2e', badge: function(){ var n = exams().filter(function(x){ return x.iso >= view.iso; })[0]; if(!n) return ''; var d = Math.round((E.isoToDate(n.iso) - E.isoToDate(view.iso)) / 864e5); return d > 30 ? '' : d > 1 ? d + ' days' : d ? 'Tomorrow' : 'Today'; }, hint: 'Dates, halls and your seat', name: 'Exams', me: true, words: 'exam seat seating hall midsem endsem quiz date datesheet',
    body: function(){
      var all = exams(), today = E.todayISO(), up = all.filter(function(x){ return x.iso >= today; }), past = all.filter(function(x){ return x.iso < today; }).reverse();
      var row = function(x){ return '<div class="row2"><time>' + shortDay(x.iso).replace(/^\w+,? /, '') + '</time><b>' + esc(x.it.title) + '</b><span class="where">' + (x.it.sMin != null ? T(x.it.sMin) + (x.it.eMin != null ? ' to ' + T(x.it.eMin) : '') : '') + (x.it.venue ? (x.it.sMin != null ? ', ' : '') + ven(x.it.venue) : '') + (/^Venue TBC/.test(x.it.venue || '') && x.iso >= today ? '<small>' + NO_HALL + '</small>' : '') + '</span></div>'; };
      return '<h2>Coming up</h2>' + (up.map(row).join('') || (D.dates ? datesHtml(true) + '<p class="quiet">The datesheet and seating aren\'t out yet.</p>' : '<p>Nothing scheduled yet.</p>')) + (past.length ? '<h2>Done</h2>' + past.map(row).join('') : ''); } },
  { id: 'squads', c: '#f0559b', badge: function(){ var g = squads(); if(!TT || !g.length || needsLive(view.iso)) return ''; return squadNow(g[0]).filter(function(x){ return !x.on; }).length + ' free'; }, hint: 'When your friends are free', name: 'Squads', me: true, words: 'squad friends group free together',
    body: squadBody },
  { id: 'buses', c: '#8a54d6', badge: function(){ var n = nextBus(E.todayISO(), E.nowMinutes(), '', false); return n && !n.d ? T(n.r.s) : ''; }, name: 'Buses', words: 'bus buses transport schedule station railway bela chowk police lines surjit hospital hmt town ropar', body: busBody },
  { id: 'rooms', c: '#12a5a0', name: 'Free rooms', tab: 'rooms', badge: function(){ var n = hallsOpen(); return n ? n + ' open' : ''; }, words: 'room empty classroom self study hall spectate venue src free' },
  { id: 'findtime', c: '#8a54d6', name: 'Find a time', off: true, tab: 'time', words: 'ta tutorial schedule slot common free time meeting spectate extra class' },
  { id: 'spectate', c: '#38aef0', name: 'Spectate', tab: 'day', words: 'spectate branch division group any guest' },
  { id: 'resources', c: '#46558f', name: 'Resources', words: 'resources material notes drive link pdf slides books share upload', body: resBody },
  { id: 'br', c: '#46558f', name: 'BR Tools', off: true, rep: true, words: 'br branch rep representative cancel move change class' },
  { id: 'news', c: '#ffc21a', name: 'Announcements', off: true, words: 'announcement announce news notice notify everyone group', body: newsBody },
  { id: 'bath', c: '#197bb7', name: 'Bath', off: true, gone: function(){ return !bathMine(); }, words: 'bath shower nahana winter', body: bathBody },
  { id: 'hours', c: '#35b44a', name: 'Gates and gym', off: true, wide: true, gone: function(){ return !openSpots(false).length; }, words: 'open now timings time gate gates side back gym close closed', body: hoursBody },
  { id: 'team', c: '#c43fa8', name: 'Team', words: 'team credits people contributors who made about',
    body: teamBody },
  { id: 'courses', c: '#2f86e0', name: 'Courses', off: true, tab: 'courses', words: 'course instructor teacher professor syllabus who takes' },
  { id: 'person', c: '#f0559b', name: 'Person', off: true, words: '', body: personBody },
  { id: 'settings', c: '#c9d0e4', name: 'Settings', off: true, words: 'settings hostel mess room live log out switch account name sleep rhythm meals classic old dashboard disclaimer sources', body: setBody },
  { id: 'find', c: '#fff0cc', name: 'Find', words: 'find search', body: function(){ return '<label><span class="sr">Find a feature, person, course, room or place</span><input class="input" id="find" type="search" placeholder="A friend, MA101, SRC-107, library" autocomplete="off"></label><div id="found">' + foundHtml('') + '</div>'; } }
];
function hallName(v){ var m = /^SRC-?00([1-6])$/i.exec(v); return m ? 'M' + m[1] : ''; }   // SRC-001 is M1, and so on to 6
// Features by what they do, and places on the map by name.
function foundList(q){
  var words = q.toLowerCase().trim().split(/\s+/).filter(Boolean), hit = function(hay){ hay = hay.toLowerCase().split(/[^a-z0-9]+/); return words.every(function(w){ return hay.some(function(x){ return x.indexOf(w) === 0; }); }); };
  var a = APPS.filter(function(x){ return x.id !== 'find' && x.id !== 'person' && !shut(x) && (!x.rep || isRep()) && hit(x.name + ' ' + x.words); }), p = words.length && map3 ? Object.keys(places).filter(function(k){ return hit(places[k][0]); }) : [];
  var long = q.trim().length > 1, ppl = long ? S.searchRoster(q).slice(0, 8) : [], crs = long ? (TT ? E.COURSES : courseList()).filter(function(c){ return hit(c.code + ' ' + (c.title || '')); }).slice(0, 6) : [], rms = long ? E.ALL_VENUES.filter(function(v){ return hit(v.name + ' ' + hallName(v.name)) || (q.replace(/[\s-]/g, '').toUpperCase() === hallName(v.name)) || v.name.toLowerCase().replace(/[^a-z0-9]/g, '').indexOf(q.toLowerCase().replace(/[^a-z0-9]/g, '') || '?') === 0; }).sort(function(a, b){ var x = q.replace(/[\s-]/g, '').toUpperCase(); return (hallName(b.name) === x) - (hallName(a.name) === x); }).slice(0, 6) : [];
  return a.map(function(x){ return { go: x.id, c: x.c, icon: x.id, name: x.name, sub: '' }; }).concat(
    ppl.map(function(s){ return { go: 'person/' + s.entry, c: '#f0559b', icon: 'squads', name: nameOf(s), sub: s.entry }; }),
    crs.map(function(c){ return { go: (TT ? 'courses/' : 'resources/') + encodeURIComponent(c.code), c: '#2f86e0', icon: TT ? 'courses' : 'resources', name: c.code, sub: c.title || '' }; }),
    rms.map(function(v){ return { go: 'rooms/' + encodeURIComponent(v.name), c: '#12a5a0', icon: 'rooms', name: v.name, sub: hallName(v.name) && 'Also called ' + hallName(v.name) }; }),
    p.slice(0, 12).map(function(k){ return { place: k, c: '#35b44a', icon: 'map', name: places[k][0], sub: '' }; }));
}
function foundHtml(q){
  return foundList(q).map(function(x){
    var face = '<span class="mini" style="--c:' + x.c + '">' + ICONS(x.icon) + '</span><span>' + esc(x.name) + (x.sub ? '<small>' + esc(x.sub) + '</small>' : '') + '</span>';
    return x.place ? '<button class="hit" data-place="' + x.place + '">' + face + '</button>' : '<a class="hit" href="#' + x.go + '">' + face + '</a>'; }).join('') || '<p>Nothing here by that name.</p>';
}
/* ================= the institute bus =================
   The timings are the Facilities notice "Revised Bus Schedule", in force from 27 July 2026, checked line by line against it. A trip is
   [leaves campus, 'stop when-you-can time, ...', back on campus, note]. d: only to get down, p: only to get on, b: both.
   Where the notice contradicts itself the note says so, and the time is the only one that fits the rest. */
var BUS = { since: '2026-07-27',
  stops: { nbs: 'New bus stand', obs: 'Old bus stand and railway station', pol: 'Police Lines', sur: 'Surjit Hospital light point', ovr: 'Near the overbridge', bela: 'Bela Chowk', gs: 'G S Resort, near HMT', gso: 'Opposite G S Resort, near HMT' },
  short: { nbs: 'New bus stand', obs: 'Railway station', pol: 'Police Lines', sur: 'Surjit Hospital', ovr: 'Overbridge', bela: 'Bela Chowk', gs: 'G S Resort' },
  days: (function(){
    var morning = ['8:15', 'nbs b 8:27, obs b 8:30, pol b 8:37, sur p 8:42, ovr p 8:45', '8:50'],
      second = ['9:05', 'nbs b 9:17, obs b 9:20, pol b 9:27, bela b 9:37, sur p 9:42, ovr p 9:45', '9:50'],
      five = ['17:00', 'sur d 17:10, gs d 17:12, bela d 17:15, bela p 17:18, gso p 17:21, sur p 17:23', '17:31'],
      am = 'The notice says PM for the way back. A bus that leaves at 10:30 AM can only mean AM.',
      long = 'The notice allows 13 minutes from Bela Chowk to G S Resort here, and 3 on every other trip. Be at Bela Chowk by 1:25 PM.',
      sunday = [
        ['10:30', 'sur d 10:40, gs d 10:42, bela b 10:45, gso p 10:48, sur p 10:50', '10:58', am],
        ['11:10', 'sur d 11:20, gs d 11:22, bela d 11:25, bela p 13:25, gso p 13:38, sur p 13:40', '13:48', long],
        ['15:00', 'sur d 15:10, gs d 15:12, bela b 15:15, gso p 15:18, sur p 15:20', '15:28'],
        ['16:00', 'sur d 16:10, gs d 16:12, bela d 16:15, bela p 16:17, gso p 16:20, sur p 16:22', '16:30'],
        ['17:30', 'sur d 17:40, gso d 17:42, bela b 17:45, gso p 17:48, pol p 17:55, sur p 18:00', '18:08'],
        ['18:40', 'nbs b 18:52, obs b 18:55, pol b 19:02, sur p 19:07, bela b 19:12, gso p 19:15, sur p 19:17', '19:25']],
      week = [morning, second,
        ['15:10', 'sur d 15:20, gs d 15:22, bela d 15:25, bela p 16:30, gso p 16:33, sur p 16:35', '16:43'],
        five,
        ['17:50', 'ovr d 17:55, nbs b 18:02, obs b 18:05, pol b 18:12, sur p 18:17', '18:25'],
        ['19:00', 'sur d 19:10, pol b 19:20, bela b 19:30, gs p 19:33, sur p 19:35', '19:43']];
    return {
      monday: [['5:05', 'nbs b 5:17, obs b 5:20', '5:40', 'It waits for the train: it leaves the station 10 minutes after the train arrives, if that is later than 5:20 AM.']].concat(week), week: week,
      friday: [morning, second,
        ['14:30', 'nbs b 14:42, obs b 14:45, pol b 14:52, bela d 15:02, bela p 16:30, sur p 16:33, ovr p 16:38', '16:43', 'The notice prints these times one line too low. Each is with the stop it belongs to here.'],
        five,
        ['17:30', 'sur d 17:38, gs d 17:40, bela d 17:43, bela p 17:44, gso p 17:47, sur p 17:49', '17:57'],
        ['17:50', 'ovr d 17:55, nbs b 18:02, obs b 18:05, pol b 18:12, sur b 18:17', '18:25'],
        ['18:15', 'sur d 18:25, gs d 18:27, bela d 18:29, bela p 19:15, gso p 19:18, sur p 19:21', '19:28'],
        ['19:10', 'sur d 19:20, pol d 19:30, bela p 19:40, gso p 19:43, sur p 19:45', '19:53', 'The notice leaves out the name of the 7:45 PM stop. Surjit Hospital fits, as on other days.'],
        ['22:00', 'ovr d 22:05, nbs b 22:12, obs b 22:15, nbs p 22:18', '22:30', 'First come, first served. If the seats are full, you find your own way.']],
      saturday: [['8:30', 'nbs b 8:42, obs b 8:45, pol b 8:52, sur b 8:57', '9:05']].concat(sunday), sunday: sunday };
  })() };
Object.keys(BUS.days).forEach(function(k){ var m = function(x){ x = x.split(':'); return x[0] * 60 + +x[1]; };
  BUS.days[k] = BUS.days[k].map(function(r){ return r.s ? r : { s: m(r[0]), e: m(r[2]), note: r[3] || '', stops: r[1].split(', ').map(function(x){ x = x.split(' '); return { id: x[0], how: x[1], t: m(x[2]) }; }) }; }); });
var bus = { to: '', open: null };   // the stop you care about, and the trip whose stops are on show
function busDay(iso){
  var wd = E.isoToDate(iso).getDay(), hol = (D.calendar.holidays || {})[iso];
  if(wd !== 0 && hol && !/convocation|activity/i.test(hol)) return { say: 'Holiday timings', trips: BUS.days.saturday };
  return wd === 0 ? { say: 'Sunday timings', trips: BUS.days.sunday } : wd === 6 ? { say: 'Saturday timings', trips: BUS.days.saturday } : wd === 5 ? { say: 'Friday timings', trips: BUS.days.friday } : { say: wd === 1 ? 'Monday timings' : 'Monday to Thursday timings', trips: wd === 1 ? BUS.days.monday : BUS.days.week };
}
function atStop(x, to){ return !to || x.id === to || to === 'gs' && x.id === 'gso'; }
// The first bus from campus that lets you down at a stop, or the first one back that picks you up there, today or on a later day.
function nextBus(iso, t, to, back){
  for(var d = 0; d < 8; d++, t = 0){
    var day = E.addDaysISO(iso, d), l = busDay(day).trips, best = null;
    l.forEach(function(r){ var x = r.stops.filter(function(x){ return atStop(x, to) && x.how !== (back ? 'd' : 'p') && (!back || x.t >= t); })[0]; if(x && (back || r.s >= t) && (!best || (back ? x.t < best.x.t : r.s < best.r.s))) best = { r: r, x: x, iso: day, d: d }; });
    if(best) return best;
  }
  return null;
}
function busTo(r){ var has = function(k){ return r.stops.some(function(x){ return x.id === k; }); }; return [has('obs') && 'Railway station', has('pol') && 'Police Lines', has('bela') && 'Bela Chowk'].filter(Boolean).join(', '); }
function busPane(){
  var iso = view.iso, today = iso === E.todayISO(), on = today || view.t != null, t = on ? nowT() : 0, day = busDay(iso), to = BUS.short[bus.to] ? bus.to : '';
  var say = function(n, at){ var w = at - t; return n.d ? (n.d === 1 && today ? 'Tomorrow' : shortDay(n.iso)) : !on ? '' : w < 1 ? 'Now' : w < 60 ? 'In ' + w + ' min' : 'In ' + Math.floor(w / 60) + ' h' + (w % 60 ? ' ' + w % 60 + ' min' : ''); };
  var out = nextBus(iso, t, to, false), back = nextBus(iso, t, to, true), cards = [], open = bus.open && bus.open.iso === iso ? bus.open.s : out && !out.d ? out.r.s : -1;
  if(out) cards.push({ head: 'Next from campus', at: T(out.r.s), say: say(out, out.r.s), text: to ? 'Reaches ' + BUS.short[to] + ' at ' + T(out.x.t) : 'To ' + busTo(out.r) });
  if(back) cards.push({ head: 'Next back to campus', at: T(back.x.t), say: say(back, back.x.t), text: 'From ' + (to ? BUS.short[to] : BUS.stops[back.x.id]) + ', on campus at ' + T(back.r.e) });
  return { iso: iso, day: day.say, to: to, stops: [{ id: '', name: 'Any stop' }].concat(Object.keys(BUS.short).map(function(k){ return { id: k, name: BUS.short[k] }; })), cards: cards,
    trips: day.trips.filter(function(r){ return !to || r.stops.some(function(x){ return atStop(x, to); }); }).map(function(r){ return { s: r.s, from: T(r.s), till: T(r.e), to: busTo(r), st: !on ? '' : r.e < t ? 'past' : r.s <= t ? 'on' : out && !out.d && out.r === r ? 'next' : '', open: r.s === open, note: r.note,
      stops: [{ name: 'Leaves campus', at: T(r.s), how: '', me: false, gone: on && r.s < t }].concat(r.stops.map(function(x){ return { name: BUS.stops[x.id], at: T(x.t), how: x.how === 'd' ? 'Drop-off only' : x.how === 'p' ? 'Pick-up only' : '', me: !!to && atStop(x, to), gone: on && x.t < t }; }), [{ name: 'Back on campus', at: T(r.e), how: '', me: false, gone: on && r.e < t }]) }; }),
    foot: ['These are the institute\'s timings from ' + E.isoToDate(BUS.since).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) + '. They may have changed since.', 'Carry your institute ID card. Buses stop only at these stops.'] };
}
function busBody(){
  var o = busPane();
  return dayBar() + '<div class="chips busto">' + o.stops.map(function(x){ return '<button class="chip" data-busto="' + x.id + '" aria-pressed="' + (x.id === o.to) + '">' + esc(x.name) + '</button>'; }).join('') + '</div>' +
    '<div class="busnext">' + o.cards.map(function(c){ return '<div><b>' + c.head + '</b><strong>' + c.at + '</strong>' + (c.say ? '<em>' + c.say + '</em>' : '') + '<p>' + esc(c.text) + '</p></div>'; }).join('') + '</div>' +
    '<h2>' + o.day + '</h2>' + (o.trips.map(function(r){
      return '<div class="trip ' + r.st + '"><button data-bus="' + r.s + '" aria-expanded="' + r.open + '"><b>' + r.from + '</b><span>' + esc(r.to) + '<small>Back at ' + r.till + '</small></span>' + (r.st === 'on' ? '<em>On its way</em>' : r.st === 'next' ? '<em>Next</em>' : '') + '</button>' +
        (r.open ? '<ol>' + r.stops.map(function(x){ return '<li class="' + (x.gone ? 'gone' : '') + (x.me ? ' me' : '') + '"><time>' + x.at + '</time><span>' + esc(x.name) + (x.how ? '<small>' + x.how + '</small>' : '') + '</span></li>'; }).join('') + '</ol>' + (r.note ? '<p class="quiet">' + esc(r.note) + '</p>' : '') : '') + '</div>'; }).join('') || '<p>No bus goes there on this day.</p>') +
    '<p class="quiet busfoot">' + o.foot.map(esc).join('<br>') + '</p>';
}

/* ================= the timetable app ================= */
var calOpen = false, calMonth = null, altOn = false;
function toggle(id, on, label){ return '<button class="switch' + (on ? ' on' : '') + '" data-flip="' + id + '" role="switch" aria-checked="' + on + '" aria-label="' + esc(label) + '"><i></i></button>'; }
function notices(){ var now = Date.now(); return (D.notices || []).filter(function(n){ return new Date(n.until).getTime() > now; }); }
// Something serious enough to stand over everything on the home page, in red, till the time it stops mattering. Each opens in full above the timetable.
function alarms(){ return notices().map(function(n){ var s = seatOf(n); return { t: n.title, s: s && s.room !== 'Venue TBC' ? 'Your hall: ' + s.room + (s.seat ? ', seat ' + s.seat : '') : 'Read what changed' }; }); }
function alarmBar(){ var l = alarms(), el = $('alarm'); el.hidden = !l.length; setHtml(el, l.map(function(a){ return '<span class="mini">' + ICONS('alert') + '</span><span><b>' + esc(a.t) + '</b><small>' + esc(a.s) + '</small></span>'; }).join('')); }
function seatOf(n){ return n.seatDate && me && D.examSeating[n.seatDate] && D.examSeating[n.seatDate][me.entry]; }
function noticesHtml(){
  return notices().map(function(n){
    var seat = seatOf(n);
    return '<div class="notice"><b>' + esc(n.title) + '</b><p>' + esc(n.text) + '</p>' + (n.seatDate && me ? '<p><b>' + (seat && seat.room === 'Venue TBC' ? NO_HALL + (seat.seat ? ' It gives you seat ' + esc(seat.seat) + '.' : '') : seat ? 'Your hall: ' + esc(seat.room) + (seat.seat ? ', seat ' + esc(seat.seat) : '') : 'The official sheet has no seat for you. Ask the Academic Section.') + '</b></p>' : '') + '</div>'; }).join('');
}
// A month to pick a day from, shaded by how busy each day is, and the whole semester under it.
function calHtml(){
  var s = openId === 'timetable' ? who() : openId === 'squads' || !openId ? me : null, by = {}, today = E.todayISO(), m = calMonth || (calMonth = view.iso.slice(0, 7)), first = m + '-01', lead = (E.isoToDate(first).getDay() + 6) % 7, h;
  if(s) daysOf(s).forEach(function(d){ by[d.d] = d; });
  var level = function(d){ return d && !d.specialNote && !needsLive(d.d) ? S.heatLevel(S.dayBusyMinutes(d, 'academic')) : 0; };
  h = '<div class="calbox"><div class="days"><button class="icon-btn" data-calm="-1" aria-label="Previous month">&#8249;</button><b>' + E.isoToDate(first).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) + '</b><button class="icon-btn" data-calm="1" aria-label="Next month">&#8250;</button></div><div class="cal pickday">' + ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(function(x){ return '<small>' + x + '</small>'; }).join('') + '<small></small>'.repeat(lead);
  for(var d = first; d.slice(0, 7) === m; d = E.addDaysISO(d, 1)){
    var x = by[d], note = E.dayContext(d).note || (x && (x.specialNote || x.examInfo));
    h += '<button data-pick="' + d + '" class="b' + level(x) + (d === today ? ' today' : '') + '" aria-pressed="' + (d === view.iso) + '" aria-label="' + longDay(d) + (note ? ', ' + esc(note) : '') + '"' + (note ? ' title="' + esc(note) + '"' : '') + '>' + +d.slice(8) + (note ? '<i></i>' : '') + '</button>';
  }
  h += '</div>';
  if(s && openId === 'timetable'){
    var list = S.state.DAYS.filter(function(y){ return y.d >= D.calendar.classesStart && y.d <= D.calendar.classesEnd; });
    h += '<p class="quiet">The semester, one square a day. Darker is busier.</p><div class="sem">' + '<span></span>'.repeat((E.isoToDate(list[0].d).getDay() + 6) % 7) + list.map(function(y){ return '<button data-pick="' + y.d + '" class="b' + level(y) + (y.specialNote ? ' off' : '') + '" tabindex="-1" aria-label="' + longDay(y.d) + '" title="' + shortDay(y.d) + (y.specialNote ? ': ' + esc(y.specialNote) : '') + '"' + (y.d === view.iso ? ' aria-pressed="true"' : '') + '></button>'; }).join('') + '</div>';
  }
  return h + '</div>';
}
// What the site adds to your own day: meals.
function extraRow(it, st){ return '<div class="brick extra ' + st + '"><div class="row3"><time>' + clock2(it.sMin) + '</time><div class="face"><div class="says"><b class="what">' + it.title.split(' \u2014 ')[0] + '</b><span class="spot"><i>till ' + T(it.eMin) + '</i></span></div></div></div></div>'; }
function sleepLine(day, items){
  var x = S.settings, din = E.mealWindows(day.d).filter(function(w){ return w.label === 'dinner'; })[0], last = din ? din.e : 1260, wake = S.toMin(x.arrive) - x.prep - x.buffer;
  items.forEach(function(i){ if(i.eMin != null && i.eMin > last) last = i.eMin; });
  var bed = last + x.winddown, n = wake + 1440 - bed; if(n < 0) n += 1440;
  return '<p class="quiet">Lights out by ' + T(bed % 1440) + ' and up at ' + T(wake) + ' gives you ' + left(n) + ' of sleep' + (n < x.sleepTarget * 60 ? ', under your ' + left(x.sleepTarget * 60) : '') + '. <a href="#settings">Change your rhythm</a></p>';
}
// A note belongs to one class at one time. If that class is moved or cancelled later, its note still shows, under the day.
function strayNotes(items){
  var c = notes().c, here = {}; items.forEach(function(i){ here[noteKey(i, view.iso)] = 1; });
  return Object.keys(c).filter(function(k){ return k.indexOf(view.iso + '|') === 0 && !here[k]; }).sort(function(a, b){ return a.split('|')[2] - b.split('|')[2]; });
}
// Everyone is named once, with all they do; people who do the same share a sentence.
function creditLines(whose, checker, reps, mentor, mentorName){
  var does = {}, order = [], same = {}, add = function(e, r){ if(!e) return; if(!does[e]){ does[e] = ''; order.push(e); } does[e] += r; };
  reps.forEach(function(e){ add(e, 'r'); }); add(mentor, 'm'); add(checker, 'c'); order.forEach(function(e){ (same[does[e]] = same[does[e]] || []).push(e); });
  return Object.keys(same).map(function(k){
    var l = same[k], many = l.length > 1, s = many ? 's' : '', is = [], out = [];
    if(k.indexOf('r') >= 0) is.push('branch rep' + s); if(k.indexOf('m') >= 0) is.push('mentor' + s); if(is.length) out.push((many ? 'are ' : 'is ') + whose + ' ' + is.join(' and ')); if(k.indexOf('c') >= 0) out.push('checked this timetable');
    return andList(l.map(function(e){ return person(e, e === mentor ? mentorName : ''); })) + ' ' + out.join(' and ') + '.';
  });
}
function strayHtml(items){
  var l = strayNotes(items), c = notes().c; if(!l.length) return '';
  return '<h2>Notes from classes no longer at this time</h2>' + l.map(function(k){ var x = k.split('|');
    return '<div class="stray"><label>' + esc(E.baseCode(x[1]) || x[1]) + ', was at ' + T(+x[2]) + '<textarea class="input" rows="2" maxlength="600" data-note="' + esc(k) + '">' + esc(c[k]) + '</textarea></label></div>'; }).join('');
}
function emptyDay(own, note){
  var x = own && nextDayWith(), r = own ? restView() : { id: 'sac', t: 720 };
  return '<div class="none"><span class="view" data-view="' + r.id + '|' + r.t + '"></span><h2>No classes</h2>' + (note ? '<p>' + esc(note.replace(/ \u2014 no class.*$/, '')) + '</p>' : '') + (x ? '<p>Next is ' + esc(x.items[0].title) + ', ' + longDay(x.iso) + ' at ' + T(x.items[0].sMin) + '.</p><button class="btn" data-pick="' + x.iso + '">See that day</button>' : '') + '</div>';
}
var fellFor = '', dropping = false;
function dropIn(){   // the day's blocks fall into place when the day changes, not every time the page repaints
  var k = openId === 'timetable' ? who() && who().entry + view.iso + altOn : ''; if(k === fellFor) return; fellFor = k; if(!k || calm) return;
  var el = $('appBody'); el.classList.remove('fresh'); void el.offsetWidth; el.classList.add('fresh'); dropping = true; setTimeout(function(){ if(fellFor === k){ el.classList.remove('fresh'); dropping = false; } }, 900);
}
function ttBody(){
  var s = who(), own = s === me, head = draftNote(s) + (seeing ? '<div class="notice see"><b>' + esc(nameOf(s)) + '\'s timetable</b>' + (me ? '<button class="btn" data-act="mine">Back to mine</button>' : '') + '</div>' : noticesHtml() + electiveHtml()) + weekBar(s);
  if(needsLive(view.iso)) return head + waiting();
  var d = E.studentDay(s, view.iso), day = dayOf(s, view.iso), t = nowT(), today = view.iso === E.todayISO() || !!(D.debug && view.t != null), alt = day && day.altSchedule, h = '';
  var core0 = !TT || d.items.some(function(i){ return i.sMin != null; }) || (day && day.examInfo);
  if(live === 'saved') h += '<p class="note">' + savedLine() + '</p>';
  if(d.note && core0) h += '<p>' + esc(d.note) + '</p>'; if(d.followsNote) h += '<p>This day ' + esc(d.followsNote) + '.</p>';
  if(day && day.examInfo) h += '<p>' + esc(day.examInfo) + '</p>'; if(day && day.examDisputeNote) h += '<p>The sources disagree here: ' + esc(day.examDisputeNote) + '</p>';
  if(alt) h += '<p>The sources disagree here: ' + esc(alt.note) + ' Showing the <b>' + esc(altOn ? alt.label : day.altLabel) + '</b>. <button class="link" data-act="alt">Show the ' + esc(altOn ? day.altLabel : alt.label) + '</button></p>';
  var core = alt && altOn ? alt.items.map(function(i){ return Object.assign({ subject: i.code }, i); }) : d.items, extras = own && day && !altOn ? day.items.filter(function(i){ return S.isExtraItem(i) && i.sMin != null; }) : [];
  var can = own && S.messItemsOn(), show = can && extras.length && S.extrasShown(), rows = [], end = null;
  var put = function(i, h){ rows.push({ s: i.sMin, e: i.eMin, h: h }); }, state = function(i){ return !today ? '' : i.eMin <= t ? 'past' : i.sMin <= t ? 'on' : ''; };
  core.forEach(function(i){ if(i.sMin != null) put(i, brick(i, own, state(i), t)); }); if(show) extras.forEach(function(i){ put(i, extraRow(i, state(i))); });
  rows.sort(function(a, b){ return a.s - b.s; });
  if(can && extras.length) h += '<div class="set thin"><div>Meals</div>' + toggle('extras', !!show, 'Show meals') + '</div>';
  var n = core.filter(function(i){ return i.sMin != null; }), last = n.reduce(function(m, i){ return Math.max(m, i.eMin); }, 0);
  if(n.length) h += '<p class="sum">' + n.length + (n.length === 1 ? ' class' : ' classes') + ', ' + T(Math.min.apply(null, n.map(function(i){ return i.sMin; }))) + ' to ' + T(last) + '</p>';
  if(!n.length && !core0) h += emptyDay(own, d.note);
  h += rows.map(function(x){   // the free time between two blocks is part of the day
    var gap = end == null ? 0 : x.s - end, here = today && end != null && t >= end && t < x.s, g = gap >= 20 ? '<p class="gap' + (here ? ' on' : '') + '"><span>' + (here ? 'Free now, ' + left(x.s - t) + ' left' : left(gap) + ' free') + '</span></p>' : '';
    end = Math.max(end || 0, x.e); return g + x.h; }).join('');
  if(!rows.length && !d.note && core0) h += TT ? emptyDay(own) : '<p>' + NO_TT + '</p>';
  if(own && !altOn && rows.length && !Object.keys(notes().c).length) h += '<p class="quiet">Tap a class to write a note on it. Only you can see it.</p>';
  if(own && !altOn) h += strayHtml(core);
  if(!TT) h += '<h2>Semester 2 dates</h2>' + datesHtml() + '<p class="quiet">From the Academic Section\'s calendar of 19 November 2026. It gives how many class days each month has, not the holidays. The ones here are from the central government\'s 2027 list and match its count. 14 April is our best guess, and Eid may move by a day with the moon.</p>';
  h += core.filter(function(i){ return i.sMin == null; }).map(function(i){ return '<div class="row2"><time>No time</time><b>' + esc(i.title) + '</b><span class="where">' + esc(i.rawTime || i.venue || '') + '</span></div>'; }).join('');
  if(own && isRep()) h += '<div class="acts" style="margin-bottom:16px"><a class="btn" href="#br">Open BR Tools</a></div>';
  if(own && day) h += sleepLine(day, core.concat(show ? extras : []));
  // who to thank, and who to ask
  var shared = {}; if(day) day.items.forEach(function(i){ if(i.contributedBy) shared[i.contributedBy] = 1; });
  var by = Object.keys(shared), v = S.verifierForStudent(s), br = S.brsForStudent(s), c = [];
  if(by.length) c.push('Some of this day was shared by ' + andList(by.map(function(e){ return person(e); })) + '.');
  c = c.concat(creditLines(own ? 'your' : 'their', v, br.map(function(b){ return b.entry; }), s.mentorEntry && s.mentor ? s.mentorEntry : '', s.mentor ? E.titleCase(s.mentor) : ''));
  if(D.ismpSchedule.length && s.ismpGroup && s.academicGroup && String(s.ismpGroup) !== s.academicGroup.replace('G', '')) c.push('Classes follow Academic Group ' + esc(s.academicGroup) + ', and orientation events ISMP Group ' + esc(s.ismpGroup) + '.');
  return head + h + (c.length ? '<p class="quiet credits">' + c.join(' ') + '</p>' : '');
}

/* ================= people ================= */
/* ---- someone on campus: a block person in front of where they are now. The shirt is their branch's colour and the cap their group's, so nothing about how they really look is guessed.
   The app (Find.kt) draws the same card from the same words. ---- */
var FIG = ['...cccccc...', '..cccccccc..', '..ccccccccCC', '..ssssssss..', '..sesssses..', '..ssssssss..', '..sssSSsss..', '...ssssss...', '..tttttttt..', '.tttbttbttt.', '.ttTbttbTtt.', '.stTbttbTts.', '.stTttttTts.', '.s.tttttt.s.', '...pppppp...', '...pp..pp...', '...pp..pp...', '...kk..kk...'];
var SHIRT = { AIDE: '#2f6fd6', CSE: '#8348c9', EE: '#c2560a', EP: '#0b7d78', ES: '#6b7212', DA: '#3c7d22', CH: '#b0307e', CE: '#8a5a2b', ME: '#c7352a', MME: '#5a6478', MCB: '#3f4fb8', ICDT: '#0f789c' };
var CAPS = ['#ffd21f', '#ff8a1f', '#ea3f2e', '#f0559b', '#8a54d6', '#3b6fe0', '#38aef0', '#12a5a0', '#35b44a', '#a5d03a', '#f4f1ff', '#4a4a66'];
// Somebody whose entry number we don't have goes by 'name:Varad': their own character and colours all the same, worked out from the name.
function dressed(e){ if(/^name:/.test(e)){ var p = hash_(e), c = p(CLOTH.slice(0, 10)); return { shirt: c, cap: p(CLOTH.slice(0, 10).filter(function(x){ return x !== c; })), capInk: '#1c1b3a' }; } var s = D.roster[e], b = s ? s.branch : Object.keys(D.branchNames).filter(function(k){ return D.branchNames[k] === S.branchNameFromEntry(e); })[0], g = s ? parseInt(String(s.academicGroup || '').slice(1), 10) || 0 : 0; return { shirt: SHIRT[b] || '#5a6478', cap: g ? CAPS[(g - 1) % 12] : '#4a4a66', capInk: [3, 5, 6, 12].indexOf(g) >= 0 ? '#fff' : '#1c1b3a' }; }
function shade(c, k){ return '#' + [1, 3, 5].map(function(i){ return ('0' + Math.round(parseInt(c.slice(i, i + 2), 16) * k).toString(16)).slice(-2); }).join(''); }
function figure(c){
  var col = { c: c.cap, C: shade(c.cap, .7), s: '#f2bd7c', S: '#c98a4c', e: '#1c1b3a', t: c.shirt, T: shade(c.shirt, .78), b: '#f4f1ff', p: '#34406e', k: '#1c1b3a' }, d = {};
  return squares(FIG, col, d);
}
function squares(rows, col, d){
  d = d || {}; rows.forEach(function(r, y){ r.split('').forEach(function(q, x){ if(q !== '.') d[q] = (d[q] || '') + 'M' + x + ' ' + y + 'h1v1h-1z'; }); });
  return '<svg viewBox="0 0 ' + rows[0].length + ' ' + rows.length + '" shape-rendering="crispEdges" aria-hidden="true">' + Object.keys(d).map(function(q){ return '<path fill="' + col[q] + '" d="' + d[q] + '"/>'; }).join('') + '</svg>';
}
// What to call someone: the first of their names that is more than an initial.
function callName(n){ var w = E.titleCase(String(n)).split(' '); return w.filter(function(x){ return x.replace(/\W/g, '').length > 2; })[0] || w[0]; }
function personCard(e){
  var s = D.roster[e], self = s === me, roles = S.personRolesFor(e), did = S.contributionSummaryFor(e), v = S.verifierForStudent(s), head = S.personCardHeading(roles).replace(/^\W+/, ''), t = nowT(), known = TT && !needsLive(view.iso);
  var timedDay = function(x){ return E.studentDay(x, view.iso).items.filter(function(i){ return i.sMin != null && i.type !== 'meal' && i.type !== 'electivePick' && i.type !== 'nsoPick' && !S.isExtraItem(i); }).map(function(i){ return Object.assign({}, i, { eMin: i.eMin == null ? i.sMin + 50 : i.eMin }); }).sort(function(a, b){ return a.sMin - b.sMin; }); };
  var l = known ? timedDay(s) : [], on = l.filter(function(i){ return t >= i.sMin && t < i.eMin; })[0], next = l.filter(function(i){ return i.sMin > t; })[0], at = on && viewOf(on.venue), short = function(i){ return i.code || String(i.title).split(' \u2014 ')[0]; };
  var word = { today: view.iso === E.todayISO() };
  var o = Object.assign(dressed(e), { name: nameOf(s), self: self, branch: s.branch, group: s.academicGroup || '', did: did ? did + '.' : '', t: t, view: at && (places[at] || VIEWS[at]) ? at : 'sac', now: word.today || view.t != null ? t : -1,
    tags: [s.division, s.entry].concat(head === 'Student' ? [] : [head]).filter(Boolean),
    bubble: !TT || E.todayISO() < D.calendar.classesStart && !D.debug ? 'On semester break' : !known ? '' : on ? short(on) + (on.venue ? ' in ' + on.venue.split(',')[0].trim() : '') + ', till ' + T(on.eMin) : next ? next.sMin - t > 10 ? 'Free till ' + T(next.sMin) : short(next) + ' at ' + T(next.sMin) : l.length ? 'Done for the day' : 'No classes ' + (word.today ? 'today' : 'this day'), same: [], days: [], free: '' });
  o.bubble = o.bubble.replace(/ (AM|PM)/g, '\u00a0$1');
  if(me && !self){
    if(s.branch === me.branch && s.academicGroup && s.academicGroup === me.academicGroup) o.same.push('Same branch and group'); else if(s.branch === me.branch) o.same.push('Same branch'); else if(s.academicGroup && s.academicGroup === me.academicGroup) o.same.push('Same group');
    if(s.mentorEntry && s.mentorEntry === me.mentorEntry) o.same.push('Same mentor'); if(s.hsElective && s.hsElective === me.hsElective) o.same.push('Both in ' + s.hsElective);
  }
  if(known){
    var blocks = function(x){ return x.map(function(i){ return { s: i.sMin, e: i.eMin, c: i.color || '#8a90a8', title: i.title }; }); }, mine = me && !self ? timedDay(me) : null;
    if(l.length || (mine && mine.length)) o.days = (mine ? [{ name: 'You', b: blocks(mine) }] : []).concat({ name: self ? '' : callName(s.name), b: blocks(l) });
    if(mine && o.days.length){
      var both = l.filter(function(i){ return mine.some(function(j){ return j.sMin === i.sMin && j.title === i.title && (j.venue || '') === (i.venue || ''); }); }).length; if(both) o.same.push(both === 1 ? '1 class together' : both + ' classes together');
      var gaps = S.groupTimeline([me.entry, e], view.iso).together.filter(function(g){ return !(o.now >= 0) || g[1] > t + 15; }).slice(0, 3); o.free = gaps.length ? 'You\'re both free ' + gaps.map(function(g){ return T(o.now >= 0 ? Math.max(g[0], t) : g[0]) + ' to ' + T(g[1]); }).join(', ') + '.' : 'No time left ' + (word.today ? 'today' : 'that day') + ' when you\'re both free.';
    }
  }
  var peep = function(x, name, role){ return Object.assign(dressed(x), { e: x, name: name, role: role }); };
  o.peeps = S.brsForStudent(s).map(function(b){ return peep(b.entry, D.roster[b.entry] ? callName(D.roster[b.entry].name) : b.entry, 'Branch rep'); }).concat(s.mentorEntry ? [peep(s.mentorEntry, callName(s.mentor), 'Mentor')] : [], v ? [peep(v, D.roster[v] ? callName(D.roster[v].name) : v, 'Checked timetable')] : []).filter(function(p){ return p.e !== e; });
  o.squads = S.loadGroups().filter(function(q){ return ownSquad(q) && !(q.sh && q.by === e); }).map(function(q){ return { id: q.id, name: q.name, on: q.members.indexOf(e) >= 0 }; });
  return o;
}
var landed = '';
function landIn(){ fillViews(); var g = $('appBody').querySelector('.guy'); if(!g || landed === openArg) return; landed = openArg; if(!calm) g.animate([{ transform: 'translateY(-170px)' }, { transform: 'none', offset: .55 }, { transform: 'translateY(-14px)', offset: .75 }, { transform: 'none' }], { duration: 620, easing: 'ease-in' }); }
// Phone numbers need an institute sign-in, so on the website one is looked up only when asked for.
var telSay = {};
function showTel(e, enter){
  var end = function(x){ telSay[e] = x; if(openId === 'person') renderApp(); }; if(!enter) end('wait');
  (enter ? NATIVE.enter() : Promise.resolve()).then(function(){ return NATIVE.phoneOf(e); }).then(function(){ end(''); }, function(x){ console.warn('phone', x.code || x); end(x.code === 'sign-in' || /popup|cancelled/.test(x.code) ? 'in' : 'fail'); });
}
// Your own number: added, changed or taken off here (Piyush Tiwari's idea).
var telEdit = '', telErr = '';   // '' | 'form' | 'drop' | 'busy'
function myTel(e, n){
  var see = 'Anyone signed in with an IIT Ropar account can see it.', busy = telEdit === 'busy', err = telErr ? '<p class="bad">' + telErr + '</p>' : '';
  if(n == null) return telSay[e] === 'fail' ? '<p class="numb">Couldn\'t load your phone number. Check your connection</p>' : '';
  if(telEdit === 'form') return '<h2>Your phone number</h2><form class="login telform" id="telForm"><input class="input" id="telIn" type="tel" inputmode="numeric" maxlength="16" autocomplete="tel" placeholder="10 digits" aria-label="Your phone number" value="' + esc(n.slice(3)) + '"><button class="btn go">Save</button><button class="btn" type="button" data-act="telno">Cancel</button></form>' + err + '<p class="quiet">' + see + '</p>';
  if(telEdit === 'drop') return '<h2>Remove your number?</h2><p>It goes from your profile for everyone. You can add it again any time.</p>' + err + '<div class="acts"><button class="btn red" data-act="teldrop">Remove</button><button class="btn" data-act="telno">Keep it</button></div>';
  return '<div class="telrow"><div><b>Phone number</b><small>' + (busy ? 'Saving\u2026' : n ? esc(NATIVE.phoneOut(n)) + '. ' + see : 'Not added. You don\'t have to') + '</small></div>' + (busy ? '' : '<span><button class="btn" data-act="tel">' + (n ? 'Change' : 'Add') + '</button>' + (n ? '<button class="btn" data-act="telask">Remove</button>' : '') + '</span>') + '</div>';
}
function saveTel(p, back, say){ telEdit = 'busy'; telErr = ''; renderApp(); p.then(function(){ telEdit = ''; renderApp(); PHONE.push(); }, function(x){ console.warn('phone', x.code || x); telEdit = back; telErr = x.code === 'number' ? 'Type a 10-digit Indian mobile number.' : say; renderApp(); }); }
function personBody(){
  var e = openArg.toUpperCase(), s = D.roster[e], fact = function(k, v){ return v ? '<div class="fact"><span>' + k + '</span><b>' + v + '</b></div>' : ''; };
  if(!s){   // mentors are 2025-batch seniors, known only by name and entry number
    var of = Object.keys(D.roster).map(function(k){ return D.roster[k]; }).filter(function(x){ return x.mentorEntry === e; });
    if(!of.length) return '<p>No one here has that entry number.</p>';
    return '<h2>' + esc(E.titleCase(of[0].mentor)) + '</h2><p>Mentor of ' + of.length + (of.length === 1 ? ' student' : ' students') + ' in the 2026 batch</p>' + fact('Entry number', esc(e)) + fact('Branch', esc(S.branchNameFromEntry(e) || '')) + '<h2>Students</h2><p>' + of.map(function(x){ return person(x.entry, nameOf(x)); }).join(', ') + '</p>';
  }
  var c = personCard(e), n = NATIVE.numberOf(e), say = telSay[e], who = callName(s.name), x = function(m){ return Math.max(0, Math.min(100, (m - 480) / 7.8)); };
  if(c.self && n == null && !say && NATIVE.account() === e) setTimeout(function(){ if(!telSay[e]) showTel(e); });
  var ask = function(t, in_){ return '<button class="btn go" data-tel="' + e + '"' + (in_ ? ' data-in' : '') + '>' + t + '</button>'; };
  return (map3 ? '' : '<div class="scene"><span class="bg" data-view="' + c.view + '|' + c.t + '"></span>' + (c.bubble ? '<p class="says">' + esc(c.bubble) + '</p>' : '') + '<span class="guy">' + figure(c) + '</span></div>') +
    '<div class="idcard">' + (c.self ? faceBtn() : faceImg(e, true)) + '<div><h2 class="who">' + esc(c.name) + '</h2><p class="tags"><b style="background:' + c.shirt + ';color:#fff">' + esc(c.branch) + '</b>' + (c.group ? '<b style="background:' + c.cap + ';color:' + c.capInk + '">' + esc(c.group) + '</b>' : '') + c.tags.map(function(t){ return '<b>' + esc(t) + '</b>'; }).join('') + '</p></div></div>' + (c.did ? '<p>' + esc(c.did) + '</p>' : '') +
    '<div class="acts">' + (c.self ? '' : n ? '<a class="btn go" href="tel:' + esc(n) + '">Call</a><a class="btn go" target="_blank" rel="noopener" href="https://wa.me/' + esc(n.slice(1)) + '">WhatsApp</a>' : n === '' ? '' : say === 'wait' ? '<button class="btn go" disabled>Looking\u2026</button>' : say === 'in' ? ask('Sign in with Google to see the number', true) : ask(say === 'fail' ? 'Try the number again' : 'Phone number')) + (c.self && map3 ? '<button class="btn go pic" data-act="skin">' + ICONS('squads') + 'Edit your character</button>' : '') + '<button class="btn' + (c.self ? ' pic' : '') + '" data-see="' + e + '">' + (c.self ? ICONS('timetable') + 'Your timetable' : 'Timetable') + '</button>' + '</div>' +
    (c.self ? myTel(e, n) : '<p class="numb">' + (n ? '<b>' + esc(NATIVE.phoneOut(n)) + '</b> Typed by them, not verified' : n === '' ? who + ' hasn\'t added a phone number yet' : say === 'fail' ? 'Couldn\'t load it. Check your connection' : '') + '</p>') +
    (c.days.length ? '<h2>' + (c.self ? 'Your day' : 'You and ' + esc(who)) + '</h2>' : c.same.length ? '<h2>You and ' + esc(who) + '</h2>' : '') + (c.same.length ? '<p class="tags same">' + c.same.map(function(t){ return '<b>\u2713 ' + esc(t) + '</b>'; }).join('') + '</p>' : '') +
    (c.days.length ? '<div class="twodays">' + c.days.map(function(d){ return '<span>' + esc(d.name) + '</span><i>' + d.b.map(function(q){ return '<u style="left:' + x(q.s) + '%;width:' + (x(q.e) - x(q.s)) + '%;background:' + esc(q.c) + '" title="' + esc(q.title) + '"></u>'; }).join('') + (c.now >= 480 && c.now <= 1260 ? '<s style="left:' + x(c.now) + '%"></s>' : '') + '</i>'; }).join('') + '<span></span><em>' + [8, 11, 14, 17, 20].map(function(h){ return '<small style="left:' + x(h * 60) + '%">' + T(h * 60).replace(':00', '') + '</small>'; }).join('') + '</em></div>' + (c.free ? '<p>' + esc(c.free) + '</p>' : '') : '') +
    (c.peeps.length ? '<h2>' + (c.self ? 'Your people' : 'Who looks after them') + '</h2><div class="peeps">' + c.peeps.map(function(p){ return '<a href="#person/' + p.e + '">' + faceImg(p.e) + '<b>' + esc(p.name) + '</b><small>' + p.role + '</small></a>'; }).join('') + '</div>' : '') +
    (c.squads.length ? '<h2>Your squads</h2><div class="chips">' + c.squads.map(function(q){ return '<button class="chip" aria-pressed="' + q.on + '" data-join="' + esc(q.id) + '" data-e="' + e + '">' + esc(q.name) + (q.on ? ' \u2713' : ' +') + '</button>'; }).join('') + '</div>' : '') +
    '';
}

/* ================= team =================
   Everyone standing on the grass in front of the Super Academic Block, in the light it has now. Tap someone to hear what they did. */
var mate = -1, teamSay = '';
function crew(){ return TEAM.people.map(function(p){ return Object.assign(dressed(p.e || 'name:' + p.name), { name: p.name, face: p.e || 'name:' + p.name, first: callName(p.name), e: D.roster[p.e] ? p.e : '', did: p.did, tag: p.e && D.roster[p.e] ? [D.roster[p.e].branch, D.roster[p.e].academicGroup] : [], links: (p.github ? [{ name: 'GitHub', url: 'https://github.com/' + p.github }] : []).concat(p.link ? [{ name: p.link.label, url: new URL(p.link.href, location.origin).href }] : []) }); }); }
function dataCrew(){ return TEAM.data.map(function(p){ return Object.assign(dressed(p[2] || 'name:' + p[0]), { e: p[2], face: p[2] || 'name:' + p[0], name: p[0], branch: p[1] }); }); }
function countMe(){ if(!document.hidden && !PHONE.planning && !D.debug && NATIVE.account()) NATIVE.count(PHONE.on ? ['all', 'app'] : ['all']); }   // once a day each, and not when the app only wakes up to plan reminders
function teamBody(){
  if(openArg === 'draft') return draftHtml();
  var l = crew(), p = l[mate];   // nobody is in front until someone is tapped, and a second tap sends them back
  // Everyone the same size and all in view. What someone did opens under their row, the same way for each of them.
  return '<div class="faces">' + l.map(function(x, i){ return '<button style="--me:' + x.shirt + '" data-mate="' + i + '" aria-pressed="' + (x === p) + '">' + faceImg(x.face, true) + '<b>' + esc(x.name) + '</b></button>' + (x !== p ? '' :
      '<div class="deeds" style="--me:' + x.shirt + '"><h2>' + esc(x.name) + '</h2>' + (x.tag.length ? '<small>' + esc(x.tag.join(', ')) + '</small>' : '') + '<ul>' + x.did.map(function(d){ return '<li>' + esc(d) + '</li>'; }).join('') + '</ul>' + (x.links.length || x.e ? '<div class="links">' + (x.e ? '<a href="#person/' + x.e + '">Profile</a>' : '') + x.links.map(function(k){ return '<a href="' + esc(k.url) + '">' + esc(k.name.replace(/^Open (the )?/, '')) + '</a>'; }).join('') + '</div>' : '') + '</div>'); }).join('') + '</div>' +
    '<h2>Timetable data</h2><p>These students shared or checked their branch\'s schedule.</p><div class="faces">' + dataCrew().map(function(x){ return (x.e ? '<a href="#person/' + x.e + '"' : '<a') + ' style="--me:' + x.shirt + '">' + faceImg(x.face, true) + '<b>' + esc(x.name) + '</b></a>'; }).join('') + '</div>' +
    '<h2>Your name here</h2><p>An idea, a sketch, a corrected room or a line of code all count. Send it in the 30@RPR Team group, or <a href="/team">see what\'s open and how to help</a>.</p><h2>Analytics</h2><p>How many people open THIRTY@RPR each day. Only the team can see it.</p><div class="acts"><a class="btn" href="/analytics">Open analytics</a></div>' +
    (TT && !D.draft ? '' : '<h2>For the team</h2>' + (D.draft ? '<p>' + esc(D.draft.team) + '</p><div class="acts"><a class="btn go" href="#team/draft">What to check</a><button class="btn" data-act="teamoff">Stop showing it</button></div>' :
      '<p>' + (teamSay || 'Some things here are only for the team. Sign in with your institute Google account to see them.') + '</p><div class="acts"><button class="btn go" data-act="teamin">Team sign-in</button></div>'));
}

/* ================= on the grass =================
   Team, Squads and Exams put people and things on the real campus behind the panel, in its own light. The camera comes down to them. */
// A skin is twelve letters, one for each part below in its order. Without one, somebody gets an outfit worked out from their entry number: their branch's colour with their group's.
var CUTS = ['short', 'side', 'curly', 'spike', 'wolf', 'long', 'pony', 'bun', 'cap', 'turban', 'scarf', 'none'], WEAR = ['hoodie', 'tee', 'stripe', 'shirt', 'jacket', 'kurta'], LOWS = ['trousers', 'shorts', 'skirt'], FACES = ['', 'beard', 'moustache'], EXTRAS = ['', 'glasses', 'shades', 'phones'];
var CLOTH = ['#ea3f2e', '#ff8a1f', '#ffd21f', '#35b44a', '#12a5a0', '#38aef0', '#2f4fc4', '#8a54d6', '#f0559b', '#8a5a34', '#f4f1e8', '#8a90a8', '#2b2c48'], TONES = ['#f6d2ae', '#ebb588', '#e2a06f', '#c4814f', '#9a5f38', '#6d4228'], HAIR = ['#17161c', '#2b1b13', '#4a2c1a', '#7a4a26', '#b98a4a', '#c23a30', '#2f5fc4', '#c43fa8', '#cfccc6'], LEGS = ['#2f4a86', '#33354a', '#7a6a4c', '#4a5a45', '#5b6f9c', '#8f2f2a', '#d9d3c3', '#17161c'], SHOES = ['#e9edf6', '#c23a30', '#2a2b3d', '#3a78c2', '#ffb01f', '#2f9a44'], BAGS = ['', '#c23a30', '#2a6f6b', '#d98b1f', '#3b3f63', '#f0559b', '#35b44a'];
var PARTS = [
  { name: 'Hair', parts: [{ at: 1, name: 'Hair', words: ['Short', 'Side part', 'Curly', 'Spiky', 'Wolfcut', 'Long', 'Ponytail', 'Bun', 'Cap', 'Turban', 'Headscarf', 'None'] }, { at: 2, name: 'Hair colour', colours: HAIR }] },
  { name: 'Face', parts: [{ at: 0, name: 'Skin colour', colours: TONES }, { at: 4, name: 'Wearing', words: ['Nothing', 'Glasses', 'Sunglasses', 'Headphones'] }, { at: 3, name: 'Beard', words: ['None', 'Beard', 'Moustache'] }] },
  { name: 'Top', parts: [{ at: 5, name: 'Top', words: ['Hoodie', 'T-shirt', 'Stripes', 'Shirt', 'Jacket', 'Kurta'] }, { at: 6, name: 'Colour', colours: ['branch'].concat(CLOTH) }, { at: 7, name: 'Second colour', colours: ['group'].concat(CLOTH) }] },
  { name: 'Bottom', parts: [{ at: 8, name: 'Bottom', words: ['Trousers', 'Shorts', 'Skirt'] }, { at: 9, name: 'Colour', colours: LEGS }, { at: 10, name: 'Shoes', colours: SHOES }] },
  { name: 'Bag', parts: [{ at: 11, name: 'Bag', colours: BAGS }] },
  { name: 'Photo', parts: [{ at: 25, name: 'Time of day', slide: 36 }, { at: 21, name: 'Pose' }, { at: 22, name: 'Looking' }, { at: 23, name: 'Expression' }, { at: 24, name: 'Behind you' }] }];
// How you sit for your photo is six more letters: whether it is used even with a Google photo, then one for each part above; the last is the time of day in steps of 40 minutes. In the maker they are parts 20 to 25.
var SITS = [['Google photo', 'My character'],
  [['Relaxed', 'calm'], ['Wave', 'wave'], ['Arms crossed', 'cross'], ['Thinking', 'think'], ['Thumbs up', 'thumb'], ['Peace', 'peace'], ['Hands on hips', 'hips'], ['On the phone', 'phone'], ['Shrug', 'shrug']],
  [['A little left', -.22, -.24, 0], ['Straight', 0, 0, 0], ['A little right', .22, .24, 0], ['Left', -.42, -.44, 0], ['Right', .42, .44, 0], ['Up', .22, .3, -.32], ['Over the shoulder', 1.15, -.7, 0]],
  [['Smile', ''], ['Calm', 'calm'], ['Wink', 'wink'], ['Surprised', 'wow'], ['Eyes shut', 'sleep']],
  [['Your colour', ''], ['Campus', 'campus'], ['Blue', '#6cc4ff'], ['Yellow', '#ffd21f'], ['Pink', '#ff9cc7'], ['Green', '#8fd66a']]], FACE_OK = /^[0-9a-z]{6}$/;
PARTS[5].parts.forEach(function(p){ if(!p.slide) p.words = SITS[p.at - 20].map(function(x){ return x[0]; }); });
var SKIN_OK = /^[0-9a-z]{12}$/, SKINS = 'thirtyatrpr_skins', MY_SKIN = 'thirtyatrpr_skin', skins = load(SKINS, {});   // skins: what others wear, asked for at most once a day. { entry: [letters or '', when] }
function skinKept(e){ var m = load(MY_SKIN, null); return m && m.e === e ? m : null; }
function mySkin(){ var m = myId() && skinKept(myId()); return m ? m.k : ''; }
function mySit(){ var m = myId() && skinKept(myId()); return six(m && m.f); }
function six(f){ if(/^[0-9a-z]{5}$/.test(f)){ var b = parseInt(f[4], 36); f = f.slice(0, 4) + (b > 3 ? b - 2 : b ? 1 : 0) + (b === 2 ? 'r' : b === 3 ? 'w' : 'g'); } return /^[0-9a-z]{6}$/.test(f) ? f : '00000g'; }   // the first ones had five, with only three times of day
function keepSkin(e, k, up, f){ store(MY_SKIN, { e: e, k: k, up: !!up, f: f || '' }); wearMine(); }
function noSkin(){ keepSkin(myId(), '', true); }
function saveSkin(k, f){ keepSkin(myId(), k, false, f); syncSkin(); faces(); }
// Where you live and eat follows your account to every device. What was chosen here goes up; once a day this looks whether another device changed it.
function liveAt(h, m){ live_ = { h: h, m: m, e: me.entry }; store(LIVE_AT, live_); syncHome(); suit(); }
function homeIs(e, l){ live_ = { h: l.h, m: l.m, e: e, up: true, at: Date.now() }; store(LIVE_AT, live_); suit(); }
function syncHome(){
  var l = live_, e = me && me.entry; if(!l || !e || NATIVE.account() !== e) return;
  if(!l.up) NATIVE.setHome(e, { h: l.h, m: l.m }).then(function(){ if(live_ === l) homeIs(e, l); }).catch(function(x){ console.warn('home', x.code || x); });
  else if(Date.now() - l.at > 864e5) NATIVE.homeOf(e).then(function(o){ if(live_ !== l) return; var same = !o || o.h === l.h && o.m === l.m; homeIs(e, o || l); if(!same && started){ if(map3) goTo(false); renderAll(); } }).catch(function(){});
}
function myHome(){ if(live_ && live_.e && !(me && live_.e === me.entry)) live_ = null; suit(); }   // somebody else used this device before
// Raavi and Chintpurni are the girls' hostels (Yatharth). The hostel says which ways are open to you and how a skin nobody has made by hand looks.
function hers(){ return /^(raavi|chint)$/.test(hostel() || ''); }
function suit(){ if(map3) map3.bar(!hers()); wearMine(); }
function suits(){ return hers() ? [[1, [5, 6, 7, 5, 6, 2]], [3, [0]], [8, [0, 0, 2]]] : [[1, [0, 1, 2, 3, 4, 8]], [3, [0, 0, 0, 1, 2]], [8, [0, 0, 1]]]; }   // hair, beard, bottom
function roll(){ return fresh(myId() + Math.random(), hers()); }
// Sends what changed: a skin made here, and the Google photo when it is a new one (looked at once a day). Tried again the next time the page opens.
var MY_PHOTO = 'thirtyatrpr_photo';
function myFace(){ var f = load(MY_PHOTO, null); return f && f.e === myId() ? f : null; }
function syncSkin(){
  var m = myId() && skinKept(myId()), k = m && m.k && !m.up ? m.k : '', f = myFace(), old = !f || f.raw == null || Date.now() - f.at > 864e5, e = myId(); if(!e || NATIVE.account() !== e || !k && !old) return;
  (old ? NATIVE.myPhoto().then(function(u){ return f && f.raw === u ? [u, f.p] : letterOnly(u).then(function(l){ return [u, l ? '' : u]; }, function(){ return null; }); }) : Promise.resolve([f.raw, f.p])).then(function(x){
    var p = x && x[1], send = {}; if(k){ send.k = k; send.f = m.f || ''; } if(x && (!f || f.p !== p)) send.p = p; if(myId() !== e) return;
    return (send.k || send.p != null ? NATIVE.setSkin(e, send) : Promise.resolve()).then(function(){ if(x) store(MY_PHOTO, { e: e, p: p, raw: x[0], at: Date.now() }); var n = skinKept(e); if(k && n && n.k === k && n.f === m.f) keepSkin(e, k, true, m.f); if(send.p != null) faces(); });
  }).catch(function(x){ console.warn('skin', x.code || x); });
}
// Google gives everyone without a photo a letter on a plain colour. That is no photo: two flat colours, one of them white.
function letterOnly(u){
  if(!u) return Promise.resolve(false); return fetch(u.replace(/=s\d+(-c)?$/, '=s96-c'), { referrerPolicy: 'no-referrer' }).then(function(r){ if(!r.ok) throw { code: 'photo' }; return r.blob(); }).then(createImageBitmap).then(function(b){
    var c = document.createElement('canvas'), g = c.getContext('2d'), n = c.width = c.height = 48; g.drawImage(b, 0, 0, n, n); return isLetter(g.getImageData(0, 0, n, n).data, n); });
}
function isLetter(d, n){
  var at = function(x, y){ var i = (y * n + x) * 4; return [d[i], d[i + 1], d[i + 2]]; }, bg = at(n >> 1, 3), far = function(a, b){ return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }, span = far(bg, [255, 255, 255]), flat = 0, off = 0, white = 0; if(span < 60) return false;
  for(var y = 0; y < n; y++) for(var x = 0; x < n; x++){ var p = at(x, y), k = Math.max(0, Math.min(1, ((p[0] - bg[0]) * (255 - bg[0]) + (p[1] - bg[1]) * (255 - bg[1]) + (p[2] - bg[2]) * (255 - bg[2])) / span / span)); if(far(p, bg) < 14) flat++; if(k > .9) white++; if(far(p, bg.map(function(v){ return v + (255 - v) * k; })) > 26) off++; }
  return flat > n * n * .5 && white > n * n * .01 && off < n * n * .02;
}
// Somebody's face for a page: their Google photo if they have one, or else a portrait of their character.
function sitOf(e){ var f = e === myId() ? mySit() : skins[e] && skins[e][3]; return six(f); }
function photoOf(e){ if(sitOf(e)[0] === '1') return ''; var p = e === myId() ? (myFace() || {}).p : skins[e] && skins[e][2]; return p ? p.replace(/=s\d+(-c)?$/, '=s192-c') : ''; }
// The portrait: their character from the chest up, sitting as they chose. Drawn by the campus itself a few at a time; the flat block face stands in until then, and wherever there is no campus.
var drawn = {}, posed = {}, sitting = {}, sitLater = 0, behind = {};
function sitFor(look, f){ var v = f.split('').map(function(x){ return parseInt(x, 36); }), of = function(i){ return SITS[i][v[i]] || SITS[i][0]; }, l = of(2); return { look: look, arms: of(1)[1], turn: l[1], head: [l[2], l[3], 0], mood: of(3)[1], h: 2.2, tall: 2.5, back: of(4)[1] === 'campus' ? v[5] * 40 : of(4)[1], light: of(4)[1] === 'campus' ? lightAt(v[5] * 40)[0] : null }; }
var DAY_LIGHT = {}; function lightAt(t){ return DAY_LIGHT[t] = DAY_LIGHT[t] || [SKY.light('2026-10-07', t, FAIR), FAIR]; }   // a fair day in October, at any minute of it
var FAIR = { name: 'clear', cloud: .2, rain: 0, fog: 0, wind: [0, 0], gust: 0, storm: false };
var YAW_ = 5.24;
function backdrop(g, n, b, look){
  if(typeof b === 'number'){ var k = b;
    if(!behind[k]){ var l = lightAt(k)[0]; behind[k] = [map3.shots([{ x: 449, z: 224, d: 34, yaw: YAW_, pitch: .1, light: l, sky: FAIR }], l, 160, 160, false, FAIR)[0], l.sky]; }
    var B = behind[k], G = g.createLinearGradient(0, 0, 0, n); G.addColorStop(0, B[1][0]); G.addColorStop(1, B[1][1]); g.fillStyle = G; g.fillRect(0, 0, n, n); g.filter = 'blur(' + n / 64 + 'px)'; g.drawImage(B[0], -n * .06, -n * .06, n * 1.12, n * 1.12); g.filter = 'none'; return; }
  var c = b || mix(look.home || look.top, '#ffffff', .5), D_ = g.createLinearGradient(0, 0, n, n); D_.addColorStop(0, mix(c, '#ffffff', .32)); D_.addColorStop(1, c); g.fillStyle = D_; g.fillRect(0, 0, n, n);
}
function mix(a, b, k){ var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16); return '#' + [16, 8, 0].map(function(n){ return ('0' + Math.round((x >> n & 255) * (1 - k) + (y >> n & 255) * k).toString(16)).slice(-2); }).join(''); }
function sit(list){   // [{ look, f }] to pictures
  var l = list.map(function(q){ return sitFor(q.look, q.f); }), n = 256; l.forEach(function(o){ if(typeof o.back === 'number' && !behind[o.back]) backdrop(document.createElement('canvas').getContext('2d'), 8, o.back); });
  return map3.portraits(l, 160, 160).map(function(p, i){ var c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = n; backdrop(g, n, l[i].back, l[i].look); g.imageSmoothingQuality = 'high'; g.drawImage(p, 0, 0, n, n); return c.toDataURL('image/jpeg', .9); });
}
// You, cut out from the hips up, for the notifications of the app.
var CUTOUTS = { wave: '', think: 'calm', cheer: '', cross: '', thumb: 'wink', shrug: '', sleep: 'sleep' };
function cutouts(look, only){ var ks = only || Object.keys(CUTOUTS), l = map3.portraits(ks.map(function(k){ return { look: look, arms: k === 'sleep' ? 'cross' : k, mood: CUTOUTS[k], turn: -.25, head: [-.2, k === 'sleep' ? .22 : 0, k === 'sleep' ? .16 : 0], h: 1.95, tall: 3.5 }; }), 150, 180), o = {}; l.forEach(function(c, i){ o[ks[i]] = c.toDataURL('image/webp', .92); }); return o; }
function portrait(e){
  if(!map3) return noCampus ? blockFace(e) : soon(e); var q = { look: Object.assign({ home: hex6(dressed(e).shirt) }, lookOf(e, dressed(e))), f: sitOf(e) }, k = JSON.stringify(q); if(posed[k]) return posed[k]; sitting[k] = q;
  if(!sitLater) sitLater = setTimeout(function more(){ sitLater = 0; if(GAME.on()) return void (sitLater = setTimeout(more, 3000)); var ks = Object.keys(sitting).slice(0, 12), got, q_ = Object.assign({}, sitting); try { got = sit(ks.map(function(k){ return sitting[k]; })); } catch(x){ console.warn('portrait', x); got = []; } ks.forEach(function(k, i){ delete sitting[k]; if(got[i]) posed[k] = got[i]; else if(tries[k] = (tries[k] || 0) + 1, tries[k] < 20) sitting[k] = q_[k]; }); if(Object.keys(sitting).length) sitLater = setTimeout(more, got.length ? 60 : 500); if(got.length) faces(); }, 40);
  return soon(e);
}
// Until it is drawn, only the colour that will be behind them.
var tries = {}, noCampus = false;
function soon(e){ return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"><path fill="' + mix(hex6(dressed(e).shirt), '#ffffff', .58) + '" d="M0 0h1v1H0z"/></svg>'); }
function drawn_(src){ return src.slice(0, 15) !== 'data:image/svg+'; }
function blockFace(e){
  var c = lookOf(e, dressed(e)), key = JSON.stringify(c); if(drawn[key]) return drawn[key]; var o = document.createElement('canvas'), g = o.getContext('2d'), u = 8, b = function(col, x, y, w, h){ g.fillStyle = col; g.fillRect(x * u, y * u, w * u, h * u); }, own = c.cut !== 'none', cloth = /cap|turban|scarf/.test(c.cut), top = cloth ? c.trim : c.hair;
  o.width = o.height = 16 * u; b(c.top, 0, 0, 16, 16); b(c.skin, 2, 3, 12, 12); if(own) b(top, 2, 1, 12, 4); if(/long|wolf|scarf/.test(c.cut)){ b(top, 1, 3, 2, 12); b(top, 13, 3, 2, 12); } if(/side|wolf/.test(c.cut)) b(top, 3, 5, 5, 1); if(c.cut === 'wolf') b(top, 10, 5, 3, 1); if(/curly|spike/.test(c.cut)) [2, 5, 8, 11].forEach(function(x){ b(top, x, 0, 2, 1); }); if(c.cut === 'cap') b(top, 1, 5, 14, 1); if(c.cut === 'turban') b(top, 1, 1, 14, 4); if(c.cut === 'bun') b(top, 6, 0, 4, 1);
  b('#ffffff', 4, 8, 3, 2); b('#ffffff', 9, 8, 3, 2); b('#1c1b3a', 5, 8, 2, 2); b('#1c1b3a', 9, 8, 2, 2); if(c.face === 'beard') b(c.hair, 2, 12, 12, 3); if(c.face === 'moustache') b(c.hair, 5, 11, 6, 1); b('#7a2a20', 6, 13, 4, 1);
  if(c.extra === 'glasses'){ b('#1c1b3a', 3, 7, 5, 1); b('#1c1b3a', 8, 7, 5, 1); b('#1c1b3a', 3, 10, 4, 1); b('#1c1b3a', 9, 10, 4, 1); } if(c.extra === 'shades'){ b('#1c1b3a', 3, 7, 4, 3); b('#1c1b3a', 9, 7, 4, 3); b('#1c1b3a', 7, 8, 2, 1); } if(c.extra === 'phones'){ b(c.trim, 0, 7, 2, 4); b(c.trim, 14, 7, 2, 4); }
  return drawn[key] = o.toDataURL();
}
function faceImg(e, big){ var p = photoOf(e), b = portrait(e); return '<img class="pfp' + (big ? ' big' : '') + '" alt="" referrerpolicy="no-referrer" src="' + esc(p || b) + '"' + (p ? ' data-else="' + b + '"' : '') + '>'; }
document.addEventListener('error', function(ev){ var i = ev.target; if(i && i.dataset && i.dataset.else){ i.src = i.dataset.else; delete i.dataset.else; } }, true);   // the photo is gone, or there is no connection
// Your own picture opens the photo part of the maker; the rest of your character has a button.
function faceBtn(){ var f = faceImg(myId(), true); return map3 ? '<button class="retake" data-act="face" aria-label="Change your photo" title="Change your photo">' + f + '<i>Edit</i></button>' : f; }
function faces(){ if(openId === 'person' || openId === 'squads' || openId === 'settings' || openId === 'news' || openId === 'team') renderApp(); PHONE.push(); }
function wearMine(){ PHONE.dressed(); if(map3) map3.wear(myId() ? lookOf(myId(), dressed(myId())) : null); }
function hash_(key){ var h = 2166136261; String(key).split('').forEach(function(x){ h = Math.imul(h ^ x.charCodeAt(0), 16777619) >>> 0; }); return function(l){ h = Math.imul(h ^ h >>> 13, 16777619) >>> 0; return l[(h >>> 7) % l.length]; }; }
function fresh(key, her){ var p = hash_(key), at = p([0, 1, 2, 3, 4, 8]), d = [2, at, p([0, 1, 2]), 0, p([0, 0, 1, 3, 0]), p([0, 1, 2, 3, 4, 0]), 0, 0, 0, p([0, 1, 2, 3, 4]), p([0, 1, 2, 3]), p([0, 0, 1, 2, 3, 4])]; if(her) d[1] = p([5, 6, 7, 5, 6, 2]), d[5] = p([0, 1, 2, 3, 4, 5]), d[8] = p([0, 0, 2]); return d.map(function(v){ return v.toString(36); }).join(''); }
function wear(k, key, c){
  var v = k.split('').map(function(x){ return parseInt(x, 36); }), of = function(l, i){ return l[v[i]] == null ? l[0] : l[v[i]]; }, p = hash_(key + 'tall');
  return { skin: of(TONES, 0), cut: of(CUTS, 1), hair: of(HAIR, 2), face: of(FACES, 3), extra: of(EXTRAS, 4), wear: of(WEAR, 5), top: v[6] && CLOTH[v[6] - 1] || hex6(c.shirt), trim: v[7] && CLOTH[v[7] - 1] || hex6(c.cap), low: of(LOWS, 8), legs: of(LEGS, 9), shoe: of(SHOES, 10), bag: of(BAGS, 11), tall: p([.95, .98, 1, 1.02, 1.05]) };
}
function lookOf(e, c){ var k = e === myId() ? mySkin() : skins[e] && skins[e][0]; return wear(k && SKIN_OK.test(k) ? k : fresh(e, me && e === me.entry && hers()), e, c); }
var askingFor = {};
function needSkins(l){   // everyone about to stand on the grass: their own skins, if this device may ask
  if(!NATIVE.account()) return; l = l.filter(function(e){ return known(e) && e !== myId() && !askingFor[e] && !(skins[e] && skins[e].length > 3 && Date.now() - skins[e][1] < 864e5); }).slice(0, 40); if(!l.length) return; var got = 0;
  Promise.all(l.map(function(e){ askingFor[e] = 1; return NATIVE.skinOf(e).then(function(l){ got++; skins[e] = [SKIN_OK.test(l.k) ? l.k : '', Date.now(), l.p, l.f]; }).catch(function(){}); })).then(function(){ if(got){ store(SKINS, skins); dressStage(); faces(); } });
}
function hex6(c){ return /^#[0-9a-f]{6}$/i.test(c) ? c : '#5a6478'; }
// x, z: the middle of the spot, yaw: the side it is seen from.
var GRASS = { team: { x: 441.5, z: 96, yaw: 3.14 }, squads: { x: 442, z: 101.2, yaw: 5.6 }, exams: { x: 425, z: 94, yaw: .3 }, one: { x: 442, z: 101.2, yaw: 5.6 } }, shown = '', lastN = 0;
function aimSetup(ms){
  if(setup.hello || setup.q[setup.i] === 'skin'){ var s = setting(); if(s) aimStage(s, ms); return; }
  var id = setup.at, v = HOSTEL_VIEW[id], p = places[id], f = freeSpace(), o = v ? { x: (v[0] + 1100) / 6, z: (v[1] + 160) / 6, yaw: v[3] * Math.PI / 180, pitch: v[4] } : { x: p[1], z: p[2], yaw: facingDoor(p), pitch: .42 }, yaw = map3.cam.yaw;
  o.yaw = yaw + Math.atan2(Math.sin(o.yaw - yaw), Math.cos(o.yaw - yaw)); o.d = map3.fit(id === 'brahma' || id === 'chint' ? 36 : 44, 24, f); map3.look(o, { x: f.x, y: f.y }, ms);   // round the short way
}
function setting(){   // what stands on the grass for the open screen, or null
  var id = setup ? (setup.hello || setup.q[setup.i] === 'skin' ? 'one' : '') : openId === 'person' ? (D.roster[openArg.toUpperCase()] ? 'one' : '') : openId === 'settings' ? (myId() ? 'one' : '') : openId;
  if(!map3 || indoors || !Object.hasOwn(GRASS, id) || openId === 'team' && openArg) return null; var o = GRASS[id], r = [Math.cos(o.yaw), -Math.sin(o.yaw)], c = [Math.sin(o.yaw), Math.cos(o.yaw)], at = function(u, v){ return { x: o.x + r[0] * u + c[0] * v, z: o.z + r[1] * u + c[1] * v, a: o.yaw - u * .1 }; }, out = { key: id + (setup ? 'setup' : openId === 'person' ? openArg : ''), people: [], tags: {}, yaw: o.yaw, pitch: .13, h: .42, tall: 1.35 };
  var put = function(id, look, u, v, more, tag){ out.people.push(Object.assign({ id: id, look: look, wait: out.people.length * 70 }, at(u, v), more)); if(tag) out.tags[id] = tag; }, POSES = ['stand', 'hips', 'phone', 'stand', 'wave', 'hips', 'stand'];
  if(id === 'one'){
    var e = setup || openId === 'settings' ? (myId() || 'guest') : openArg.toUpperCase(), cs = e !== 'guest' ? dressed(e) : { shirt: '#ffcf1a', cap: '#ea3f2e' }, who = setup || !D.roster[e] ? null : personCard(e); out.jump = !!setup && setup.n !== lastN; lastN = setup ? setup.n : 0;
    put(e, setup && setup.k ? wear(setup.k, e, cs) : lookOf(e, cs), 0, 0, setup && setup.tab === PARTS.length - 1 && !setup.hello ? (function(q){ return { pose: 'stand', arms: q.arms, turn: q.turn, head: q.head, mood: q.mood }; })(sitFor(null, setup.f)) : { pose: setup && !setup.hello ? 'stand' : 'wave' }, who && { text: me && e === me.entry ? aka() : callName(D.roster[e].name), sub: who.bubble, on: true }); out.wide = setup ? 1.25 : 1.6; out.tall = setup ? .82 : 1.15; out.h = setup ? .3 : .36; out.pitch = .08; if(who) needSkins([e]);
  } else if(id === 'team'){
    var l = crew(), n = Math.ceil(l.length / 2); l.forEach(function(p, i){ var on = i === mate, b = i >= n, m = b ? l.length - n : n, j = b ? i - n : i, u = (j - (m - 1) / 2) * .62;
      put(p.face, lookOf(p.face, p), on ? 0 : u, on ? .95 : (b ? -.62 : 0) - u * u * .06, { pick: on, pose: POSES[i * 3 % 7] === 'wave' ? 'stand' : POSES[i * 3 % 7] }, { text: p.first, on: on, mate: i }); }); out.wide = Math.max(3.1, n * .62 + .5); needSkins(l.concat(dataCrew()).map(function(p){ return p.face; }));
  } else if(id === 'squads'){
    var g = squad(), names = g ? S.groupShortNames(g.members) : {}, q = g && g.members.length ? squadNow(g) : [], busy = q.filter(function(x){ return x.on; }), free = q.filter(function(x){ return !x.on; }), both = busy.length && free.length, row = function(list, v, desk){ var w = both || desk ? .82 : .66; list.forEach(function(x, i){ var per = 6, line = Math.floor(i / per), m = Math.min(per, list.length - line * per), u = (i % per - (m - 1) / 2) * w + (desk && both && (m - Math.min(per, free.length)) % 2 === 0 ? w / 2 : 0); out.wide = Math.max(out.wide || 2.6, m * w + .5); put(x.s.entry, lookOf(x.s.entry, dressed(x.s.entry)), u, v - line * (desk ? .95 : .6) - u * u * .04, { pose: desk ? 'desk' : POSES[(i + 4) % 7] }, { text: names[x.s.entry], sub: desk ? codeOf(x.on) : '', on: !desk, e: x.s.entry }); }); };
    if(!q.length){ if(!me) return null; put(me.entry, lookOf(me.entry, dressed(me.entry)), 0, .2, { pose: 'wave' }, { text: 'You', on: true, e: me.entry }); out.wide = 2.6; }
    else { row(free, both ? .5 : .35, false); row(busy, both ? -.95 : 0, true); if(both){ out.tall = 1.75; out.pitch = .24; } needSkins(g.members); }
  } else {
    var R = road(); if(!R.all.length) return null; var STEP = 2.15, i0 = Math.max(0, R.at - 4), X = function(i){ return o.x + 3 + (i - i0) * STEP; }, i1 = Math.min(R.all.length, R.at + 6); out.keeps = []; out.path = [];
    for(var i = i0; i < i1; i++){ var k = R.all[i]; out.keeps.push({ kind: k.kind, x: X(i) + (i >= R.at ? 1.25 : 0), z: o.z - .75, a: .28, done: k.done, id: 'x' + i, tag: { text: k.day, sub: k.name, done: k.done } }); }
    var hx = X(R.at) - .55, end = R.at === R.all.length; for(var x = X(i0) - 1.2; x < X(i1) + 1.4; x += .52) out.path.push([x, o.z + .1, .4, .34]);
    if(me) out.people.push({ id: me.entry, look: lookOf(me.entry, dressed(me.entry)), x: hx, z: o.z + .1, a: .75, from: calm ? null : [hx - 2.6, o.z + .1], ms: 2300, pose: end ? 'wave' : 'stand', pick: end }); out.tags[me ? me.entry : ''] = { text: R.say, on: true };
    o = Object.assign({}, o, { x: end ? hx - .9 : hx + 1.15, z: o.z - .2 }); out.wide = 4.3; out.tall = 1.9; out.h = .55; out.pitch = .15; out.yaw = .3;
  }
  out.x = o.x; out.z = o.z; return out;
}
function aimStage(s, ms){ var f = freeSpace(), d = map3.fit(s.wide, s.tall, f); s.d = d; map3.look({ x: s.x, z: s.z, h: s.h, d: d, yaw: s.yaw, pitch: s.pitch }, { x: f.x, y: f.y }, ms); }
// Called whenever the page is drawn again: only a real change moves anyone.
function dressStage(){
  if(!map3) return; var s = setting(), key = s ? JSON.stringify([s.key, setup && setup.n, s.people.map(function(p){ return [p.id, p.x, p.z, p.pick, p.pose, p.arms, p.turn, p.head, p.mood, p.look]; }), (s.keeps || []).map(function(k){ return [k.id, k.done]; })]) : ''; document.documentElement.classList.toggle('on-stage', (Object.hasOwn(GRASS, openId || '') || openId === 'person' || openId === 'settings' && !!me) && !(openId === 'team' && openArg)); $('crew').hidden = !s;
  if(key === shown){ if(s) tagStage(s); return; } shown = key; map3.rest(!!openId && !s && !setup); if(!s) return void map3.stage(null); var f = freeSpace(); s.d = map3.fit(s.wide, s.tall, f); map3.stage(s); tagStage(s); if(!$('names').hidden) showNames();
}
var tagEls = {};
function tagStage(s){
  var box = $('crew'), all = Object.assign({}, s.tags); (s.keeps || []).forEach(function(k){ all[k.id] = Object.assign({ x: k.x, z: k.z, y: k.kind === 'castle' ? 2.25 : k.kind === 'tower' ? 1.95 : 1.05 }, k.tag); }); box.textContent = ''; tagEls = {};
  Object.keys(all).forEach(function(id){ var t = all[id], el = document.createElement('span'), b = document.createElement('b'); b.textContent = t.text; el.appendChild(b); if(t.sub){ b = document.createElement('small'); b.textContent = t.sub; el.appendChild(b); } el.className = (t.on ? 'on' : '') + (t.done ? ' done' : ''); box.appendChild(el); tagEls[id] = Object.assign({ el: el, w: el.offsetWidth, h: el.offsetHeight }, t); });
}
// In the team only whoever has come forward is named: with room for some names and not others, it looked like a choice.
function drawTags(){
  if($('crew').hidden) return; var heads = {}, used = [], f = freeSpace(), top = (1 - f.y) / 2 * innerHeight - f.h / 2; map3.heads().forEach(function(q){ heads[q.id] = q; });
  Object.keys(tagEls).sort(function(a, b){ return !!tagEls[b].on - !!tagEls[a].on; }).forEach(function(id){
    var t = tagEls[id], p = t.x != null ? map3.project(t.x, t.y, t.z) : heads[id] && heads[id].top, q = p && [p.x - t.w / 2, Math.max(top + 4, p.y - t.h - 5), p.x + t.w / 2, 0]; if(q) q[3] = q[1] + t.h;
    var ok = q && f.h > 90 && p.y < top + f.h && (t.mate == null || t.on) && p.x > (f.x + 1) / 2 * innerWidth - f.w / 2 && p.x < (f.x + 1) / 2 * innerWidth + f.w / 2 && !used.some(function(u){ return u[0] < q[2] + 2 && u[2] > q[0] - 2 && u[1] < q[3] + 1 && u[3] > q[1] - 1; });
    if(ok) used.push(q); t.el.style.visibility = ok ? '' : 'hidden'; if(ok) t.el.style.transform = 'translate(' + q[0].toFixed(1) + 'px,' + q[1].toFixed(1) + 'px)'; });
}
function whoAt(x, y){ var best = null, bd = 1e9; if($('crew').hidden) return null; map3.heads().forEach(function(q){ if(!q.top || !q.foot) return; var h = q.foot.y - q.top.y, w = Math.max(16, h * .3), d = Math.abs(x - q.top.x); if(d < w && y > q.top.y - 26 && y < q.foot.y + 8 && d - q.foot.y * .2 < bd){ bd = d - q.foot.y * .2; best = q.id; } }); return best; }
function deedsIn(){ var d = $('appBody').querySelector('.deeds'); if(d) d.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); }
function touchStage(x, y){ var id = whoAt(x, y), t = id && tagEls[id]; if(!t) return; if(t.mate != null){ mate = mate === t.mate ? -1 : t.mate; renderAll(); deedsIn(); } else if(t.e) location.hash = 'person/' + t.e; }
function teamIn(){
  teamSay = 'Signing in\u2026'; renderAll();
  NATIVE.team(true).then(function(){ location.hash = 'timetable'; location.reload(); }, function(e){ console.warn('team', e.code || e); teamSay = e.code === 'permission-denied' ? 'This account isn\'t on the team list. If you are on the team, ask Yatharth to add you.' : e.code === 'nothing' ? 'There is nothing here for the team right now.' : e.code === 'not-institute' ? 'That isn\'t an institute account.' : /popup|cancelled/.test(e.code) ? '' : 'Couldn\'t load it. Check your connection and try again.'; renderAll(); });
}
// The draft's clashes: the ones that touch you first.
function clashesOf(s){ var k = s ? s.academicGroup + ' ' + s.branch : ''; return D.draft ? D.draft.clashes.filter(function(c){ return c.who.indexOf(k) >= 0; }) : []; }
function draftHtml(){
  if(!D.draft) return '<p>' + NO_TT + '</p>'; var d = D.draft, li = function(l){ return '<ul class="bad-list">' + l.map(function(x){ return '<li>' + x + '</li>'; }).join('') + '</ul>'; }, mine_ = clashesOf(me), of = function(c){ return esc(c.text) + ' <small>' + esc(c.who.join(', ')) + '</small>'; }, ours = d.rooms.filter(function(r){ return r.ours; }), rest = d.rooms.filter(function(r){ return !r.ours; });
  return '<p>' + esc(d.lead) + ' Found by checking every student and every room in it.</p>' +
    (me ? '<h2>Yours</h2>' + (mine_.length || d.noLab.indexOf(me.entry) >= 0 ? li(mine_.map(of).concat(d.noLab.indexOf(me.entry) >= 0 ? ['No CY101 lab lists your entry number'] : [])) : '<p>Nothing of yours clashes.</p>') : '') +
    '<h2>Two classes at once, 2026 batch</h2>' + (d.clashes.length ? li(d.clashes.map(of)) : '<p>None. Nobody has two classes at the same time.</p>') + '<h2>Left out of the CY101 labs</h2><p>' + d.noLab.map(function(e){ return person(e); }).join(', ') + '</p>' +
    '<h2>One room, two classes: ours</h2>' + li(ours.map(function(r){ return esc(r.text); })) + '<h2>Also unclear</h2>' + li(d.notes.map(esc)) + '<details class="more"><summary>One room, two classes: other batches (' + rest.length + ')</summary>' + li(rest.map(function(r){ return esc(r.text); })) + '</details>';
}
function draftNote(s){ if(!D.draft) return ''; var n = clashesOf(s).length; return '<div class="notice"><b>' + esc(D.draft.title) + '</b><p>' + esc(D.draft.lead) + ' ' + (n ? (s === me ? 'You have ' : 'It has ') + n + (n === 1 ? ' clash' : ' clashes') + ' in it. ' : '') + '<a href="#team/draft">What to check in it</a></p></div>'; }

/* ================= squads ================= */
var sq = { id: null, make: false, edit: false };
/* A squad belongs to whoever made it, and everyone in it has it on their devices too (Piyush Tiwari's idea): /sharedSquads/{id} = { name, members, by, t }.
   Its maker adds and removes people or deletes it, and anyone else in it can leave. Here such a squad has sh: true and by.
   Squads made before that were promised to stay private, so they stay so until their owner shares them. They follow their owner's account in
   /squads/{entry} = { s: [squads, deleted ones] as text, t }, which nobody else can read. Each carries when it last changed (at), and a deleted one is
   remembered by id, so whichever device spoke last about a squad decides, and one changed offline is not lost. */
var SQ_AT = 'thirtyatrpr_squads', sqAt = load(SQ_AT, null) || {}, sqEdits = 0, sqWait = 0, sqBusy = false;   // { e: whose squads are here, gone: { id: when }, out: { id: 'drop' | 'leave' } still to be told, up: all saved, at: when looked }
function ownSquad(g){ return !g.sh || !!me && g.by === me.entry; }
function newSquad(name, members, away){   // away: the private one it takes the place of
  var g = { id: 'g' + Date.now().toString(36) + (Math.random().toString(36) + '00000000').slice(2, 10), name: name.slice(0, 30), members: members, sh: true, by: me.entry }; sq.id = g.id; sq.make = sq.edit = false;
  saveSquads(S.loadGroups().filter(function(x){ return x.id !== away; }).concat([g])); return g;
}
function saveSquads(l){
  var old = {}, now = Date.now(); S.loadGroups().forEach(function(g){ old[g.id] = g; }); sqAt.gone = sqAt.gone || {}; sqAt.out = sqAt.out || {};
  l.forEach(function(g){ var o = old[g.id]; delete old[g.id]; if(o && o.name === g.name && o.members.join() === g.members.join()) return; if(g.sh) g.dirty = true; else g.at = now; });
  Object.keys(old).forEach(function(id){ if(old[id].sh) sqAt.out[id] = ownSquad(old[id]) ? 'drop' : 'leave'; else sqAt.gone[id] = now; });
  S.saveGroups(l); sqAt.up = false; sqEdits++; store(SQ_AT, sqAt); clearTimeout(sqWait); sqWait = setTimeout(syncSquads, 1200);
}
function joinSquads(a, b){   // the private ones. Each: [squads, { deleted id: when }]
  var gone = {}, by = {}, out = {}; [a, b].forEach(function(x){ Object.keys(x[1] || {}).forEach(function(id){ gone[id] = Math.max(gone[id] || 0, +x[1][id] || 0); }); });
  [a, b].forEach(function(x){ (x[0] || []).forEach(function(g){ if(g && g.id && Array.isArray(g.members) && (!by[g.id] || (g.at || 0) > (by[g.id].at || 0))) by[g.id] = g; }); });
  Object.keys(gone).sort().forEach(function(id){ if(by[id] && (by[id].at || 0) > gone[id]) return; delete by[id]; if(Date.now() - gone[id] < 3e10) out[id] = gone[id]; });
  return [Object.keys(by).sort().map(function(id){ var g = by[id]; return { id: g.id, name: String(g.name), members: g.members, at: g.at || 0 }; }), out];
}
// now: the squads are open, so look again even if it was looked a little while ago.
function syncSquads(now){
  var e = me && me.entry, n = sqEdits; if(!e || sqBusy || PHONE.planning || sqAt.e !== e || NATIVE.account() !== e || sqAt.up && Date.now() - (sqAt.at || 0) < (now === true ? 1e3 : 3e5)) return; sqBusy = true;
  var here = function(){ if(!me || me.entry !== e) throw { code: 'someone-else' }; }, mine = function(sh){ return S.loadGroups().filter(function(g){ return !!g.sh === sh; }); };
  var put = function(l){ if(JSON.stringify(l) === JSON.stringify(S.loadGroups())) return; S.saveGroups(l); if(started) renderAll(); };
  // What was changed here goes first. A refusal means it is no longer ours to change, so what is online wins.
  var tell = function(p){ return p.catch(function(x){ if(x.code !== 'permission-denied' && x.code !== 'not-found') throw x; }); };
  NATIVE.squadsOf(e).then(function(raw){
    here(); var there = [[], {}]; try { there = JSON.parse(raw) || there; } catch(x){}
    var all = joinSquads([mine(false), sqAt.gone], there), text = JSON.stringify(all); sqAt.gone = all[1]; store(SQ_AT, sqAt); put(all[0].concat(mine(true)));
    if(text !== raw && (raw || all[0].length || Object.keys(all[1]).length)) return NATIVE.setSquads(e, text);
  }).then(function(){
    here(); var out = Object.assign({}, sqAt.out);
    return Promise.all(mine(true).filter(function(g){ return g.dirty && g.by === e; }).map(function(g){ return tell(NATIVE.putSquad(g.id, { name: g.name, members: g.members, by: e })); }).concat(Object.keys(out).map(function(id){ return tell(out[id] === 'drop' ? NATIVE.dropSquad(id) : NATIVE.leaveSquad(id, e)).then(function(){ if(sqAt.out) delete sqAt.out[id]; }); })));
  }).then(function(){ here(); return NATIVE.squadsWith(e); }).then(function(l){
    here(); sqBusy = false; store(SQ_AT, sqAt); if(n !== sqEdits) return void (sqWait = setTimeout(syncSquads, 1200));   // changed meanwhile: once more
    sqAt.up = true; sqAt.at = Date.now(); store(SQ_AT, sqAt);
    put(mine(false).concat(l.sort(function(a, b){ return a.id < b.id ? -1 : 1; }).map(function(g){ return { id: g.id, name: g.name, members: g.members, sh: true, by: g.by }; })));
  }).catch(function(x){ sqBusy = false; console.warn('squads', x.code || x); });
}
// Somebody else used this device before: their squads are put aside for them.
function mySquads(){
  if(!me || sqAt.e === me.entry) return; var k; if(sqAt.e){ store(SQ_AT + '_' + sqAt.e, { l: S.loadGroups(), s: sqAt }); k = load(SQ_AT + '_' + me.entry, null); S.saveGroups(k ? k.l : []); sqAt = k ? k.s : {}; }
  sqAt.e = me.entry; sqAt.up = false; sq.id = null; store(SQ_AT, sqAt);
}
function squad(){ var g = S.loadGroups(); return g.filter(function(x){ return x.id === sq.id; })[0] || g[0] || null; }
function editSquad(id, fn){ var g = S.loadGroups(); g.forEach(function(x){ if(x.id === id) fn(x); }); saveSquads(g); }
function codeOf(i){ return String(i.code || i.subject || i.title).split(/-| \u2014 /)[0]; }
// One board: the time on top with its slider, and under it everybody's day in the same scale. The words follow the slider (squadTick).
function squadBody(){
  var all = S.loadGroups(), g = sq.make ? null : squad(), few = g && g.members.length < 2, h = '<div class="sqs"><div class="chips">' + all.map(function(x){ return '<button class="chip" data-sq="' + esc(x.id) + '" aria-pressed="' + !!(g && g.id === x.id) + '">' + esc(x.name) + ' <small>' + x.members.length + '</small></button>'; }).join('') + (all.length ? '<button class="chip" data-act="newsquad" aria-pressed="' + sq.make + '">+ New</button>' : '') + '</div>' + (g && !few ? '<button class="btn" data-act="sqedit">' + (sq.edit ? 'Done' : 'Edit') + '</button>' : '') + '</div>';
  if(sq.make || !g) return h + (all.length ? '' : '<p>A squad is a group of friends whose timetables you see together. Everyone you add has the squad too.</p>') + '<form class="login" id="squadForm"><input class="input" id="squadName" maxlength="30" autocomplete="off" placeholder="Squad name" aria-label="Squad name"><button class="btn">Create</button></form>';
  var P = squadPlan(g), tl = P.tl, at = function(t){ return (Math.max(0, Math.min(1, (t - FROM) / (TO - FROM))) * 100).toFixed(2); }, band = function(a, b, c){ return '<i style="left:' + at(a) + '%;width:' + (at(b) - at(a)).toFixed(2) + '%' + (c ? ';--c:' + c : '') + '"></i>'; };
  var own = ownSquad(g);
  if(sq.edit || few) h += (own ? '<input class="input" id="sqAdd" type="search" autocomplete="off" placeholder="Add someone by name or entry number" aria-label="Add someone by name or entry number"><div id="sqRes"></div>' : '') +
    '<div class="crew">' + P.people.map(function(p){ var s = D.roster[p.e], made = g.sh && p.e === g.by; return '<div>' + faceImg(p.e) + '<a href="#person/' + p.e + '"><b>' + esc(s ? nameOf(s) : p.name) + '</b><small>' + (made ? 'Made this squad' : s ? esc(s.branch + (s.academicGroup ? ', ' + s.academicGroup : '')) : p.e) + '</small></a>' + (own && !made ? '<button class="btn" data-kick="' + p.e + '" aria-label="Remove ' + esc(p.name) + '">Remove</button>' : '') + '</div>'; }).join('') + '</div>';
  if(sq.edit) return h + (own && !g.sh ? '<div class="sharebox"><h2>Only you see this squad</h2><p>Share it, and everyone in it has it too.</p><button class="btn go" data-act="sqshare">Share with them</button></div>' : own ? '' : '<p class="quiet">Only ' + esc(madeBy(g)) + ' can add or remove people.</p>') + delSquad();
  h += dayBar(); if(!TT) return h + '<p>' + NO_TT + ' The squad\'s day shows here once it is.</p>' + (few ? delSquad() : ''); if(!tl) return h + waiting(); if(!g.members.length) return h + '<p>Add people to see the squad\'s day.</p>' + delSquad();
  return h + '<section class="board" data-n="' + P.n + '"><div class="sqhead"><h2 id="sqT"></h2><b id="sqN"></b><button class="btn" data-act="sqnow" id="sqNow" hidden>Now</button></div><div id="sqAll"></div>' +
    '<div class="day"><div class="track free">' + (g.members.length > 1 ? tl.together.map(function(w){ return band(w[0], w[1]); }).join('') : '') + '</div><span class="thumb" id="sqThumb"></span><input type="range" id="sqScrub" step="5" min="' + FROM + '" max="' + TO + '" aria-label="Time of day"></div>' +
    '<div class="hrs" aria-hidden="true">' + [9, 12, 15, 18, 21].map(function(x){ return '<span style="left:' + at(x * 60) + '%">' + T(x * 60).replace(':00', '') + '</span>'; }).join('') + '</div>' +
    P.people.map(function(p){ return '<div class="mate">' + faceImg(p.e) + '<div>' + person(p.e, p.name) + '<small></small></div><em></em><div class="bar">' + p.busy.map(function(b){ return band(b.s, b.e, b.color); }).join('') + '<u></u></div></div>'; }).join('') + '</section>' +
    tl.untimed.map(function(r){ return '<p class="quiet">' + esc(r.title) + ' has no time yet' + (r.who.length < g.members.length ? ' (' + r.who.map(function(e){ return esc(S.groupShortNames(g.members)[e]); }).join(', ') + ')' : '') + '</p>'; }).join('') + tl.notes.map(function(n){ return '<p class="quiet">' + esc(n) + '</p>'; }).join('') + (few ? delSquad() : '');
}
// What somebody is doing at a time, in one line.
function mateSays(p, t){
  var on = busyAt(p, t), next = p.busy.filter(function(b){ return b.s > t; }).sort(function(a, b){ return a.s - b.s; })[0];
  return on ? (/\b(exam|quiz)\b/i.test(on.title) ? 'Exam till ' : /\blab\b/i.test(on.title) ? 'Lab till ' : /\btut(orial)?\b/i.test(on.title) ? 'Tutorial till ' : 'Till ') + T(on.e) + (on.venue ? ', ' + (/^https?:/i.test(on.venue) ? 'online' : on.venue) : '') : next ? 'Till ' + T(next.s) + ', then ' + codeOf(next) : p.busy.length ? 'Nothing after this' : 'Nothing all day';
}
function allFree(l, t){   // [what to say, the time to go to]
  var on = l.filter(function(w){ return t >= w[0] && w[1] - t > 10; })[0], next = l.filter(function(w){ return w[0] > t; })[0];
  return on ? ['Everyone is free till ' + T(on[1])] : next ? ['Everyone is free ' + T(next[0]) + ' to ' + T(next[1]), next[0]] : [l.length ? 'No more time today when everyone is free' : 'No half hour today when everyone is free'];
}
var satAt = '';
function squadTick(){
  var el = $('sqT'), g = squad(); if(openId !== 'squads' || !el || !g) return; var t = nowT(), P = squadPlan(g), x = Math.max(0, Math.min(1, (t - FROM) / (TO - FROM))) * 100, n = 0; if(!P.tl || +el.closest('.board').dataset.n !== P.n) return;   // another day's rows are still on screen
  $('appBody').querySelectorAll('.mate').forEach(function(m, i){ var p = P.people[i], on = p && busyAt(p, t), em = m.querySelector('em'); if(!p) return; if(!on) n++; m.classList.toggle('on', !!on); em.textContent = on ? codeOf(on) : 'Free'; em.style.setProperty('--c', on ? on.color : ''); m.querySelector('small').textContent = mateSays(p, t); m.querySelector('u').style.left = x + '%';
    m.querySelectorAll('.bar i').forEach(function(b, j){ var q = p.busy[j]; b.className = t >= q.e ? 'past' : t >= q.s ? 'on' : ''; }); });
  el.textContent = isLive() ? 'Right now' : T(t); $('sqN').textContent = P.people.length > 1 ? n === P.people.length ? 'All free' : (n || 'None') + ' of ' + P.people.length + ' free' : ''; $('sqNow').hidden = view.t == null || view.iso !== E.todayISO();
  var a = P.people.length > 1 ? allFree(P.tl.together, t) : ['']; setHtml($('sqAll'), a[1] != null ? '<button class="chip" data-sqgo="' + a[1] + '">' + a[0] + '</button>' : a[0] ? '<p>' + a[0] + '</p>' : '');
  var s = $('sqScrub'); if(!glide) s.value = t; s.setAttribute('aria-valuetext', T(t)); $('sqThumb').style.left = (glide ? (glide.to - FROM) / (TO - FROM) * 100 : x) + '%'; setHtml($('sqThumb'), ICONS(lit && lit.up ? 'sun' : 'moon'));
  var k = P.k + P.people.map(function(p){ return busyAt(p, t) ? 1 : 0; }).join(''); if(k !== satAt){ satAt = k; dressStage(); }
}
function delSquad(){ return '<div class="acts squadend"><button class="btn red" data-act="delsquad">' + (ownSquad(squad()) ? 'Delete this squad' : 'Leave this squad') + '</button></div>'; }
function madeBy(g){ var by = D.roster[g.by]; return ownSquad(g) ? '' : by ? nameOf(by) : g.by; }
function addList(q, skip, attr){ return q.trim() ? S.searchRoster(q).filter(function(s){ return skip.indexOf(s.entry) === -1; }).slice(0, 6).map(function(s){ return '<button class="hit" ' + attr + '="' + s.entry + '"><span>' + esc(nameOf(s)) + '<small>' + s.entry + '</small></span></button>'; }).join('') || '<p class="quiet">Nobody by that name.</p>' : ''; }

/* ================= self-study halls, above the free rooms while the college keeps some open ================= */
var hallOpen = -1;
function hallsOpen(){ return S.selfStudyIsActive() ? D.selfStudy.rooms.filter(function(r){ return S.roomStatusNow(r).open; }).length : 0; }
function hallsHtml(){
  if(!S.selfStudyIsActive()) return '';
  var today = E.todayISO();
  return '<h2>Halls open for self-study</h2><p class="quiet">Until ' + shortDay(D.selfStudy.validTo) + '. A class booked in the hall comes first.</p>' + D.selfStudy.rooms.map(function(r, i){
    var st = S.roomStatusNow(r), week = '';
    if(hallOpen === i) for(var k = 0; k < 7; k++){ var d = E.addDaysISO(today, k), g = S.dayWindowSegments(r, d); week += '<div class="hall-day"><b>' + (k ? shortDay(d) : 'Today') + '</b>' + S.timelineBarHtml(g, { mini: true, showNow: !k }) + '<small>' + S.formatDaySegments(g) + '</small></div>'; }
    return '<button class="hall" data-hall="' + i + '" aria-expanded="' + (hallOpen === i) + '"><b>' + esc(r.name) + '</b><span class="' + (st.open ? 'ok' : '') + '">' + (st.open ? 'Open' : 'Closed') + (st.changeAt ? (st.open ? ' till ' : ', opens ') + st.changeAt : '') + '</span>' + S.timelineBarHtml(S.dayWindowSegments(r, today), { showNow: true }) + '</button>' + week; }).join('') + '<h2>Free rooms</h2>';
}

/* ================= resources ================= */
var draft = noDraft(), resQ = '', resErr = '';
function noDraft(){ return { title: '', url: '', course: '', note: '', credit: [] }; }
function kindOf(u){ return /\/folders\//.test(u) ? ['Folder', '#ffd21f'] : /\/document\//.test(u) ? ['Doc', '#9fdcff'] : /\/spreadsheets\//.test(u) ? ['Sheet', '#a5d487'] : /\/presentation\//.test(u) ? ['Slides', '#ffb56b'] : /\/forms\//.test(u) ? ['Form', '#d9b8f5'] : ['File', '#ffb0cf']; }
function courseTitle(c){ var n = E.courseName(c); return n && n !== c ? n : ''; }
function resRow(x, course){
  var k = kindOf(x.url), mine = myLink(x);
  return '<div class="res"><a href="' + esc(x.url) + '" target="_blank" rel="noopener noreferrer"><i style="--c:' + k[1] + '">' + k[0] + '</i><span><b>' + esc(x.title) + '</b>' + (x.note ? '<span>' + esc(x.note) + '</span>' : '') + '</span></a>' + (mine ? '<button class="icon-btn" data-unshare="' + esc(x.id) + '" aria-label="Remove ' + esc(x.title) + '" title="Remove">&times;</button>' : '') +
    '<p class="from">' + (course && x.course ? esc(x.course) + '. ' : '') + 'Added by ' + oneOf(x.createdBy) + (whenAdded(x) ? ', ' + whenAdded(x) : '') + (x.credit.length ? '<br>Credit to ' + x.credit.map(oneOf).join(', ').replace(/, (?=<a[^>]*>[^<]*<\/a>$)/, ' and ') : '') + '</p></div>';
}
function myLink(x){ var r = NATIVE.res; return r.role === 'creator' || !!r.user && x.createdBy === r.user; }
function whenAdded(x){ return x.createdAt && x.createdAt.toDate ? x.createdAt.toDate().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }).replace(' ', '\u00a0') : ''; }
function oneOf(e){ return D.roster[e] ? '<a href="#person/' + e + '" title="' + e + '">' + esc(nameOf(D.roster[e])) + '</a>' : esc(e); }
// #resources is the shelf, #resources/MA101 one course, #resources/share the form.
function resBody(){
  var r = NATIVE.res, at = openArg;
  if(!r.list) return '<p>' + (r.fail ? 'Couldn\'t load the links. Check your connection and open this again.' : 'Loading the shared links\u2026') + '</p>';
  if(at === 'share') return resShare(r);
  if(at){
    var c = at === 'general' ? '' : at, l = r.list.filter(function(x){ return (x.course || '') === c; });
    return '<div class="course-top" style="--c:' + (c ? E.subjectColor(c) : '#c9d0e4') + '"><b>' + esc(c || 'General') + '</b><span>' + esc(c ? courseTitle(c) : 'Things that fit no single course') + '</span></div>' +
      (l.map(function(x){ return resRow(x); }).join('') || '<p>Nothing has been shared for ' + esc(c || 'this shelf') + ' yet.</p>') + '<div class="acts"><button class="btn go" data-share="' + esc(c) + '">Add a link here</button></div>';
  }
  return '<div class="shelf-top"><input class="input" id="resQ" type="search" autocomplete="off" placeholder="Search notes" aria-label="Search notes and papers" value="' + esc(resQ) + '"><button class="btn go" data-share="">Share</button></div><div id="resList">' + resList() + '</div>';
}
function resList(){
  var r = NATIVE.res, q = resQ.toLowerCase().trim().split(/\s+/).filter(Boolean), n = {};
  if(q.length) return r.list.filter(function(x){ var hay = (x.title + ' ' + x.course + ' ' + courseTitle(x.course) + ' ' + x.note + ' ' + [x.createdBy].concat(x.credit).map(function(e){ return D.roster[e] ? nameOf(D.roster[e]) + ' ' + e : e; }).join(' ')).toLowerCase(); return q.every(function(w){ return hay.indexOf(w) !== -1; }); }).map(function(x){ return resRow(x, true); }).join('') || '<p>No link matches that.</p>';
  r.list.forEach(function(x){ n[x.course || ''] = (n[x.course || ''] || 0) + 1; });
  var codes = courseList().map(function(c){ return c.code; }); Object.keys(n).forEach(function(c){ if(c && codes.indexOf(c) === -1) codes.push(c); });
  var mine = {}; if(me && TT) for(var i = 0; i < 7; i++) E.studentDay(me, E.addDaysISO(D.calendar.classesStart, i)).items.forEach(function(x){ if(x.subject) mine[E.baseCode(x.subject)] = 1; });   // your own courses come first
  codes.sort(function(a, b){ return !n[a] - !n[b] || !mine[a] - !mine[b] || (a < b ? -1 : 1); }); codes.push('');
  return (r.list.length ? '<h2>Latest</h2>' + r.list.slice(0, 3).map(function(x){ return resRow(x, true); }).join('') + '<h2>By course</h2>' : '') + '<div class="shelf">' + codes.map(function(c){
    return '<a class="book' + (n[c] ? '' : ' empty') + '" href="#resources/' + encodeURIComponent(c || 'general') + '" style="--c:' + (c ? E.subjectColor(c) : '#c9d0e4') + '"><b>' + esc(c || 'General') + '</b><span>' + esc(c ? courseTitle(c) : 'Everything else') + '</span><small>' + (n[c] ? n[c] + (n[c] === 1 ? ' link' : ' links') : 'Nothing yet') + '</small></a>'; }).join('') + '</div>';
}
function resShare(r){
  var err = '<div class="err" role="alert">' + esc(resErr) + '</div>';
  if(!r.user || r.user === 'other') return '<h2>' + (r.user ? 'This account can\'t add links' : 'Sign in to share') + '</h2><p>Anyone at IIT Ropar can add links. ' + (r.user ? 'You are signed in with an account outside IIT Ropar.' : 'Use your IIT Ropar Google account.') + '</p><div class="acts"><button class="btn go" data-act="' + (r.user ? 'resout">Use another account' : 'resin">Sign in with Google') + '</button></div>' + err;
  return '<form id="resForm" class="stack"><label>Google Drive or Docs link<input class="input" type="url" inputmode="url" data-draft="url" maxlength="500" placeholder="https://drive.google.com/\u2026" value="' + esc(draft.url) + '"></label><label>What it is<input class="input" data-draft="title" maxlength="100" placeholder="MA101 tutorial solutions" value="' + esc(draft.title) + '"></label><label>Course<select class="input" data-draft="course"><option value="">General</option>' + courseList().map(function(c){ return '<option' + (draft.course === c.code ? ' selected' : '') + ' value="' + esc(c.code) + '">' + esc(c.code + (c.title ? ' ' + c.title : '')) + '</option>'; }).join('') + '</select></label><label>Note, if it needs one<input class="input" data-draft="note" maxlength="300" value="' + esc(draft.note) + '"></label></form><div class="stack credit"><label for="credAdd">Credit others who made it</label>' + (draft.credit.length ? '<div class="chips">' + draft.credit.map(function(e){ var n = esc(nameOf(D.roster[e])); return '<span class="member">' + n + ' <small>' + e + '</small><button data-uncredit="' + e + '" aria-label="Remove ' + n + '">&times;</button></span>'; }).join('') + '</div>' : '') +
    (draft.credit.length < 10 ? '<input class="input" id="credAdd" type="search" autocomplete="off" placeholder="Name or entry number"><div id="credRes"></div>' : '<p class="quiet">Ten people is the most one link can credit.</p>') +
    '<small>In Drive, set the link to "Anyone with the link", or people can\'t open it. Everyone sees that you added it.</small><div><button class="btn go" form="resForm">Share with everyone</button></div></div>' + err +
    '<p class="quiet credits">Signed in as ' + esc(r.user) + '. <button class="link" data-act="resout">Sign out</button></p>';
}
function oops(e){ var c = (e && e.code) || ''; resErr = /popup-closed|cancelled/.test(c) ? '' : /permission/.test(c) ? 'That account isn\'t allowed to do this.' : /popup-blocked/.test(c) ? 'The browser blocked the sign-in window. Allow pop-ups for this site and try again.' : (e && e.message) || 'That didn\'t work. Try again.'; tell(); }
function did(p){ resErr = ''; return p.then(tell, oops); }

/* ================= open now =================
   Gates and the gym on their own page, night food on its cards in Food. Their times change often, so each shows only once someone on the team has confirmed it; until then only the team sees it. */
var SPOTS = [
  { id: 'side', icon: 'gate', c: '#46558f', name: 'Side gates', sub: 'Satluj, Beas and Chenab', guess: '7:30 AM to 9:30 AM, 12:30 PM to 2:30 PM', said: 'As of October.' },
  { id: 'back', icon: 'gate', c: '#7d6a55', name: 'Back gates', sub: 'Satluj, Beas and Chenab', guess: '', said: 'They open around 6 PM. The closing time is needed.' },
  { id: 'gym', icon: 'gym', c: '#8a54d6', name: 'Gym', sub: 'In SAB', at: 'sab', guess: '6 AM to 7:30 AM, 7:30 AM to 8:30 AM girls, 8:30 AM to 10 AM, 6 PM to 9 PM', said: 'The trial timings of October. Check which slots are only for boys or girls, and add the girls\' evening one. Write boys or girls after a slot.' },
  { id: 'maggi', icon: 'mess', c: '#d8432f', name: 'Nescafe / Maggi Point', sub: '', at: 'maggi', food: true, guess: '', exam: '7 PM to 5 AM', said: 'The exam timings are from November. The usual ones are needed.' },
  { id: 'bake', icon: 'cup', c: '#b07a00', name: 'Bake-o-Mocha', sub: '', at: 'bake', food: true, guess: '', exam: '', said: 'In the November exams it closed at 4 AM, then 5 AM. The opening time and the usual timings are needed.' },
  { id: 'kerala', icon: 'mess', c: '#b3301f', name: 'Kerala Canteen', sub: '', at: 'kerala', food: true, guess: '', exam: '', said: '' },
  { id: 'juice', icon: 'cup', c: '#1f66b8', name: 'Sohil Juice Corner', sub: '', at: 'juice', food: true, guess: '', exam: '', said: '' },
  { id: 'cafe', icon: 'mess', c: '#a8481a', name: 'Cafeteria', sub: '', at: 'cafe', food: true, guess: '', exam: '', said: '' },
  { id: 'burger', icon: 'mess', c: '#8a3b12', name: 'Burger House', sub: '', at: 'burger', food: true, guess: '', exam: '', said: '' },
  { id: 'amul', icon: 'cup', c: '#b02a45', name: 'Amul', sub: '', at: 'amul', food: true, guess: '', exam: '', said: '' },
  { id: 'duc', icon: 'cup', c: '#0f7060', name: 'Desi Urban Chai', sub: '', at: 'duc', food: true, guess: '', exam: '', said: '' },
  { id: 'chai', icon: 'cup', c: '#9a4a1e', name: 'Chai Sutta Bar', sub: '', at: 'chai', food: true, guess: '', exam: '', said: '' },
  { id: 'backyard', icon: 'cup', c: '#3a7038', name: 'Cafe Backyard', sub: '', at: 'backyard', food: true, guess: '', exam: '', said: '' }
], hoursAt = 0, hoursOpen = '', hoursEdit = '', hoursTyped = {}, hoursErr = '', hoursBusy = false;
// The team sets these times, and is the only one told what is still missing. The list comes from firestore.rules, which decides.
var TEAM_LIST = ["2025AIB1045","2025CSB1196","2026AIB1003","2026AIB1045","2026AIB1048","2026AIB1083","2026AIB1099","2026CEB1154","2026CHB1105","2026CSB1189","2026CSB1252","2026EEB1313","2026EEB1341","2026EEB1345","2026EEB1352","2026EEB1382","2026EPB1464","2026ESB1487","2026ESB1494","2026ESB1501","2026MCB1513","2026MCB1521","2026MCB1523","2026MCB1555","2026MEB1641"];
function onTeam(){ return TEAM_LIST.indexOf(NATIVE.account()) >= 0; }
// '7:30 AM to 9:30 AM, 9 PM to 1 AM girls' -> '0730-0930,2100-0100g', or null if a time can't be read.
function hoursIn(text){
  var one = '(\\d{1,2})(?:[:.](\\d\\d))?\\s*([ap])\\.?m\\.?', re = new RegExp('^' + one + '\\s*(?:to|till|-|\u2013)\\s*' + one + '\\s*(?:for )?((?:girls|boys)(?: only)?)?$', 'i'), l = [];
  var at = function(h, m, x){ h = +h; m = +(m || 0); return h < 1 || h > 12 || m > 59 ? null : ('0' + (h % 12 + (/p/i.test(x) ? 12 : 0))).slice(-2) + ('0' + m).slice(-2); };
  var ok = String(text).split(/[,;\n]+/).map(function(s){ return s.trim(); }).filter(Boolean).every(function(s){ var m = re.exec(s), a = m && at(m[1], m[2], m[3]), b = m && at(m[4], m[5], m[6]); if(!a || !b || a === b) return false; l.push(a + '-' + b + (m[7] ? m[7][0].toLowerCase() : '')); return true; });
  return ok && l.length && l.length <= 8 ? l.sort().join(',') : null;
}
var WHOSE = { g: ' girls', b: ' boys' };
function spans(w){ return w.split(',').map(function(x){ return { s: +x.slice(0, 2) * 60 + +x.slice(2, 4), e: +x.slice(5, 7) * 60 + +x.slice(7, 9), g: x.slice(9) }; }); }
function hoursOut(w){ return spans(w).map(function(x){ return T(x.s) + ' to ' + T(x.e) + (x.g ? WHOSE[x.g] : ''); }).join(', ').replace(/\u00a0/g, ' '); }
// Whose slots someone can use, by the hostel they picked: 'g', 'b', or '' when we don't know.
function slotsOf(){ var h = live_ && live_.h; return h === 'raavi' || h === 'chint' ? 'g' : HOSTELS.indexOf(h) >= 0 ? 'b' : ''; }
// Open or not at minute t for them, and until when. Slots that touch count as one. Someone we don't know gets every slot, with whose it is.
function openAt(w, t, mine){
  var l = spans(w); if(mine){ l = l.filter(function(x){ return !x.g || x.g === mine; }).map(function(x){ return { s: x.s, e: x.e, g: '' }; }); if(!l.length) return { on: false, say: 'No slot for you' }; }
  var on = l.filter(function(x){ return x.e > x.s ? t >= x.s && t < x.e : t >= x.s || t < x.e; })[0], till, i, x;
  if(on){ for(till = on.e, i = 0; i < l.length; i++) if(x = l.filter(function(y){ return y.s === till && y.g === on.g && y !== on; })[0]) till = x.e; return { on: true, say: (on.g === 'g' ? 'Girls only till ' : on.g ? 'Boys only till ' : 'Open till ') + T(till) }; }
  x = l.sort(function(a, b){ return (a.s - t + 1440) % 1440 - (b.s - t + 1440) % 1440; })[0];
  return { on: false, say: 'Opens at ' + T(x.s) + (x.g ? ' for' + WHOSE[x.g] : '') };
}
// Food places keep other hours while exams are on, by the college's own calendar.
function examsOn(iso){ return (D.dates || []).some(function(d){ return d.exam && iso >= d.from && iso <= (d.to || d.from); }) || !!me && exams().some(function(x){ return x.iso === iso && /(mid|end).?sem/i.test((x.it.category || '') + x.it.title); }); }
function hoursOn(h, ex){ return h ? ex && h.e || h.w : ''; }
function openSpots(food){
  var d = (NATIVE.hoursKept() || {}).docs || {}, t = E.nowMinutes(), b = onTeam(), ex = examsOn(E.todayISO()), mine = slotsOf();
  return SPOTS.filter(function(s){ return !!s.food === food && (b || hoursOn(d[s.id], ex)); }).map(function(s){
    var h = d[s.id], w = hoursOn(h, ex), o = w ? openAt(w, t, mine) : { on: false, say: h ? 'Only the exam timings are set' : 'Not confirmed' };
    return { id: s.id, icon: s.icon, c: s.c, bar: w ? spans(w).map(function(x){ return { s: x.s, e: x.e, g: x.g === mine ? '' : x.g }; }) : [], name: s.name, sub: s.sub, at: s.at && places[s.at] ? s.at : '', set: !!h, now: !!w, food: !!s.food, on: o.on, say: o.say, exams: !!w && ex && !!h.e, all: w ? spans(w).map(function(x){ return T(x.s) + ' to ' + T(x.e) + (x.g ? ',' + WHOSE[x.g] + ' only' : ''); }) : [], note: h ? h.x : '', when: h ? 'Updated ' + new Date(h.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) : '', edit: b, text: h ? h.w && hoursOut(h.w) : s.guess, exam: h ? (h.e || '') && hoursOut(h.e) : s.exam || '', said: h ? '' : s.said };
  }).sort(function(a, b){ return b.now - a.now || b.on - a.on; });
}
function lookForHours(now){
  if(!NATIVE.account() || PHONE.planning || Date.now() - hoursAt < (now ? 3e5 : 216e5)) return; hoursAt = Date.now();
  NATIVE.hours().then(function(){ if((openId === 'hours' || openId === 'mess') && !hoursEdit) renderApp(); PHONE.push(); }, function(e){ hoursAt = 0; console.warn('hours', e.code || e); });
}
function saveHours(id, text, note, exam){
  exam = exam || ''; var w = text.trim() ? hoursIn(text) : '', e = exam.trim() ? hoursIn(exam) : '', had = !!((NATIVE.hoursKept() || {}).docs || {})[id]; if(hoursBusy) return;
  if(w == null || e == null || (!w && !e && !had)){ hoursErr = 'Write times like 7:30 AM to 9:30 AM, 9 PM to 1 AM. Put a comma between two slots.'; renderApp(); return PHONE.push(); }
  hoursBusy = true; hoursErr = ''; renderApp(); PHONE.push(); NATIVE.setHours(id, w || e ? { w: w, e: e, x: note.trim().slice(0, 80) } : null).then(function(){ hoursEdit = ''; hoursTyped = {}; }, function(x){ console.warn(x); hoursErr = 'It wasn\'t saved. Check your connection and try again.'; }).then(function(){ hoursBusy = false; hoursAt = Date.now(); renderApp(); PHONE.push(); });
}
// The day from 6 AM to 6 AM, since food runs past midnight.
function dayBar24(l){
  var at = function(m){ return ((m - 360 + 1440) % 1440) / 14.4; };
  return '<i class="ohbar">' + l.map(function(x){ var a = at(x.s), w = ((x.e - x.s + 1440) % 1440) / 14.4, seg = function(l_, w_){ return '<u' + (x.g ? ' class="' + x.g + '"' : '') + ' style="left:' + l_.toFixed(2) + '%;width:' + w_.toFixed(2) + '%"></u>'; }; return a + w > 100 ? seg(a, 100 - a) + seg(0, a + w - 100) : seg(a, w); }).join('') + '<s style="left:' + at(E.nowMinutes()).toFixed(2) + '%"></s></i>';
}
function hoursForm(s){
  var typed = function(k, v){ return esc(hoursTyped[k] == null ? v : hoursTyped[k]); };
  return '<form class="stack hoursForm" data-for="' + s.id + '">' + (s.said ? '<small>' + esc(s.said) + '</small>' : '') + '<label>Times<textarea class="input" rows="2" name="t" placeholder="7:30 AM to 9:30 AM">' + typed('t', s.text) + '</textarea></label>' + (s.food ? '<label>During exams, if they differ<textarea class="input" rows="2" name="e" placeholder="7 PM to 5 AM">' + typed('e', s.exam) + '</textarea></label>' : '') + '<label>Note, if it needs one<input class="input" name="x" maxlength="80" value="' + typed('x', s.note) + '"></label>' + (hoursErr ? '<div class="err" role="alert">' + esc(hoursErr) + '</div>' : '') + '<div class="acts"><button class="btn go">' + (hoursBusy ? 'Saving' : 'Show to everyone') + '</button><button type="button" class="btn dim" data-hours="">Not now</button></div>' + (s.set ? '<small>Clear the times to stop showing this place.</small>' : '') + '</form>';
}
function hoursRow(s){
  var open = hoursEdit === s.id || hoursOpen === s.id;
  return '<section' + (s.on ? ' class="on"' : '') + '><button class="ohrow" ' + (s.now ? 'data-ohopen="' : 'data-hours="') + s.id + '" aria-expanded="' + open + '"><span class="mini" style="--c:' + s.c + '">' + ICONS(s.icon) + '</span><b>' + s.name + (s.sub ? '<small>' + s.sub + '</small>' : '') + '</b>' + (s.now ? '<em>' + esc(s.say) + '</em>' + dayBar24(s.bar) : '<em>' + (s.set ? 'Exams only' : 'Add times') + '</em>') + '</button>' +
    (hoursEdit === s.id ? hoursForm(s) : !open ? '' : '<div class="ohmore"><div class="ohkey"><span>6 AM</span><span>Noon</span><span>6 PM</span><span>12 AM</span><span>6 AM</span></div>' + (s.exams ? '<small>Exam timings</small>' : '') + '<p>' + s.all.join('<br>') + '</p>' + (s.note ? '<p>' + esc(s.note) + '</p>' : '') + '<small>' + esc(s.when) + '</small>' + (s.at || s.edit ? '<div class="acts">' + (s.at ? '<button class="btn" data-place="' + s.at + '">Show on map</button>' : '') + (s.edit ? '<button class="btn dim" data-hours="' + s.id + '">Change</button>' : '') + '</div>' : '') + '</div>') + '</section>';
}
// What a food card says about its hours; the creator sets them in a list under the cards.
function foodSay(id){ var s = openSpots(true).filter(function(x){ return x.id === id && x.now; })[0]; return !s ? null : { on: s.on, say: s.say, all: (s.exams ? 'During exams, ' : '') + s.all.join(', ') + (s.note ? '. ' + s.note : '') }; }
function foodTimes(){ lookForHours(true); return !onTeam() ? '' : '<h2>Set the timings</h2><p class="quiet">Only the team sees this. Each place shows its times on its card once you add them.</p><div class="oh">' + openSpots(true).map(hoursRow).join('') + '</div>'; }
function hoursBody(){
  lookForHours(true); var l = openSpots(false), up = l.filter(function(s){ return s.now; }), wait = l.filter(function(s){ return !s.now; });
  return (up.length ? '<div class="oh">' + up.map(hoursRow).join('') + '</div>' : '') + (wait.length ? '<h2>Times needed</h2><p class="quiet">Only the team sees these. Each one shows to everyone once you add its times.</p><div class="oh">' + wait.map(hoursRow).join('') + '</div>' : '') + (onTeam() ? '' : '<p class="quiet" style="margin-top:16px">Something changed? Tell the THIRTY@RPR team.</p>');
}

/* ================= announcements =================
   Whatever a branch rep tells their group, or the creator tells their group or everyone. Phones get it at once (build/push.gs); here it waits on the day card until it is read. */
var NEWS_SEEN = 'thirtyatrpr_news_seen', say = { h: '', b: '', to: '' }, sayAsk = false, sayErr = '', sayDone = '', newsAt = 0, saying = false;
function myRole(){ return me ? NATIVE.role(me.entry) : null; }
function newsFor(){ return !me ? [] : NATIVE.newsKept().filter(function(n){ return n.to === 'all' || n.to === me.academicGroup || n.by === me.entry || myRole() === 'creator'; }); }
function lookForNews(now){
  if(!me || PHONE.planning || NATIVE.account() !== me.entry || (!now && Date.now() - newsAt < 3e5)) return; newsAt = Date.now();
  NATIVE.news().then(function(){ newsBar(); if(openId === 'news') renderApp(); PHONE.push(); }, function(e){ console.warn('news', e.code || e); });
}
// The latest one not read yet, for three days.
function unread(){ var n = newsFor().filter(function(x){ return x.by !== me.entry; })[0]; return n && n.at > load(NEWS_SEEN, 0) && Date.now() - n.at < 2592e5 ? n : null; }
function newsBar(){ var n = unread(), el = $('newsBar'); el.hidden = !n; setHtml(el, n ? '<span class="mini">' + ICONS('news') + '</span><span><b>' + esc(n.h) + '</b><small>' + esc(byName(n)) + (n.to === 'all' ? '' : ', to ' + esc(n.to)) + '</small></span>' : ''); }
function byName(n){ var s = D.roster[n.by]; return s ? nameOf(s) : 'THIRTY@RPR'; }
function whenSaid(t){ var d = new Date(t), iso = new Date(t + 198e5).toISOString(), day = iso.slice(0, 10), m = +iso.slice(11, 13) * 60 + +iso.slice(14, 16), today = E.todayISO(); return (day === today ? 'Today' : day === E.addDaysISO(today, -1) ? 'Yesterday' : shortDay(day)) + ', ' + T(m); }
function howMany(to){ return D.roster ? Object.keys(D.roster).filter(function(e){ return to === 'all' || D.roster[e].academicGroup === to; }).length : 0; }
function newsBody(){
  var l = newsFor(), r = myRole(), h = ''; if(me && l.length) store(NEWS_SEEN, Math.max(l[0].at, load(NEWS_SEEN, 0))); newsBar(); lookForNews();
  if(r && me.academicGroup){
    var g = me.academicGroup, to = r === 'creator' ? say.to : g, who = to === 'all' ? 'everyone' : 'everyone in ' + g;
    h += '<form id="sayForm" class="stack say">' + (r === 'creator' ? '<div class="tabs2" role="group" aria-label="Who gets it">' + [['all', 'Everyone'], [g, g]].map(function(x){ return '<button type="button" data-sayto="' + x[0] + '" aria-pressed="' + (to === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>' : '') +
      '<label>Headline<input class="input" data-say="h" maxlength="60" autocomplete="off" placeholder="CS100 lab needs a USB drive" value="' + esc(say.h) + '"></label><label>More, if it needs it<textarea class="input" data-say="b" maxlength="400" rows="3">' + esc(say.b) + '</textarea></label>' +
      '<div class="err" role="alert">' + esc(sayErr) + '</div>' + (sayDone ? '<p class="said" role="status">' + esc(sayDone) + '</p>' : '') +
      (sayAsk ? '<p><b>Send to ' + who + '?</b> That is ' + howMany(to) + ' people.' + (E.instant ? ' It can\'t be called back from their notifications.' : '') + '</p><div class="acts"><button type="button" class="btn go" data-act="saygo"' + (saying ? ' disabled' : '') + '>' + (saying ? 'Sending\u2026' : 'Send') + '</button><button type="button" class="btn" data-act="sayno"' + (saying ? ' disabled' : '') + '>Not yet</button></div>'
        : '<div class="acts"><button class="btn go">' + (to ? 'Announce to ' + (to === 'all' ? 'everyone' : g) : 'Announce') + '</button></div>') + '</form>' + (l.length ? '<h2>Sent so far</h2>' : '');
  }
  if(!l.length) return h || '<p>Nothing yet. What your branch rep announces shows up here.</p>';
  return h + l.map(function(n){ return '<article class="notice">' + faceImg(n.by) + '<div><b>' + esc(n.h) + '</b>' + (n.b ? '<p>' + esc(n.b).replace(/https:\/\/[^\s<]+[^\s<.,)]/g, function(u){ return '<a href="' + u + '" target="_blank" rel="noopener noreferrer">' + u.replace(/^https:\/\/(www\.)?/, '').slice(0, 40) + '</a>'; }) + '</p>' : '') + '<small>' + esc(byName(n)) + ', to ' + (n.to === 'all' ? 'everyone' : esc(n.to)) + '. ' + whenSaid(n.at) + '</small></div>' +
    (r === 'creator' || n.by === me.entry ? '<button class="icon-btn" data-unsay="' + n.id + '" aria-label="Remove this announcement" title="Remove">&#215;</button>' : '') + '</article>'; }).join('');
}
function sayIt(){
  var look = lookOf(me.entry, dressed(me.entry)), w = '', f = 'none', n = { h: say.h.trim().replace(/\s+/g, ' '), b: say.b.trim(), n: nameOf(me), to: myRole() === 'creator' ? say.to : me.academicGroup };
  try { if(map3){ w = cutouts(look, ['wave']).wave.split(',')[1]; f = hash36(JSON.stringify(look)); } } catch(e){ w = ''; console.warn('face', e); }
  saying = true; sayErr = ''; renderApp();
  NATIVE.announce(Object.assign({ f: f }, n), w).then(function(r){ saying = sayAsk = false; say = { h: '', b: '', to: '' }; sayDone = r && r.news ? 'Sent. Phones are getting it now.' : E.instant ? 'Sent. Phones get it within five minutes.' : 'Posted. It shows on their home page; notifications for it aren\'t switched on yet.'; }, function(e){ console.warn('announce', e.code || e); saying = sayAsk = false; sayErr = e.code === 'permission-denied' ? 'This account isn\'t allowed to announce that.' : 'It wasn\'t sent. Check your connection and try again.'; }).then(function(){ $('appBody').__h = null; renderApp(); PHONE.push(); });
}
function hash36(s){ var h = 2166136261; for(var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h.toString(36); }

/* ================= settings ================= */
var GFX = 'thirtyatrpr_look3d';   // auto, on or off, only on this device
// Light, dark, or with the campus's own sun. The page's first line (home_template.html) sets it before anything is drawn.
var LOOK = 'thirtyatrpr_look', sunIn = null;
function dress(night){
  if(night != null) sunIn = night; var w = load(LOOK, 'sun');
  if(w === 'sun' && sunIn == null) return; var to = w === 'dark' || (w === 'sun' && sunIn) ? 'dark' : 'light', r = document.documentElement;
  if(r.getAttribute('data-look') !== to) r.setAttribute('data-look', to);
}
function gfxNote(){
  var s = map3 ? map3.graphics.state() : '', w = load(GFX, 'auto');
  return s === 'testing' ? 'Trying them on this device\u2026' : s === 'on' ? (w === 'auto' ? 'This device runs them smoothly' : 'Soft shadows, sunbeams and reflections') : s === 'cannot' ? 'This device can\'t draw them' : s === 'plain' ? 'Left off so this device stays smooth' : 'Soft shadows, sunbeams and reflections';
}
var ABOUT = ['The Academic Section\'s timetable, division and group lists, exam datesheets and seating plans, the NSO schedule, self-study hall notices and department emails, checked against the Handbook of Information and corrected by students from every branch.', 'This is a student project. It isn\'t run or endorsed by IIT Ropar, and it can be wrong, so check official notices for anything that matters.'];
// Settings: you on the grass above (or beside) it, the two buildings you live by, the look, and your night as a strip of sky.
var NIGHT = [['winddown', 'Winding down', '#8a54d6', 0, 90, 5], ['sleepTarget', 'Asleep', '#2f4fc4', 5, 10, .5], ['buffer', 'Slow morning', '#f0559b', 0, 60, 5], ['prep', 'Getting ready', '#ff8a1f', 15, 180, 5], ['arrive', 'At breakfast by', '#35b44a', 360, 660, 15]];
function nightAt(k){ return k === 'arrive' ? S.toMin(S.settings.arrive) : S.settings[k]; }
function night(){
  var x = S.settings, eat = S.toMin(x.arrive), up = eat - x.prep - x.buffer, bed = up - x.sleepTarget * 60; return { eat: eat, up: up, bed: bed, start: bed - x.winddown, parts: [x.winddown, x.sleepTarget * 60, x.buffer, x.prep] };
}
function clockAt(m){ return T((m % 1440 + 1440) % 1440); }
function nudge(k, by){
  var r = NIGHT.filter(function(n){ return n[0] === k; })[0], v = Math.max(r[3], Math.min(r[4], nightAt(k) + by * r[5])); S.settings[k] = k === 'arrive' ? String(Math.floor(v / 60)).padStart(2, '0') + ':' + String(v % 60).padStart(2, '0') : v;
  store(RHYTHM, S.settings); stale = true; renderAll(); var b = $('appBody').querySelector('[data-nudge="' + k + '"][data-by="' + by + '"]'); if(b) b.focus({ preventScroll: true });
}
function nightHtml(){
  var n = night(), all = n.eat - n.start;
  return '<h2>Your night</h2><div class="night"><div class="strip" aria-hidden="true"><i class="moon"></i>' + [[8, 30], [19, 16], [33, 38], [47, 20], [58, 34]].map(function(p){ return '<i class="star" style="left:' + p[0] + '%;top:' + p[1] + '%"></i>'; }).join('') + '<i class="sun"></i><div class="bars">' + n.parts.map(function(m, i){ return m ? '<span style="flex:' + m / all + ';background:' + NIGHT[i][2] + '"></span>' : ''; }).join('') + '</div></div>' +
    '<div class="marks"><span><b>' + clockAt(n.bed) + '</b>asleep by</span><span><b>' + clockAt(n.up) + '</b>up at</span><span><b>' + clockAt(n.eat) + '</b>breakfast</span></div></div>' +
    '<div class="steps">' + NIGHT.map(function(r){ var v = nightAt(r[0]), b = function(by, sign, off){ return '<button data-nudge="' + r[0] + '" data-by="' + by + '" aria-label="' + r[1] + (by < 0 ? ', less' : ', more') + '"' + (off ? ' disabled' : '') + '>' + sign + '</button>'; };
      return '<div class="step"><i style="background:' + r[2] + '"></i><span>' + r[1] + '</span>' + b(-1, '\u2212', v <= r[3]) + '<b>' + (r[0] === 'arrive' ? T(v) : r[0] === 'sleepTarget' ? left(v * 60) : v ? left(v) : 'None') + '</b>' + b(1, '+', v >= r[4]) + '</div>'; }).join('') + '</div>' +
    '<button class="link" data-act="rhythm">Back to how it was</button>';
}
function homes(){   // the two buildings your day starts and stops at
  var t = Math.floor(nowT() / 15) * 15, card = function(act, id, say, none){ return '<button data-act="' + act + '"><span class="pic"' + (id ? ' data-view="' + id + '|' + t + '"' : '') + '></span><b>' + (id ? esc(places[id][6].replace(' Mess', '')) : none) + '</b><small>' + say + '</small></button>'; };
  return '<h2>Your corner of campus</h2><div class="eats two">' + card('hostel', hostel(), hostel() ? 'Your hostel' : 'You haven\'t picked one', 'Choose a hostel') + card('mess', mess(), 'Your mess', '') + '</div>';
}
function setBody(){
  var row = function(label, hint, control){ return '<div class="set"><div><b>' + label + '</b><small>' + hint + '</small></div>' + control + '</div>'; }, look = load(LOOK, 'sun');
  return (me ? '<div class="idcard">' + faceBtn() + '<label class="callme"><span>What should we call you?</span><input class="input" id="alias" maxlength="30" autocomplete="off" spellcheck="false" placeholder="' + esc(S.titleCaseFirstName(me.name)) + '" value="' + esc(S.currentNameAliases[me.entry] || '') + '"></label></div>' +
      '<div class="acts first">' + (map3 ? '<button class="btn go pic" data-act="skin">' + ICONS('squads') + 'Edit your character</button>' : '') + '<a class="btn" href="#person/' + me.entry + '">Your profile</a></div>' + (map3 ? homes() : '') +
      (!D.draft && D.electives.length && (me.pickedElective || !me.hsElective) ? '<h2 id="myElectiveRow">Your elective</h2><p>' + (me.pickedElective ? 'You picked this. The college\'s list will replace it when it\'s out.' : TERM === 'Semester 1' ? 'The college\'s list doesn\'t have yours, so it\'s missing from your days. Pick it here.' : 'You choose it on AIMS. Once you have, tap it here so it shows in your days.') + '</p>' + electiveCards() : '') +
      row('Meals in my timetable', '30 min to eat and 15 to wind down, fitted between classes', toggle('mess', S.messItemsOn(), 'Meals in my timetable')) : (myId() && map3 ? '<div class="acts first">' + faceBtn() + '<button class="btn go pic" data-act="skin">' + ICONS('squads') + 'Edit your character</button></div>' : '') + noMe()) +
    '<h2>How it looks</h2><div class="moods" id="look">' + [['light', 'Light'], ['dark', 'Dark'], ['sun', 'With the sun']].map(function(o){ return '<button data-look="' + o[0] + '" class="' + o[0] + '" aria-pressed="' + (look === o[0]) + '"><i class="scenic" aria-hidden="true"><i></i></i><b>' + o[1] + '</b></button>'; }).join('') + '</div>' +
    (map3 ? row('High graphics', '<span id="gfxNote">' + gfxNote() + '</span>', '<span class="chips">' + [['auto', 'If smooth'], ['on', 'Always'], ['off', 'Never']].map(function(o){ return '<button class="chip" data-gfx="' + o[0] + '" aria-pressed="' + (load(GFX, 'auto') === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</span>') : '') +
    nightHtml() +
    '<details class="more"><summary>About this page</summary>' +
    '<p>' + ABOUT[0] + ' The <a href="#team">Team</a> app names them.</p><p>' + ABOUT[1] + '</p></details>' +
    (me || NATIVE.account() ? '<div class="acts">' + (!PHONE.on && me ? '<button class="btn" data-act="tour">Take the tour</button>' : '') + '<button class="btn red" data-act="logout">Log out</button></div>' : '');
}

/* ================= walking the campus ================= */
var walk = { a: '', b: '', own: false }, hereSay = '', here = null, TOP_PITCH = 1.48, guideKey = '';   // here: the block you were last found on; own: the start was picked, not just taken to be your hostel
function walkEnd(k){ return k === 'here' ? here && ['Where I am', here[0], here[1], here[0], here[1]] : places[k]; }
function walkFar(){ var a = walkEnd(walk.a), b = walkEnd(walk.b); return a && b && walk.a !== walk.b ? map3.way([a[3], a[4]], [b[3], b[4]]) : null; }
function farWords(m){ return 'About ' + Math.round(m * 3.07 / 10) * 10 + ' m, ' + Math.max(1, Math.round(m * 3.07 / 80)) + ' min on foot'; }
// The way between From and To, drawn on the campus (Prathmesh). Seen from above once both are picked; from a start that was only assumed, the place itself stays in view.
function showWalkPath(){
  if(!map3) return false;
  var on = openId === 'map' && walk.a && walk.b && walk.a !== walk.b, a = on ? walkEnd(walk.a) : null, z = on ? walkEnd(walk.b) : null;
  if(!a || !z){ guideKey = ''; map3.preview(null); return false; }
  var p = map3.preview([a[3], a[4]], [z[3], z[4]]); if(!p || !p.length || !walk.own){ guideKey = ''; return false; }
  if(innerWidth > 760 && $('app').offsetWidth > innerWidth * .8) return true;
  var f = freeSpace(), key = [walk.a, walk.b, a[3], a[4], z[3], z[4], Math.round(f.w), Math.round(f.h), Math.round(f.x * 100), Math.round(f.y * 100)].join('|');
  if(key === guideKey) return true; guideKey = key;
  var yaw = map3.cam.yaw, cy = Math.cos(yaw), sy = Math.sin(yaw), minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9;
  p.forEach(function(q){ var rx = q[0] * cy - q[1] * sy, rz = q[0] * sy + q[1] * cy; if(rx < minX) minX = rx; if(rx > maxX) maxX = rx; if(rz < minZ) minZ = rz; if(rz > maxZ) maxZ = rz; });
  var F = 1 / Math.tan(.26), fy = F * Math.min(1, innerWidth / innerHeight / .8), fx = fy * innerHeight / innerWidth, sp = Math.sin(TOP_PITCH);
  var dX = (maxX - minX) / 2 * fx / Math.max(.08, f.w / innerWidth * .62), dZ = (maxZ - minZ) / 2 * sp * fy / Math.max(.08, f.h / innerHeight * .6);
  var d = Math.max(90, Math.min(900, Math.max(dX, dZ))), midX = (minX + maxX) / 2, midZ = (minZ + maxZ) / 2;
  map3.look({ x: midX * cy + midZ * sy, z: -midX * sy + midZ * cy, d: d, yaw: yaw, pitch: TOP_PITCH, smooth: true }, f, 1200);
  mine = true; framed = f; return true;
}
function whereAmI(){
  if(!navigator.geolocation){ hereSay = 'This browser can\'t share a location.'; return tell(); }
  hereSay = 'Finding you\u2026'; tell();
  navigator.geolocation.getCurrentPosition(function(g){
    var c = cellOf(g.coords.latitude, g.coords.longitude), off = Math.round(g.coords.accuracy);
    if(c[0] < 2 || c[1] < 2 || c[0] > 697 || c[1] > 469) hereSay = 'You\'re outside the campus map.';
    else {
      var near = Object.keys(places).sort(function(a, b){ var d = function(k){ return Math.hypot(places[k][1] - c[0], places[k][2] - c[1]); }; return d(a) - d(b); })[0];
      hereSay = 'You\'re near ' + places[near][0] + ', give or take ' + off + ' m. A phone can\'t tell which room or floor you\'re in.';
      here = c; walk.a = 'here'; walk.own = true; spot = 'walk'; map3.glow(null); map3.stand(c[0], c[1]); if(!showWalkPath()) lookAt(near, 1200, { x: c[0], z: c[1], d: 150 }); showSign('You are here', c[0], map3.roof(c[0], c[1], 1) + 6, c[1]);
    }
    tell();
  }, function(e){ hereSay = e.code === 1 ? PHONE.on ? 'Location is off for this app. You can allow it in your phone\'s settings.' : 'Location is switched off for this site. You can allow it in your browser\'s site settings.' : 'Couldn\'t find your location. Try again outdoors.'; tell(); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 });
}
function tell(){ renderApp(); PHONE.push(); }
// One block is 6 pixels of the zoom-18 world map (build/surroundings.py uses the same corner).
function cellOf(la, lo){ var n = 256 * Math.pow(2, 18), xy = function(a, o){ return [(o + 180) / 360 * n, (1 - Math.asinh(Math.tan(a * Math.PI / 180)) / Math.PI) / 2 * n]; }, o = xy(30.9735, 76.4590), q = xy(la, lo); return [(q[0] - Math.floor(o[0])) / 6, (q[1] - Math.floor(o[1]) - 140) / 6]; }
function walkHtml(){
  if(!map3) return '';
  var opts = function(v, first){ return '<option value="">' + first + '</option>' + (here && first === 'From' ? '<option value="here"' + (v === 'here' ? ' selected' : '') + '>Where I am</option>' : '') + Object.keys(places).sort(function(a, b){ return places[a][0] < places[b][0] ? -1 : 1; }).map(function(k){ return '<option value="' + k + '"' + (k === v ? ' selected' : '') + '>' + esc(places[k][0]) + '</option>'; }).join(''); }, far = '';
  if(walk.a && walk.b && walk.a !== walk.b){ var m = walkFar(); far = m == null ? '<p>I can\'t find a path between those two.</p>' : '<p>' + farWords(m) + '.</p>'; }
  return '<h2>Walk there</h2><div class="walk"><select class="input" data-walk="a" aria-label="From">' + opts(walk.a, 'From') + '</select><select class="input" data-walk="b" aria-label="To">' + opts(walk.b, 'To') + '</select><button class="btn" data-act="walk"' + (far.indexOf('About') > 0 ? '' : ' disabled') + '>Walk</button></div>' + far + '<div class="acts"><button class="btn" data-act="here">Show where I am</button></div><p class="quiet">' + esc(hereSay || 'Your browser asks first. Your location is only used on this device, and is never sent to us.') + '</p>';
}

/* ================= what the buttons do ================= */
function appClick(b, act){
  var v = function(n){ return b.getAttribute('data-' + n); }, has = function(n){ return b.hasAttribute('data-' + n); }, g;
  if(act === 'face') begin(['skin'], true); else if(act === 'hostel' || act === 'skin' || act === 'mess') begin([act]); else if(has('nudge')) nudge(v('nudge'), +v('by'));
  else if(has('gfx')){ store(GFX, v('gfx')); map3.graphics(v('gfx')); renderAll(); }
  else if(has('mate')){ mate = mate === +v('mate') ? -1 : +v('mate'); renderAll(); deedsIn(); }
  else if(act === 'teamin') teamIn(); else if(act === 'teamoff'){ NATIVE.teamOff(); location.reload(); }
  else if(has('elective')){ myElective(v('elective')); renderAll(); $('appTitle').focus({ preventScroll: true }); }
  else if(has('pick')) toDay(v('pick'));
  else if(act === 'cal'){ calOpen = !calOpen; calMonth = view.iso.slice(0, 7); renderApp(); }
  else if(has('calm')){ g = E.isoToDate(calMonth + '-15'); g.setMonth(g.getMonth() + +v('calm')); calMonth = g.getFullYear() + '-' + String(g.getMonth() + 1).padStart(2, '0'); renderApp(); }
  else if(act === 'alt'){ altOn = !altOn; renderApp(); }
  else if(act === 'mine'){ seeing = null; renderApp(); }
  else if(has('see')){ g = D.roster[v('see')]; seeing = g === me ? null : g; location.hash = 'timetable'; }
  else if(has('flip')) flip(v('flip'));
  else if(has('sq')){ sq.id = v('sq'); sq.make = sq.edit = false; renderAll(); }
  else if(act === 'sqedit'){ sq.edit = !sq.edit; renderApp(); }
  else if(act === 'sqnow'){ view.t = null; renderAll(); }
  else if(has('sqgo')){ view.t = +v('sqgo'); renderAll(); }
  else if(act === 'tel'){ telEdit = 'form'; telErr = ''; renderApp(); $('telIn').focus(); }
  else if(act === 'telask' || act === 'telno'){ telEdit = act === 'telask' ? 'drop' : ''; telErr = ''; document.activeElement.blur(); renderApp(); }
  else if(act === 'teldrop') saveTel(NATIVE.dropPhone(), 'drop', 'Couldn\'t remove it. Check your connection and try again.');
  else if(has('busto')){ bus.to = v('busto'); bus.open = null; renderApp(); PHONE.push(); var on_ = document.querySelector('.busto [aria-pressed="true"]'); if(on_) on_.scrollIntoView({ inline: 'center', block: 'nearest' }); }
  else if(has('bus')){ g = +v('bus'); bus.open = { iso: view.iso, s: busPane().trips.some(function(r){ return r.s === g && r.open; }) ? -1 : g }; renderApp(); PHONE.push(); }
  else if(act === 'newsquad'){ sq.make = !sq.make; sq.edit = false; renderApp(); if(sq.make) $('squadName').focus(); }
  else if(has('kick')){ editSquad(squad().id, function(x){ x.members = x.members.filter(function(e){ return e !== v('kick'); }); }); renderAll(); }
  else if(has('add')){ editSquad(squad().id, function(x){ if(x.members.indexOf(v('add')) === -1) x.members.push(v('add')); }); renderAll(); if($('sqAdd')) $('sqAdd').focus(); }
  else if(has('join')){ editSquad(v('join'), function(x){ var e = v('e'), i = x.members.indexOf(e); if(i === -1) x.members.push(e); else x.members.splice(i, 1); }); renderAll(); }
  else if(act === 'sqshare'){ g = squad(); if(g && !g.sh) newSquad(g.name, g.members.indexOf(me.entry) < 0 ? [me.entry].concat(g.members) : g.members, g.id); renderAll(); }
  else if(act === 'delsquad'){ g = squad(); if(g && confirm(!ownSquad(g) ? 'Leave the squad "' + g.name + '"?' : g.sh ? 'Delete the squad "' + g.name + '" for everyone in it?' : 'Delete the squad "' + g.name + '"?')){ saveSquads(S.loadGroups().filter(function(x){ return x.id !== g.id; })); sq.id = null; sq.edit = false; renderAll(); } }
  else if(has('hall')){ hallOpen = hallOpen === +v('hall') ? -1 : +v('hall'); halls(); }
  else if(has('tel')) showTel(v('tel'), has('in'));
  else if(act === 'resin'){ try { did(NATIVE.signIn()); } catch(e){ oops(e); } }
  else if(act === 'resout') did(NATIVE.signOut());
  else if(has('share')){ if(v('share')) draft.course = v('share'); resErr = ''; location.hash = 'resources/share'; }
  else if(has('unshare')){ if(confirm('Remove this link for everyone?')) did(NATIVE.remove(v('unshare'))); }
  else if(has('credit')){ if(draft.credit.length < 10 && draft.credit.indexOf(v('credit')) < 0) draft.credit.push(v('credit')); renderApp(); if($('credAdd')) $('credAdd').focus(); }
  else if(has('ohopen')){ hoursOpen = hoursOpen === v('ohopen') ? '' : v('ohopen'); hoursEdit = ''; renderApp(); }
  else if(has('hours')){ hoursEdit = hoursEdit === v('hours') ? '' : v('hours'); hoursTyped = {}; hoursErr = ''; document.activeElement.blur(); renderApp(); }
  else if(has('uncredit')){ draft.credit = draft.credit.filter(function(e){ return e !== v('uncredit'); }); renderApp(); }
  else if(act === 'rhythm'){ Object.assign(S.settings, { arrive: '07:45', prep: 75, buffer: 10, sleepTarget: 7.5, winddown: 30 }); try { localStorage.removeItem(RHYTHM); } catch(e){} stale = true; $('appBody').__h = null; renderApp(); }
  else if(act === 'tour'){ location.hash = ''; setTimeout(function(){ startTour(true); }, 380); }
  else if(act === 'logout'){ try { localStorage.removeItem('thirtyatrpr_entry'); } catch(e){} NATIVE.leave().then(function(){ location.hash = ''; location.reload(); }); }
  else if(has('sayto')){ say.to = v('sayto'); sayAsk = false; sayErr = sayDone = ''; renderApp(); }
  else if(act === 'saygo') sayIt();
  else if(act === 'sayno'){ sayAsk = false; renderApp(); }
  else if(has('unsay')){ if(confirm('Remove this announcement? It goes from everyone\'s list, but not from phones that already showed it.')) NATIVE.unannounce(v('unsay')).then(renderApp, function(e){ console.warn(e); sayErr = 'It wasn\'t removed. Try again.'; renderApp(); }); }
  else if(act === 'here') whereAmI();
  else if(act === 'walk'){ guideKey = ''; map3.preview(null); var a = walkEnd(walk.a), z = walkEnd(walk.b); spot = 'walk'; map3.glow(walk.b); map3.stand(a[3], a[4]); lookAt(null, 0, { x: a[3], z: a[4], d: 120, pitch: TILT }); map3.go(z[3], z[4], function(){ map3.inside(); showSign(z[0], z[1], map3.roof(z[1], z[2]) + 1, z[2]); }, false, true); lookAt(walk.b, 900, { x: map3.me.x, z: map3.me.z, follow: map3.running(), d: innerWidth < innerHeight ? 95 : 75 }); }
  else if(b.id === 'backBtn') location.hash = trail[trail.length - 1] || '';
  else return false;
  return true;
}
function flip(id){
  var on;
  if(id === 'mess'){ on = S.messItemsOn(); try { localStorage.setItem(S.MESS_ITEMS_KEY, on ? 'off' : 'on'); } catch(e){} stale = true; renderAll(); }
  else if(id === 'extras'){ on = S.extrasShown(); try { localStorage.setItem(S.EXTRAS_KEY, on ? '0' : '1'); } catch(e){} renderApp(); }
}
function appSubmit(f){
  if(f.id === 'squadForm'){ var n = $('squadName').value.trim(); if(!n) return; newSquad(n, [me.entry]); sq.edit = true; document.activeElement.blur(); renderAll(); $('sqAdd').focus(); }
  else if(f.id === 'telForm'){ var tel = $('telIn').value; document.activeElement.blur(); saveTel(NATIVE.setPhone(tel), 'form', 'Couldn\'t save it. Check your connection and try again.'); }
  else if(f.id === 'sayForm'){
    document.activeElement.blur(); sayDone = ''; sayErr = myRole() === 'creator' && !say.to ? 'Choose who gets it.' : say.h.trim().length < 2 ? 'Write a headline first.' : ''; sayAsk = !sayErr; renderApp();
  }
  else if(f.classList.contains('hoursForm')){ var tx = f.elements.t.value, nx = f.elements.x.value, ex = f.elements.e ? f.elements.e.value : ''; document.activeElement.blur(); saveHours(f.getAttribute('data-for'), tx, nx, ex); }
  else if(f.id === 'resForm'){ document.activeElement.blur(); shareLink(); }
}
var sharing = false;
function shareLink(){
    var u = NATIVE.link(draft.url); if(sharing) return;
    if(!u || draft.title.trim().length < 2){ resErr = !u ? 'That isn\'t a Google Drive or Docs link. It starts with https://drive.google.com or https://docs.google.com.' : 'Say what the link is, so people can find it.'; return tell(); }
    sharing = true; var end = function(){ sharing = false; };
    try { did(NATIVE.add({ title: draft.title, url: u, course: draft.course, note: draft.note, credit: draft.credit }).then(function(){ var c = draft.course; end(); draft = noDraft(); trail = []; openArg = ''; location.hash = 'resources/' + (c || 'general'); }, function(e){ end(); throw e; })); } catch(e){ end(); oops(e); }
}
function appInput(el){
  if(el.form && el.form.classList.contains('hoursForm')) return void (hoursTyped[el.name] = el.value);
  if(el.hasAttribute('data-say')){ say[el.getAttribute('data-say')] = el.value; sayErr = sayDone = ''; }
  else if(el.hasAttribute('data-draft')) draft[el.getAttribute('data-draft')] = el.value;
  else if(el.id === 'sqAdd') $('sqRes').innerHTML = addList(el.value, squad().members, 'data-add');
  else if(el.id === 'credAdd') $('credRes').innerHTML = addList(el.value, draft.credit.concat(NATIVE.res.user || []), 'data-credit');
  else if(el.id === 'resQ'){ resQ = el.value; $('resList').innerHTML = resList(); }
  else if(el.id === 'alias'){ S.setNameAlias(el.value); hello(); dressStage(); }
}
function appChange(el){
  var k = el.getAttribute('data-rhythm'), n;
  if(k){ n = k === 'arrive' ? el.value : +el.value; if(n === '' || (k !== 'arrive' && !(n >= +el.min && n <= +el.max))){ el.value = S.settings[k]; return; } S.settings[k] = n; store(RHYTHM, S.settings); stale = true; }
  else if(el.id === 'myMess'){ liveAt(live_ ? live_.h : 'away', el.value); el.blur(); goTo(false); }
  else if(el.id === 'gfx'){ store(GFX, el.value); el.blur(); map3.graphics(el.value); $('gfxNote').textContent = gfxNote(); }
  else if(el.hasAttribute('data-walk')){ walk[el.getAttribute('data-walk')] = el.value; walk.own = true; el.blur(); renderApp(); showWalkPath(); }
}
// A greeting for right now (build/greet.js): a new one each visit, when the hour, the sky or your day changes, and after you have been away a while.
var greeted = null, GREETED = 'thirtyatrpr_greeted', HOSTEL_SAY = { satluj: 'Satluj', beas: 'Beas', chenab: 'Chenab', brahma: 'Brahmaputra', raavi: 'Raavi', chint: 'Chintpurni' };
function dayState(iso, t){
  if(iso < D.calendar.classesStart) return E.addDaysISO(iso, 10) >= D.calendar.classesStart ? 'soon' : 'break_'; if(!TT || needsLive(iso)) return '';
  var ex = exams().filter(function(e){ return e.iso === iso || e.iso === E.addDaysISO(iso, 1); })[0]; if(ex && (ex.iso > iso || !(ex.it.eMin < t))) return 'exam'; if(!inTerm(iso)) return 'break_';
  var l = timed(iso), on = l.some(function(i){ return t >= i.sMin && t < i.eMin; }), more = l.filter(function(i){ return i.sMin > t; }); return !l.length ? 'none' : on ? 'inclass' : !more.length ? 'done' : more.length < l.length ? 'between' : more[0].sMin - t < 90 ? 'first' : '';
}
function greeting(){
  var iso = E.todayISO(), t = E.nowMinutes(), sky = SKY.at(iso, t, true); if(!sky.live && performance.now() < 1800) return '\u00a0';   // the weather is on its way
  var o = { iso: iso, min: t, sky: sky, light: SKY.light(iso, t, sky), state: dayState(iso, t), hostel: hostel() }, name = aka(), key = [me.entry, name, GREET.cases(o).map(function(c){ return c[0]; }).join()].join('|');
  if(!greeted || greeted.key !== key){ var seen = load(GREETED, []), g = GREET.pick(o, seen, 40 - name.length); if(!PHONE.planning) store(GREETED, seen.concat(g).slice(-150)); greeted = { key: key, text: GREET.say(g, name, HOSTEL_SAY[o.hostel]) }; }
  return greeted.text;
}
function hello(){ var g = me ? greeting() : ''; if($('hello').textContent !== g) $('hello').textContent = g; if(g === '\u00a0') setTimeout(function(){ hello(); PHONE.push(); }, 1900 - Math.min(1800, performance.now())); }
var left_ = 0; document.addEventListener('visibilitychange', function(){ if(document.hidden) left_ = Date.now(); else if(left_ && Date.now() - left_ > 6e5){ greeted = null; if(me) hello(); PHONE.push(); } });
function sizeName(){ var on = $('app').classList.contains('wide'); $('sizeBtn').setAttribute('aria-label', on ? 'Make smaller' : 'Make bigger'); $('sizeBtn').title = on ? 'Make smaller' : 'Make bigger'; }
var BY_ID = {}; APPS.forEach(function(a){ BY_ID[a.id] = a; });

/* attendance app */
var att = { month: null, iso: null };
function attBody(){
  if(!TT) return noTT('Classes start on ' + longDay(D.calendar.classesStart) + ', and you can mark them here once it is.');
  if(live !== 'ok' && live !== 'saved') return waiting();
  var all = sessions(), m = marks(), today = E.todayISO(), min = E.nowMinutes(), byDay = {};
  all.forEach(function(s){ (byDay[s.iso] = byDay[s.iso] || []).push(s); });
  if(!att.iso){ var past = Object.keys(byDay).filter(function(d){ return d <= today; }); att.iso = past[past.length - 1] || all[0].iso; att.month = att.iso.slice(0, 7); }
  var first = att.month + '-01', lead = (E.isoToDate(first).getDay() + 6) % 7, h = '<div class="cal">' + ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(function(x){ return '<small>' + x + '</small>'; }).join('') + '<small></small>'.repeat(lead);
  for(var d = first; d.slice(0, 7) === att.month; d = E.addDaysISO(d, 1)){
    var l = byDay[d];
    h += '<button data-att="' + d + '" aria-label="' + longDay(d) + (l ? ', ' + l.length + ' classes' : '') + '" aria-pressed="' + (d === att.iso) + '"' + (l ? '' : ' disabled') + '>' + +d.slice(8) + '<span>' + (l || []).map(function(s){ return '<i class="' + (m[s.key] || '') + '"></i>'; }).join('') + '</span></button>';
  }
  h += '</div>';
  var ahead = att.iso > today, day = (byDay[att.iso] || []).map(function(s){
    return '<div class="mark-row"><div><b>' + esc(s.name.t) + '</b><small>' + (s.name.n ? esc(s.name.n) + '<br>' : '') + T(s.s) + (s.venue ? ', ' + ven(s.venue) : '') + '</small></div>' + (ahead ? '</div>' : '<div class="pick" data-key="' + esc(s.key) + '">' +
      [['a', 'Attended'], ['m', 'Missed'], ['x', 'Not held']].map(function(o){ return '<button data-v="' + o[0] + '" aria-pressed="' + (m[s.key] === o[0]) + '" class="' + (m[s.key] === o[0] ? 'on' : '') + '">' + o[1] + '</button>'; }).join('') + '</div></div>'); }).join('');
  var list = attendance(all, m, today, min), unmarked = list.reduce(function(n, c){ return n + c.unmarked; }, 0);
  var courses = list.map(function(c){
    var ok = c.canMiss >= 0, over = c.ahead === 0;
    return '<div class="course"><span class="pc">' + (c.pct == null ? '–' : Math.floor(c.pct) + '%') + '</span><div><b>' + esc(c.code) + '</b><small>' + [esc(courseTitle(c.code)), c.kinds.length > 1 ? '' : tally(c)].filter(Boolean).join('<br>') + '</small></div><div class="left' + (ok ? '' : ' bad') + '">' +
      (over ? (ok ? (c.unmarked ? 'Fine if you attended the rest' : 'Above 75%') : 'Below 75%') : ok ? (c.canMiss ? 'Can miss ' + Math.min(c.canMiss, c.ahead + c.unmarked) + ' more' : 'Can\'t miss any more') : '75% is out of reach') + '</div>' + (c.kinds.length > 1 ? '<dl class="kinds">' + c.kinds.map(function(k){ return '<dt>' + k.name + '</dt><dd>' + tally(k) + '</dd>'; }).join('') + '</dl>' : '') + '</div>'; }).join('');
  return '<div class="att"><div><div class="days"><button class="icon-btn" data-month="-1" aria-label="Previous month"' + (att.month <= D.calendar.classesStart.slice(0, 7) ? ' disabled' : '') + '>&#8249;</button><b>' + E.isoToDate(first).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) + '</b><button class="icon-btn" data-month="1" aria-label="Next month"' + (att.month >= D.calendar.classesEnd.slice(0, 7) ? ' disabled' : '') + '>&#8250;</button></div>' + h + '</div>' +
    '<div><h2>' + longDay(att.iso) + '</h2>' + day + (ahead ? '<p class="quiet">You can mark ' + (byDay[att.iso] && byDay[att.iso].length === 1 ? 'it' : 'these') + ' once the day comes.</p>' : '<div class="acts"><button class="btn" data-act="allday">Attended all day</button></div>') + '</div></div>' +
    '<h2>Courses</h2>' + courses +
    '<div class="acts">' + (undo ? '<button class="btn" data-act="undo">Undo</button>' : unmarked ? '<button class="btn" data-act="allpast">Mark the ' + unmarked + ' unmarked classes as attended</button>' : '') + '</div>' +
    '<p class="quiet" style="margin-top:16px">75% of each course\'s classes, with lectures, tutorials and labs counted together, comes from the last handbook. The new one may change it, so check it once it\'s out. Classes you haven\'t marked are counted as attended when working out how many you can miss. ' + marksSay() + ' The course coordinator\'s record is the one that counts.</p>';
}

/* ================= pages ================= */
// Signed in but not in the 2026 list, a senior say: what needs a timetable of one's own has nothing for them, so it isn't offered anywhere.
function shut(a){ return (!!a.me || a.id === 'news') && !me && !!NATIVE.account() || !!a.gone && a.gone(); }
function tilesHtml(){
  // Guests get what works without an entry number first (Dikshant Kansal's idea); students get their own things first.
  var all = APPS.filter(function(a){ return (!a.off || a.wide) && !shut(a); }), list = me ? all : all.filter(function(a){ return !a.me; }).concat(all.filter(function(a){ return a.me; }));
  return list.map(function(a){
    var b = a.badge && (me || !a.me) ? a.badge() : '';
    return '<a class="tile' + (a.wide ? ' wide' : '') + '" data-id="' + a.id + '" style="--c:' + a.c + '" href="#' + a.id + '"><span class="blk"><span class="face">' + ICONS(a.id) + '</span></span><b>' + a.name + '</b>' + (b ? '<em>' + esc(b) + '</em>' : '') + '</a>';
  }).join('');
}
function renderTiles(){ setHtml($('tiles'), tilesHtml()); PHONE.push(); }
var openId = null, openArg = '', openNote = null, trail = [];
function noMe(){ return '<p>' + esc(NATIVE.account() || 'This account') + ' isn\'t in the 2026 batch list, so there is no timetable to show.</p>'; }
function renderApp(){
  var f = document.activeElement, a = BY_ID[openId], el = $('appBody');
  if(!a || (f && f.matches('textarea, #appBody input:not([type=range]), #appBody select') && el.contains(f)) || (a.tab && PHONE.on && PHONE.own(openId))) return;
  if(!TT && (a.tab || a.id === 'br')) return setHtml(el, noTT(a.tab ? WAITS[a.tab] : 'There are no classes to change until it is.'));
  if(a.tab || a.id === 'br') return showBox(a, el);
  if(a.id === 'squads' && glide) return squadTick();   // under a finger
  DECK.keep(el, function(){ setHtml(el, a.me && !me && !(a.id === 'timetable' && seeing) ? noMe() : a.body()); }); if(a.id === 'squads') squadTick();
  if(a.id === 'timetable') dropIn(); if(a.id !== 'person') fillViews();
  if(a.id === 'person') landIn();
}
// Spectate's tabs and BR Tools are the real pages in a box; each is made once and kept.
function showBox(a, el){
  var b = NATIVE.box(a.tab ? 'spectate' : 'br', a.tab, function(tab){
    var x = APPS.filter(function(y){ return y.tab === tab; })[0]; if(!x || !openId || !BY_ID[openId].tab || x.id === openId) return;
    openId = x.id; openArg = ''; history.replaceState(null, '', '#' + x.id); heading(x); halls();
  });
  if(b.host.parentNode !== el){ el.__h = null; el.innerHTML = '<div id="halls"></div>'; el.appendChild(b.host); }
  halls();
  var t = a.tab && b.root.querySelector('.tab[data-tab="' + a.tab + '"]'); if(t && !t.classList.contains('active')) t.click();
  if(a.id === 'br' && openArg){ var g = openArg.split('|'); window.__brGo = { iso: g[0], s: +g[1], subject: g[2] }; openArg = ''; document.dispatchEvent(new CustomEvent('thirty:brgo')); }
  if(openArg && (a.tab === 'rooms' || a.tab === 'courses')){
    var all = b.root.querySelector('#' + (a.tab === 'rooms' ? 'roomFilter' : 'courseFilter') + ' [data-f="all"]'), i = b.root.getElementById(a.tab === 'rooms' ? 'roomSearch' : 'courseSearch');
    all.click(); i.value = openArg; i.dispatchEvent(new Event('input', { bubbles: true })); openArg = '';
  }
  fillViews();
}
function halls(){ if($('halls')) setHtml($('halls'), openId === 'rooms' ? hallsHtml() : ''); }
function heading(a){ $('app').style.setProperty('--c', a.c); $('appIcon').innerHTML = ICONS(a.id === 'person' ? 'squads' : a.id); $('appTitle').textContent = a.name; document.title = a.name + ' — THIRTY@RPR'; $('app').classList.toggle('roomy', !!a.tab || a.id === 'br'); $('app').classList.toggle('squads', a.id === 'squads'); }
function renderAll(){ if(openId === 'bath' && !bathMine()) return route(); repBtn(); hello(); newsBar(); drawDay(); renderTiles(); if(openId) renderApp(); dressStage(); PHONE.push(); }
// Opening an app turns the campus to the place it is about.
function openPlace(){
  var b = busySpot(), x;
  if(openId === 'timetable') return b.id; if(openId === 'mess') return mess(); if(openId === 'attendance') return 'lhc'; if(openId === 'squads') return 'sac'; if(openId === 'team') return 'spiral'; if(openId === 'buses') return 'bus';
  if(openId === 'exams' && me){ x = exams().filter(function(e){ return e.iso >= E.todayISO(); })[0]; return x && placeOf(x.it.venue) || 'aud'; }
  return null;
}
var homeY = 0, WHOLE = { x: 372, z: 196, d: 440, pitch: .72, yaw: .3 };
function route(first){
  var h = location.hash.slice(1).split('/'), id = h[0], arg = ''; try { arg = decodeURIComponent(h[1] || ''); } catch(e){}
  if(!BY_ID[id] || (BY_ID[id].rep && !isRep()) || (BY_ID[id].gone && BY_ID[id].gone())) id = null;
  if(id === openId && arg === openArg && !first) return;
  if($('appBody').contains(document.activeElement)) document.activeElement.blur();   // a focused field would hold the old app's page in place
  var from = openId, was = from && '#' + from + (openArg ? '/' + openArg : ''), key = id && '#' + id + (arg ? '/' + arg : '');
  if(!id) trail = []; else if(trail[trail.length - 1] === key) trail.pop(); else if(was) trail.push(was);
  if(id !== 'timetable' && id !== 'person') seeing = null; if(!id) mate = -1;
  openArg = arg; calOpen = false; $('backBtn').hidden = !trail.length;
  var tile = $('tiles').querySelector('[data-id="' + (id || from) + '"]'), box = tile && tile.firstChild.getBoundingClientRect();
  if(id && !from) homeY = scrollY;
  openId = id; if(id !== 'map'){ nameOnly = null; guideKey = ''; if(map3) map3.preview(null); } if(PHONE.on) document.documentElement.classList.toggle('own-screen', !!id && PHONE.own(id));   // before the page's own screen shows, or it flashes behind the app's
  $('home').hidden = !!id; $('app').hidden = !id; $('pin').hidden = !!id || !places[spot]; undo = null;
  telEdit = telErr = ''; if(id === 'attendance') setTimeout(function(){ syncMarks(true); }, first ? 1500 : 0); if(id === 'squads') setTimeout(function(){ syncSquads(true); }, first ? 1500 : 0);
  document.title = 'Home (draft) — THIRTY@RPR'; if(id === 'resources') NATIVE.open(function(){ if(openId === 'resources') tell(); });
  if(id){ heading(BY_ID[id]); $('appBody').__h = null; $('appBody').innerHTML = ''; }
  renderAll(); showNames(); if(map3) map3.rest(!!openId); if(id) $('appBody').scrollTop = 0; scrollTo(0, id ? 0 : homeY);
  if(first) return;
  if(id) lookAt(openPlace(), 1000, id === 'map' && PHONE.on ? WHOLE : null);   // the app's map has the whole screen, so it starts with the whole campus
  else { var on = map3 && map3.running(), there = places[spot] ? spot : null; lookAt(there, 900, on && there ? { x: map3.me.x, z: map3.me.z, follow: true, d: innerWidth < innerHeight ? 150 : 120 } : null); if(!on) arrived(spot); }
  if(id && tour.on) endTour(true);
  if(id === 'find') $('find').focus(); else if(id === 'settings' && arg === 'elective'){ setTimeout(function(){ var er = $('myElectiveRow'); if(er) er.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); }, 60); } else if(id && !$('panel').contains(document.activeElement)) $('appTitle').focus({ preventScroll: true }); else if(from){ tile = $('tiles').querySelector('[data-id="' + from + '"]'); if(tile) tile.focus({ preventScroll: true }); }
  if(id && !from && box && box.width && !calm){   // the block you hit grows into its app
    var p = $('panel').getBoundingClientRect(), s = box.width / p.width;
    $('panel').animate([{ transform: 'translate(' + (box.left - p.left) + 'px,' + (box.top - p.top) + 'px) scale(' + s + ',' + box.height / p.height + ')' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.9,.25,1.08)' });
  }
}
function toDay(iso){ if(view.t == null) view.t = view.iso === E.todayISO() ? E.nowMinutes() : null; view.iso = iso; altOn = false; if(iso === E.todayISO()) view.t = null; calMonth = iso.slice(0, 7); renderAll(); }
// The date between the arrows on the day card opens the same calendar.
function openCal(){ calMonth = view.iso.slice(0, 7); fillCal(); $('calPop').showModal(); }
function fillCal(){ $('calPop').innerHTML = '<div class="in">' + calHtml() + '<div class="acts"><button class="btn" data-pick="' + E.todayISO() + '">Today</button><button class="btn quiet" data-shut>Close</button></div></div>'; }
function go(days){ toDay(E.addDaysISO(view.iso, days)); }

function login(v){
  v = v.trim().toUpperCase(); if(!D.roster[v]) return false;
  me = D.roster[v]; myElective(); stale = true; document.activeElement.blur(); renderTiles(); try { localStorage.setItem('thirtyatrpr_entry', v); } catch(err){}
  myHome(); mySquads(); wearMine(); syncSkin(); syncHome(); syncSquads(); syncMarks(); daysOf(me); renderAll(); setTimeout(firstAsk, 400);
  return true;
}
function init(){
  // On a computer only: the app does more. Closed, it stays away until the site is opened again.
  if(onComputer() && !PHONE.on){ try { $('getApp').hidden = sessionStorage.getItem('thirtyatrpr_app_note') === 'closed'; } catch(e){ $('getApp').hidden = false; } $('getAppX').addEventListener('click', function(){ $('getApp').hidden = true; try { sessionStorage.setItem('thirtyatrpr_app_note', 'closed'); } catch(e){} }); }
  $('scrub').min = FROM; $('scrub').max = TO;
  document.addEventListener('click', function(e){
    var b = e.target.closest('button'); if(!b) return;
    var act = b.getAttribute('data-act'), m, k, f = document.activeElement;
    if(f && f !== b && f.matches('input, textarea, select') && $('appBody').contains(f)) f.blur();   // Safari keeps the field focused after a button is pressed
    if(b.dataset.bath) return bathChange(b.dataset.bath);
    if(appClick(b, act)) return;
    if(b.hasAttribute('data-day')) go(+b.getAttribute('data-day'));
    else if(b.dataset.look){ store(LOOK, b.dataset.look); dress(); b.parentNode.querySelectorAll('button').forEach(function(x){ x.setAttribute('aria-pressed', x === b); }); }
    else if(b.id === 'roomBtn'){ if(indoors){ stayOut = true; var at = indoors; leaveRoom(); lookAt(at, 0); roomUi(); } else { stayOut = false; var door = roomHere(); if(door) enterRoom(door); else roomUi(); } }
    else if(b.id === 'namesBtn'){ namesOn = !namesOn; showNames(); }
    else if(b.id === 'skyBtn') lookDown();
    else if(b.id === 'dayName') openCal();
    else if(b.id === 'wx'){ SKY.next(); moveTime(); }
    else if(b.id === 'backNow'){ view = { iso: E.todayISO(), t: null }; renderAll(); }
    else if(b.hasAttribute('data-menu')) location.hash = 'mess/' + b.getAttribute('data-menu');
    else if(b.hasAttribute('data-place')){ k = places[b.getAttribute('data-place')]; m = b.getAttribute('data-place'); location.hash = ''; route(); if(!down && !PHONE.on) setDown(true); /* or the day card hides the place */ lookAt(m, 1200, { d: 130 }); showSign(k[0], k[1], map3.roof(k[1], k[2]) + 1, k[2]); }
    else if(act === 'reload') location.reload();
    else if(act === 'classday'){ view = D.debug ? busyDay() : firstDay(); renderAll(); }
    else if(b.hasAttribute('data-att')){ att.iso = b.getAttribute('data-att'); renderApp(); }
    else if(b.hasAttribute('data-month')){ var d = E.isoToDate(att.month + '-15'); d.setMonth(d.getMonth() + +b.getAttribute('data-month')); att.month = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); renderApp(); }
    else if(b.hasAttribute('data-v')){ m = marks(); k = b.parentNode.getAttribute('data-key'); if(m[k] === b.getAttribute('data-v')) delete m[k]; else m[k] = b.getAttribute('data-v'); undo = null; saveMarks(m); renderApp(); }
    else if(act === 'allday' || act === 'allpast'){
      m = marks(); undo = JSON.stringify(m); var today = E.todayISO(), min = E.nowMinutes();
      sessions().forEach(function(s){ if(act === 'allday' ? s.iso === att.iso : !m[s.key] && (autos()[s.key] || {}).v !== 'n' && (s.iso < today || (s.iso === today && s.e <= min))) m[s.key] = 'a'; });
      saveMarks(m); renderApp();
    }
    else if(act === 'undo'){ saveMarks(JSON.parse(undo)); undo = null; renderApp(); }
  });
  document.addEventListener('submit', function(e){
    e.preventDefault(); appSubmit(e.target);
  });
  $('calPop').addEventListener('click', function(e){
    var b = e.target.closest('button'), g; if(!b){ if(e.target === this) this.close(); return; } e.stopPropagation();
    if(b.hasAttribute('data-calm')){ g = E.isoToDate(calMonth + '-15'); g.setMonth(g.getMonth() + +b.getAttribute('data-calm')); calMonth = g.getFullYear() + '-' + String(g.getMonth() + 1).padStart(2, '0'); fillCal(); this.querySelector('[data-calm="' + b.getAttribute('data-calm') + '"]').focus(); }
    else { this.close(); if(b.hasAttribute('data-pick')) toDay(b.getAttribute('data-pick')); }
  });
  $('setup').addEventListener('click', function(e){ var b = e.target.closest('[data-set]'); if(b) setSetup(b.dataset.set, b.dataset.a, b.dataset.b); });
  $('setup').addEventListener('input', function(e){ if(e.target.dataset.slide) setSetup('slide', +e.target.value); });
  addEventListener('keydown', function(e){ if(e.key === 'Escape' && setup && !setup.hello && !document.querySelector('dialog[open]')) setSetup('skip'); });
  $('appBody').addEventListener('input', function(e){
    var el = e.target; if(el.hasAttribute('data-note')) saveNote('c', el.getAttribute('data-note'), el.value);
  });
  $('appBody').addEventListener('change', function(e){ if(e.target.matches('[data-note]')) setTimeout(renderApp, 0); });
  $('appBody').addEventListener('toggle', function(e){ var k = e.target.getAttribute('data-k'); if(!k) return; if(e.target.open) openNote = k; else if(openNote === k) openNote = null; }, true);
  $('scrub').addEventListener('input', function(){ slideTo(+this.value); });
  $('scrub').addEventListener('pointerdown', function(){ this.step = 1; }); $('scrub').addEventListener('keydown', function(){ this.step = 5; });
  $('scrub').addEventListener('change', letGo);
  $('appBody').addEventListener('input', function(e){ if(e.target.id !== 'sqScrub') return; var b = $('panel').getBoundingClientRect(); $('sqThumb').style.left = (e.target.value - FROM) / (TO - FROM) * 100 + '%'; slideTo(+e.target.value, [[b.left, b.top, b.right, b.bottom]]); });
  $('appBody').addEventListener('change', function(e){ if(e.target.id === 'sqScrub') letGo(); });
  $('appBody').addEventListener('input', function(e){ appInput(e.target); if(e.target.id === 'find') $('found').innerHTML = foundHtml(e.target.value); });
  $('appBody').addEventListener('keydown', function(e){ if(e.target.id === 'find' && e.key === 'Enter'){ var f = $('found').querySelector('.hit'); e.preventDefault(); if(f && e.target.value.trim()) f.click(); } });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && openId && !$('calPop').open && !e.target.closest('.embed')) location.hash = ''; });
  var w = 0; addEventListener('resize', function(){ cancelAnimationFrame(w); w = requestAnimationFrame(function(){ if(!map3 || GAME.on()) return; map3.size(innerWidth, innerHeight); if(down) $('home').style.transform = 'translateY(' + dropBy() + 'px)'; reframe(0); }); });
  addEventListener('hashchange', function(){ route(); });
  DECK.watch($('appBody')); document.addEventListener('thirty:views', fillViews);
  $('mark').addEventListener('click', function(e){ if(!location.hash){ e.preventDefault(); GAME.start(); } });   // in an app it still leads home
  $('finder').addEventListener('click', function(){ var m = map3.me; mine = false; lookAt(ownSpot(), 700, m.on ? { x: m.x, z: m.z, follow: map3.running(), d: innerWidth < innerHeight ? 150 : 120 } : null); });
  var sky_ = function(){ bathMemo = null; moveTime(); if(openId === 'bath') renderApp(); if(me) hello(); PHONE.push(); }; SKY.load(sky_); var beat = function(){ setTimeout(beat, 60050 - Date.now() % 60000); if(document.hidden) return; SKY.load(sky_); if(openId === 'bath') renderApp(); if(me) hello(); if(isLive()){ moveTime(); renderTiles(); } }; setTimeout(beat, 60050 - Date.now() % 60000);   // on the minute, so the clock agrees with the phone's
  $('appBody').addEventListener('change', function(e){ appChange(e.target); });
  $('sizeBtn').addEventListener('click', function(){ var on = $('app').classList.toggle('wide'); store('thirtyatrpr_home_wide', on); sizeName(); });
  $('app').classList.toggle('wide', load('thirtyatrpr_home_wide', false)); sizeName();
  $('gear').innerHTML = ICONS('settings'); swipes(); if(D.debug) document.querySelector('.draft').textContent = 'Sem 1 data'; if(D.draft) document.querySelector('.draft').textContent = D.draft.badge; (TT && !D.draft ? Promise.resolve(false) : NATIVE.team()).then(function(x){ if(x) location.reload(); else PHONE.checked(); }, function(){ PHONE.checked(); });
  started = true; document.body.classList.add('ready'); newsBar(); setTimeout(lookForNews, 3000); setTimeout(lookForHours, 3500); setTimeout(syncSquads, 2000); setTimeout(syncMarks, 2500); setTimeout(countMe, 6000); window.addEventListener('online', function(){ syncSquads(); syncMarks(); }); document.addEventListener('visibilitychange', function(){ if(document.hidden) return void (me && !markTimes(me.entry).up && syncMarks()); if(!document.hidden){ if(bathMine()){ nowText(); if(openId === 'bath') renderApp(); PHONE.push(); } countMe(); lookForNews(); syncSquads(); syncMarks(); } });
  myElective(); myHome(); mySquads(); if(me){ daysOf(me); }
  setInterval(function(){ if(!document.hidden && openId === 'rooms') halls(); }, 60000);
  route(true); if(!PHONE.on && !NATIVE.account()) gate(); startMap(); keepOffline();
  setTimeout(function(){ if(live === 'wait') noLive(); }, 12000);
}
// Live changes, with the dashboard's own safety net: the copy this device last received, if it is under a day old, and labelled.
var sig = null, savedAt = 0;
function savedLine(){ var d = new Date(savedAt); return 'Can\'t check for changes right now. Showing the ones from ' + T(d.getHours() * 60 + d.getMinutes()) + (d.toDateString() === new Date().toDateString() ? '' : ' yesterday') + '.'; }
// Opens without a connection too. The site's worker (sw.js) keeps what it fetches, but it isn't in charge on a first visit, so that visit's files are saved here.
function keepOffline(){
  if(!('serviceWorker' in navigator) || !window.caches || D.debug) return;
  navigator.serviceWorker.register('/sw.js').then(function(){ return navigator.serviceWorker.ready; }).then(function(){ return caches.keys(); }).then(function(k){
    k = k.filter(function(x){ return /^thirtyatrpr-v\d+$/.test(x); }).sort(function(a, b){ return a.slice(13) - b.slice(13); }).pop(); if(!k) return;
    return caches.open(k).then(function(c){ return Promise.all([location.pathname, '/home/campus.json?v=b37cdab2ce', '/home/around.json?v=f40b044582'].concat([].map.call(document.querySelectorAll('script[src^="/home/"], link[href^="/home/"][rel=stylesheet]'), function(e){ return e.getAttribute('src') || e.getAttribute('href'); })).map(function(u){ return c.match(u).then(function(hit){ return hit || c.add(u); }); })); });
  }).catch(function(){});
}
function useOverlay(docs, how){ E.setOverlay(docs); S.fresh(); stale = true; live = how; if(started) renderAll(); }
// Semester 1 (?data=sem1) brings its own changes along; anything saved since then comes on top.
function withOld(docs){ return D.changes ? D.changes.filter(function(c){ return !docs.some(function(d){ return d.id === c.id; }); }).concat(docs) : docs; }
function noLive(ev){
  if(live === 'ok' && !D.changes && ev && ev.detail === 'offline'){   // it was up to date until this moment
    savedAt = Date.now(); store(S.OVERLAY_CACHE_KEY, { t: savedAt, docs: window.__liveOverlay || [] }); live = 'saved'; stale = true; if(started) renderAll(); return;
  }
  if(live === 'ok' || live === 'saved') return; if(D.changes) return useOverlay(D.changes, 'ok');
  var c = load(S.OVERLAY_CACHE_KEY, null);
  if(c && c.docs && c.t && Date.now() - c.t < 864e5){ savedAt = c.t; useOverlay(c.docs, 'saved'); } else { live = 'fail'; if(started) renderAll(); }
}
document.addEventListener('thirty:overlay', function(){
  var docs = withOld(window.__liveOverlay || []), x = S.overlaySig(docs);
  store(S.OVERLAY_CACHE_KEY, { t: Date.now(), docs: docs });
  if(live === 'ok' && x === sig) return;
  sig = x; useOverlay(docs, 'ok');
});
document.addEventListener('thirty:overlay-failed', noLive);
// Asks once more: after a lost connection, or every few minutes when the SDK (which would say it by itself) never loaded.
var asked_ = 0;
function askAgain(){
  if(!window.__overlayAsk || document.hidden || live === 'wait' || D.changes || (live === 'ok' && (window.__liveOverlaySdk || Date.now() - asked_ < 3e5)) || Date.now() - asked_ < 5000) return; asked_ = Date.now();
  window.__overlayAsk().then(function(docs){ if(!docs || (live === 'ok' && window.__liveOverlaySdk)) return; window.__liveOverlay = docs; document.dispatchEvent(new CustomEvent('thirty:overlay')); });
}
window.addEventListener('online', askAgain); document.addEventListener('visibilitychange', askAgain); setInterval(askAgain, 30000);
window.addEventListener('offline', function(){ noLive({ detail: 'offline' }); });
if(window.__overlayFast && window.__overlayFast.then) window.__overlayFast.then(function(docs){ if(docs && !window.__liveOverlaySdk){ window.__liveOverlay = docs; document.dispatchEvent(new CustomEvent('thirty:overlay')); } });
/* ================= new user tour ================= */
var TOUR_KEY = 'thirtyatrpr_tour', tour = { on: false, i: 0, steps: [], el: null, last: null };
function tourDone(){ if(!me) return true; var t = load(TOUR_KEY, {}); return !!(t && t[me.entry]); }
function markTourDone(){ if(!me) return; var t = load(TOUR_KEY, {}); if(!t || typeof t !== 'object') t = {}; t[me.entry] = 1; store(TOUR_KEY, t); }
function tourSteps(){
  var steps = [
    { id: 'menu', target: '#tray', icon: 'timetable', c: '#2f86e0', title: 'App menu',
      text: 'Everything in the app opens from here.' },
    { id: 'attendance', target: '.tile[data-id="attendance"]', icon: 'attendance', c: '#ffc21a', title: 'Attendance',
      text: 'Mark your classes here and see how many more you can miss. The Android app can mark them for you.' },
    { id: 'squads', target: '.tile[data-id="squads"]', icon: 'squads', c: '#f0559b', title: 'Squads',
      text: 'Make a squad and see your friends\' timetables next to yours. It finds when you\'re all free, so you can have a burger together.' },
    { id: 'spectate', target: '.tile[data-id="spectate"]', icon: 'spectate', c: '#38aef0', title: 'Spectate',
      text: 'See when any group is free, for example to plan a club session for them.' },
    { id: 'find', target: '.tile[data-id="find"]', icon: 'find', c: '#fff0cc', title: 'Find',
      text: 'Can\'t find something in the app? Search for it here :)' },
    { id: 'resources', target: '.tile[data-id="resources"]', icon: 'resources', c: '#46558f', title: 'Resources',
      text: 'Notes, slides and papers for each of your subjects.' },
    { id: 'settings', target: '.top .gear', icon: 'settings', c: '#c9d0e4', title: 'Settings',
      text: 'Change how the app looks, and set your day the way you like it.' }
  ];
  if($('pickElective')) steps.push({
    id: 'elective', target: '#pickElective', icon: 'settings', c: '#ffc21a', title: 'My elective',
    text: 'Pick your elective, so your timetable is complete.'
  });
  return steps.filter(function(s){
    var el = document.querySelector(s.target);
    return el && el.getClientRects().length > 0;
  });
}
function ensureTourEl(){
  if(tour.el) return tour.el;
  var el = document.createElement('div');
  el.id = 'tour';
  el.hidden = true;
  el.innerHTML =
    '<div id="tourShade" aria-hidden="true"></div>' +
    '<div id="tourSpot" aria-hidden="true"></div>' +
    '<section id="tourCard" class="box" role="dialog" aria-labelledby="tourTitle" aria-describedby="tourText">' +
      '<div class="in">' +
        '<div class="tour-head">' +
          '<span class="mini" id="tourIcon"></span>' +
          '<div class="tour-meta">' +
            '<h2 id="tourTitle" tabindex="-1"></h2>' +
            '<span class="tour-count" id="tourCount"></span>' +
          '</div>' +
        '</div>' +
        '<div class="tour-body">' +
          '<div class="tour-dots" id="tourDots" aria-hidden="true"></div>' +
          '<p id="tourText"></p>' +
          '<div class="tour-acts">' +
            '<button class="btn go" id="tourNext" type="button">Next</button>' +
            '<button class="btn tour-skip" id="tourSkip" type="button">Skip tour</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<i id="tourArrow" aria-hidden="true"></i>' +
    '</section>';
  document.body.appendChild(el);
  el.querySelector('#tourNext').addEventListener('click', function(){
    if(tour.i + 1 < tour.steps.length){ tour.i++; renderTour(); }
    else endTour(true);
  });
  el.querySelector('#tourSkip').addEventListener('click', function(){ endTour(true); });
  el.querySelector('#tourShade').addEventListener('click', function(e){
    var s = tour.steps[tour.i];
    if(s && s.id === 'elective'){
      var t = document.querySelector(s.target);
      if(t){
        var r = t.getBoundingClientRect(), p = 8;
        if(e.clientX >= r.left - p && e.clientX <= r.right + p && e.clientY >= r.top - p && e.clientY <= r.bottom + p){
          endTour(true);
          location.hash = 'settings/elective';
        }
      }
    }
  });
  addEventListener('resize', placeTour);
  addEventListener('scroll', placeTour, true);
  addEventListener('keydown', function(e){
    if(!tour.on) return;
    if(e.key === 'Escape'){ e.preventDefault(); endTour(true); }
  });
  tour.el = el;
  return el;
}
function placeTour(){
  if(!tour.on || !tour.el) return;
  var s = tour.steps[tour.i], t = s && document.querySelector(s.target);
  if(!t || !t.getClientRects().length) return;
  var r = t.getBoundingClientRect(), pad = s.id === 'menu' ? 6 : s.id === 'elective' ? 7 : 8;
  var sx = Math.max(4, r.left - pad), sy = Math.max(4, r.top - pad);
  var sw = Math.min(innerWidth - sx - 4, r.width + pad * 2);
  var sh = Math.min(innerHeight - sy - 4, r.height + pad * 2);
  var spot = tour.el.querySelector('#tourSpot');
  spot.style.left = Math.round(sx) + 'px';
  spot.style.top = Math.round(sy) + 'px';
  spot.style.width = Math.round(Math.max(24, sw)) + 'px';
  spot.style.height = Math.round(Math.max(24, sh)) + 'px';
  var card = tour.el.querySelector('#tourCard'), arrow = tour.el.querySelector('#tourArrow');
  var cw = Math.min(360, innerWidth - 24);
  card.style.width = cw + 'px';
  var ch = card.offsetHeight || 190;
  var spaceAbove = sy - 16, spaceBelow = innerHeight - (sy + sh) - 16;
  var above = spaceAbove >= ch || spaceAbove >= spaceBelow;
  var left = Math.round(Math.max(12, Math.min(innerWidth - cw - 12, sx + sw / 2 - cw / 2)));
  var top = Math.round(above ? Math.max(12, sy - ch - 18) : Math.min(innerHeight - ch - 12, sy + sh + 18));
  card.style.left = left + 'px';
  card.style.top = top + 'px';
  var ax = Math.round(Math.max(20, Math.min(cw - 36, sx + sw / 2 - left - 8)));
  arrow.style.left = ax + 'px';
  arrow.className = above ? 'down' : 'up';
}
function renderTour(){
  var s = tour.steps[tour.i]; if(!s) return endTour(true);
  var t = document.querySelector(s.target);
  if(!t){ if(++tour.i < tour.steps.length) return renderTour(); return endTour(true); }
  if(t.scrollIntoView) t.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  var el = ensureTourEl(), last = tour.i === tour.steps.length - 1;
  el.hidden = false;
  el.querySelector('#tourIcon').style.setProperty('--c', s.c);
  el.querySelector('#tourIcon').innerHTML = ICONS(s.icon);
  el.querySelector('#tourTitle').textContent = s.title;
  el.querySelector('#tourCount').textContent = (tour.i + 1) + ' / ' + tour.steps.length;
  el.querySelector('#tourText').textContent = s.text;
  el.querySelector('#tourDots').innerHTML = tour.steps.map(function(x, i){ return '<i' + (i <= tour.i ? ' class="on"' : '') + '></i>'; }).join('');
  el.querySelector('#tourNext').textContent = last ? 'Done' : 'Next';
  el.querySelector('#tourSkip').hidden = last;
  var card = el.querySelector('#tourCard');
  card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
  placeTour();
  requestAnimationFrame(placeTour);
  setTimeout(placeTour, 80);
  el.querySelector('#tourNext').focus({ preventScroll: true });
}
function startTour(force){
  if(PHONE.on || !me || openId || setup || GAME.on() || tour.on) return;
  if(!force && tourDone()) return;
  var wasDown = down;
  if(wasDown) setDown(false);
  var run = function(){
    if(PHONE.on || !me || openId || setup || GAME.on()) return;
    var steps = tourSteps();
    if(!steps.length) return;
    tour.last = document.activeElement;
    tour.on = true;
    tour.steps = steps;
    tour.i = 0;
    document.documentElement.classList.add('touring');
    renderTour();
  };
  if(wasDown) setTimeout(run, 360); else run();
}
function maybeStartTour(){
  if(PHONE.on || !me || openId || setup || GAME.on() || tour.on || tourDone()) return;
  startTour(false);
}
function endTour(save){
  if(!tour.on) return;
  tour.on = false;
  document.documentElement.classList.remove('touring');
  if(tour.el) tour.el.hidden = true;
  if(save) markTourDone();
  if(tour.last && tour.last.focus && !openId && document.contains(tour.last)){
    try { tour.last.focus({ preventScroll: true }); } catch(e){}
  }
  tour.last = null;
}

/* ---- the game: the campus at its real size, on foot ---- */
// An easter egg: nothing on the page mentions it, and a tap on the logo opens it. It fills the screen, sideways on a phone. The engine (WORLD.play) does the walking and the camera; this is the controls and what shows on top.
var GAME = (function(){
  var on = false, P = null, turned = false, keys = {}, stick = null, look = null, plan = null, here = '', hereOff = 0, hintOff = 0, full = false, touch = false, W = 0, H = 0, aim = null;
  var AHEAD = /^(KeyW|ArrowUp)$/, tapped = {}, freed = -1e4, shut = false;   // forward twice, quickly, and held: a sprint, as in Minecraft
  var SAVE = 'thirty_walk', todo = null;
  function el(id){ return document.getElementById(id); }
  function fit(){   // a phone held upright (or one that won't turn by itself) gets the picture turned for it
    if(!on) return; var w = innerWidth, h = innerHeight; turned = touch && h > w; W = turned ? h : w; H = turned ? w : h;
    var s = document.documentElement.style; s.setProperty('--gw', W + 'px'); s.setProperty('--gh', H + 'px'); document.body.classList.toggle('turned', turned); map3.size(W, H);
  }
  function at(e){ return turned ? { x: e.clientY, y: innerWidth - e.clientX } : { x: e.clientX, y: e.clientY }; }
  function push(){   // keys and stick together say where to go
    var x = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0), y = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0), n = Math.hypot(x, y) || 1;
    P.mx = x / n; P.my = y / n; P.run = !!(keys.ShiftLeft || keys.ShiftRight || keys.dash); P.jump = !!keys.Space || !!keys.tap;
    if(stick){ P.mx = stick.x; P.my = -stick.y; P.run = Math.hypot(stick.x, stick.y) > .92; }
  }
  function keep(){ if(on) store(SAVE, { first: P.first }); }   // which view you like
  // What the one action button (or E) does here: through a door, on to a cycle, or back off.
  function act(){
    if(P.room) return { t: 'Go outside', f: function(){ map3.exit(); } };
    if(P.ride) return { t: 'Get off', f: function(){ map3.ride(false); } };
    var st = map3.stairs() || [], rooms = map3.rooms() || {}, door = P.y > .8 && st.length && Math.hypot(P.x - st[2], P.z - st[3]) < 2 ? 'lhc1' : ['lhc', 'aud', 'lib', 'sab'].filter(function(id){ return P.y < .8 && places[id] && Math.hypot(P.x - places[id][3], P.z - places[id][4]) < 2.5; })[0];
    if(door && rooms[door]) return { t: 'Go inside', f: function(){ map3.enter(door); title(rooms[door].name); } };
    var near = P.bike && Math.hypot(P.x - P.bike.x, P.z - P.bike.z) < .8; if(!near && P.y < .5) for(var c = map3.cycles(), i = 0; i < c.length && !near; i += 3) near = Math.hypot(P.x - c[i], P.z - c[i + 1]) < .8;
    return near ? { t: 'Ride', f: function(){ map3.ride(true); } } : null;
  }
  function doIt(){ if(!on || !todo) return; var f = todo.f; todo = null; f(); push(); keep(); }
  function title(s){ var t = el('gameName'); t.textContent = s; t.classList.add('show'); clearTimeout(hereOff); hereOff = setTimeout(function(){ t.classList.remove('show'); }, 3500); }

  /* ---- teleport ---- */
  // A picture of every place; a tap drops you outside its door. On a keyboard / opens it with the command begun, so "/tp library" and Enter does it all.
  var tpAt = 0, tpBest = '', tpAll = null, tpLeft = [], tpWhen = '';
  function tpOpen(){ return !el('gameTp').hidden; }
  function busy(){ return tpOpen() || !el('gameCard').hidden; }
  function tp(show, words){
    var box = el('gameTp'), q = el('gameTpQ'); clearTimeout(tpAt); if(!show){ if(box.hidden) return; box.hidden = true; q.blur(); map3.freeze(false); if(on && !touch){ el('game').focus({ preventScroll: true }); grab(); } return; }
    keys = {}; stick = look = null; knob(); push(); el('gameHint').classList.remove('show'); el('gameCard').hidden = true; box.hidden = false; box.scrollTop = 0; map3.freeze(true); if(document.pointerLockElement) document.exitPointerLock();
    if(!tpAll){
      tpAll = []; var by = {}; Object.keys(places).forEach(function(k){ var s = SORT[k] || 'Around campus'; (by[s] = by[s] || []).push(k); });
      el('gameTpList').innerHTML = ['Hostels', 'Eat', 'Study', 'Play', 'Around campus'].map(function(s){ var l = by[s].sort(function(a, b){ return places[a][0] < places[b][0] ? -1 : 1; }); tpAll = tpAll.concat(l); return '<section><h2>' + s + '</h2><div>' + l.map(function(k){ return '<button data-tp="' + k + '"><span class="pic" aria-hidden="true"></span><b>' + esc(places[k][0]) + '</b></button>'; }).join('') + '</div></section>'; }).join('');
    }
    var when = [view.iso, Math.floor(nowT() / 15), air.name].join(); if(when !== tpWhen){ tpWhen = when; tpLeft = tpAll.slice(); el('gameTpList').style.setProperty('--sky', 'linear-gradient(' + lit.sky[0] + ',' + lit.sky[1] + ')'); }   // the pictures are in the light and weather of now, and are taken again when that has changed
    q.value = words || ''; sift(); if(!touch){ q.focus({ preventScroll: true }); q.setSelectionRange(q.value.length, q.value.length); } tpAt = setTimeout(tpPics, 60);
  }
  function tpPics(){   // a few at a time, so the menu can already be used
    if(!on || !tpOpen() || !tpLeft.length) return; var l = tpLeft.splice(0, 3);
    try { map3.shots(l.map(function(id){ var p = places[id], v = SORT[id] === 'Eat' && p[5] > 1 && id !== 'duc' ? [21, facingDoor(p) * 180 / Math.PI, .36] : aimAt(id); return { x: v[3] || p[1], z: v[4] || p[2], d: v[0], yaw: v[1] * Math.PI / 180, pitch: v[2] || .42 }; }), lit, 260, 170, false, air).forEach(function(c, i){ el('gameTpList').querySelector('[data-tp="' + l[i] + '"] .pic').replaceChildren(c); }); } catch(e){ console.warn(e); }
    tpAt = setTimeout(tpPics, 30);
  }
  function sift(){   // the names that fit what is typed; the best one is gold, and Enter goes there
    var q = el('gameTpQ').value.toLowerCase().replace(/^\s*\/?\s*(tp\b)?/, '').replace(/[^a-z0-9]+/g, ' ').trim(), top = 0; tpBest = '';
    el('gameTpList').querySelectorAll('button').forEach(function(b){
      var k = b.dataset.tp, l = [k, places[k][0], places[k][6]].map(function(s){ return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }), s = !q ? 0 : Math.max.apply(null, l.map(function(n){ return n === q ? 4 : n.indexOf(q) === 0 ? 3 : (' ' + n).indexOf(' ' + q) >= 0 ? 2 : n.indexOf(q) >= 0 ? 1 : 0; }));
      b.hidden = !!q && !s; b.classList.remove('best'); if(s > top){ top = s; tpBest = k; }
    });
    el('gameTpList').querySelectorAll('section').forEach(function(s){ s.hidden = !s.querySelector('button:not([hidden])'); }); el('gameTpNo').hidden = !q || !!tpBest;
    if(tpBest) el('gameTpList').querySelector('[data-tp="' + tpBest + '"]').classList.add('best');
  }
  function jumpTo(id){ var p = places[id]; if(!on || !p) return; map3.tp(p[3], p[4], p[1], p[2]); tp(false); push(); here = p[0]; title(p[0]); keep(); }

  /* ---- playing together ---- */
  // Only for people who press Join, signed in with their institute account. While they play, /walk/{uid} = { e: entry number, p: 'x,z,y,angle,riding,room' }
  // is live for the others who joined, and it is removed the moment they leave or lose connection. database.rules.json guards it.
  var T = null, net = null, joined = false, joining = false, mates = {}, offs = [], sent = '', sentAt = 0, was = 0, SHIRTS = [['kblue', '#3b8fe4'], ['kgreen', '#35b468'], ['kred', '#ef4038'], ['teal', '#2aa79c'], ['lilac', '#a884e6'], ['pink', '#f0639c'], ['lines', '#ffffff']];
  function first(e){ var s = D.roster[e]; return s ? S.titleCaseFirstName(s.name) : e; }
  function where(){ return [P.x.toFixed(2), P.z.toFixed(2), P.y.toFixed(2), P.a.toFixed(1), P.ride ? 1 : 0, P.room || ''].join(); }
  function card(show){ el('gameCard').hidden = !show; if(show){ keys = {}; stick = look = null; knob(); push(); if(document.pointerLockElement) document.exitPointerLock(); say(); } else if(on && !touch) grab(); }
  function say(err){
    var w = net && net.who(), n = Object.keys(mates).length, b = el('gameJoin');
    el('gameCardP').textContent = err || (joined ? (n ? n + (n === 1 ? ' other is' : ' others are') + ' on campus with you.' : 'No one else is on campus right now.') + ' They can see your first name and where you are.' : 'You see the others who are playing, and they see your first name and where you are, until you leave.');
    b.textContent = joined ? 'Leave the group' : joining ? 'Connecting' : w ? 'Join as ' + first(w) : 'Sign in and join'; b.disabled = joining; el('gameAlone').textContent = joined ? 'Keep playing' : 'Not now';
  }
  function team(){ var n = Object.keys(mates).length, b = el('gameTeam'); b.setAttribute('aria-pressed', joined); el('gameBar').hidden = !joined; el('game').classList.toggle('together', joined); b.textContent = joined ? (n + 1) + ' here' : 'Together'; if(!el('gameCard').hidden) say(); }
  function reach(){ return net ? Promise.resolve(net) : NATIVE.live().then(function(n){ net = n; return n; }); }
  function join(){
    var w = net.who(); if(!w){ joining = false; return say('Choose your @iitrpr.ac.in account to play together.'); }
    var R = net.R, id = net.auth.currentUser.uid, mine = R.ref(net.db, 'walk/' + id), all = R.query(R.ref(net.db, 'walk'), R.limitToFirst(60));
    joining = false; joined = true; mates = {}; store('thirty_together', true); T = { set: function(p){ R.set(R.child(mine, 'p'), p).catch(function(){}); }, end: function(){ R.remove(mine).catch(function(){}); R.goOffline(net.db); } }; R.goOnline(net.db);
    var put = function(s){ if(s.key === id) return; var v = s.val() || {}, q = String(v.p || '').split(','), n = q.slice(0, 4).map(Number); if(n.length < 4 || n.some(isNaN)) return;
      var m = mates[s.key], room = q[5] || null; if(!m || m.room !== room || Math.hypot(m.tx - n[0], m.tz - n[1]) > 12) m = mates[s.key] = { e: String(v.e), name: first(String(v.e)), x: n[0], z: n[1], y: n[2], a: n[3], pace: 0, step: 0, room: room }, m.look = SHIRTS[(String(v.e).split('').reduce(function(a, c){ return a * 31 + c.charCodeAt(0) | 0; }, 7) >>> 0) % SHIRTS.length], m.shirt = map3.shirt(m.look[0]);
      m.tx = n[0]; m.tz = n[1]; m.ty = n[2]; m.ta = n[3]; m.ride = q[4] === '1'; team(); };
    var fail = function(){ quit(); say('Could not connect. Try again in a moment.'); };
    offs = [R.onValue(R.ref(net.db, '.info/connected'), function(s){ if(!s.val() || !joined) return; R.onDisconnect(mine).remove(); sent = where(); R.set(mine, { e: w, p: sent }).catch(fail); }),
      R.onChildAdded(all, put, fail), R.onChildChanged(all, put), R.onChildRemoved(all, function(s){ delete mates[s.key]; team(); })];
    team(); say();
  }
  function quit(){ offs.forEach(function(f){ f(); }); offs = []; if(T) T.end(); T = null; joined = joining = false; mates = {}; map3.others([]); el('gameMates').textContent = ''; team(); }
  function ask(){ card(true); if(!net){ joining = true; say(); reach().then(function(){ joining = false; say(); }).catch(function(){ joining = false; say('Could not connect. Try again in a moment.'); }); } }
  function press(){   // the Join button. The sign-in window has to open straight from the tap, so everything it needs is loaded when the card opens
    if(joined){ store('thirty_together', false); quit(); return card(false); } if(!net) return ask(); joining = true; say();
    if(net.who()) return join(); full = false;   // the sign-in window closes full screen; the game stays
    net.signIn().then(function(){ if(on) join(); }).catch(function(e){ joining = false; say(/popup-closed|cancelled/.test(e.code) ? '' : 'Sign-in did not go through. Try again.'); });
  }
  function group(){   // move the others smoothly between the few places a second that arrive, and write their names over their heads
    var now = performance.now(), dt = Math.min(.1, (now - was) / 1000); was = now; if(!joined) return;
    if(now - sentAt > 400){ sentAt = now; var p = where(); if(p !== sent){ sent = p; T.set(p); } }
    var box = el('gameMates'), L = Object.keys(mates).map(function(k){ return mates[k]; }), k = 1 - Math.exp(-dt * 5); map3.others(L);
    L.forEach(function(m, i){
      var x = m.x, z = m.z, t = m.ta - m.a; m.x += (m.tx - m.x) * k; m.z += (m.tz - m.z) * k; m.y += (m.ty - m.y) * k; m.a += Math.atan2(Math.sin(t), Math.cos(t)) * k; var v = dt ? Math.hypot(m.x - x, m.z - z) / dt : 0; m.pace += (v - m.pace) * Math.min(1, dt * 10); if(m.pace < .05) m.pace = 0; m.step += Math.min(m.pace, m.ride ? 3 : 1.75) * (m.ride ? 3 : 8.5) * dt;
      var b = box.children[i] || box.appendChild(document.createElement('b')), far = Math.hypot(m.x - P.x, m.z - P.z), q = m.room === (P.room || null) && far < 45 && map3.over(m, .66); b.textContent = m.name; b.style.display = q && q.x > -80 && q.x < W + 80 && q.y > 0 && q.y < H ? '' : 'none'; if(q) b.style.transform = 'translate(' + q.x.toFixed(1) + 'px,' + q.y.toFixed(1) + 'px) translate(-50%,-100%)';
    });
    while(box.children.length > L.length) box.lastChild.remove();
    // The bar holds what is within 75 degrees of where you look. Someone in another building is shown at its door.
    var bar = el('gameBar'), wide = bar.clientWidth, out = function(q){ var p = q.room ? places[q.room === 'lhc1' ? 'lhc' : q.room] : null; return p ? [p[3], p[4]] : [q.x, q.z]; };
    L.forEach(function(m, i){
      var d = bar.children[i] || bar.appendChild(document.createElement('i')), one = m.room === (P.room || null), a = one ? [m.x, m.z] : out(m), c = one ? [P.x, P.z] : out(P), dx = a[0] - c[0], dz = a[1] - c[1], r = Math.hypot(dx, dz) * (one && P.room ? .2 : 1), w = P.yaw - Math.atan2(-dx, -dz); w = Math.atan2(Math.sin(w), Math.cos(w)) / 1.31;
      var s = r < 8 ? 18 : r < 25 ? 14 : r < 70 ? 10 : 6; d.style.display = Math.abs(w) < 1 && r > .05 ? '' : 'none'; d.style.width = d.style.height = s + 'px'; d.style.background = m.look[1]; d.style.transform = 'translate(' + ((w + 1) / 2 * wide - s / 2).toFixed(1) + 'px,-50%)';
    });
    while(bar.children.length > L.length) bar.lastChild.remove();
  }

  function start(){
    if(on || !map3) return; if(indoors) leaveRoom();
    touch = matchMedia('(pointer:coarse)').matches; keys = {}; stick = look = null; here = ''; aim = places[spot] || null;
    var h = places[hostel()] || places.mess1, o = load(SAVE, null); if(aim === h) aim = null;   // every game starts at your hostel's door, looking away from it
    P = map3.play(h[3], h[4], Math.atan2(h[1] - h[3], h[2] - h[4])); if(!P) return; P.first = !!(o && o.first);
    on = true; todo = null; was = performance.now(); team(); document.body.classList.add('playing'); el('game').hidden = false; el('game').classList.toggle('touch', touch); el('gameView').setAttribute('aria-pressed', P.first); el('gameCard').hidden = el('gameTp').hidden = true;
    wide();
    if(!touch) grab(); plan = plan || map3.plan();
    hint(touch ? 'Left thumb walks, push it far to run. Right thumb looks around.' : 'W A S D to walk, W W or Shift to run, Space to jump, E for doors and cycles, V changes the view, T plays together, / teleports, Esc frees the mouse, Esc again leaves');
    fit(); el('game').focus({ preventScroll: true });
    if(load('thirty_together', false)) reach().then(function(n){ if(on && !joined && n.who()) join(); }).catch(function(){});
  }
  function wide(){   // full screen; where the browser allows, Esc is ours there, so freeing the mouse doesn't close it
    var root = document.documentElement, ask = root.requestFullscreen || root.webkitRequestFullscreen; full = shut = false;
    if(ask) try { Promise.resolve(ask.call(root, { navigationUI: 'hide' })).then(function(){ if(!on) return leave(); full = !!(document.fullscreenElement || document.webkitFullscreenElement); if(full && !touch && navigator.keyboard && navigator.keyboard.lock) navigator.keyboard.lock(['Escape']).catch(function(){}); if(touch && screen.orientation && screen.orientation.lock) return screen.orientation.lock('landscape'); }).catch(function(){}); } catch(e){}
  }
  function hint(s){ var t = el('gameHint'); t.textContent = s; t.classList.add('show'); clearTimeout(hintOff); hintOff = setTimeout(function(){ t.classList.remove('show'); }, 7000); }
  function grab(){ var g = el('game'); if(g.requestPointerLock) try { var r = g.requestPointerLock(); if(r && r.catch) r.catch(function(){}); } catch(e){} }
  function leave(){ if(navigator.keyboard && navigator.keyboard.unlock) navigator.keyboard.unlock(); if(document.fullscreenElement) document.exitFullscreen().catch(function(){}); else if(document.webkitFullscreenElement) document.webkitExitFullscreen(); }
  function stop(){
    if(!on) return; tp(false); keep(); if(joined || joining) quit(); on = false; clearTimeout(hintOff); clearTimeout(hereOff); if(document.pointerLockElement) document.exitPointerLock();
    try { if(screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch(e){} leave();
    document.body.classList.remove('playing', 'turned'); turned = false; el('game').hidden = true; map3.play(null); P = null; map3.size(innerWidth, innerHeight); roomUi(); showNames(); goTo(); reframe(0);
  }
  function chart(){   // the little map turns with you; ahead is always up
    var c = el('gameMap'), r = Math.min(window.devicePixelRatio || 1, 2), n = c.clientWidth, g = c.getContext('2d'), k = n / 62 * r; if(!n) return; if(c.width !== Math.round(n * r)) c.width = c.height = Math.round(n * r); var m = c.width / 2;
    var C = P.out || P;   // indoors the map stays at the door
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#8fae5e'; g.fillRect(0, 0, c.width, c.height); g.translate(m, m); g.rotate(P.yaw); g.scale(k, k); g.translate(-C.x, -C.z); g.imageSmoothingEnabled = false; g.drawImage(plan, 0, 0);
    var dot = function(x, y, s, a, b){ g.fillStyle = a; g.fillRect(x - s, y - s, s * 2, s * 2); g.fillStyle = b; s *= .6; g.fillRect(x - s, y - s, s * 2, s * 2); };
    Object.keys(mates).forEach(function(q){ q = mates[q]; if(q.room) return; var a = q.x - C.x, b = q.z - C.z, c = Math.cos(P.yaw), s = Math.sin(P.yaw); g.setTransform(1, 0, 0, 1, m, m); dot((a * c - b * s) * k, (a * s + b * c) * k, 4 * r, '#1c1b3a', q.look[1]); });
    if(aim){ var dx = aim[3] - C.x, dz = aim[4] - C.z, co = Math.cos(P.yaw), si = Math.sin(P.yaw), x = (dx * co - dz * si) * k, y = (dx * si + dz * co) * k, f = Math.min(1, (m - 6 * r) / Math.max(Math.abs(x), Math.abs(y), 1)); g.setTransform(1, 0, 0, 1, m, m); dot(x * f, y * f, 5 * r, '#1c1b3a', '#ffd21f'); }
    g.setTransform(1, 0, 0, 1, m, m); g.rotate(P.yaw - P.a + Math.PI); g.beginPath(); g.moveTo(0, -8 * r); g.lineTo(6 * r, 6 * r); g.lineTo(0, 3 * r); g.lineTo(-6 * r, 6 * r); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 4 * r; g.strokeStyle = '#1c1b3a'; g.stroke(); g.fillStyle = '#e8362f'; g.fill();
  }
  function frame(){   // after every picture
    if(!on) return; chart(); group();
    todo = act(); var u = el('gameDo'); u.hidden = !todo || busy(); if(todo) u.textContent = todo.t; el('game').classList.toggle('riding', P.ride);
    if(P.room){ el('gameGoal').style.visibility = 'hidden'; return; }
    var best = '', bd = 7; Object.keys(places).forEach(function(k){ var p = places[k], d = Math.min(Math.hypot(p[3] - P.x, p[4] - P.z), Math.hypot(p[1] - P.x, p[2] - P.z) + 2); if(d < bd){ bd = d; best = p[0]; } });
    if(best && best !== here){ here = best; title(best); }
    var g = el('gameGoal'), far = aim ? Math.hypot(aim[3] - P.x, aim[4] - P.z) : 0, q = aim && far > 3 && map3.project(aim[3], 1.6, aim[4]); g.style.visibility = q && q.x > 0 && q.x < W && q.y > 0 && q.y < H ? '' : 'hidden';
    if(q){ setHtml(g, esc(aim[6] || aim[0]) + '<span>' + Math.round(far * 3.07 / 10) * 10 + ' m</span>'); g.style.transform = 'translate(' + q.x.toFixed(1) + 'px,' + q.y.toFixed(1) + 'px) translate(-50%,-100%)'; }
  }
  function view(){ P.first = !P.first; el('gameView').setAttribute('aria-pressed', P.first); }
  function turn(dx, dy, k){ P.yaw -= dx * k; P.pitch = Math.max(-1.1, Math.min(1.2, P.pitch + dy * k)); }
  function knob(){ var s = el('gameStick'), i = s.firstElementChild; if(!stick){ s.classList.remove('held'); s.style.transform = i.style.transform = ''; return; } s.classList.add('held'); s.style.transform = 'translate(' + stick.dx + 'px,' + stick.dy + 'px)'; i.style.transform = 'translate(' + stick.x * 44 + 'px,' + stick.y * 44 + 'px)'; }
  document.addEventListener('DOMContentLoaded', function(){
    var g = el('game'), R = 52;
    el('gameTpBtn').addEventListener('click', function(){ tp(true); }); el('gameTpX').addEventListener('click', function(){ tp(false); }); el('gameTpQ').addEventListener('input', sift);
    el('gameTpList').addEventListener('click', function(e){ var b = e.target.closest('[data-tp]'); if(b) jumpTo(b.dataset.tp); });
    el('gameExit').addEventListener('click', stop); el('gameView').addEventListener('click', view);
    el('gameDo').addEventListener('click', doIt); el('gameTeam').addEventListener('click', ask); el('gameAlone').addEventListener('click', function(){ card(false); }); el('gameJoin').addEventListener('click', press);
    addEventListener('pagehide', keep); document.addEventListener('visibilitychange', function(){ if(document.hidden) keep(); });
    var jump = el('gameJump'), up = function(){ keys.tap = false; if(on) push(); };
    jump.addEventListener('pointerdown', function(e){ e.stopPropagation(); keys.tap = true; push(); }); jump.addEventListener('pointerup', up); jump.addEventListener('pointercancel', up); jump.addEventListener('pointerleave', up);
    g.addEventListener('pointerdown', function(e){
      if(e.target.closest('button, #gameCard, #gameTp')) return; var p = at(e);
      if(e.pointerType === 'mouse'){ if(shut) wide(); if(!document.pointerLockElement) grab(); look = { id: e.pointerId, x: p.x, y: p.y }; }
      else {
        if(e.isPrimary){ stick = look = null; }   // the first finger down: anything still held was lost by the phone
        if(p.x < W * .42 && !stick){ var b = el('gameStick'), bx = b.offsetLeft + b.offsetWidth / 2, by = b.offsetTop + b.offsetHeight / 2; stick = { id: e.pointerId, ox: p.x, oy: p.y, dx: p.x - bx, dy: p.y - by, x: 0, y: 0 }; knob(); push(); }
        else if(!look) look = { id: e.pointerId, x: p.x, y: p.y };
      }
      try { g.setPointerCapture(e.pointerId); } catch(x){}
    });
    g.addEventListener('pointermove', function(e){
      if(!on) return; if(document.pointerLockElement) return turn(e.movementX, e.movementY, .0024);
      var p = at(e);
      if(stick && stick.id === e.pointerId){ var x = (p.x - stick.ox) / R, y = (p.y - stick.oy) / R, n = Math.max(1, Math.hypot(x, y)); stick.x = x / n; stick.y = y / n; knob(); push(); }
      else if(look && look.id === e.pointerId){ turn(p.x - look.x, p.y - look.y, e.pointerType === 'mouse' ? .004 : .0062); look.x = p.x; look.y = p.y; }
    });
    var end = function(e){ if(stick && stick.id === e.pointerId){ stick = null; knob(); if(on) push(); } if(look && look.id === e.pointerId) look = null; };
    g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end); g.addEventListener('contextmenu', function(e){ e.preventDefault(); });
    g.addEventListener('touchmove', function(e){ if(!e.target.closest('#gameTp')) e.preventDefault(); }, { passive: false });
    g.addEventListener('wheel', function(e){ if(e.target.closest('#gameTp')) return; e.preventDefault(); if(on) P.dist = Math.max(.6, Math.min(4, P.dist * Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * .003))); }, { passive: false });
    addEventListener('keydown', function(e){
      if(!on || e.metaKey || e.altKey) return;
      if(e.code === 'Escape'){   // first the mouse, then the game; one press never does both, even when the browser frees the mouse by itself
        e.preventDefault(); if(tpOpen()) return tp(false); if(!el('gameCard').hidden) return card(false); if(document.pointerLockElement) return document.exitPointerLock();
        return e.repeat || performance.now() - freed < 250 ? undefined : stop();
      }
      if(tpOpen()){ if(e.key === 'Enter' && e.target.id === 'gameTpQ'){ e.preventDefault(); if(tpBest) jumpTo(tpBest); } return; }
      if(!el('gameCard').hidden){ if(e.code === 'KeyT'){ e.preventDefault(); card(false); } return; } if(e.key === '/' && !e.repeat){ e.preventDefault(); return tp(true, '/tp '); } if(e.code === 'KeyV' && !e.repeat) view(); if(e.code === 'KeyE' && !e.repeat){ e.preventDefault(); return doIt(); } if(e.code === 'KeyT' && !e.repeat){ e.preventDefault(); return ask(); } if(e.code === 'Space' && e.target.closest('button')) e.target.blur();
      if(/^(Key[WASDV]|Arrow|Space|Shift)/.test(e.code)){ e.preventDefault(); if(AHEAD.test(e.code) && !e.repeat){ if(tapped.k === e.code && e.timeStamp - tapped.t < 300) keys.dash = true; tapped = { k: e.code, t: e.timeStamp }; } keys[e.code] = true; push(); }
    });
    addEventListener('keyup', function(e){ if(!on) return; delete keys[e.code]; if(AHEAD.test(e.code)) delete keys.dash; push(); });
    addEventListener('blur', function(){ keys = {}; stick = look = null; knob(); if(on) push(); });
    ['fullscreenchange', 'webkitfullscreenchange'].forEach(function(n){ document.addEventListener(n, function(){ if(on && full && !document.fullscreenElement && !document.webkitFullscreenElement){ if(document.pointerLockElement || performance.now() - freed < 1500 || busy()){ full = false; shut = true; } else stop(); } fit(); }); });   // the Esc that freed the mouse may close full screen too: the game goes on, and the next click brings it back
    document.addEventListener('pointerlockchange', function(){ if(document.pointerLockElement){ if(freed > 0) el('gameHint').classList.remove('show'); return; } freed = performance.now(); if(on && !busy()) hint('Click to look around again. Esc leaves the game.'); });
    addEventListener('resize', fit); addEventListener('hashchange', stop);
  });
  return { start: start, on: function(){ return on; }, frame: frame, fit: fit, stop: stop, back: function(){ if(tpOpen()) tp(false); else if(!el('gameCard').hidden) card(false); else stop(); }, aim: function(p){ aim = p || null; } };
})();

// The Android app (android/) draws its own screens and shows this page's campus behind them. This is all the two say to each other:
// the page sends what is on (ThirtyApp.state) and pictures of buildings (ThirtyApp.picture); the app calls PHONE's functions. In a browser it does nothing.
var PHONE = (function(){
  var A = window.ThirtyApp, root = document.documentElement; if(!A) return { on: false, planning: false, push: function(){}, dressed: function(){}, checked: function(){}, picture: function(){}, free: function(){ return null; } };
  root.classList.add('in-app');
  var gap = { t: 90, b: 420 }, last = '', wait = 0, probe = document.createElement('i'), hexes = {}, CAN = (A.screens ? A.screens() : 'timetable').split(',');   // an older app draws fewer screens itself
    function can(id){ return CAN.indexOf(id) >= 0; }
  function own(id){ return can(id) && (id !== 'bath' || bathMine()) && (!!me || !BY_ID[id].me || (id === 'timetable' && !!seeing)); }
  function hex(c){
    var k = root.getAttribute('data-look') + c; if(hexes[k]) return hexes[k];
    if(!probe.parentNode){ probe.hidden = true; document.body.appendChild(probe); } probe.style.color = ''; probe.style.color = c;
    var m = (getComputedStyle(probe).color.match(/[\d.]+/g) || [138, 144, 168]).map(Number); return (hexes[k] = '#' + m.slice(0, 3).map(function(v){ return ('0' + Math.round(v).toString(16)).slice(-2); }).join(''));
  }
  function lines(p){ var c = p.cloneNode(true); c.querySelectorAll('br').forEach(function(b){ b.replaceWith('\n'); }); return c.textContent; }
  function buttons(){ return Array.prototype.slice.call($('nowText').querySelectorAll('.btn, a')); }
  function row(it, t, today){
    var st = !today ? '' : it.eMin <= t ? 'past' : it.sMin <= t ? 'on' : '', at = viewOf(it.venue), k = noteKey(it, view.iso), el = document.createElement('i'); el.innerHTML = it.venue ? ven(it.venue) : '';
    return { k: k, s: it.sMin, e: it.eMin, title: coded(it).t, who: [coded(it).n, whoTeaches(it)].filter(Boolean).join('\n'), where: el.textContent || (it.subject && TT && !D.debug ? 'Room not given yet' : ''), desc: roomDesc(it.venue), moved: it.venueMovedFrom || '', guess: (guessOf(it, openId === 'timetable' && seeing || me) || {}).text || '', tag: (guessOf(it, openId === 'timetable' && seeing || me) || {}).tag || '', c: hex(it.color), st: st, note: notes().c[k] || '', link: meetOf(it), pic: at ? viewKey(at, st === 'on' ? Math.floor(t / 15) * 15 : (it.sMin + it.eMin) / 2).k : '' };
  }
  // What the phone's menu holds, and what a tablet's does: there is room there for the ones marked wide.
  function tilesFor(big){ return APPS.filter(function(a){ return !shut(a) && (!a.off && (a.id !== 'buses' || can('buses')) || a.id === 'findtime' && !can('buses') || big && a.wide); }).map(function(a){ return { id: a.id, name: a.name, c: a.c, badge: a.badge && (me || !a.me) ? a.badge() : '' }; }); }
  function state(){
    var t = nowT(), today = view.iso === E.todayISO() || !!(D.debug && view.t != null), other = openId === 'timetable' && seeing, day = function(iso){ return !other ? timed(iso) : needsLive(iso) ? [] : E.studentDay(other, iso).items.filter(function(i){ return i.sMin != null; }); }, l = day(view.iso), h = $('nowText').querySelector('h2'), off = (E.isoToDate(view.iso).getDay() + 6) % 7, wx = $('wx').cloneNode(true), wind = wx.querySelector('span'), w = [], x = me && !other && !l.length && nextDayWith(), ctx = E.dayContext(view.iso), sent = GAME.on() ? 'game' : $('calPop').open || (setup && !can('ask')) ? 'web' : openId ? (own(openId) ? openId : 'web') : 'home';
    if(wind) wind.remove();
    for(var i = 0; i < 7; i++){ var iso = E.addDaysISO(view.iso, i - off); w.push({ iso: iso, n: +iso.slice(8), today: iso === E.todayISO(), c: day(iso).slice(0, 8).map(function(q){ return hex(q.color); }) }); }
    var un = unread(); return { alarm: alarms(), news: un ? { h: un.h, by: byName(un) + (un.to === 'all' ? '' : ', to ' + un.to) } : null, screen: sent, ready: !!map3, me: me ? me.entry : '', google: NATIVE.account(), settling: settling, done: asked1 && !setup, phone: NATIVE.phoneOut(NATIVE.phone()) || (NATIVE.account() ? 'Not added' : ''), askTel: !!NATIVE.account() && !NATIVE.phone() && !NATIVE.noPhone(), hello: $('hello').textContent, t: t, from: FROM, to: TO, clock: T(t), iso: view.iso, today: E.todayISO(), day: longDay(view.iso), dayName: $('dayName').textContent, live: isLive(), up: lit ? !!lit.up : true, dark: root.getAttribute('data-look') === 'dark', sky: lit ? lit.sky : [], wx: $('wx').hidden ? '' : wx.textContent.trim(), wind: wind ? wind.textContent : '',
      title: h ? h.textContent : '', lines: Array.prototype.map.call($('nowText').querySelectorAll('p:not(:has(a))'), lines), acts: buttons().map(function(b){ return b.getAttribute('data-word') || b.textContent; }),
      whose: other ? nameOf(other) : '', deep: !!openId && trail.length > 0,
      items: l.map(function(i){ var r = row(i, t, today); if(other) r.note = ''; return r; }), week: w, wait: (me || other) && needsLive(view.iso) ? (live === 'fail' ? 'Can\'t check for live changes right now, so the timetable stays hidden. Check your connection.' : 'Checking for live changes\u2026') : '', saved: [D.draft && openId === 'timetable' ? D.draft.badge + ', only for the team.' + (clashesOf(other || me).length ? ' It has ' + clashesOf(other || me).length + ' of ' + (other ? 'their' : 'your') + ' classes clashing: see Team.' : '') : '', openId === 'timetable' && !other ? me && !me.hsElective && D.electives.length && !D.draft ? 'Once you have your elective on AIMS, pick it in Settings.' : '' : '', live === 'saved' ? savedLine() : ''].filter(Boolean).join(' '),
      rest: me && !other && !l.length ? viewKey(restView().id, restView().t).k : '', note: [ctx.note ? ctx.note.replace(/ \u2014 no class.*$/, '') : '', live === 'saved' && l.length ? savedLine() : ''].filter(Boolean).join('. '), empty: !TT ? NO_TT : x ? 'Next is ' + x.items[0].title + ', ' + longDay(x.iso) + ' at ' + T(x.items[0].sMin) + '.' : '', next: x ? x.iso : '', free: TT || !D.dates ? [] : D.dates.map(leaf), pane: openId && PANES[openId] && own(openId) ? { id: openId, d: PANES[openId]() } : null, ask: asking(),
      tiles: tilesFor(false), wide: tilesFor(true), names: namesOn, rep: !!TT && isRep(), room: $('roomBtn').hidden ? '' : $('roomBtn').textContent };
  }
  // Pictures of buildings the screens ask for, two at a time and never in the way of something moving.
  var need = {}, shooting = 0;
  function pic(id, t, iso){ if(!map3 || (!places[id] && !VIEWS[id])) return ''; var v = viewKey(id, t, iso); if(!(v.k in seen)) need[v.k] = { k: v.k, id: id, t: t, iso: iso, sky: v.sky }; return v.k; }
  // A face goes to the app as a picture too: the photo if there is one, a portrait of their character if not.
  var gave = {};
  function face(e){
    var u = photoOf(e), b = portrait(e); if(!drawn_(b)){ if(!u) return ''; b = ''; } var k = 'face|' + e + '|' + (u || b.length + b.slice(-60)); if(gave[k]) return k; gave[k] = 1;
    if(!u) A.picture(k, b); else fetch(u, { referrerPolicy: 'no-referrer' }).then(function(r){ if(!r.ok) throw 0; return r.blob(); }).then(function(x){ var f = new FileReader(); f.onload = function(){ A.picture(k, f.result); }; f.readAsDataURL(x); }).catch(function(){ if(b) A.picture(k, b); delete gave[k]; });
    return k;
  }
  function shoot(){ if(shooting || !Object.keys(need).length) return; shooting = setTimeout(function(){ shooting = 0; var l = Object.keys(need).slice(0, 2).map(function(k){ return need[k]; }); l.forEach(function(n){ delete need[n.k]; }); if(!openId) return void (need = {}); shootViews(l, map3.graphics.state() === 'on'); shoot(); }, 420); }
  function place(v){ if(!v) return ''; var el = document.createElement('i'); el.innerHTML = ven(v); return el.textContent; }
  function wait_(){ return live === 'fail' ? 'Can\'t check for live changes right now. Check your connection.' : 'Checking for live changes\u2026'; }
  // What each of the app's own screens needs, worked out by the same functions that draw the page's.
  var PANES = {
    mess: function(){
      var m = menuFor(view.iso), wd = E.weekdayNameOf(view.iso), last = D.mess.menus[D.mess.menus.length - 1], t = nowT(), today = view.iso === E.todayISO(), w = E.mealWindows(view.iso), id = map3 ? mess() : '', next = false;
      lookForHours(true); return { times: onTeam() && can('hours') ? { t: E.nowMinutes(), busy: hoursBusy, say: hoursErr, all: openSpots(true) } : null, iso: view.iso, name: id && places[id] ? places[id][6] : '', text: m ? (m.assumed && m.note ? lines(Object.assign(document.createElement('p'), { innerHTML: m.note })) : '') : !onTeam() ? '' : 'There is no menu for this day yet, so these are only the timings. ' + (last && view.iso > last.validTo ? 'The last menu ran until ' + longDay(last.validTo).replace(/^\w+,? /, '') + '. If you have the new one, send it in the group.' : 'If you have the new menu, send it in the group.'),
        meals: w.map(function(x){ var st = !today ? '' : t >= x.e ? 'past' : t >= x.s ? 'on' : next ? '' : (next = true, 'next'); return { name: x.label[0].toUpperCase() + x.label.slice(1), s: x.s, e: x.e, st: st, food: m ? m[x.label][wd] || [] : [], pic: id && st !== 'past' ? pic(id, st === 'on' ? Math.floor(t / 15) * 15 : Math.round((x.s + x.e) / 2)) : '' }; }), shown: !!me && S.messItemsOn(), eats: map3 ? eats().map(function(x){ return { id: x.id, name: x.name, near: x.near, say: spotSay(x), hours: foodSay(x.id), c: SIGN[x.id] || '#4a3f9a', menu: x.menu ? Object.assign({ say: menuSeen(D.outlets[x.id]) }, D.outlets[x.id]) : null, pic: pic(x.id, Math.floor(t / 15) * 15) }; }) : [] };
    },
    buses: busPane,
    exams: function(){
      var today = E.todayISO(), one = function(x){ var at = viewOf(x.it.venue); return { iso: x.iso, title: x.it.title, s: x.it.sMin == null ? -1 : x.it.sMin, e: x.it.eMin == null ? -1 : x.it.eMin, where: place(x.it.venue), note: /^Venue TBC/.test(x.it.venue || '') && x.iso >= today ? NO_HALL : '', c: hex(x.it.color || '#ea3f2e'), in: daysTo(x.iso), pic: x.iso >= today && at ? pic(at, x.it.sMin == null ? 720 : x.it.sMin, x.iso) : '' }; }, all = exams();
      return { up: all.filter(function(x){ return x.iso >= today; }).map(one), past: all.filter(function(x){ return x.iso < today; }).reverse().map(one), dates: (D.dates || []).filter(function(d){ return d.exam; }).map(leaf) };
    },
    attendance: function(){
      if(!TT) return { text: NO_TT + ' Classes start on ' + longDay(D.calendar.classesStart) + ', and you can mark them here once it is.' };
      if(live !== 'ok' && live !== 'saved') return { text: wait_() };
      var all = sessions(), m = marks(), saw = autos(), today = E.todayISO(), by = {}, days = []; all.forEach(function(s){ (by[s.iso] = by[s.iso] || []).push(s); });
      if(!att.iso){ var past = Object.keys(by).filter(function(d){ return d <= today; }); att.iso = past[past.length - 1] || all[0].iso; att.month = att.iso.slice(0, 7); }
      for(var d = att.month + '-01'; d.slice(0, 7) === att.month; d = E.addDaysISO(d, 1)) days.push((by[d] || []).map(function(s){ return m[s.key] || '-'; }).join(''));
      var l = attendance(all, m, today, E.nowMinutes()), colour = {}; all.forEach(function(s){ colour[s.code] = colour[s.code] || hex((E.studentDay(me, s.iso).items.filter(function(i){ return i.sMin === s.s; })[0] || {}).color || '#8a90a8'); });
      return { sync: marksSay(), month: att.month, first: D.calendar.classesStart.slice(0, 7), last: D.calendar.classesEnd.slice(0, 7), days: days, iso: att.iso, today: today, long: longDay(att.iso), undo: !!undo, unmarked: l.reduce(function(n, c){ return n + c.unmarked; }, 0) - all.filter(function(s){ return !m[s.key] && (saw[s.key] || {}).v === 'n'; }).length,
        day: (by[att.iso] || []).map(function(s){ return { k: s.key, title: s.name.t, course: s.name.n, s: s.s, where: place(s.venue), ahead: att.iso > today, v: m[s.key] || '', by: autoSays(saw[s.key], m[s.key]), c: colour[s.code] }; }),
        courses: l.map(function(c){ var ok = c.canMiss >= 0; return { name: c.code, course: courseTitle(c.code), kinds: c.kinds.map(function(k){ return { name: k.name, say: tally(k) }; }), c: colour[c.code], a: c.a, m: c.m, un: c.unmarked, ahead: c.ahead, total: c.total, ok: ok, say: !c.ahead ? (ok ? (c.unmarked ? 'Fine if you attended the rest' : 'Above 75%') : 'Below 75%') : ok ? (c.canMiss ? 'Can miss ' + Math.min(c.canMiss, c.ahead + c.unmarked) + ' more' : 'Can\'t miss any more') : '75% is out of reach' }; }) };
    },
    squads: function(){
      var all = S.loadGroups(), g = squad(), o = { list: all.map(function(x){ return { id: x.id, name: x.name, n: x.members.length, own: ownSquad(x), shared: !!x.sh, by: madeBy(x) }; }), cur: g ? g.id : '', iso: view.iso, t: nowT(), text: '', members: [], notes: [], free: [], day: [] }; if(!g) return o;
      var names = S.groupShortNames(g.members), P = squadPlan(g), tl = P.tl, who = function(l){ return l.length === g.members.length && l.length > 1 ? 'Everyone' : l.map(function(e){ return names[e]; }).join(', '); };
      o.text = !TT ? NO_TT + ' The squad\'s day shows here once it is.' : tl ? '' : wait_(); o.members = P.people.map(function(p){ return { e: p.e, name: p.name, face: face(p.e), busy: p.busy.map(function(b){ return { s: b.s, e: b.e, c: hex(b.color), title: b.title.replace(/^[A-Z]{2,3}\d{3} \u2014 /, ''), code: codeOf(b), where: place(b.venue) }; }) }; });
      if(tl){ o.notes = tl.untimed.map(function(r){ return r.title + ' has no time yet'; }).concat(tl.notes); o.free = tl.together;
        o.day = tl.timeline.map(function(x){ return { s: x.sMin, rows: x.rows.map(function(r){ return { title: r.title, who: who(r.who), where: place(r.venue), e: r.eMin, c: hex(r.color || '#8a90a8') }; }), free: x.free.length && x.free.length < g.members.length ? who(x.free) : '' }; }).concat(tl.untimed.map(function(r){ return { s: -1, rows: [{ title: r.title, who: who(r.who), where: r.t || place(r.venue), e: -1, c: '#8a90a8' }], free: '' }; })); }
      return o;
    },
    map: function(){
      if(!map3) return { all: [], from: '', to: '', far: '', say: '' }; if(!walk.a) walk.a = hostel() || '';
      var m = walkFar(), a = walkEnd(walk.a), b = walkEnd(walk.b);
      return { all: Object.keys(places).map(function(k){ return { id: k, name: places[k][0], also: places[k][6] || '', kind: SORT[k] || 'Around campus' }; }).sort(function(x, y){ return x.name < y.name ? -1 : 1; }), from: a ? a[0] : '', to: b ? b[0] : '', a: walk.a, b: walk.b,
        far: !a || !b ? '' : walk.a === walk.b ? 'You\'re starting there' : m == null ? 'I can\'t find a path between those two' : farWords(m), ok: m != null, here: !!here, say: hereSay };
    },
    settings: function(){
      var x = S.settings;
      return { look: load(LOOK, 'sun'), full: me ? nameOf(me) : '', alias: me ? S.currentNameAliases[me.entry] || '' : '', first: me ? S.titleCaseFirstName(me.name) : '', face: myId() ? face(myId()) : '', skin: map3 ? (mySkin() ? 'Change' : 'Make one') : '', hostel: hostel() ? places[hostel()][6] : '', hostelPic: hostel() ? pic(hostel(), Math.floor(nowT() / 15) * 15) : '', messPic: map3 ? pic(mess(), Math.floor(nowT() / 15) * 15) : '', night: (function(){ var n = night(); return { bed: clockAt(n.bed), up: clockAt(n.up), eat: clockAt(n.eat), parts: n.parts }; })(), mess: map3 ? mess() : '', messes: map3 ? MESSES.map(function(m){ return { id: m, name: places[m][6].replace(' Mess', '') }; }) : [], gfx: map3 ? load(GFX, 'auto') : '', gfxNote: gfxNote(),
        elective: me && me.pickedElective ? me.hsElective : '', electives: me && (me.pickedElective || !me.hsElective && !D.draft) ? D.electives.map(function(e){ return e.code; }) : [], electiveCards: D.electives.map(function(x, i){ return { code: x.code, title: x.title, who: [x.instructor, electiveRoom(x)].filter(Boolean).join(' \u00b7 '), c: EL_C[i % EL_C.length] }; }), focus: openArg, meals: !!me && S.messItemsOn(), arrive: x.arrive, prep: x.prep, buffer: x.buffer, sleep: x.sleepTarget, winddown: x.winddown, about: ABOUT };
    }
  };
  /* ---- a group of students, picked for Spectate and Find a time together ---- */
  var ops = [], was = [], kept = {}, len = { dur: 60, days: 14, all: false };
  function once(id, key, make){ key = E.overlayVersion() + '|' + key; if(!kept[id] || kept[id].key !== key) kept[id] = { key: key, v: make() }; return kept[id].v; }   // worked out again only when what it is about changes
  function chosen(){ return once('sel', JSON.stringify(ops), function(){ return E.evalSelection(ops, null); }); }
  function distinct(l){ var had = {}; return l.filter(function(u){ var k = u.idxs.join(); return u.idxs.length && !had[k] && (had[k] = 1); }).map(function(u){ return { id: u.id, name: u.label, n: u.idxs.length }; }); }
  function whoIs(){
    return once('who', JSON.stringify(ops), function(){
      var x = chosen(), m = E.maskOf(x), on = [], part = [];
      if(x.length) E.UNITS.forEach(function(u){ var n = 0; u.idxs.forEach(function(i){ if(m[i]) n++; }); if(n && n === u.idxs.length) on.push(u.id); else if(n) part.push(u.id); });
      return { n: x.length, name: x.length ? E.describe(x, null).join(' + ') : '', on: on, part: part, undo: was.length > 0, more: x.length ? distinct(E.supersetsOf(x, null)).slice(0, 5) : [], less: x.length ? distinct(E.subsetsOf(x, null)).slice(0, 14) : [] };
    });
  }
  function sets(){
    var by = function(l){ return E.UNITS.filter(function(u){ return u.level === l; }); }, fam = {}, put = function(t, h, l){ return { title: t, hint: h, all: l.filter(function(u){ return u.idxs.length; }).map(function(u){ return { id: u.id, name: u.label, sub: u.level === 'branch' || u.level === 'atom' ? '' : u.sub || '', n: u.idxs.length }; }) }; };
    E.KINDS.forEach(function(k){ (fam[k.family] = fam[k.family] || []).push(k); });
    return [put('', '', [E.UNIT_BY_ID.all]), put('Divisions', '', by('division')), put('Groups', 'Some are shared by two branches', by('group')), put('Branches', '', by('branch')), put('One branch of a shared group', '', by('bgroup'))].concat(Object.keys(fam).map(function(f){ return put(f, '', fam[f]); }), [put('Smallest blocks', 'As finely as the timetable splits students', E.ATOMS)]).filter(function(x){ return x.all.length; });
  }
  function names(l){ var s = l.join(' + '); return s === 'everyone selected' ? 'Everyone' : s; }
  function line(r, many){ var i = r.item; return { title: i.title, code: i.code && i.code !== i.title && String(i.title).indexOf(i.code) !== 0 ? i.code : '', who: many ? names(r.label) : '', where: i.sMin == null && i.rawTime ? i.rawTime : place(i.venue), e: i.eMin == null ? -1 : i.eMin, c: hex(i.color || '#8a90a8'), moved: i.venueMovedFrom || '', live: i.source === 'overlay', seats: r.seats && r.who.length > 1 ? r.seats.length : 0, room: i.venue ? E.venueNameFor(i.venue) : '' }; }
  function cohort(){ return once('day', view.iso + JSON.stringify(ops), function(){ return E.cohortDay(chosen(), view.iso); }); }
  PANES.spectate = function(){
    if(!TT) return { text: NO_TT + ' ' + WAITS.day }; var x = chosen(), o = { text: '', who: whoIs() }; if(!x.length) return o; if(needsLive(view.iso)) return o.text = wait_(), o;
    return Object.assign(o, once('spectate', view.iso + JSON.stringify(ops), function(){
      var d = cohort(), c = E.contactsFor(x), many = x.length > 1, of = function(b){ return E.bshort(b.branch) + (b.group ? '/' + b.group : ''); };
      var off = (E.isoToDate(view.iso).getDay() + 6) % 7, week = [0, 1, 2, 3, 4, 5, 6].map(function(k){ var iso = E.addDaysISO(view.iso, k - off), had = {}, l = []; E.cohortDay(x, iso).timeline.forEach(function(s){ s.rows.forEach(function(r){ var q = s.sMin + r.item.subject; if(!had[q]) had[q] = l.push(hex(r.item.color || '#8a90a8')); }); }); return { iso: iso, n: +iso.slice(8), today: iso === E.todayISO(), c: l.slice(0, 8) }; });
      return { notes: d.notes.map(function(n){ return /^[a-z]/.test(n) ? 'This day ' + n + '.' : n.replace(/ \u2014 no class(es)?$/, ': no classes.'); }), week: week, key: view.iso + JSON.stringify(ops), many: many, free: d.together, contacts: [c.brs.length && c.brs.length <= 8 ? 'Branch reps: ' + c.brs.map(function(b){ return b.reps.map(function(r){ return r.name; }).join(', ') + ' (' + of(b) + ')'; }).join(', ') : '', c.verifiers.length && c.verifiers.length <= 6 ? 'Timetable checked by ' + c.verifiers.map(function(v){ return v.name + ' (' + of(v) + ')'; }).join(', ') : ''].filter(Boolean),
        day: d.timeline.map(function(s){ return { s: s.sMin, rows: s.rows.map(function(r){ return line(r, many); }), free: s.free.length && s.free.length < x.length ? names(s.freeLabel) + ' (' + s.free.length + ')' : '' }; }).concat(d.untimed.length ? [{ s: -1, rows: d.untimed.map(function(r){ return line(r, many); }), free: '' }] : []) };
    }));
  };
  function from(){ return D.debug ? view.iso : E.todayISO(); }
  function busyIn(l, iso, a, b){ return l.reduce(function(n, s){ return n + (E.overlaps(E.busyIntervals(s, iso), a, b) ? 1 : 0); }, 0); }
  PANES.findtime = function(){
    if(!TT) return { text: NO_TT + ' ' + WAITS.time }; var x = chosen(), o = { text: '', who: whoIs(), dur: len.dur, days: len.days, all: len.all }; if(!x.length) return o; if(needsLive(from())) return o.text = wait_(), o;
    var now = D.debug ? 0 : Math.ceil(E.nowMinutes() / 15) * 15;
    return Object.assign(o, once('time', from() + now + JSON.stringify([ops, len]), function(){
      var l = x.map(function(i){ return E.ROSTER[i]; }), days = [], meal = function(iso, a, b){ return E.mealWindows(iso).some(function(w){ return Math.max(w.s, a) < Math.min(w.e, b); }); }; for(var i = 0; i < len.days; i++) days.push(E.addDaysISO(from(), i));
      var r = E.findSlots(l, days, len.dur, 480, 1260, 15).filter(function(s){ return s.iso !== from() || s.ws >= now; }); r.forEach(function(s){ s.meal = meal(s.iso, s.ws, s.we) ? 1 : 0; });
      r.sort(function(a, b){ return (b.pct - a.pct) || (a.meal - b.meal) || (a.iso < b.iso ? -1 : a.iso > b.iso ? 1 : a.ws - b.ws); }); if(len.all) r = r.filter(function(s){ return s.free === s.total; });
      return { h0: E.HOUR_START, strip: days.map(function(iso){ var v = [], m = []; for(var h = E.HOUR_START; h < E.HOUR_END; h++){ v.push(Math.round(busyIn(l, iso, h * 60, h * 60 + 60) / l.length * 100)); m.push(E.mealTagForHour(iso, h) ? 1 : 0); } return { iso: iso, day: shortDay(iso), v: v, m: m }; }),
        slots: E.diversifySlots(r, 10, 2).map(function(s){ return { iso: s.iso, day: longDay(s.iso), s: s.ws, e: s.we, free: s.free, of: s.total }; }),
        best: days.filter(function(iso){ return !l.some(function(s){ return E.busyIntervals(s, iso).length; }); }).map(function(iso){ var c = D.calendar; return { day: longDay(iso), why: (c.holidays && c.holidays[iso]) || (c.noClassDays && c.noClassDays[iso]) || 'Nothing scheduled' }; }) };
    }));
  };
  PANES.rooms = function(){
    if(!TT) return { text: NO_TT + ' ' + WAITS.rooms }; var today = E.todayISO();
    return { text: '', wait: needsLive(view.iso) ? wait_() : '', q: openArg, pics: ['lhc', 'lhc1', 'sab', 'saba', 'cse', 'ee', 'me', 'chem', 'senate'].map(function(id){ return pic(id, Math.floor(nowT() / 15) * 15); }), halls: !S.selfStudyIsActive() ? null : { till: shortDay(D.selfStudy.validTo), all: D.selfStudy.rooms.map(function(r){ var st = S.roomStatusNow(r); return { name: r.name, open: st.open, say: (st.open ? 'Open' : 'Closed') + (st.changeAt ? (st.open ? ' till ' : ', opens ') + st.changeAt : ''), week: [0, 1, 2, 3, 4, 5, 6].map(function(k){ var d = E.addDaysISO(today, k); return { day: k ? shortDay(d) : 'Today', say: S.formatDaySegments(S.dayWindowSegments(r, d)) }; }) }; }) },
      all: once('rooms', view.iso, function(){ return E.ALL_VENUES.map(function(v){ var at = placeOf(v.name); return { k: v.key, name: v.name, sub: [hallName(v.name) && 'Also called ' + hallName(v.name), v.desc || place(v.name).slice(v.name.length).replace(/[()]/g, '').trim()].filter(Boolean).join(', '), at: at && places[at] ? at : '', b: blocks(v.key, view.iso) }; }).sort(function(a, b){ return a.name.localeCompare(b.name, 'en', { numeric: true }); }); }) };
  };
  function blocks(k, iso){ return E.venueBlocks(k, iso).map(function(b){ return { s: b.s, e: b.e, l: b.bookings.map(function(x){ return { s: x.s, e: x.e, code: x.code, title: x.title !== x.code ? x.title : '', who: x.who, moved: x.movedFrom || '' }; }) }; }); }
  function inDays(iso){ var d = daysTo(iso); return d === 0 ? 'today' : d === 1 ? 'tomorrow' : shortDay(iso); }
  function nextOf(c){ var x = E.nextCourseSession(c.code, E.todayISO(), E.nowMinutes(), 14), s = x && x.session; return { on: !!x && x.ongoing, say: !x ? 'Nothing in the next two weeks' + (c.floated ? '' : ', not running this semester') : (x.ongoing ? 'On now till ' + T(s.e) : 'Next ' + inDays(x.iso) + ' at ' + T(s.s)) + (s.venue ? ', ' + place(s.venue) : ''), key: !x ? 1e9 : x.ongoing ? -1 : daysTo(x.iso) * 1440 + s.s }; }
  function by(c){ return (c.instructor || '').split(' | ').map(function(n){ return n === n.toUpperCase() ? E.titleCase(n) : n; }).join(', '); }
  PANES.courses = function(){
    if(!TT) return { text: NO_TT + ' ' + WAITS.courses }; var at = E.COURSE_BY_CODE[openArg.toUpperCase()], when = E.todayISO() + Math.floor(E.nowMinutes() / 10), tag = function(c){ return c.fresher && c.other ? '2026 and others' : c.fresher ? '2026 batch' : 'Other batches'; }, c_ = function(c){ return hex(E.subjectColor(c.code)); };
    if(!at) return { text: '', at: '', all: once('courses', when, function(){ return E.COURSES.map(function(c){ var n = nextOf(c); return { code: c.code, title: c.title || '', by: by(c), tag: tag(c), fresh: c.fresher, on: n.on, say: n.say, key: n.key, c: c_(c) }; }).sort(function(a, b){ return a.key - b.key || (a.code < b.code ? -1 : 1); }); }) };
    return once('course', at.code + when, function(){
      var n = nextOf(at), days = []; for(var i = 0; i < 7; i++){ var iso = E.addDaysISO(E.todayISO(), i), l = E.courseSessions(at.code, iso); if(l.length) days.push({ day: i ? longDay(iso) : 'Today', iso: iso, l: l.map(function(s){ return { s: s.s, e: s.e == null ? s.s + 50 : s.e, title: s.title && s.title !== at.title ? s.title : '', where: s.venue ? place(s.venue) : '', room: s.venue ? E.venueNameFor(s.venue.split(',')[0]) : '', who: s.label || '', tag: s.source === 'override' ? 'One-off' : s.source === 'overlay' ? 'Live change' : '', moved: s.movedFrom || '', note: s.note || '' }; }) }); }
      return { text: '', at: at.code, title: at.title || '', by: by(at), n: at.students || 0, tag: tag(at), c: c_(at), on: n.on, say: n.say, takers: at.fresher ? E.courseTakers(at.code).length : 0, days: days, week: E.courseWeekPattern(at.code).map(function(p){ return { day: p.wd.slice(0, 3), s: p.s, kind: p.kind, where: p.venues.slice(0, 3).join(', ') + (p.venues.length > 3 ? ' and ' + (p.venues.length - 3) + ' more' : '') }; }) };
    });
  };
  var telFail = '';
  PANES.person = function(){
    var e = openArg.toUpperCase(), s = D.roster[e], o = { e: e, name: '', say: '', facts: [], squads: [], people: [], see: '' }, one = function(x){ return { e: x, name: D.roster[x] ? nameOf(D.roster[x]) : x }; }, fact = function(k, v, l){ if(v || (l && l.length)) o.facts.push({ k: k, v: v || '', l: l || [] }); };
    if(!s){
      var of = Object.keys(D.roster).map(function(k){ return D.roster[k]; }).filter(function(x){ return x.mentorEntry === e; }); if(!of.length){ o.say = 'No one here has that entry number.'; return o; }
      o.name = E.titleCase(of[0].mentor); o.say = 'Mentor of ' + of.length + (of.length === 1 ? ' student' : ' students') + ' in the 2026 batch'; fact('Entry number', e); fact('Branch', S.branchNameFromEntry(e)); o.people = of.map(function(x){ return one(x.entry); }); return o;
    }
    var roles = S.personRolesFor(e), did_ = S.contributionSummaryFor(e), v = S.verifierForStudent(s), br = S.brsForStudent(s), t = nowT(), head = S.personCardHeading(roles).replace(/^\W+/, ''), on = !TT || needsLive(view.iso) ? null : E.studentDay(s, view.iso).items.filter(function(i){ return i.sMin != null && t >= i.sMin && t < i.eMin; })[0];
    o.name = nameOf(s); o.say = [head === 'Student' ? '' : head, did_].filter(Boolean).map(function(x){ return x + '.'; }).join(' '); o.see = s === me ? 'your' : 'their';
    if(TT && !needsLive(view.iso)) fact(isLive() ? 'Right now' : shortDay(view.iso) + ', ' + T(t), on ? on.title + (on.venue ? ', ' + place(on.venue) : '') + ' until ' + T(on.eMin) : 'Free');
    if(NATIVE.account()){   // looked up when their page opens, then the page is said again
      var tel = NATIVE.numberOf(e); if(tel == null && telFail !== e) NATIVE.phoneOf(e).then(push, function(x){ console.warn('phone', x.code || x); telFail = e; push(); });
      fact('Phone number, not verified', tel ? NATIVE.phoneOut(tel) : tel === '' ? 'Not added yet' : telFail === e ? 'Couldn\'t load it. Check your connection' : 'Loading\u2026'); if(tel) o.facts[o.facts.length - 1].tel = tel; else if(telFail === e) telFail = '';
    }
    fact('Entry number', s.entry); fact('Branch', D.branchNames[s.branch] || s.branch); fact('Group', [s.academicGroup, s.division].filter(Boolean).join(', ')); fact(br.length > 1 ? 'Branch reps' : 'Branch rep', '', br.map(function(b){ return one(b.entry); }));
    if(s.mentorEntry) fact('Mentor', '', [{ e: s.mentorEntry, name: E.titleCase(s.mentor) }]); if(v) fact('Timetable checked by', '', [one(v)]);
    var c = personCard(e); c.pic = pic(c.view, c.t); c.face = face(e); c.peeps.forEach(function(p){ p.face = face(p.e); }); c.days.forEach(function(d){ d.b.forEach(function(b){ b.c = hex(b.c); }); }); c.tel = NATIVE.account() ? NATIVE.numberOf(e) || '' : ''; c.telOut = c.tel && NATIVE.phoneOut(c.tel); c.telSay = !NATIVE.account() || c.tel ? '' : (o.facts.filter(function(f){ return /^Phone/.test(f.k); })[0] || {}).v || ''; c.first = callName(s.name); c.fig = FIG;
    o.card = c; o.fig = FIG; o.squads = S.loadGroups().map(function(q){ return { id: q.id, name: q.name, on: q.members.indexOf(e) >= 0 }; }); return o;
  };
  PANES.team = function(){ var p = crew(), f = function(x){ return { e: x.e, name: x.name, shirt: x.shirt, cap: x.cap }; };
    return { at: openArg, people: p.map(function(x){ return Object.assign(f(x), { first: x.first, face: face(x.face), did: x.did, links: x.links, tag: x.tag, capInk: x.capInk }); }), data: dataCrew().map(function(x){ return Object.assign(f(x), { branch: x.branch, face: face(x.face) }); }), fig: FIG, mate: mate, has: !!D.draft, can: !!A.google && !TT, say: teamSay,
      draft: D.draft ? { lead: D.draft.lead, team: D.draft.team, title: D.draft.title, mine: clashesOf(me).map(function(c){ return c.text; }).concat(me && D.draft.noLab.indexOf(me.entry) >= 0 ? ['No CY101 lab lists your entry number'] : []), all: D.draft.clashes.map(function(c){ return { text: c.text, who: c.who.join(', ') }; }), ours: D.draft.rooms.filter(function(r){ return r.ours; }).map(function(r){ return r.text; }), rest: D.draft.rooms.filter(function(r){ return !r.ours; }).map(function(r){ return r.text; }), noLab: D.draft.noLab.map(function(e){ return D.roster[e] ? nameOf(D.roster[e]) : e; }).join(', '), notes: D.draft.notes } : null }; };
  PANES.bath = bathData;
  PANES.hours = function(){ lookForHours(true); return { team: onTeam(), t: E.nowMinutes(), busy: hoursBusy, say: hoursErr, all: openSpots(false) }; };
  PANES.resources = function(){
    var r = NATIVE.res, n = {}, codes = courseList().map(function(c){ return c.code; }), c_ = function(c){ return c ? hex(E.subjectColor(c)) : '#c9d0e4'; }; if(!r.list) return { text: r.fail ? 'Couldn\'t load the links. Check your connection and open this again.' : 'Loading the shared links\u2026', at: openArg };
    r.list.forEach(function(x){ var c = x.course || ''; n[c] = (n[c] || 0) + 1; if(c && codes.indexOf(c) < 0) codes.push(c); }); codes.sort(function(a, b){ return !n[a] - !n[b] || (a < b ? -1 : 1); }); codes.push('');
    var one = function(e){ return { e: D.roster[e] ? e : '', name: D.roster[e] ? nameOf(D.roster[e]) : e }; };
    return { text: '', at: openArg, who: r.user || '', say: resErr, busy: sharing, pick: draft.course, courses: courseList().map(function(c){ return { id: c.code, name: c.code }; }), all: r.list.map(function(x){ var k = kindOf(x.url); return { id: x.id, mine: myLink(x), from: one(x.createdBy), credit: x.credit.map(one), title: x.title, url: x.url, note: x.note || '', course: x.course || '', cname: x.course ? courseTitle(x.course) : '', by: x.createdByName || '', when: x.createdAt && x.createdAt.toDate ? x.createdAt.toDate().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '', kind: k[0], c: k[1] }; }),
      shelf: codes.map(function(c){ return { id: c || 'general', code: c, name: c || 'General', title: c ? courseTitle(c) : 'Everything else', n: n[c] || 0, c: c_(c) }; }) };
  };
  function leaf(d){ return { iso: d.from, till: d.to || '', text: d.text, exam: !!d.exam, in: daysTo(d.from) }; }
  // Presses one of the page's own buttons, so what it does is written once.
  function tap(a, key){ var w = document.createElement('div'), b = document.createElement('button'); if(key) w.setAttribute('data-key', key); Object.keys(a).forEach(function(k){ b.setAttribute('data-' + k, a[k]); }); w.appendChild(b); $('appBody').appendChild(w); b.click(); w.remove(); push(); }
  function change(id, v, rhythm, min, max){ appChange({ id: id, value: v, min: min, max: max, blur: function(){}, getAttribute: function(){ return rhythm || null; }, hasAttribute: function(){ return false; } }); push(); }
  function asking(){
    var q = question(); if(!q || !can('ask')) return null; if(q.photo){ var pk = 'sit|' + setup.k + setup.f; if(!gave[pk]){ gave[pk] = 1; A.picture(pk, q.photo); } q.photo = pk; } if(!can('setup')) q.all = (q.all || []).map(function(x){ return Object.assign({ pic: '' }, x); }); return q;
  }
  var WHERE = {"lhc":{"name":"Lecture Hall Complex","at":[30.96767,76.47165,30.96786,76.47168,30.96789,76.47171,30.968,76.4719,30.968,76.47194,30.96786,76.47216,30.96767,76.47239,30.96761,76.47239,30.96759,76.47235,30.96753,76.47226,30.96748,76.47213,30.96745,76.47187,30.96745,76.47184,30.96759,76.47168,30.96764,76.47165]},"aud":{"name":"Auditorium","at":[30.96786,76.47297,30.968,76.47309,30.968,76.47338,30.96786,76.47351,30.96767,76.47351,30.96723,76.47348,30.96706,76.47345,30.96706,76.473,30.96745,76.47297]},"cse":{"name":"CS Block","at":[30.96905,76.47541,30.96905,76.47602,30.96866,76.47606,30.96861,76.47606,30.96858,76.47599,30.96858,76.47596,30.96866,76.47541]},"ee":{"name":"Electrical Block","at":[30.96839,76.47429,30.9688,76.47432,30.96883,76.47438,30.96883,76.47509,30.96872,76.47509,30.96839,76.47503,30.9683,76.47441,30.9683,76.47429]},"me":{"name":"Mechanical Block","at":[30.96877,76.47126,30.96877,76.472,30.96833,76.47206,30.96828,76.47206,30.96828,76.4719,30.96833,76.47136,30.96839,76.47132,30.96866,76.47126]},"chem":{"name":"Chemistry Block","at":[30.96861,76.4702,30.96897,76.47023,30.96899,76.47026,30.96899,76.47103,30.96894,76.47103,30.96855,76.47091,30.96847,76.47033,30.96847,76.4702]},"sab":{"name":"Super Academic Block","at":[30.96775,76.47377,30.96781,76.47383,30.96797,76.47493,30.96797,76.47512,30.96795,76.47515,30.96775,76.47532,30.96748,76.47532,30.96681,76.47519,30.96679,76.47496,30.96679,76.474,30.9669,76.47387,30.9672,76.4738,30.96759,76.47377]},"senate":{"name":"Senate Hall","at":[30.96872,76.47235,30.96872,76.47297,30.96853,76.47297,30.96853,76.47235]},"tink":{"name":"Tinkering Lab","at":[30.96775,76.47377,30.96781,76.47383,30.96797,76.47493,30.96797,76.47512,30.96795,76.47515,30.96775,76.47532,30.96748,76.47532,30.96681,76.47519,30.96679,76.47496,30.96679,76.474,30.9669,76.47387,30.9672,76.4738,30.96759,76.47377]}};   // outlines of the buildings classes are held in (build/where.py)
  // The classes of the next two weeks, for the app's reminders. Said again whenever they change, and never before the live changes are known.
  var checked = false; setTimeout(function(){ checked = true; push(); }, 10000);   // opened unseen, it first asks whether the timetable itself has a newer version
  var told = "", placed = false, sent = 0;   // placed: the app has said which part of the screen is free, so the camera can start in its place
  function plan(){
    if(!A.plan) return;
    var personal = bathData(), bath = personal && personal.alarm || undefined;
    // The background WebView closes after its first plan.
    if(PHONE.planning && personal && personal.n && (SKY.pending() || !personal.rows.length)) return;
    var from = E.todayISO(), k = [from, me ? me.entry : '', me && me.hsElective, E.overlayVersion(), live, me && JSON.stringify(marks()).length, JSON.stringify(bath), personal && personal.taken].join(); if(k === told || PHONE.planning && !checked) return;
    if(me && TT && live !== 'ok' && live !== 'saved') return; told = k; var all = [], days = [], marked = me ? marks() : {};
    if(me && TT) for(var i = 0; i < 14; i++){ var iso = E.addDaysISO(from, i), at = Date.parse(iso + 'T00:00:00+05:30'); days.push({ d: iso, n: String(E.dayContext(iso).note || '').replace(/ \u2014 no class.*$/, ''), t: iso >= D.calendar.classesStart && iso <= D.calendar.classesEnd }); timed(iso).forEach(function(c){ var r = row(c, 0, false), o = { s: at + r.s * 6e4, e: at + r.e * 6e4, title: r.title, where: r.where, i: String(c.subject || c.title), c: r.c, v: viewOf(c.venue) || '', x: /^(exam|quiz|lab exam|viva)$/i.test(c.category || ''), was: r.moved }, p = placeOf(c.venue); if(p) o.m = p; if(marked[sessionKey(iso, c)]) o.y = 1; if(WHERE[p] && counts(c) && iso >= D.calendar.classesStart && iso <= D.calendar.classesEnd){ o.k = sessionKey(iso, c); o.p = p; } all.push(o); }); }
    // ch: the channels this phone listens to for what is sent at once (Post.kt, build/push.gs)
    A.plan(JSON.stringify({ bath: bath, ch: me ? ['all', 'g-' + me.academicGroup, 'b-' + me.branch, 'c-' + me.branch + '-' + me.academicGroup].filter(function(t){ return !/undefined|null|-$/.test(t); }).map(function(t){ return { t: t }; }) : [], at: live === 'saved' ? savedAt : Date.now(), known: !!TT, me: me ? me.entry : '', el: me && me.hsElective || '', days: days, all: all, where: WHERE }));
  }
  // Classes the phone settled by itself. A mark you made is never changed, and one you change stays changed: each is taken once.
  function take(){
    if(!A.seen || !me || !TT || live !== 'ok' && live !== 'saved') return; var l = JSON.parse(A.seen()).filter(function(x){ return x.me === me.entry; }); if(!l.length) return;
    var m = marks(), all = load(AUTO_KEY, {}), a = all[me.entry] || (all[me.entry] = {}); l.forEach(function(x){ if(x.you){ m[x.k] = x.v; delete a[x.k]; return; } a[x.k] = { v: x.v, n: x.n, own: x.own, place: x.place }; if(x.v === 'a' && !m[x.k]) m[x.k] = 'a'; });
    var by = {}; l.forEach(function(x){ if(!x.you) by[x.k] = 1; }); store(AUTO_KEY, all); saveMarks(m, by); undo = null; A.took(JSON.stringify(l.map(function(x){ return x.k; })));
  }
  // Once the home page has settled, one picture of it: the app opens on that next time, while the campus is being built.
  function cover(){ if(!A.cover) return; if(!map3 || openId || GAME.on() || indoors || setup || !isLive() || document.hidden || map3.running()) return void setTimeout(cover, 4000); var p = map3.still(); if(p) A.cover(!!lit.up, p); }
  setTimeout(cover, 7000);
  function push(){ if(!started || wait) return; wait = setTimeout(function(){ wait = 0; root.classList.toggle('own-screen', !!openId && own(openId)); var s, o; try { if(!PHONE.planning) take(); plan(); o = state(); s = JSON.stringify(o); } catch(e){ return console.warn('app state', e); } if(s !== last){ last = s; A.state(s); if(openId === 'timetable' && o.items.some(function(i){ return i.st !== 'past' && i.pic && !(i.pic in seen); })) renderApp(); shoot(); } }, 30); }
  addEventListener('DOMContentLoaded', function(){ ['game', 'calPop', 'roomBtn', 'wx'].forEach(function(id){ new MutationObserver(push).observe($(id), { attributes: true, attributeFilter: ['hidden', 'open'], childList: true }); }); });
  window.PHONE = {
    open: function(id){ location.hash = id; }, home: function(){ location.hash = ''; },
    back: function(){ if(GAME.on()) GAME.back(); else if($('calPop').open) $('calPop').close(); else if(setup) setSetup('skip'); else if(openId) location.hash = trail[trail.length - 1] || ''; else if(indoors) $('roomBtn').click(); },
    fresh: function(){ lookForNews(true); }, day: function(iso){ toDay(iso); }, now: function(){ view = { iso: E.todayISO(), t: null }; renderAll(); }, time: slideTo, timed: letGo,
    act: function(i){ var b = buttons()[i]; if(b) b.click(); }, note: function(k, v){ saveNote('c', k, v); renderAll(); }, login: function(v){ return !!D.debug && login(v); }, sky: function(){ $('wx').click(); },
    skipNumber: function(){ NATIVE.noPhone(true); push(); },   // the number is optional. Apps before 3.10 wait for `phone` to be filled, so it always is once Google is connected
    number: function(v){ NATIVE.setPhone(v).then(function(){ push(); A.numbered(''); }, function(x){ console.warn('phone', x.code || x); A.numbered(x.code === 'number' ? 'That doesn\'t look like a phone number. Type its 10 digits.' : 'Couldn\'t save it. Check your connection and try again.'); }); },
    noNumber: function(){ NATIVE.dropPhone().then(function(){ push(); A.numbered(''); }, function(x){ console.warn('phone', x.code || x); A.numbered('Couldn\'t remove it. Check your connection and try again.'); }); },
    // Google's proof from the app. The account decides whose schedule this is, so the app is always connected to the one you see.
    google: function(token){
      NATIVE.google(token).then(function(e){ if(!e) return; var known = !!D.roster[e]; if(known && !(me && me.entry === e)) login(e); push(); A.googled(JSON.stringify({ e: e, say: known ? '' : e + ' isn\'t in the 2026 batch list, so there is no timetable to show.' })); })
        .catch(function(x){ console.warn('google', x.code || x); push(); A.googled(JSON.stringify({ e: '', say: x.code === 'auth/not-institute' ? 'That isn\'t your institute account. Choose the one that ends in @iitrpr.ac.in.' : 'Google sign-in didn\'t work. Check your connection and try again.' })); });
    },
    fetchApp: function(){ NATIVE.appFile(function(sha, i, of, b){ A.appPart(sha, i, of, b); }).catch(function(x){ console.warn('app', x.code || x); }); },
    hold: function(on){ if(map3) map3.freeze(on); },
    lost: function(){ gave = {}; seen = {}; last = ''; push(); },   // the app let go of its pictures: whatever the open screen shows is sent again
    tap: tap, pane: function(id){ var d = PANES[id] && own(id) ? PANES[id]() : null; return d; },
    set: function(k, v){
      if(k === 'look') tap({ look: v }); else if(k === 'alias'){ S.setNameAlias(v); hello(); push(); } else if(k === 'mess') change('myMess', v); else if(k === 'elective') tap({ elective: v });
      else if(k === 'gfx'){ change('gfx', v); setTimeout(push, 1500); setTimeout(push, 4000); } else if(k === 'arrive') change('', v, k); else change('', String(v), k, 0, 1e3);
    },
    find: function(q){ var g = squad(); return q.trim() && g ? S.searchRoster(q).filter(function(s){ return g.members.indexOf(s.entry) < 0; }).slice(0, 6).map(function(s){ return { e: s.entry, name: nameOf(s) }; }) : []; },
    squad: function(n){ n = n.trim(); if(!n) return; newSquad(n, [me.entry]); renderAll(); },
    shareSquad: function(){ tap({ act: 'sqshare' }); },
    credit: function(q, have){ return q.trim() ? S.searchRoster(q).filter(function(s){ return have.indexOf(s.entry) < 0 && s.entry !== NATIVE.res.user; }).slice(0, 6).map(function(s){ return { e: s.entry, name: nameOf(s) }; }) : []; },
    share: function(c){ draft.course = c; resErr = ''; location.hash = 'resources/share'; },   // the form, with this course picked
    shareLink: function(o){ draft = o; resErr = ''; shareLink(); push(); },
    bath: bathChange,
    setHours: function(id, text, note, exam){ hoursErr = ''; saveHours(id, text, note, exam); },
    unlink: function(id){ did(NATIVE.remove(id)); },
    unsquad: function(){ var g = squad(); if(!g) return; saveSquads(S.loadGroups().filter(function(x){ return x.id !== g.id; })); sq.id = null; sq.edit = false; renderAll(); },
    change: function(k){ var x = k.split('|'); location.hash = 'br/' + encodeURIComponent([x[0], x[2], x[1]].join('|')); },   // a rep changes one class: BR Tools opens on it
    sets: sets, seek: foundList,
    who: function(op, id){ if(op === 'undo') ops = was.pop() || []; else { was.push(ops.slice()); if(op === 'clear') ops = []; else if(op === 'set') ops = [{ op: 'add', id: id }]; else ops.push({ op: op, id: id }); } push(); return true; },
    span: function(k, v){ len[k] = v; push(); },
    hour: function(iso, h){ var l = chosen().map(function(i){ return E.ROSTER[i]; }), a = h * 60, r = E.ALL_VENUES.filter(function(v){ var st = E.venueStatus(v.key, iso, a); return st.free && (st.until == null || st.until >= a + 60); }); return { day: longDay(iso), free: l.length - busyIn(l, iso, a, a + 60), of: l.length, meal: E.mealTagForHour(iso, h) || '', n: r.length, rooms: r.slice(0, 8).map(function(v){ return v.name; }) }; },
    seats: function(s, i){ var x = s < 0 ? cohort().untimed : (cohort().timeline.filter(function(y){ return y.sMin === s; })[0] || { rows: [] }).rows, r = x[i]; return r && r.seats ? r.seats.map(function(z){ var p = E.ROSTER[z.i]; return { name: E.titleCase(p.name), e: p.entry, room: z.room || '', seat: z.seat || '' }; }).sort(function(a, b){ return a.e < b.e ? -1 : 1; }) : []; },
    week: function(k){ return [1, 2, 3, 4, 5, 6].map(function(i){ var iso = E.addDaysISO(view.iso, i); return { day: shortDay(iso), b: E.venueBlocks(k, iso).map(function(b){ return { s: b.s, e: b.e }; }) }; }); },
    busiest: function(){ var l = []; for(var i = 0; i < 7; i++) l.push(E.addDaysISO(view.iso, i)); return E.venueLoadLeaderboard(l).slice(0, 10).map(function(b){ return { name: b.venue.name, m: b.minutes }; }); },
    rooms: function(name, iso, t){ view = { iso: iso, t: t }; location.hash = 'rooms' + (name ? '/' + encodeURIComponent(name) : ''); route(); moveTime(); push(); },
    takers: function(code){ var l = E.courseTakers(code), id = 'course:' + code, n = E.nextCourseSession(code, E.todayISO(), 0, 14); E.UNIT_BY_ID[id] = { id: id, idxs: l, mask: E.maskOf(l), size: l.length, label: code + ' students' }; was.push(ops); ops = [{ op: 'add', id: id }]; if(n) toDay(n.iso); location.hash = 'spectate'; },
    show: function(id){ if(!places[id]) return; walk.own = false; location.hash = 'map'; route(); window.PHONE.place(id); },
    place: function(id){ var p = places[id]; if(!p){ walk.b = ''; guideKey = ''; if(map3){ map3.glow(null); map3.preview(null); } return push(); } if(map3) map3.glow(id); walk.b = id; sent = Date.now(); if(!showWalkPath()) lookAt(id, 1000, { d: 150 }); showSign(p[0], p[1], map3.roof(p[1], p[2]) + 1, p[2]); push(); },
    from: function(id){ walk.a = id; walk.own = true; showWalkPath(); push(); },
    only: function(kind){ nameOnly = kind ? function(k){ return SORT[k] === kind || k === walk.b; } : null; if(map3 && kind) lookAt(null, 800, WHOLE); else if(map3) map3.redraw(); },
    pick: function(id){ if(id) setSetup('see', id); setSetup(id ? 'go' : 'skip'); push(); },   // apps before 3.2
    setup: function(what, a, b){ setSetup(what, a, b); }, hello: function(on){ hello_(on); },
    game: function(){ GAME.start(); }, stickers: stickers, names: function(){ $('namesBtn').click(); }, room: function(){ $('roomBtn').click(); },
    free: function(t, b){ var flat = root.classList.contains('flat'), first = !placed; root.classList.toggle('flat', innerWidth > innerHeight); placed = true; gap = { t: t, b: b }; if(started && map3 && (!openId || own(openId) || setup)) setup || shown ? lookAt(openPlace(), first ? 0 : 500) : openId === 'map' && places[walk.b] && (Date.now() - sent < 1500 || (innerWidth > innerHeight) !== flat) ? (showWalkPath() || lookAt(walk.b, 900, { d: 150 })) : reframe(first ? 0 : 400); }, again: function(){ last = ''; push(); }
  };
  // Your character in a few poses, for the notifications: sent again only when you look different.
  var wore = '', dressing = 0;
  // Your character on WhatsApp's stickers, one after the other so the phone stays smooth. have: the set the app already keeps, drawn again only when you look different.
  var pasting = false;
  function stickers(have){
    if(pasting) return; if(!map3 || GAME.on()) return A.stickersDone(''); pasting = true; var look = myId() ? lookOf(myId(), dressed(myId())) : null, l = STICKERS.LIST;
    fetch('/stickers/list.json').then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(at){
      var key = at.v + '|' + JSON.stringify(look), n = 0; if(key === have){ pasting = false; return A.stickersDone(key); } A.stickersStart(l.length);
      return (function next(){
        if(n === l.length){ var t = map3.portraits([{ look: look || lookOf('guest', dressed('guest')), h: 2.55, tall: 1.9 }], 48, 48)[0]; A.sticker('tray', t.toDataURL('image/png'), '', ''); pasting = false; return A.stickersDone(key); }
        var p = l[n++]; return STICKERS.make(map3, p, look, at).then(function(u){ A.sticker(p.id, u, p.emo, p.say.join(' ')); return new Promise(function(ok){ setTimeout(ok, 30); }); }).then(next);
      })();
    }).catch(function(e){ console.warn('stickers', e); pasting = false; A.stickersDone(''); });
  }
  function dressed_(){ if(!can('me') || dressing) return; dressing = setTimeout(function more(){ dressing = 0; if(!map3 || !myId() || setup || GAME.on() || PHONE.planning) return void (myId() && !PHONE.planning && (dressing = setTimeout(more, 4000))); var l = lookOf(myId(), dressed(myId())), k = JSON.stringify(l); if(k === wore) return; try { var o = cutouts(l); Object.keys(o).forEach(function(n){ A.me(n, o[n]); }); wore = k; } catch(e){ console.warn('cutouts', e); } }, 3000); }
  return { on: true, slides: can('slide'), dressed: dressed_, setup: can('ask'), skins: can('setup'), planning: /[?&]plan\b/.test(location.search), own: own, push: push, checked: function(){ checked = true; push(); }, picture: function(k, url){ A.picture(k, url); }, free: function(){ var w = innerWidth, h = innerHeight, t = gap.t, b = Math.max(t + 60, gap.b); return { x: 0, y: 1 - (t + b) / h, w: w, h: b - t }; } };
})();

document.addEventListener('DOMContentLoaded', init);
})();

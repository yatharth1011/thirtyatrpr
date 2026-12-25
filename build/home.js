/* The home page draft, /home-draft-1: the campus as a block world (world.js), what's on now, and every feature as its own app.
   The time slider, the way back to now and the live card follow Arinjay Garg's Cockpit. Attendance follows Yatharth
   Garg's and Arshdeep Singh's ideas. Full credits: build/team.json, shown in the Team app. */
(function(){
'use strict';
var E = ENGINE, D = E.DATA, esc = E.escapeHtml, T = E.toHHMM;
// This page shows semester 2 (build/sem2.json). Until its timetable is in, TT is false and the apps that need one say so.
var TT = Object.keys(D.timetable).some(function(k){ return D.timetable[k].length; }), NO_TT = 'The Semester 2 timetable isn\'t here yet.';
function inTerm(iso){ var x = D.calendar.examWeeks; return iso >= D.calendar.classesStart && iso <= x[x.length - 1].end; }

/* ================= attendance (no DOM: tested by verify_all.js) =================
   The UG handbook's rule: at least 75% of the classes actually held, with lectures, tutorials and practicals of a course
   counted together, one unit each. */
var NEED = 0.75, ATT_KEY = 'thirtyatrpr_attendance';
var NOT_A_CLASS = /exam|quiz|deadline|evaluation|viva|presentation|project|nss|ismp/i;
function sessionsOf(student){
  var out = [], cal = D.calendar;
  for(var iso = cal.classesStart; iso <= cal.classesEnd; iso = E.addDaysISO(iso, 1)){
    E.studentDay(student, iso).items.forEach(function(it){
      if(it.sMin == null || !it.subject || NOT_A_CLASS.test(it.category || '') || /-(MID|END)SEM$|QUIZ/.test(it.subject)) return;
      out.push({ key: iso + '|' + it.subject + '|' + it.sMin, iso: iso, s: it.sMin, e: it.eMin, code: E.baseCode(it.subject) || it.subject, title: it.title, venue: it.venue });
    });
  }
  return out;
}
// marks: { key: 'a' attended | 'm' missed | 'x' not held }. An unmarked class counts as one you attended or will attend.
function attendance(sessions, marks, iso, min){
  var by = {};
  sessions.forEach(function(s){
    var c = by[s.code] || (by[s.code] = { code: s.code, a: 0, m: 0, unmarked: 0, ahead: 0, total: 0 });
    var v = marks[s.key];
    if(v === 'x') return;
    c.total++;
    if(v === 'a') c.a++; else if(v === 'm') c.m++;
    else if(s.iso < iso || (s.iso === iso && s.e <= min)) c.unmarked++; else c.ahead++;
  });
  return Object.keys(by).sort().map(function(k){
    var c = by[k], marked = c.a + c.m;
    c.pct = marked ? c.a / marked * 100 : null;
    c.canMiss = c.total - Math.ceil(c.total * NEED - 1e-9) - c.m;   // below 0: 75% is out of reach
    return c;
  });
}
if(typeof window !== 'undefined') window.__home = { ENGINE: E, DATA: D, sessionsOf: sessionsOf, attendance: attendance };
if(typeof document === 'undefined' || !document.getElementById) return;

/* ================= state ================= */
function $(id){ return document.getElementById(id); }
function load(k, d){ try { return JSON.parse(localStorage.getItem(k)) || d; } catch(e){ return d; } }
function store(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
var me = null, view = { iso: E.todayISO(), t: null }, live = 'wait', cal = null, sessCache = null, undo = null;
try { me = D.roster[localStorage.getItem('thirtyatrpr_entry')] || null; } catch(e){}
var FROM = 7 * 60, TO = 22 * 60;
// The dashboard's own code (build/share.py lifts it out of app3.js): meals, self-study, Kaizen, study halls, squads, people.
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
function electiveHtml(){
  return !me || me.hsElective || !D.electives.length ? '' : '<div class="notice"><b>Which elective is yours?</b><p>The college\'s list doesn\'t have yours, so it\'s missing from your days. Pick it here. You can change it in Settings.</p><div class="picks">' +
    D.electives.map(function(x){ return '<button class="hit" data-elective="' + esc(x.code) + '"><span><b>' + esc(x.code) + '</b> ' + esc(x.title) + (x.instructor ? '<small>' + esc(x.instructor) + '</small>' : '') + '</span></button>'; }).join('') + '</div></div>';
}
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
function marks(){ return load(ATT_KEY, {})[me.entry] || {}; }
function saveMarks(m){ var all = load(ATT_KEY, {}); all[me.entry] = m; store(ATT_KEY, all); }

// Private notes on a class, and one link per course (a Drive folder, slides): Prathmesh Jamdade's idea. Kept on this device.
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
  return /SRC|LHC|\bM[1-6]\b/.test(v) ? 'lhc' : /SENATE/.test(v) ? 'senate' : /AUDI/.test(v) ? 'aud' : /^CS-?(\d|SH|LAB)/.test(v) ? 'cse' : /^EE-?(\d|SH)/.test(v) ? 'ee' : /^ME-?(\d|SH)/.test(v) ? 'me' : /^CY-?(\d|SH)/.test(v) ? 'chem' : /^S-?\d|SAB|KHORANA/.test(v) ? 'sab' : null;
}
var KIND = { senate: 'admin' }, TILT = 'ontouchstart' in window ? .72 : .62;
var map3 = null, places = {}, spot = null, sign = null, signOff = 0;
var calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
function freeSpace(){   // the part of the screen nothing covers
  var w = innerWidth, h = innerHeight, l = 0, r = w, t = 56, b = h, box;
  if(openId){ box = $('app').getBoundingClientRect(); if(box.left > w * .3) r = box.left; else b = Math.max(t + 60, Math.min(h, $('panel').offsetTop + $('app').offsetTop)); }
  else if(down) b = h - PEEK;
  else { box = $('now'); b = Math.min(h, $('tray').offsetTop); if(box.offsetWidth < w * .6) l = box.offsetLeft + box.offsetWidth; else { b = Math.min(b, box.offsetTop);   // where the card rests, even while it is still sliding there
    t = Math.min(110, b * .58); } }
  return { x: (l + r) / w - 1, y: 1 - (t + b) / h, w: r - l, h: b - t };
}
// The side of a building its entrance is on, turned a little so its shape shows.
function facingDoor(p){ var x = p[3] - p[1], z = p[4] - p[2]; return Math.hypot(x, z) < 2 ? .42 : Math.abs(z) >= Math.abs(x) * .7 ? (z < 0 ? Math.PI - .42 : .42) : x > 0 ? Math.PI / 2 - .42 : -Math.PI / 2 + .42; }
// mine: the view was chosen by the visitor (moved by hand, or a place they opened), so the menu and the window's size may only reframe it.
var mine = false, framed = null;
function ownSpot(){ return places[spot] ? spot : null; }
// The same middle of the picture, put in the middle of the part of the screen that is free now: further back when there is less room, closer when there is more.
function reframe(ms){
  if(!map3 || openId || indoors || !(mine || map3.running())) return lookAt(openId ? openPlace() : ownSpot(), ms);
  var f = freeSpace(), k = framed && map3.cam.pitch > .12 ? Math.max(.5, Math.min(2, Math.sqrt(framed.h / f.h))) : 1; framed = f;
  map3.look({ d: Math.max(22, Math.min(900, map3.cam.d * k)), follow: map3.following() }, f, ms);
}
function lookAt(id, ms, extra){
  if(indoors && !openId && !extra && indoors === spot && (id === spot || !id)) return fitRoom();   // the card moved or the window changed size
  if(indoors) leaveRoom();
  if(!map3 || (openId && innerWidth > 760 && $('app').offsetWidth > innerWidth * .8)) return;
  var p = places[id], f = freeSpace(), wide = !p, to = p ? { x: p[1], z: p[2] } : { x: 421, z: 170 };
  var tall = innerWidth / innerHeight < .8, room = Math.min(f.h / innerHeight / (tall ? .36 : .8), 1.1);
  if(wide && tall){ to.x = 410; to.z = down ? 178 : 208; }   // the buildings, not the fields beyond them, in the middle
  to.d = (wide ? (tall ? 330 : 310) : tall ? 215 : 185) / Math.max(.75, room); to.yaw = wide ? .3 : facingDoor(p); to.pitch = wide ? (tall ? .5 : .18) : TILT;
  var n = wide ? nazaara() : null; if(n != null){ to.yaw = -n; if(!tall) to.pitch = Math.max(.1, .17 - Math.max(0, (lit.alt > -6 ? lit.alt : lit.moonAlt) - 2) * .012); to.d *= 1.1; }
  if(wide && !tall) f = { x: f.x, y: f.y - .12 };   // room for the sky; a phone's strip is too short for it, so the campus gets the middle
  for(var k in extra) to[k] = extra[k];
  while(to.yaw - map3.cam.yaw > Math.PI) to.yaw -= 2 * Math.PI; while(map3.cam.yaw - to.yaw > Math.PI) to.yaw += 2 * Math.PI;
  map3.look(to, f, ms); mine = !openId && (extra ? !extra.follow : id !== ownSpot()); framed = f;
}
/* ---- where the student probably is: in class, at a meal, on the way, or at their hostel ---- */
var LIVE_AT = 'thirtyatrpr_hostel', HOSTELS = ['satluj', 'beas', 'chenab', 'brahma', 'raavi', 'chint'], looks = {}, live_ = load(LIVE_AT, null), leaving = false;   // { h: hostel or 'away', m: mess }, only on this device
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
  if(h && term) return { id: h, tag: places[h][6], sub: next ? 'Free till ' + T(next.sMin) : items.length ? 'Done for the day' : 'Your hostel', color: '#35b44a', from: from };
  return { id: null, from: from };
}
function goTo(first){   // the student heads there by the entrances, and the camera goes along
  if(!map3) return;
  var b = busySpot(), key = b.id || 'none', h = places[hostel()], out = leaving && h; leaving = false;
  $('pin').hidden = !b.id || !!openId;
  if(b.id) setHtml($('pin'), '<b style="--c:' + b.color + '">' + esc(b.tag) + '<span>' + esc(b.sub) + '</span></b>');
  var other = roomOf('lhc'); hall = b.id === 'lhc' ? b.sub || '' : '';
  if(key === spot && !first && !out){ if(indoors && roomOf('lhc') !== other) fitRoom(); return; }
  var was = spot, c = places.spiral; spot = key; map3.glow(b.id && (KIND[b.id] || b.id));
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
// The hostel picker: a banner over the campus, the first time and whenever it is asked for.
function hostelArt(id){
  var k = looks[id] || [0, 0, '#f3f1ea', '#d5d0c4', 0, '#5d86a5', '#5d86a5'], s = '', p = function(c, x, y, w, h){ s += '<path fill="' + c + '" d="M' + x + ' ' + y + 'h' + w + 'v' + h + 'h-' + w + 'z"/>'; };
  p('#1c1b3a', 1, 2, 24, 18); p(k[3], 1, 2, 24, 2); p(k[2], 2, 4, 22, 15);
  for(var y = 0; y < 3; y++) for(var x = 0; x < 5; x++){ if(y === 2 && x === 2) continue; p((x + y) % 2 ? k[5] : k[6], 3 + x * 4 + (x > 2 ? 1 : 0), 5 + y * 5, 3, 3); p('#33424e', 4 + x * 4 + (x > 2 ? 1 : 0), 5 + y * 5, 1, 2); }
  p('#1c1b3a', 11, 14, 4, 5); p('#ffd21f', 14, 16, 1, 1); p('#6fbf45', 0, 19, 26, 2);
  return '<svg class="px" viewBox="0 0 26 21" shape-rendering="crispEdges" aria-hidden="true">' + s + '</svg>';
}
// The pictures are the campus's own hostels, seen from the side you walk in, on a clear morning. If one can't be drawn, the little drawing stands in.
var HOSTEL_VIEW = { satluj: [680, 704, 58, 195, .42], beas: [391, 722, 58, 165, .42], chenab: [159, 728, 58, 195, .42], brahma: [345, 1100, 46, 70, .36], raavi: [932, 1124, 60, 200, .45], chint: [690, 962, 44, 110, .4] };
function hostelPics(){
  var l = SKY.light('2026-10-15', 720, { cloud: .1, rain: 0, fog: 0, storm: false }); l = Object.assign({}, l, { dir: [.5, .68, -.54] });
  try { return map3.shots(HOSTELS.map(function(id){ var v = HOSTEL_VIEW[id]; return { x: (v[0] + 1100) / 6, z: (v[1] + 160) / 6, d: v[2], yaw: v[3] * Math.PI / 180, pitch: v[4] }; }), l, 260, 170); } catch(e){ console.warn(e); return []; }
}
function askHostel(){
  var b = $('hostels'); if(!map3 || b.open) return;
  b.innerHTML = '<div class="in"><h1>Which hostel do you live in?</h1><p>You\'ll walk out of its door each morning. This stays on this device.</p><div class="hostels">' + HOSTELS.map(function(id){ return '<button data-hostel="' + id + '" aria-pressed="' + (hostel() === id) + '"><span class="pic">' + hostelArt(id) + '</span><b>' + esc(places[id][6]) + '</b></button>'; }).join('') + '</div><div class="acts"><button class="btn" data-hostel="away">I live somewhere else</button><button class="link" data-hostel="">' + (live_ ? 'Cancel' : 'Not now') + '</button></div></div>';
  var pics = hostelPics(), at = b.querySelectorAll('.pic'); pics.forEach(function(c, i){ c.setAttribute('aria-hidden', 'true'); at[i].replaceChildren(c); });
  b.showModal();
}
function pickHostel(id){
  var b = $('hostels'); if(!id && live_){ b.close(); return; }
  live_ = { h: id || 'away', m: live_ && live_.m || '' }; store(LIVE_AT, live_); b.close(); leaving = !!hostel();
  if(openId && leaving) location.hash = ''; else goTo(false); renderApp();
}
function firstAsk(){ if(me && map3 && !live_ && !openId) askHostel(); }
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
  if(low){ var b = $('now').getBoundingClientRect().top; f = { x: 0, y: 1 - (50 + b) / innerHeight, w: innerWidth, h: b - 50 }; }   // a phone's strip: the card already says what the pin does, so the room gets its space
  $('pin').hidden = low; map3.room(roomOf(indoors), Math.max(1.11 * m * innerHeight / (.96 * f.w), (low ? .52 : .6) * m * innerHeight / f.h), f, low ? .45 : 0);
}
function enterRoom(id){
  if(!map3 || !(map3.rooms() || {})[id]) return; var c = $('world');
  c.classList.add('dip');
  setTimeout(function(){ if(openId || roomGo !== id){ c.classList.remove('dip'); return; } indoors = id; fitRoom(); c.classList.add('room'); c.classList.remove('dip'); $('names').hidden = true; roomUi(); }, calm ? 0 : 260);
  roomGo = id;
}
function leaveRoom(){ roomGo = 0; if(!indoors) return; indoors = null; $('pin').hidden = !!openId || !places[spot]; map3.room(null); $('world').classList.remove('room', 'dip'); roomUi(); showNames(); }
function arrived(id){   // give the visitor a moment to see the door before stepping in
  roomUi(); if(stayOut || mine || !roomHere()) return; setTimeout(function(){ if(roomHere() === id && !indoors && !stayOut && !mine && !$('hostels').open) enterRoom(id); }, 1500);
}
// The sun, moon and stars hang where they really are. Nothing on the page points them out: dragging the view up finds them, and only then
// does a way back show.
var skyward = false;
function skyUi(){ $('skyBtn').hidden = !map3 || !!indoors || !!openId || !skyward; }
function lookDown(){ skyward = false; lookAt(places[spot] ? spot : null, 1200); skyUi(); }
var starSet = null, starEls = null;
function starNames(){ return (starSet = starSet || SKY.stars()).names; }
function drawStarNames(){
  var box = $('stars'), on = map3.cam.pitch < .12 && !openId && lit && lit.night > .8 && air.cloud < .8 && air.fog < .5; if(box.hidden === on) box.hidden = !on; if(!on) return;
  if(!starEls) starEls = starNames().map(function(n){ var el = document.createElement('span'); el.textContent = n.name; box.appendChild(el); return { el: el, dir: n.dir }; });
  starEls.forEach(function(n){ var p = map3.star(n.dir), ok = p && p.x > 0 && p.x < innerWidth && p.y > 60 && p.y < innerHeight; n.el.style.visibility = ok ? '' : 'hidden'; if(ok) n.el.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px) translate(-50%,22px)'; });
}
function roomUi(){ skyUi(); var b = $('roomBtn'), id = indoors || roomHere(); b.hidden = !id; b.textContent = indoors ? 'Go outside' : 'Look inside'; $('namesBtn').hidden = !map3 || !!indoors; if(map3) $('world').setAttribute('data-room', indoors || ''); }
function showSign(name, x, y, z){ sign = { x: x, y: y, z: z }; $('sign').textContent = name; $('sign').hidden = false; clearTimeout(signOff); signOff = setTimeout(function(){ sign = null; $('sign').hidden = true; }, 3200); map3.redraw(); }
function pinTo(el, x, y, z, min){ var p = map3.project(x, y, z); if(p && min) p.y = Math.max(min, p.y); if(p) el.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px) scale(var(--pin, 1))'; }
// Place names over the campus: the important ones first, and none on top of another.
var namesOn = false, nameEls = null;
function drawNames(){
  var box = $('names'); if(box.hidden) return;
  if(!nameEls){ nameEls = Object.keys(places).sort(function(a, b){ return places[a][5] - places[b][5]; }).map(function(k){ var el = document.createElement('span'), p = places[k]; el.textContent = p[6]; box.appendChild(el); return { el: el, x: p[1], y: map3.roof(p[1], p[2], 1) + 1.5, z: p[2], w: el.offsetWidth / 2 + 5 }; }); }
  var used = [], w = innerWidth, h = innerHeight;
  nameEls.forEach(function(n){
    var p = map3.project(n.x, n.y, n.z), ok = p && p.x > 0 && p.x < w && p.y > 60 && p.y < h && !used.some(function(u){ return Math.abs(u.x - p.x) < u.w + n.w && Math.abs(u.y - p.y) < 23; });
    if(ok){ used.push({ x: p.x, y: p.y, w: n.w }); n.el.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px) translate(-50%,-100%)'; }
    n.el.style.visibility = ok ? '' : 'hidden';
  });
}
function showNames(){ $('namesBtn').hidden = !map3 || !!indoors; var on = !!map3 && !indoors && (namesOn || openId === 'map'); $('names').hidden = !on; $('namesBtn').setAttribute('aria-pressed', namesOn); if(on) map3.redraw(); }
function onFrame(){
  if(indoors){ var m = map3.rooms()[roomOf(indoors)].me; if(!$('pin').hidden) pinTo($('pin'), m[0], m[1] + 3.4, m[2], innerHeight < 700 && innerWidth < 760 ? 122 : 156); return; }
  drawNames(); drawStarNames(); if((map3.cam.pitch < .06) !== skyward){ skyward = !skyward; skyUi(); }
  if(spot && places[spot]) pinTo($('pin'), places[spot][1], map3.roof(places[spot][1], places[spot][2]) + 2, places[spot][2], innerHeight < 700 && innerWidth < 760 ? 122 : 156); if(sign) pinTo($('sign'), sign.x, sign.y, sign.z); }
function startMap(){
  fetch('/home/campus.json').then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(d){
    places = d.places; map3 = WORLD; d.kinds.forEach(function(k){ looks[k[0]] = looks[k[0]] || k; });
    if(!WORLD.init($('world'), d, { calm: calm, onframe: onFrame })){ map3 = null; return; }
    WORLD.graphics(load(GFX, 'auto'), function(){ var n = $('gfxNote'); if(n) n.textContent = gfxNote(); }); starNames(); WORLD.stars(starSet); WORLD.size(innerWidth, innerHeight); moveTime(); $('world').classList.add('in'); goTo(true); showNames(); if(openId) lookAt(openPlace(), 0); setTimeout(firstAsk, 900);
    fetch('/home/around.json').then(function(r){ return r.ok ? r.json() : null; }).then(function(l){ if(l) WORLD.land(l); }).catch(function(){});
  }).catch(function(e){ map3 = null; if(e) console.warn(e); });
  // Drag to turn the campus, two fingers to move over it or pinch, tap a building for its name.
  var cv = $('world'), from = null, moved = 0, two = null, pts = {};
  var pair = function(){ var k = Object.keys(pts), a = pts[k[0]], b = pts[k[1]]; return k.length === 2 ? { g: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1, x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 } : null; };
  // A phone doesn't always say when a finger lifts (a system swipe, a switch to another app). The first finger of a new touch clears any left over.
  cv.addEventListener('pointerdown', function(e){ if(e.isPrimary) pts = {}; pts[e.pointerId] = e; from = { x: e.clientX, y: e.clientY }; moved = 0; two = pair(); try { cv.setPointerCapture(e.pointerId); } catch(x){} });
  cv.addEventListener('pointermove', function(e){
    if(!map3) return;
    if(!pts[e.pointerId]){ var h = map3.pick(e.clientX, e.clientY); cv.style.cursor = h && h.name ? 'pointer' : 'grab'; return; }
    pts[e.pointerId] = e; var p = pair();
    if(p){ mine = true; if(two){ map3.zoom(two.g / p.g); map3.pan(p.x - two.x, p.y - two.y); } two = p; moved = 99; return; }   // two fingers slide the campus and pinch it
    var dx = e.clientX - from.x, dy = e.clientY - from.y; moved += Math.abs(dx) + Math.abs(dy); from = { x: e.clientX, y: e.clientY };
    if(moved > 6){ mine = true; cv.style.cursor = 'grabbing'; if(e.shiftKey || e.buttons === 2) map3.pan(dx, dy); else map3.turn(-dx * .006, dy * .004); }   // with Shift or the right button a mouse slides it
  });
  var up = function(e){ delete pts[e.pointerId]; if(moved <= 6 && e.type === 'pointerup' && map3){ var h = map3.pick(e.clientX, e.clientY); if(h && h.name) showSign(h.name, h.x, h.h + 1, h.z); } var l = Object.keys(pts)[0]; if(l) from = { x: pts[l].clientX, y: pts[l].clientY }; two = null; cv.style.cursor = 'grab'; };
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
function moveTime(){
  var t = nowT(), l = lookUp(t, view.iso), s = $('scrub'), k = Math.max(0, Math.min(1, (t - FROM) / (TO - FROM)));
  document.documentElement.style.setProperty('--sky1', l.sky[0]); document.documentElement.style.setProperty('--sky2', l.sky[1]);
  document.body.classList.toggle('dark', l.night > .5); dress(l.night > .5);
  if(map3) map3.light(l, air);
  $('wx').hidden = !air.live; setHtml($('wx'), (air.temp == null ? '' : air.temp + '\u00b0 ') + air.name + (air.trial ? ' (trying)' : '') + (air.kmh == null ? '' : '<span>' + (air.kmh < 2 ? 'No wind' : 'Wind ' + air.kmh + ' km/h' + (air.gustKmh > air.kmh + 8 ? ', gusts ' + air.gustKmh : '')) + '</span>')); $('wx').title = (air.kmh > 1 ? 'Wind from the ' + air.from + '. ' : '') + 'Tap to try another sky';
  s.value = t; s.setAttribute('aria-valuetext', T(t)); $('thumb').style.left = k * 100 + '%'; setHtml($('thumb'), ICONS(l.up ? 'sun' : 'moon'));
  $('clock').textContent = T(t); $('dayName').textContent = view.iso === E.todayISO() ? 'Today' : shortDay(view.iso);
  $('backNow').hidden = isLive();
  nowText(); goTo(); skyUi();
  var n = nazaara(), face = n == null ? '' : n.toFixed(1); if(map3 && !openId && !skyward && spot === 'none' && facing !== face && !(mine && isLive())) lookAt(null, facing == null ? 0 : 1600); facing = face;
}
var facing = null;
function setHtml(el, h){ if(el.__h !== h){ el.innerHTML = h; el.__h = h; } }
function left(m){ var h = Math.floor(m / 60); return (h ? h + '\u00a0h' : '') + (h && m % 60 ? ' ' : '') + (m % 60 || !h ? m % 60 + '\u00a0min' : ''); }
// SRC-0xx rooms are on the ground floor, SRC-1xx on the first.
function ven(v){ var m = /^SRC-?([01])\d\d/i.exec(v || ''), o = /^M-?([1-6])\b/i.exec(v || ''); if(o) return esc(v) + ' (SRC-00' + o[1] + ', ground floor)'; if(/^Venue TBC/.test(v || '')) return 'Hall not announced yet' + esc(v.slice(9)); return esc(v) + (m ? (m[1] === '0' ? ' (ground floor)' : ' (first floor)') : ''); }
// What the college's room list says about a room. A phone shows it only once the class is opened.
function roomDesc(v){ var l = D.venueLegend[(v || '').replace(/[\s\-()]/g, '').toUpperCase()]; return l ? l.desc : ''; }
function whoTeaches(it){ return it.ta ? 'TA: ' + it.ta : it.instructor || ''; }
function linkOf(it, cls){ var l = safeLink(it.link); return l ? '<a' + (cls ? ' class="' + cls + '"' : '') + ' href="' + esc(l) + '" target="_blank" rel="noopener">' + esc(it.linkLabel || 'Open material') + '</a>' : ''; }
var NO_HALL = 'The seating sheet doesn\'t name your hall yet. Ask the Academic Section or your branch rep.';
function whereTill(it){ return (it.venue ? ven(it.venue) + ', ' : '') + 'until ' + T(it.eMin); }
function nowText(){
  var t = nowT(), items = timed(view.iso), box = $('nowText'), ctx = E.dayContext(view.iso), h;
  var on = items.filter(function(i){ return t >= i.sMin && t < i.eMin; })[0], next = items.filter(function(i){ return i.sMin > t; })[0];
  if(!me) h = '<h2>Where\'s your next class?</h2><p>Add your entry number, and the student on the map will run there.</p><a class="btn" href="#timetable">Add entry number</a>';
  else if(needsLive(view.iso)) h = live === 'fail' ? '<h2>Can\'t check for changes</h2><p>Your timetable is hidden because a class may have moved. Check your connection.</p><button class="btn" data-act="reload">Try again</button> <a class="more" href="__CLASSIC__">Classic dashboard</a>'
    : '<h2>Checking for changes</h2><p>Getting the latest room and time changes from your branch reps.</p>';
  else if(on) h = '<h2>' + esc(on.title) + '</h2><p>' + whereTill(on) + '. ' + left(on.eMin - t) + ' left.' + (next ? '<br>Next: ' + esc(next.code || next.title) + ' at ' + T(next.sMin) + (next.venue ? ', ' + ven(next.venue) : '') : '<br>Nothing after this.') + '</p>';
  else if(next) h = '<h2>Free for ' + left(next.sMin - t) + '</h2><p>Next: ' + esc(next.title.length > 34 ? E.baseCode(next.subject) || next.title : next.title) + ' at ' + T(next.sMin) + (next.venue ? ', ' + ven(next.venue) : '') + '</p>';
  else if(items.length) h = '<h2>Done for the day</h2><p>' + items.length + (items.length === 1 ? ' class is' : ' classes are') + ' behind you.</p>';
  else h = '<h2>' + (E.dayContext(view.iso).examLabel ? 'Exams' : inTerm(view.iso) ? 'No classes' : 'Semester break') + '</h2><p>' +
    (ctx.note ? esc(ctx.note.replace(/ — no class.*$/, '')) + '. ' : '') + (view.iso < D.calendar.classesStart ? 'Semester 2 classes start on ' + longDay(D.calendar.classesStart) + '.' : TT ? '' : NO_TT) + '</p>' +
    (TT && (D.debug || view.iso < D.calendar.classesStart) ? '<button class="btn" data-act="classday">Try it on a class day</button>' : '');
  var show = on || next, note = me && show && !needsLive(view.iso) && notes().c[noteKey(show, view.iso)];
  if(note) h += '<p class="note">' + esc(note) + '</p>';
  if(show && !needsLive(view.iso) && linkOf(show)) h += '<p>' + linkOf(show, 'btn') + '</p>';
  if(me && !needsLive(view.iso) && electiveHtml()) h += '<p class="note"><a href="#timetable">Which elective is yours? Pick it</a></p>';
  if(live === 'saved' && !needsLive(view.iso) && show) h += '<p class="note">' + savedLine() + '</p>';
  notices().forEach(function(n){ h += '<p class="note"><a href="#timetable">' + esc(n.title) + '</a></p>'; });
  setHtml(box, h);
}

/* ================= the apps ================= */
// A full day from the last teaching weeks, for trying the page out of term.
function busyDay(){
  var best = null;
  for(var i = 0; i < 21; i++){ var iso = E.addDaysISO(D.calendar.classesEnd, -i), n = E.studentDay(me, iso).items.filter(function(x){ return x.sMin != null; }); if(!best || n.length > best.n.length) best = { iso: iso, n: n }; }
  return { iso: best.iso, t: best.n.length ? best.n[Math.floor(best.n.length / 2)].sMin + 15 : 675 };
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
function datesHtml(examsOnly){
  var today = E.todayISO(), dm = function(iso){ return shortDay(iso).replace(/^\w+,? /, ''); };
  return '<div class="dates">' + D.dates.filter(function(d){ return !examsOnly || d.exam; }).map(function(d){ return '<div class="row2' + ((d.to || d.from) < today ? ' past' : '') + '"><time>' + dm(d.from) + '</time><b>' + esc(d.text) + '</b><span class="where">' + (d.to ? 'till ' + dm(d.to) : E.weekdayNameOf(d.from)) + '</span></div>'; }).join('') + '</div>';
}
function noTT(what){ return '<h2>Not yet</h2><p>' + NO_TT + ' ' + what + '</p>'; }
var WAITS = { rooms: 'Free rooms open up here once it is, so nobody walks to a room that\'s taken.', time: 'Finding a time that suits everyone needs it too.', day: 'You\'ll be able to look at any branch or group once it is.', courses: 'Who takes and teaches each course shows here once it is.' };
function courseList(){ return D.dates ? Object.keys(D.courseNames).map(function(c){ return { code: c, title: D.courseNames[c] }; }) : E.COURSES.filter(function(c){ return c.fresher; }); }
function squadNow(g){
  return (g.members || []).map(function(e){ return D.roster[e]; }).filter(Boolean).map(function(s){
    var t = nowT(), on = needsLive(view.iso) ? null : E.studentDay(s, view.iso).items.filter(function(i){ return i.sMin != null && t >= i.sMin && t < i.eMin; })[0];
    return { s: s, on: on };
  });
}
function classRow(it, past){
  var n = notes(), k = noteKey(it, view.iso), code = E.baseCode(it.subject) || it.subject || it.title, link = safeLink(n.l[code]);
  return '<details class="cls" data-k="' + esc(k) + '"' + (openNote === k ? ' open' : '') + '><summary>' + listRow(it, past) + (n.c[k] ? '<p class="note">' + esc(n.c[k]) + '</p>' : '') + '</summary><div class="edit">' + (roomDesc(it.venue) ? '<small class="desc-in">' + esc(it.venue + ': ' + roomDesc(it.venue)) + '</small>' : '') +
    '<label>Note for this class<textarea class="input" rows="2" maxlength="600" data-note="' + esc(k) + '" placeholder="What was taught, or what to bring">' + esc(n.c[k] || '') + '</textarea></label>' +
    '<label>' + esc(code) + ' material<input class="input" type="url" inputmode="url" data-link="' + esc(code) + '" placeholder="Paste a Drive link" value="' + esc(n.l[code] || '') + '"></label>' +
    (link ? '<a href="' + esc(link) + '" target="_blank" rel="noopener">Open ' + esc(code) + ' material</a>' : '') + '<small>Only you can see these. They stay on this device.</small></div></details>';
}
function listRow(it, past){ return '<div class="row2' + (past ? ' past' : '') + '" style="--c:' + it.color + '"><time>' + T(it.sMin) + '</time><div><b class="sub">' + esc(it.title) + '</b>' + (whoTeaches(it) ? '<small class="by">' + esc(whoTeaches(it)) + '</small>' : '') + (linkOf(it) ? '<div class="under">' + linkOf(it) + '</div>' : '') + '</div><span class="where">' + (it.venue ? ven(it.venue) + ', ' : '') + 'till ' + T(it.eMin) + (roomDesc(it.venue) ? '<small class="desc">' + esc(roomDesc(it.venue)) + '</small>' : '') + (/^Venue TBC/.test(it.venue || '') ? '<small>' + NO_HALL + '</small>' : '') + (it.venueMovedFrom ? '<small>moved from ' + esc(it.venueMovedFrom) + '</small>' : '') + '</span></div>'; }
function dayBar(){ return '<div class="days"><button class="icon-btn" data-day="-1" aria-label="Previous day">&#8249;</button><button class="date" data-act="cal" aria-expanded="' + calOpen + '" title="Pick a date">' + longDay(view.iso) + '</button><button class="icon-btn" data-day="1" aria-label="Next day">&#8250;</button>' + (view.iso === E.todayISO() ? '' : '<button class="chip" data-pick="' + E.todayISO() + '">Today</button>') + '</div>' + (calOpen ? calHtml() : ''); }
function waiting(){ return '<p>' + (live === 'fail' ? 'Can\'t check for live changes right now, so the timetable stays hidden. Check your connection and reload, or try the <a href="__CLASSIC__">classic dashboard</a>.' : 'Checking for live changes…') + '</p>'; }

var APPS = [
  { id: 'timetable', c: '#2f86e0', badge: function(){ if(needsLive(view.iso)) return ''; var t = nowT(), n = timed(view.iso).filter(function(i){ return i.eMin > t; }).length; return n ? n + ' left' : ''; }, hint: 'Your classes, rooms and notes', name: 'Timetable', me: true, words: 'class classes schedule day week lecture lab tutorial today tomorrow note notes material slides drive',
    body: ttBody },
  { id: 'map', c: '#35b44a', name: 'Campus map', words: 'map campus way direction hostel building mess gate walk where guest',
    body: function(){ return '<p>Drag to turn the campus. Slide it with two fingers, or with the right mouse button. Pinch or use the wheel to zoom, and tap a building for its name.</p><p>The sun, moon and weather follow Ropar right now. Tap the weather under the clock to try other skies. Weather by <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>. The land around the campus comes from <a href="https://esa-worldcover.org/" target="_blank" rel="noopener">ESA WorldCover</a> 2021 (CC BY 4.0, contains modified Copernicus Sentinel data) and the hills from <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener">Terrain Tiles</a>.</p>' + walkHtml() + '<h2>The flat maps</h2><p>The team is choosing between two maps. Try both and say in the group which one you would use.</p><div class="maps"><a href="/map-draft-1"><b>Map 1</b>Walk or drive between 64 places, with the route drawn for you. Led by Yatharth Shrivastava.</a><a href="/map-draft-2"><b>Map 2</b>The campus as a 2D game world, with roads for cars and paths for walking. Built by Piyush Tiwari.</a></div>'; } },
  { id: 'attendance', c: '#ffc21a', badge: function(){ var m = marks(), l = sessions().filter(function(s){ return m[s.key] === 'a' || m[s.key] === 'm'; }), a = l.filter(function(s){ return m[s.key] === 'a'; }).length; return l.length ? Math.floor(a / l.length * 100) + '%' : ''; }, hint: 'How many more classes you can miss', name: 'Attendance', me: true, words: 'attendance bunk miss skip 75 percent present absent calculator tracker',
    body: attBody },
  { id: 'mess', c: '#ff8a1f', badge: function(){ var t = nowT(), w = E.mealWindows(view.iso).filter(function(x){ return t >= x.s && t < x.e; })[0]; return w && menuFor(view.iso) ? w.label[0].toUpperCase() + w.label.slice(1) : ''; }, name: 'Mess', words: 'mess food menu breakfast lunch dinner eat hungry timings',
    body: function(){
      var m = menuFor(view.iso), wd = E.weekdayNameOf(view.iso), last = D.mess.menus[D.mess.menus.length - 1];
      return dayBar() + (m ? m.assumed && m.note ? '<p class="quiet">' + m.note + '</p>' : '' : '<p>There is no menu for this day yet, so these are only the timings. ' + (last && view.iso > last.validTo ? 'The last menu ran until ' + E.isoToDate(last.validTo).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) + '. If you have the new one, send it in the group.' : last ? '' : 'If you have the new menu, send it in the group.') + '</p>') +
        E.mealWindows(view.iso).map(function(w){ return '<div class="meal"><b>' + w.label[0].toUpperCase() + w.label.slice(1) + '</b><span>' + T(w.s) + ' to ' + T(w.e) + '</span>' + (m ? '<div>' + esc((m[w.label][wd] || []).join(', ')) + '</div>' : '') + '</div>'; }).join('') +
        (me ? '<div class="set"><div><b>Show meals in my timetable</b><small>Fits 30 min to eat and 15 to wind down between your classes</small></div>' + toggle('mess', S.messItemsOn(), 'Show meals in my timetable') + '</div>' : ''); } },
  { id: 'exams', c: '#ea3f2e', badge: function(){ var n = exams().filter(function(x){ return x.iso >= view.iso; })[0]; if(!n) return ''; var d = Math.round((E.isoToDate(n.iso) - E.isoToDate(view.iso)) / 864e5); return d > 30 ? '' : d > 1 ? d + ' days' : d ? 'Tomorrow' : 'Today'; }, hint: 'Dates, halls and your seat', name: 'Exams', me: true, words: 'exam seat seating hall midsem endsem quiz date datesheet',
    body: function(){
      var all = exams(), today = E.todayISO(), up = all.filter(function(x){ return x.iso >= today; }), past = all.filter(function(x){ return x.iso < today; }).reverse();
      var row = function(x){ return '<div class="row2"><time>' + shortDay(x.iso).replace(/^\w+,? /, '') + '</time><b>' + esc(x.it.title) + '</b><span class="where">' + (x.it.sMin != null ? T(x.it.sMin) + (x.it.eMin != null ? ' to ' + T(x.it.eMin) : '') : '') + (x.it.venue ? (x.it.sMin != null ? ', ' : '') + ven(x.it.venue) : '') + (/^Venue TBC/.test(x.it.venue || '') && x.iso >= today ? '<small>' + NO_HALL + '</small>' : '') + '</span></div>'; };
      return '<h2>Coming up</h2>' + (up.map(row).join('') || (D.dates ? datesHtml(true) + '<p class="quiet">The datesheet and seating aren\'t out yet.</p>' : '<p>Nothing scheduled yet.</p>')) + (past.length ? '<h2>Done</h2>' + past.map(row).join('') : ''); } },
  { id: 'squads', c: '#f0559b', badge: function(){ var g = squads(); if(!TT || !g.length || needsLive(view.iso)) return ''; return squadNow(g[0]).filter(function(x){ return !x.on; }).length + ' free'; }, hint: 'When your friends are free', name: 'Squads', me: true, words: 'squad friends group free together',
    body: squadBody },
  { id: 'rooms', c: '#12a5a0', name: 'Free rooms', tab: 'rooms', badge: function(){ var n = hallsOpen(); return n ? n + ' open' : ''; }, words: 'room empty classroom self study hall spectate venue src free' },
  { id: 'findtime', c: '#8a54d6', name: 'Find a time', tab: 'time', words: 'ta tutorial schedule slot common free time meeting spectate extra class' },
  { id: 'spectate', c: '#38aef0', name: 'Spectate', tab: 'day', words: 'spectate branch division group any guest' },
  { id: 'resources', c: '#46558f', name: 'Resources', words: 'resources material notes drive link pdf slides books share upload', body: resBody },
  { id: 'br', c: '#46558f', name: 'BR Tools', off: true, rep: true, words: 'br branch rep representative cancel move change class' },
  { id: 'team', c: '#c43fa8', name: 'Team', words: 'team credits people contributors who made about',
    body: function(){
      return TEAM.people.map(function(p){ return '<section class="person"><h2>' + esc(p.name) + '</h2>' + p.did.map(function(d){ return '<p>' + esc(d) + '</p>'; }).join('') +
          (p.github ? '<a href="https://github.com/' + p.github + '">GitHub</a>' : '') + (p.link ? (p.github ? ' &nbsp; ' : '') + '<a href="' + esc(p.link.href) + '">' + esc(p.link.label) + '</a>' : '') + '</section>'; }).join('') +
        '<h2>Timetable data</h2><p>These students shared or checked their branch\'s schedule.</p><ul class="data-people">' + TEAM.data.map(function(p){ return '<li>' + esc(p[0]) + ' <small>' + esc(p[1]) + '</small></li>'; }).join('') + '</ul>' +
        '<h2>Your name here</h2><p>An idea, a sketch, a corrected room or a line of code all count. Send it in the 30@RPR Team group or read <a href="https://github.com/yatharth1011/thirtyatrpr/blob/main/CONTRIBUTING.md">how to contribute</a>.</p>'; } },
  { id: 'courses', c: '#2f86e0', name: 'Courses', off: true, tab: 'courses', words: 'course instructor teacher professor syllabus who takes' },
  { id: 'person', c: '#f0559b', name: 'Person', off: true, words: '', body: personBody },
  { id: 'settings', c: '#c9d0e4', name: 'Settings', off: true, words: 'settings hostel mess room live log out switch account name sleep rhythm kaizen self study classic old dashboard disclaimer sources', body: setBody },
  { id: 'find', c: '#fff0cc', name: 'Find', words: 'find search', body: function(){ return '<label><span class="sr">Find a feature, person, course, room or place</span><input class="input" id="find" type="search" placeholder="A friend, MA101, SRC-107, library" autocomplete="off"></label><div id="found">' + foundHtml('') + '</div>'; } }
];
function hallName(v){ var m = /^SRC-?00([1-6])$/i.exec(v); return m ? 'M' + m[1] : ''; }   // SRC-001 is M1, and so on to 6
// Features by what they do, and places on the map by name.
function foundHtml(q){
  var words = q.toLowerCase().trim().split(/\s+/).filter(Boolean), hit = function(hay){ hay = hay.toLowerCase().split(/[^a-z0-9]+/); return words.every(function(w){ return hay.some(function(x){ return x.indexOf(w) === 0; }); }); };
  var a = APPS.filter(function(x){ return x.id !== 'find' && x.id !== 'person' && (!x.rep || isRep()) && hit(x.name + ' ' + x.words); }), p = words.length && map3 ? Object.keys(places).filter(function(k){ return hit(places[k][0]); }) : [];
  var long = q.trim().length > 1, ppl = long ? S.searchRoster(q).slice(0, 8) : [], crs = long ? (TT ? E.COURSES : courseList()).filter(function(c){ return hit(c.code + ' ' + (c.title || '')); }).slice(0, 6) : [], rms = long ? E.ALL_VENUES.filter(function(v){ return hit(v.name + ' ' + hallName(v.name)) || (q.replace(/[\s-]/g, '').toUpperCase() === hallName(v.name)) || v.name.toLowerCase().replace(/[^a-z0-9]/g, '').indexOf(q.toLowerCase().replace(/[^a-z0-9]/g, '') || '?') === 0; }).sort(function(a, b){ var x = q.replace(/[\s-]/g, '').toUpperCase(); return (hallName(b.name) === x) - (hallName(a.name) === x); }).slice(0, 6) : [];
  if(!a.length && !p.length && !ppl.length && !crs.length && !rms.length) return '<p>Nothing here by that name.</p>';
  var row = function(href, c, icon, name, sub){ return '<a class="hit" href="' + href + '"><span class="mini" style="--c:' + c + '">' + ICONS(icon) + '</span><span>' + esc(name) + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span></a>'; };
  return a.map(function(x){ return row('#' + x.id, x.c, x.id, x.name); }).join('') +
    ppl.map(function(s){ return row('#person/' + s.entry, '#f0559b', 'squads', nameOf(s), s.entry); }).join('') +
    crs.map(function(c){ return row((TT ? '#courses/' : '#resources/') + encodeURIComponent(c.code), '#2f86e0', TT ? 'courses' : 'resources', c.code, c.title); }).join('') +
    rms.map(function(v){ return row('#rooms/' + encodeURIComponent(v.name), '#12a5a0', 'rooms', v.name, hallName(v.name) && 'Also called ' + hallName(v.name)); }).join('') +
    p.slice(0, 12).map(function(k){ return '<button class="hit" data-place="' + k + '"><span class="mini" style="--c:#35b44a">' + ICONS('map') + '</span>' + esc(places[k][0]) + '</button>'; }).join('');
}
/* ================= the timetable app ================= */
var calOpen = false, calMonth = null, altOn = false;
function toggle(id, on, label){ return '<button class="switch' + (on ? ' on' : '') + '" data-flip="' + id + '" role="switch" aria-checked="' + on + '" aria-label="' + esc(label) + '"><i></i></button>'; }
function notices(){ var now = Date.now(); return (D.notices || []).filter(function(n){ return new Date(n.until).getTime() > now; }); }
function noticesHtml(){
  return notices().map(function(n){
    var seat = n.seatDate && me && D.examSeating[n.seatDate] && D.examSeating[n.seatDate][me.entry];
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
// What the site adds to your own day: meals, self-study blocks and personal courses.
function extraRow(it, own, today, t){
  var past = today && it.eMin <= t, box = '', act = '';
  if(it.selfCourse) box = '<input type="checkbox"' + (it.done ? ' checked' : '') + (it.checkDisabled || !own ? ' disabled' : '') + ' data-tick="' + esc(it.kaizenCode || it.code) + '"' + (it.kaizenCode ? '' : ' data-n="' + it.itemIndex + '"') + ' aria-label="Done">';
  if(it.code === 'SELF-STUDY' && own && today && !it.missed) act = '<button class="link" data-ss="' + (it.sMin <= t ? 'missed' : 'cancel') + '" data-s="' + it.sMin + '" data-e="' + it.eMin + '">' + (it.sMin <= t ? 'Missed it, fit it in later' : 'Cancel, push it later') + '</button>';
  if(it.kaizenCode && S.kzRoadmapHref(it.kaizenCode)) act += '<a href="' + esc(S.kzRoadmapHref(it.kaizenCode)) + '" target="_blank" rel="noopener">In the roadmap</a>';
  if(it.materialLink) act += '<a href="' + esc(it.materialLink) + '" target="_blank" rel="noopener">Open material</a>';
  if(it.materialLink2) act += '<a href="' + esc(it.materialLink2) + '" target="_blank" rel="noopener">Instructions</a>';
  return '<div class="row2 extra' + (past || it.done || it.missed ? ' past' : '') + '" style="--c:' + (it.color || '#8a90a8') + '"><time>' + T(it.sMin) + '</time><div>' + box + '<b class="sub' + (it.missed ? ' gone' : '') + '">' + it.title + '</b>' + (act ? '<div class="under">' + act + '</div>' : '') + '</div><span class="where">till ' + T(it.eMin) + '</span></div>';
}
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
function strayHtml(items){
  var l = strayNotes(items), c = notes().c; if(!l.length) return '';
  return '<h2>Notes from classes no longer at this time</h2>' + l.map(function(k){ var x = k.split('|');
    return '<div class="stray"><label>' + esc(E.baseCode(x[1]) || x[1]) + ', was at ' + T(+x[2]) + '<textarea class="input" rows="2" maxlength="600" data-note="' + esc(k) + '">' + esc(c[k]) + '</textarea></label></div>'; }).join('');
}
function ttBody(){
  var s = who(), own = s === me, head = (seeing ? '<div class="notice see"><b>' + esc(nameOf(s)) + '\'s timetable</b>' + (me ? '<button class="btn" data-act="mine">Back to mine</button>' : '') + '</div>' : noticesHtml() + electiveHtml()) + dayBar();
  if(needsLive(view.iso)) return head + waiting();
  var d = E.studentDay(s, view.iso), day = dayOf(s, view.iso), t = nowT(), today = view.iso === E.todayISO(), alt = day && day.altSchedule, h = '';
  if(live === 'saved') h += '<p class="note">' + savedLine() + '</p>';
  if(d.note) h += '<p>' + esc(d.note) + '</p>'; if(d.followsNote) h += '<p>This day ' + esc(d.followsNote) + '.</p>';
  if(day && day.examInfo) h += '<p>' + esc(day.examInfo) + '</p>'; if(day && day.examDisputeNote) h += '<p>The sources disagree here: ' + esc(day.examDisputeNote) + '</p>';
  if(alt) h += '<p>The sources disagree here: ' + esc(alt.note) + ' Showing the <b>' + esc(altOn ? alt.label : day.altLabel) + '</b>. <button class="link" data-act="alt">Show the ' + esc(altOn ? day.altLabel : alt.label) + '</button></p>';
  var core = alt && altOn ? alt.items.map(function(i){ return Object.assign({ subject: i.code }, i); }) : d.items, extras = own && day && !altOn ? day.items.filter(function(i){ return S.isExtraItem(i) && i.sMin != null; }) : [];
  var kzc = S.kzCourse(), can = own && (S.ssPrefs().on || S.messItemsOn() || !!(kzc && kzc.students.indexOf(me.entry) !== -1)), show = extras.length && (!can || S.extrasShown());
  var rows = core.filter(function(i){ return i.sMin != null; }).map(function(i){ var past = today && i.eMin <= t; return { s: i.sMin, h: own ? classRow(i, past) : listRow(i, past) }; });
  if(show) extras.forEach(function(i){ rows.push({ s: i.sMin + .5, h: extraRow(i, own, today, t) }); });
  rows.sort(function(a, b){ return a.s - b.s; });
  if(can && extras.length) h += '<div class="set thin"><div>Meals, self-study and my courses</div>' + toggle('extras', !!show, 'Show meals, self-study and personal courses') + '</div>';
  h += rows.map(function(r){ return r.h; }).join('') || (d.note ? '' : TT ? '<p>Nothing scheduled.</p>' : '<p>' + NO_TT + '</p>');
  if(own && !altOn && rows.length && !Object.keys(notes().c).length) h += '<p class="quiet">Tap a class to write a note on it. Only you can see it.</p>';
  if(own && !altOn) h += strayHtml(core);
  if(!TT) h += '<h2>Semester 2 dates</h2>' + datesHtml() + '<p class="quiet">From the Academic Section\'s calendar of 19 November 2026. It names no other holidays yet.</p>';
  h += core.filter(function(i){ return i.sMin == null; }).map(function(i){ return '<div class="row2"><time>No time</time><b>' + esc(i.title) + '</b><span class="where">' + esc(i.rawTime || i.venue || '') + '</span></div>'; }).join('');
  if(own && isRep()) h += '<div class="acts"><a class="btn" href="#br">Change a class (BR Tools)</a></div>';
  if(own && day) h += '<div id="kaizenPanel" class="kz-panel"></div>' + sleepLine(day, core.concat(extras));
  // who to thank, and who to ask
  var shared = {}; if(day) day.items.forEach(function(i){ if(i.contributedBy) shared[i.contributedBy] = 1; });
  var by = Object.keys(shared), v = S.verifierForStudent(s), br = S.brsForStudent(s), c = [];
  if(by.length) c.push('Some of this day was shared by ' + andList(by.map(function(e){ return person(e); })) + '.');
  if(v) c.push('This timetable was checked by ' + person(v) + '.');
  if(br.length) c.push((own ? 'Your' : 'Their') + ' branch rep' + (br.length > 1 ? 's are ' : ' is ') + andList(br.map(function(b){ return person(b.entry); })) + '.');
  if(s.mentor && s.mentorEntry) c.push((own ? 'Your' : 'Their') + ' mentor is ' + person(s.mentorEntry, E.titleCase(s.mentor)) + '.');
  if(D.ismpSchedule.length && s.ismpGroup && s.academicGroup && String(s.ismpGroup) !== s.academicGroup.replace('G', '')) c.push('Classes follow Academic Group ' + esc(s.academicGroup) + ', and orientation events ISMP Group ' + esc(s.ismpGroup) + '.');
  return head + h + (c.length ? '<p class="quiet credits">' + c.join(' ') + '</p>' : '');
}

/* ================= people ================= */
function personBody(){
  var e = openArg.toUpperCase(), s = D.roster[e], fact = function(k, v){ return v ? '<div class="fact"><span>' + k + '</span><b>' + v + '</b></div>' : ''; };
  if(!s){   // mentors are 2025-batch seniors, known only by name and entry number
    var of = Object.keys(D.roster).map(function(k){ return D.roster[k]; }).filter(function(x){ return x.mentorEntry === e; });
    if(!of.length) return '<p>No one here has that entry number.</p>';
    return '<h2>' + esc(E.titleCase(of[0].mentor)) + '</h2><p>Mentor of ' + of.length + (of.length === 1 ? ' student' : ' students') + ' in the 2026 batch</p>' + fact('Entry number', esc(e)) + fact('Branch', esc(S.branchNameFromEntry(e) || '')) + '<h2>Students</h2><p>' + of.map(function(x){ return person(x.entry, nameOf(x)); }).join(', ') + '</p>';
  }
  var roles = S.personRolesFor(e), did = S.contributionSummaryFor(e), v = S.verifierForStudent(s), br = S.brsForStudent(s), g = S.loadGroups(), sq = g.filter(function(q){ return q.members.indexOf(e) !== -1; }), t = nowT(), head = S.personCardHeading(roles).replace(/^\W+/, '');
  var on = needsLive(view.iso) ? null : E.studentDay(s, view.iso).items.filter(function(i){ return i.sMin != null && t >= i.sMin && t < i.eMin; })[0];
  return '<h2>' + esc(nameOf(s)) + '</h2><p>' + esc(head === 'Student' ? '' : head + (did ? '. ' : '.')) + esc(did ? did + '.' : '') + '</p>' +
    (!TT || needsLive(view.iso) ? '' : fact(isLive() ? 'Right now' : shortDay(view.iso) + ', ' + T(t), on ? esc(on.title) + (on.venue ? ', ' + ven(on.venue) : '') + ' until ' + T(on.eMin) : 'Free')) +
    fact('Entry number', esc(s.entry)) + fact('Branch', esc(D.branchNames[s.branch] || s.branch)) + fact('Group', esc([s.academicGroup, s.division].filter(Boolean).join(', '))) +
    fact(br.length > 1 ? 'Branch reps' : 'Branch rep', br.map(function(b){ return person(b.entry); }).join(', ')) + fact('Mentor', s.mentorEntry ? person(s.mentorEntry, E.titleCase(s.mentor)) : '') + fact('Timetable checked by', v ? person(v) : '') +
    '<div class="acts"><button class="btn" data-see="' + e + '">See ' + (s === me ? 'your' : 'their') + ' timetable</button></div>' +
    (g.length ? '<h2>Your squads</h2><div class="chips">' + g.map(function(q){ var in_ = sq.indexOf(q) !== -1; return '<button class="chip" aria-pressed="' + in_ + '" data-join="' + esc(q.id) + '" data-e="' + e + '">' + esc(q.name) + (in_ ? ' \u2713' : ' +') + '</button>'; }).join('') + '</div>' : '');
}

/* ================= squads ================= */
var sq = { id: null, make: false };
function squad(){ var g = S.loadGroups(); return g.filter(function(x){ return x.id === sq.id; })[0] || g[0] || null; }
function editSquad(id, fn){ var g = S.loadGroups(); g.forEach(function(x){ if(x.id === id) fn(x); }); S.saveGroups(g); }
function squadBody(){
  var all = S.loadGroups(), g = sq.make ? null : squad(), h = '<div class="chips">' + all.map(function(x){ return '<button class="chip" data-sq="' + esc(x.id) + '" aria-pressed="' + (g === x || !!(g && g.id === x.id)) + '">' + esc(x.name) + ' <small>' + x.members.length + '</small></button>'; }).join('') + '<button class="chip" data-act="newsquad" aria-pressed="' + sq.make + '">+ New squad</button></div>';
  if(sq.make || !g) return h + (all.length ? '' : '<p>A squad is a group of friends whose timetables you see together. Squads stay on this device.</p>') + '<form class="login" id="squadForm"><input class="input" id="squadName" maxlength="30" autocomplete="off" placeholder="Squad name" aria-label="Squad name"><button class="btn">Create</button></form>';
  var names = S.groupShortNames(g.members), t = nowT();
  h += '<div class="chips">' + g.members.map(function(e){ return '<span class="member">' + person(e, names[e]) + '<button data-kick="' + e + '" aria-label="Remove ' + esc(names[e]) + '">&times;</button></span>'; }).join('') + '</div>' +
    '<input class="input" id="sqAdd" type="search" autocomplete="off" placeholder="Add someone by name or entry number" aria-label="Add someone by name or entry number"><div id="sqRes"></div><div style="height:16px"></div>' + dayBar();
  if(needsLive(view.iso)) return h + waiting();
  if(!g.members.length) return h + '<p>Add people to see the squad\'s day.</p>' + delSquad();
  var tl = S.groupTimeline(g.members, view.iso), people = function(l){ return l.length === g.members.length && l.length > 1 ? 'Everyone' : l.map(function(e){ return esc(names[e]); }).join(', '); };
  h += tl.notes.map(function(n){ return '<p>' + esc(n) + '</p>'; }).join('') + '<div class="notice"><b>Everyone free</b><p>' + (tl.together.length ? tl.together.map(function(w){ return T(w[0]) + ' to ' + T(w[1]); }).join(', ') : 'No common gap of 30 minutes or more between 8 AM and 9 PM') + '</p></div>';
  h += '<h2>' + (isLive() ? 'Right now' : 'At ' + T(t)) + '</h2>' + squadNow(g).map(function(x){ return '<div class="row2"><time>' + (x.on ? 'In class' : 'Free') + '</time><b>' + esc(names[x.s.entry]) + '</b><span class="where">' + (x.on ? esc(x.on.code || x.on.title) + (x.on.venue ? ', ' + ven(x.on.venue) : '') : '') + '</span></div>'; }).join('');
  h += '<h2>The day together</h2>' + (tl.timeline.length || tl.untimed.length ? '' : '<p>Nobody has anything scheduled.</p>') + tl.timeline.map(function(o){
    return '<div class="slot"><time>' + T(o.sMin) + '</time><div>' + o.rows.map(function(r){ return '<p style="--c:' + (r.color || '#8a90a8') + '"><b class="sub">' + esc(r.title) + '</b> ' + people(r.who) + '<small>' + (r.venue ? ven(r.venue) + ', ' : '') + 'till ' + T(r.eMin) + '</small></p>'; }).join('') + (o.free.length && o.free.length < g.members.length ? '<small class="free">Free: ' + people(o.free) + '</small>' : '') + '</div></div>'; }).join('') +
    tl.untimed.map(function(r){ return '<div class="slot"><time>No time</time><div><p><b>' + esc(r.title) + '</b> ' + people(r.who) + '<small>' + esc(r.t || r.venue || '') + '</small></p></div></div>'; }).join('');
  return h + delSquad();
}
function delSquad(){ return '<div class="acts"><button class="link bad" data-act="delsquad">Delete this squad</button></div>'; }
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
var draft = { title: '', url: '', course: '', note: '' }, resQ = '', resErr = '';
function kindOf(u){ return /\/folders\//.test(u) ? ['Folder', '#ffd21f'] : /\/document\//.test(u) ? ['Doc', '#9fdcff'] : /\/spreadsheets\//.test(u) ? ['Sheet', '#a5d487'] : /\/presentation\//.test(u) ? ['Slides', '#ffb56b'] : /\/forms\//.test(u) ? ['Form', '#d9b8f5'] : ['File', '#ffb0cf']; }
function courseTitle(c){ var n = E.courseName(c); return n && n !== c ? n : ''; }
function resRow(x, course){
  var k = kindOf(x.url), r = NATIVE.res, mine = r.role === 'creator' || (r.role && x.createdBy === r.user);
  return '<div class="res"><a href="' + esc(x.url) + '" target="_blank" rel="noopener noreferrer"><i style="--c:' + k[1] + '">' + k[0] + '</i><span><b>' + esc(x.title) + '</b>' + (x.note ? '<span>' + esc(x.note) + '</span>' : '') + '<small>' + (course && x.course ? esc(x.course) + ', from ' : 'From ') + esc(x.createdByName) + (x.createdAt && x.createdAt.toDate ? ', ' + x.createdAt.toDate().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '') + '</small></span></a>' + (mine ? '<button class="icon-btn" data-unshare="' + esc(x.id) + '" aria-label="Remove ' + esc(x.title) + '" title="Remove">&times;</button>' : '') + '</div>';
}
// #resources is the shelf, #resources/MA101 one course, #resources/share the form, #resources/people who may add.
function resBody(){
  var r = NATIVE.res, at = openArg;
  if(!r.list) return '<p>' + (r.fail ? 'Couldn\'t load the links. Check your connection and open this again.' : 'Loading the shared links\u2026') + '</p>';
  if(at === 'share') return resShare(r);
  if(at === 'people' && r.role === 'creator') return resPeople(r);
  if(at){
    var c = at === 'general' ? '' : at, l = r.list.filter(function(x){ return (x.course || '') === c; });
    return '<div class="course-top" style="--c:' + (c ? E.subjectColor(c) : '#c9d0e4') + '"><b>' + esc(c || 'General') + '</b><span>' + esc(c ? courseTitle(c) : 'Things that fit no single course') + '</span></div>' +
      (l.map(function(x){ return resRow(x); }).join('') || '<p>Nothing has been shared for ' + esc(c || 'this shelf') + ' yet.</p>') + '<div class="acts"><button class="btn go" data-share="' + esc(c) + '">Add a link here</button></div>';
  }
  return '<div class="shelf-top"><input class="input" id="resQ" type="search" autocomplete="off" placeholder="Search notes and papers" aria-label="Search notes and papers" value="' + esc(resQ) + '"><button class="btn go" data-share="">Share a link</button></div><div id="resList">' + resList() + '</div>' +
    (r.role === 'creator' ? '<div class="acts"><a class="btn" href="#resources/people">Who can add links</a></div>' : '');
}
function resList(){
  var r = NATIVE.res, q = resQ.toLowerCase().trim().split(/\s+/).filter(Boolean), n = {};
  if(q.length) return r.list.filter(function(x){ var hay = (x.title + ' ' + x.course + ' ' + courseTitle(x.course) + ' ' + x.note + ' ' + x.createdByName).toLowerCase(); return q.every(function(w){ return hay.indexOf(w) !== -1; }); }).map(function(x){ return resRow(x, true); }).join('') || '<p>No link matches that.</p>';
  r.list.forEach(function(x){ n[x.course || ''] = (n[x.course || ''] || 0) + 1; });
  var codes = courseList().map(function(c){ return c.code; }); Object.keys(n).forEach(function(c){ if(c && codes.indexOf(c) === -1) codes.push(c); });
  codes.sort(function(a, b){ return !n[a] - !n[b] || (a < b ? -1 : 1); }); codes.push('');
  return (r.list.length ? '<h2>Latest</h2>' + r.list.slice(0, 3).map(function(x){ return resRow(x, true); }).join('') + '<h2>By course</h2>' : '') + '<div class="shelf">' + codes.map(function(c){
    return '<a class="book' + (n[c] ? '' : ' empty') + '" href="#resources/' + encodeURIComponent(c || 'general') + '" style="--c:' + (c ? E.subjectColor(c) : '#c9d0e4') + '"><b>' + esc(c || 'General') + '</b><span>' + esc(c ? courseTitle(c) : 'Everything else') + '</span><small>' + (n[c] ? n[c] + (n[c] === 1 ? ' link' : ' links') : 'Nothing yet') + '</small></a>'; }).join('') + '</div>';
}
function resShare(r){
  var err = '<div class="err" role="alert">' + esc(resErr) + '</div>';
  if(!r.role) return '<h2>' + (r.user ? 'This account can\'t add links' : 'Sign in to share') + '</h2><p>Branch reps can add links, and so can anyone the creator has allowed. ' + (r.user ? 'You are signed in as ' + esc(r.user === 'other' ? 'an account outside IIT Ropar' : r.user) + '.' : 'Use your IIT Ropar Google account.') + ' Opening links never needs a sign-in.</p><div class="acts"><button class="btn go" data-act="' + (r.user ? 'resout">Use another account' : 'resin">Sign in with Google') + '</button></div>' + err;
  return '<form id="resForm" class="stack"><label>Google Drive or Docs link<input class="input" type="url" inputmode="url" data-draft="url" maxlength="500" placeholder="https://drive.google.com/\u2026" value="' + esc(draft.url) + '"></label><label>What it is<input class="input" data-draft="title" maxlength="100" placeholder="MA101 tutorial solutions" value="' + esc(draft.title) + '"></label><label>Course<select class="input" data-draft="course"><option value="">General</option>' + courseList().map(function(c){ return '<option' + (draft.course === c.code ? ' selected' : '') + ' value="' + esc(c.code) + '">' + esc(c.code + (c.title ? ' ' + c.title : '')) + '</option>'; }).join('') + '</select></label><label>Note, if it needs one<input class="input" data-draft="note" maxlength="300" value="' + esc(draft.note) + '"></label><small>In Drive, set the link to "Anyone with the link", or people can\'t open it. Your name is shown with it.</small><div><button class="btn go">Share with everyone</button></div></form>' + err +
    '<p class="quiet credits">Signed in as ' + esc(r.user) + '. <button class="link" data-act="resout">Sign out</button></p>';
}
function resPeople(r){
  return '<p>Every branch rep can already add links. Allow anyone else here.</p><input class="input" id="teamAdd" type="search" autocomplete="off" placeholder="Name or entry number" aria-label="Allow someone, by name or entry number"><div id="teamRes"></div><h2>Allowed</h2>' + (r.team.length ? '<div class="chips">' + r.team.map(function(p){ return '<span class="member">' + esc(p.name || p.entry) + ' <small>' + esc(p.entry) + '</small><button data-ban="' + esc(p.entry) + '" aria-label="Remove ' + esc(p.name || p.entry) + '">&times;</button></span>'; }).join('') + '</div>' : '<p class="quiet">Nobody yet.</p>') + '<div class="err" role="alert">' + esc(resErr) + '</div>';
}
function oops(e){ var c = (e && e.code) || ''; resErr = /popup-closed|cancelled/.test(c) ? '' : /permission/.test(c) ? 'That account isn\'t allowed to do this.' : /popup-blocked/.test(c) ? 'The browser blocked the sign-in window. Allow pop-ups for this site and try again.' : (e && e.message) || 'That didn\'t work. Try again.'; renderApp(); }
function did(p){ resErr = ''; return p.then(function(){ renderApp(); }, oops); }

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
function setBody(){
  var x = S.settings, row = function(label, hint, control){ return '<div class="set"><div><b>' + label + '</b><small>' + hint + '</small></div>' + control + '</div>'; }, num = function(k, min, max, step){ return '<input class="input" type="number" data-rhythm="' + k + '" value="' + x[k] + '" min="' + min + '" max="' + max + '" step="' + step + '">'; };
  var look = '<div class="set"><div><b>Theme</b><small>With the sun turns dark after sunset on campus</small></div><span class="chips" id="look">' + [['light', 'Light'], ['dark', 'Dark'], ['sun', 'With the sun']].map(function(o){ return '<button class="chip" data-look="' + o[0] + '" aria-pressed="' + (load(LOOK, 'sun') === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</span></div>';
  return look + (me ? '<p>You are <a href="#person/' + me.entry + '">' + esc(nameOf(me)) + '</a>, ' + me.entry + '.</p>' +
      row('What to call you', 'Only you see this', '<input class="input" id="alias" maxlength="30" autocomplete="off" aria-label="What to call you" placeholder="' + esc(S.titleCaseFirstName(me.name)) + '" value="' + esc(S.currentNameAliases[me.entry] || '') + '">') +
      row('My hostel', live_ && live_.h === 'away' ? 'You haven\'t picked one' : hostel() ? 'The walk around campus starts here' : 'Pick it and the walk starts there', '<button class="btn" data-act="hostel">' + (hostel() ? esc(places[hostel()][6]) : 'Choose') + '</button>') +
      (map3 ? row('My mess', 'Where the walk goes at meal times', '<select class="input" id="myMess" aria-label="My mess">' + ['mess1', 'mess2'].map(function(m){ return '<option value="' + m + '"' + (mess() === m ? ' selected' : '') + '>' + esc(places[m][6].replace(' Mess', '')) + '</option>'; }).join('') + '</select>') : '') +
      (map3 ? row('High graphics', '<span id="gfxNote">' + gfxNote() + '</span>', '<select class="input" id="gfx" aria-label="High graphics">' + [['auto', 'If it runs smoothly'], ['on', 'Always'], ['off', 'Never']].map(function(o){ return '<option value="' + o[0] + '"' + (load(GFX, 'auto') === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>') : '') +
      (me.pickedElective ? row('My elective', 'You picked this. The college\'s list will replace it', '<select class="input" id="myElective" aria-label="My elective">' + D.electives.map(function(x){ return '<option' + (x.code === me.hsElective ? ' selected' : '') + ' value="' + esc(x.code) + '">' + esc(x.code) + '</option>'; }).join('') + '</select>') : '') +
      row('Meals in my timetable', '30 min to eat and 15 to wind down, fitted between classes', '<button class="switch" id="messSwitch" data-flip="mess" role="switch" aria-label="Meals in my timetable"><i></i></button>') +
      row('Kaizen self-study', 'Fits study blocks into your free time every day. Uses your IIT Ropar Google account', '<button class="switch" id="kaizenSwitch" data-flip="kaizen" role="switch" aria-label="Kaizen self-study"><i></i></button>') + '<div class="kz-note err" style="display:none"></div>' +
      '<div id="kaizenMore" class="more-set">' + row('Minutes a day', 'From 15 to 480', '<input class="input" type="number" id="selfStudyMins" min="15" max="480" step="15">') + row('Start from', 'Which end of the day fills first', '<span class="chips" id="selfStudyFrom"><button class="chip" data-from="morning">Morning</button><button class="chip" data-from="evening">Evening</button></span>') + '</div>' +
      '<div id="courseSkipField" style="display:none"><h2>Your courses</h2><p class="quiet">Tick things off as you finish them. The rest move forward to today.</p><div id="courseSkipControls"></div></div>' : loginHtml()) +
    '<h2>Your rhythm</h2><p class="quiet">Used to work out when to sleep, and to keep study blocks out of your night.</p>' +
      row('At breakfast by', 'When you like to reach the mess', '<input class="input" type="time" data-rhythm="arrive" value="' + esc(x.arrive) + '">') + row('Getting ready', 'Minutes from waking to leaving', num('prep', 15, 180, 5)) + row('Extra time before that', 'Minutes for slow mornings', num('buffer', 0, 60, 5)) + row('Sleep you want', 'Hours a night', num('sleepTarget', 5, 10, .5)) + row('Winding down', 'Minutes after the day\'s last thing', num('winddown', 0, 90, 5)) +
      '<div class="acts"><button class="btn" data-act="rhythm">Reset my rhythm</button></div>' +
    '<h2>Having trouble with this page?</h2><p>The <a href="__CLASSIC__">classic dashboard</a> is lighter and shows the same timetable with the same live changes, so you can use either one.</p>' +
    '<h2>Where this comes from</h2><p>The Academic Section\'s timetable, division and group lists, exam datesheets and seating plans, the NSO schedule, self-study hall notices and department emails, checked against the Handbook of Information and corrected by students from every branch. The <a href="#team">Team</a> app names them.</p><p>This is a student project. It isn\'t run or endorsed by IIT Ropar, and it can be wrong, so check official notices for anything that matters.</p>' +
    (me ? '<div class="acts"><button class="btn red" data-act="logout">Log out</button></div>' : '');
}

/* ================= walking the campus ================= */
var walk = { a: '', b: '' }, hereSay = '';
function whereAmI(){
  if(!navigator.geolocation){ hereSay = 'This browser can\'t share a location.'; return renderApp(); }
  hereSay = 'Finding you\u2026'; renderApp();
  navigator.geolocation.getCurrentPosition(function(g){
    var c = cellOf(g.coords.latitude, g.coords.longitude), off = Math.round(g.coords.accuracy);
    if(c[0] < 2 || c[1] < 2 || c[0] > 697 || c[1] > 469) hereSay = 'You\'re outside the campus map.';
    else {
      var near = Object.keys(places).sort(function(a, b){ var d = function(k){ return Math.hypot(places[k][1] - c[0], places[k][2] - c[1]); }; return d(a) - d(b); })[0];
      hereSay = 'You\'re near ' + places[near][0] + ', give or take ' + off + ' m. A phone can\'t tell which room or floor you\'re in.';
      spot = 'walk'; map3.glow(null); map3.stand(c[0], c[1]); lookAt(near, 1200, { x: c[0], z: c[1], d: 150 }); showSign('You are here', c[0], map3.roof(c[0], c[1], 1) + 6, c[1]);
    }
    renderApp();
  }, function(e){ hereSay = e.code === 1 ? 'Location is switched off for this site. You can allow it in your browser\'s site settings.' : 'Couldn\'t find your location. Try again outdoors.'; renderApp(); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 });
}
// One block is 6 pixels of the zoom-18 world map (build/surroundings.py uses the same corner).
function cellOf(la, lo){ var n = 256 * Math.pow(2, 18), xy = function(a, o){ return [(o + 180) / 360 * n, (1 - Math.asinh(Math.tan(a * Math.PI / 180)) / Math.PI) / 2 * n]; }, o = xy(30.9735, 76.4590), q = xy(la, lo); return [(q[0] - Math.floor(o[0])) / 6, (q[1] - Math.floor(o[1]) - 140) / 6]; }
function walkHtml(){
  if(!map3) return '';
  var opts = function(v, first){ return '<option value="">' + first + '</option>' + Object.keys(places).sort(function(a, b){ return places[a][0] < places[b][0] ? -1 : 1; }).map(function(k){ return '<option value="' + k + '"' + (k === v ? ' selected' : '') + '>' + esc(places[k][0]) + '</option>'; }).join(''); }, far = '';
  if(walk.a && walk.b && walk.a !== walk.b){ var a = places[walk.a], b = places[walk.b], m = map3.way([a[3], a[4]], [b[3], b[4]]); far = m == null ? '<p>I can\'t find a path between those two.</p>' : '<p>About ' + Math.round(m * 3.07 / 10) * 10 + ' m, ' + Math.max(1, Math.round(m * 3.07 / 80)) + ' min on foot.</p>'; }
  return '<h2>Walk there</h2><div class="walk"><select class="input" data-walk="a" aria-label="From">' + opts(walk.a, 'From') + '</select><select class="input" data-walk="b" aria-label="To">' + opts(walk.b, 'To') + '</select><button class="btn" data-act="walk"' + (far.indexOf('About') > 0 ? '' : ' disabled') + '>Walk</button></div>' + far + '<div class="acts"><button class="btn" data-act="here">Show where I am</button></div><p class="quiet">' + esc(hereSay || 'Your browser asks first. Your location is only used on this device, and is never sent to us.') + '</p>';
}

/* ================= what the buttons do ================= */
function appClick(b, act){
  var v = function(n){ return b.getAttribute('data-' + n); }, has = function(n){ return b.hasAttribute('data-' + n); }, g;
  if(act === 'hostel') askHostel();
  else if(has('elective')){ myElective(v('elective')); renderAll(); $('appTitle').focus({ preventScroll: true }); }
  else if(has('pick')) toDay(v('pick'));
  else if(act === 'cal'){ calOpen = !calOpen; calMonth = view.iso.slice(0, 7); renderApp(); }
  else if(has('calm')){ g = E.isoToDate(calMonth + '-15'); g.setMonth(g.getMonth() + +v('calm')); calMonth = g.getFullYear() + '-' + String(g.getMonth() + 1).padStart(2, '0'); renderApp(); }
  else if(act === 'alt'){ altOn = !altOn; renderApp(); }
  else if(act === 'mine'){ seeing = null; renderApp(); }
  else if(has('see')){ g = D.roster[v('see')]; seeing = g === me ? null : g; location.hash = 'timetable'; }
  else if(has('ss')) window[v('ss') === 'missed' ? '__ssMissed' : '__ssCancel'](view.iso, +v('s'), +v('e'));
  else if(has('flip')) flip(v('flip'));
  else if(has('from')) S.ssSetPrefs({ from: v('from') });
  else if(has('sq')){ sq.id = v('sq'); sq.make = false; renderApp(); }
  else if(act === 'newsquad'){ sq.make = !sq.make; renderApp(); if(sq.make) $('squadName').focus(); }
  else if(has('kick')){ editSquad(squad().id, function(x){ x.members = x.members.filter(function(e){ return e !== v('kick'); }); }); renderAll(); }
  else if(has('add')){ editSquad(squad().id, function(x){ if(x.members.indexOf(v('add')) === -1) x.members.push(v('add')); }); renderAll(); $('sqAdd').focus(); }
  else if(has('join')){ editSquad(v('join'), function(x){ var e = v('e'), i = x.members.indexOf(e); if(i === -1) x.members.push(e); else x.members.splice(i, 1); }); renderAll(); }
  else if(act === 'delsquad'){ g = squad(); if(g && confirm('Delete the squad "' + g.name + '"?')){ S.saveGroups(S.loadGroups().filter(function(x){ return x.id !== g.id; })); sq.id = null; renderAll(); } }
  else if(has('hall')){ hallOpen = hallOpen === +v('hall') ? -1 : +v('hall'); halls(); }
  else if(act === 'resin'){ try { did(NATIVE.signIn()); } catch(e){ oops(e); } }
  else if(act === 'resout') did(NATIVE.signOut());
  else if(has('share')){ if(v('share')) draft.course = v('share'); resErr = ''; location.hash = 'resources/share'; }
  else if(has('unshare')){ if(confirm('Remove this link for everyone?')) did(NATIVE.remove(v('unshare'))); }
  else if(has('allow')) did(NATIVE.allow(v('allow')));
  else if(has('ban')) did(NATIVE.disallow(v('ban')));
  else if(act === 'rhythm'){ Object.assign(S.settings, { arrive: '07:45', prep: 75, buffer: 10, sleepTarget: 7.5, winddown: 30 }); try { localStorage.removeItem(RHYTHM); } catch(e){} stale = true; $('appBody').__h = null; renderApp(); }
  else if(act === 'logout'){ try { localStorage.removeItem('thirtyatrpr_entry'); } catch(e){} location.hash = ''; location.reload(); }
  else if(act === 'here') whereAmI();
  else if(act === 'walk'){ var a = places[walk.a], z = places[walk.b]; spot = 'walk'; map3.glow(walk.b); map3.stand(a[3], a[4]); lookAt(null, 0, { x: a[3], z: a[4], d: 120, pitch: TILT }); map3.go(z[3], z[4], function(){ map3.inside(); showSign(z[0], z[1], map3.roof(z[1], z[2]) + 1, z[2]); }, false, true); lookAt(walk.b, 900, { x: map3.me.x, z: map3.me.z, follow: map3.running(), d: innerWidth < innerHeight ? 95 : 75 }); }
  else if(b.id === 'backBtn') location.hash = trail[trail.length - 1] || '';
  else return false;
  return true;
}
function flip(id){
  var on;
  if(id === 'mess'){ on = S.messItemsOn(); try { localStorage.setItem(S.MESS_ITEMS_KEY, on ? 'off' : 'on'); } catch(e){} S.kpTouch(['mess']); S.ssSetPrefs({}); }
  else if(id === 'extras'){ on = S.extrasShown(); try { localStorage.setItem(S.EXTRAS_KEY, on ? '0' : '1'); } catch(e){} S.kpTouch(['extras']); renderApp(); }
  else if(id === 'kaizen'){ on = S.ssPrefs().on; $('kaizenSwitch').classList.toggle('on', !on); S.kzSetOn(!on, function(){ S.ssSetPrefs({ on: !on }); }); }
}
function appSubmit(f){
  if(f.id === 'squadForm'){ var n = $('squadName').value.trim(), g = S.loadGroups(); if(!n) return; sq.id = 'g' + Date.now().toString(36); g.push({ id: sq.id, name: n, members: me ? [me.entry] : [] }); S.saveGroups(g); sq.make = false; document.activeElement.blur(); renderAll(); $('sqAdd').focus(); }
  else if(f.id === 'resForm'){
    var u = NATIVE.link(draft.url); document.activeElement.blur();
    if(!u || draft.title.trim().length < 2){ resErr = !u ? 'That isn\'t a Google Drive or Docs link. It starts with https://drive.google.com or https://docs.google.com.' : 'Say what the link is, so people can find it.'; return renderApp(); }
    did(NATIVE.add({ title: draft.title, url: u, course: draft.course, note: draft.note }).then(function(){ var c = draft.course; draft = { title: '', url: '', course: '', note: '' }; trail = []; openArg = 'done'; location.hash = 'resources/' + (c || 'general'); }));
  }
}
function appInput(el){
  if(el.hasAttribute('data-draft')) draft[el.getAttribute('data-draft')] = el.value;
  else if(el.id === 'sqAdd') $('sqRes').innerHTML = addList(el.value, squad().members, 'data-add');
  else if(el.id === 'teamAdd') $('teamRes').innerHTML = addList(el.value, NATIVE.res.team.map(function(p){ return p.entry; }), 'data-allow');
  else if(el.id === 'resQ'){ resQ = el.value; $('resList').innerHTML = resList(); }
  else if(el.id === 'alias'){ S.setNameAlias(el.value); hello(); }
}
function appChange(el){
  var k = el.getAttribute('data-rhythm'), n;
  if(k){ n = k === 'arrive' ? el.value : +el.value; if(n === '' || (k !== 'arrive' && !(n >= +el.min && n <= +el.max))){ el.value = S.settings[k]; return; } S.settings[k] = n; store(RHYTHM, S.settings); stale = true; }
  else if(el.hasAttribute('data-tick')) el.hasAttribute('data-n') ? window.__toggleCourseItem(el.getAttribute('data-tick'), +el.getAttribute('data-n')) : window.__toggleKaizen(el.getAttribute('data-tick'));
  else if(el.id === 'myElective'){ myElective(el.value); el.blur(); renderAll(); }
  else if(el.id === 'myMess'){ live_ = { h: live_ ? live_.h : 'away', m: el.value }; store(LIVE_AT, live_); el.blur(); goTo(false); }
  else if(el.id === 'gfx'){ store(GFX, el.value); el.blur(); map3.graphics(el.value); $('gfxNote').textContent = gfxNote(); }
  else if(el.id === 'selfStudyMins') S.ssSetPrefs({ min: Math.max(15, Math.min(480, +el.value || 120)) });
  else if(el.hasAttribute('data-walk')){ walk[el.getAttribute('data-walk')] = el.value; el.blur(); renderApp(); }
}
// Kaizen greetings, short ones only, so the name always fits beside them on a phone. One pick per visit.
var greet = null;
function greeting(){ if(!greet){ var h = new Date().getHours(), l = ['Yosh', 'Ikuzo', 'Faito'].concat(h >= 4 && h < 11 ? ['Ohayo', 'Ohayo'] : []); greet = l[Math.floor(Math.random() * l.length)]; } return greet; }
function hello(){ $('hello').textContent = me ? (S.isKaizenUser(me.entry) || S.personRolesFor(me.entry).isCreator ? greeting() + ', ' + aka() + '-' + S.kzHonorific(me.entry) : 'Hi, ' + aka()) : ''; }
function sizeName(){ var on = $('app').classList.contains('wide'); $('sizeBtn').setAttribute('aria-label', on ? 'Make smaller' : 'Make bigger'); $('sizeBtn').title = on ? 'Make smaller' : 'Make bigger'; }
var BY_ID = {}; APPS.forEach(function(a){ BY_ID[a.id] = a; });

/* attendance app */
var att = { month: null, iso: null };
function attBody(){
  if(!TT) return noTT('Classes start on ' + longDay(D.calendar.classesStart) + ', and you can mark them here once it is.');
  if(live !== 'ok') return waiting();
  var all = sessions(), m = marks(), today = E.todayISO(), min = E.nowMinutes(), byDay = {};
  all.forEach(function(s){ (byDay[s.iso] = byDay[s.iso] || []).push(s); });
  if(!att.iso){ var past = Object.keys(byDay).filter(function(d){ return d <= today; }); att.iso = past[past.length - 1] || all[0].iso; att.month = att.iso.slice(0, 7); }
  var first = att.month + '-01', lead = (E.isoToDate(first).getDay() + 6) % 7, h = '<div class="cal">' + ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(function(x){ return '<small>' + x + '</small>'; }).join('') + '<small></small>'.repeat(lead);
  for(var d = first; d.slice(0, 7) === att.month; d = E.addDaysISO(d, 1)){
    var l = byDay[d];
    h += '<button data-att="' + d + '" aria-label="' + longDay(d) + (l ? ', ' + l.length + ' classes' : '') + '" aria-pressed="' + (d === att.iso) + '"' + (l ? '' : ' disabled') + '>' + +d.slice(8) + '<span>' + (l || []).map(function(s){ return '<i class="' + (m[s.key] || '') + '"></i>'; }).join('') + '</span></button>';
  }
  h += '</div>';
  var day = (byDay[att.iso] || []).map(function(s){
    return '<div class="mark-row"><div><b>' + esc(s.title) + '</b><small>' + T(s.s) + (s.venue ? ', ' + ven(s.venue) : '') + '</small></div><div class="pick" data-key="' + esc(s.key) + '">' +
      [['a', 'Attended'], ['m', 'Missed'], ['x', 'Not held']].map(function(o){ return '<button data-v="' + o[0] + '" aria-pressed="' + (m[s.key] === o[0]) + '" class="' + (m[s.key] === o[0] ? 'on' : '') + '">' + o[1] + '</button>'; }).join('') + '</div></div>'; }).join('');
  var list = attendance(all, m, today, min), unmarked = list.reduce(function(n, c){ return n + c.unmarked; }, 0);
  var courses = list.map(function(c){
    var ok = c.canMiss >= 0, over = c.ahead === 0;
    return '<div class="course"><span class="pc">' + (c.pct == null ? '–' : Math.floor(c.pct) + '%') + '</span><div><b>' + esc(E.courseName(c.code) || c.code) + '</b><small>' + c.a + ' attended, ' + c.m + ' missed' + (c.unmarked ? ', ' + c.unmarked + ' not marked' : '') + (c.ahead ? ', ' + c.ahead + ' to come' : '') + '</small></div><div class="left' + (ok ? '' : ' bad') + '">' +
      (over ? (ok ? (c.unmarked ? 'Fine if you attended the rest' : 'Above 75%') : 'Below 75%') : ok ? (c.canMiss ? 'Can miss ' + Math.min(c.canMiss, c.ahead + c.unmarked) + ' more' : 'Can\'t miss any more') : '75% is out of reach') + '</div></div>'; }).join('');
  return '<div class="att"><div><div class="days"><button class="icon-btn" data-month="-1" aria-label="Previous month"' + (att.month <= D.calendar.classesStart.slice(0, 7) ? ' disabled' : '') + '>&#8249;</button><b>' + E.isoToDate(first).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) + '</b><button class="icon-btn" data-month="1" aria-label="Next month"' + (att.month >= D.calendar.classesEnd.slice(0, 7) ? ' disabled' : '') + '>&#8250;</button></div>' + h + '</div>' +
    '<div><h2>' + longDay(att.iso) + '</h2>' + day + '<div class="acts"><button class="btn" data-act="allday">Attended all day</button></div></div></div>' +
    '<h2>Courses</h2>' + courses +
    '<div class="acts">' + (undo ? '<button class="btn" data-act="undo">Undo</button>' : unmarked ? '<button class="btn" data-act="allpast">Mark the ' + unmarked + ' unmarked classes as attended</button>' : '') + '</div>' +
    '<p class="quiet" style="margin-top:16px">The handbook asks for 75% of the classes held in each course, with lectures, tutorials and labs counted together. Classes you haven\'t marked are counted as attended when working out how many you can miss. Your marks stay on this device, and the course coordinator\'s record is the one that counts.</p>';
}

/* ================= pages ================= */
function tilesHtml(){
  // Guests get what works without an entry number first (Dikshant Kansal's idea); students get their own things first.
  var all = APPS.filter(function(a){ return !a.off; }), list = me ? all : all.filter(function(a){ return !a.me; }).concat(all.filter(function(a){ return a.me; }));
  return list.map(function(a){
    var b = a.badge && (me || !a.me) ? a.badge() : '';
    return '<a class="tile" data-id="' + a.id + '" style="--c:' + a.c + '" href="#' + a.id + '"><span class="blk"><span class="face">' + ICONS(a.id) + '</span></span><b>' + a.name + '</b>' + (b ? '<em>' + esc(b) + '</em>' : '') + '</a>';
  }).join('');
}
function renderTiles(){ setHtml($('tiles'), tilesHtml()); }
var openId = null, openArg = '', openNote = null, trail = [];
function loginHtml(){ return '<p>Type your entry number. There is no password: it only looks up your schedule.</p><form class="login" id="login"><input class="input" id="entry" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="2026AIB1001" aria-label="Entry number"><button class="btn">Continue</button></form><div class="err" id="loginErr" role="alert"></div>'; }
function renderApp(){
  var f = document.activeElement, a = BY_ID[openId], el = $('appBody');
  if(!a || (f && f.matches('textarea, #appBody input, #appBody select') && el.contains(f))) return;
  if(!TT && (a.tab || a.id === 'br')) return setHtml(el, noTT(a.tab ? WAITS[a.tab] : 'There are no classes to change until it is.'));
  if(a.tab || a.id === 'br') return showBox(a, el);
  setHtml(el, a.me && !me && !(a.id === 'timetable' && seeing) ? loginHtml() : a.body());
  if(a.id === 'timetable' && $('kaizenPanel')) S.kzWidget();
  if(a.id === 'settings' && me){ S.ssSettingsUI(); S.renderCourseChecklist(); }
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
  if(openArg && (a.tab === 'rooms' || a.tab === 'courses')){
    var all = b.root.querySelector('#' + (a.tab === 'rooms' ? 'roomFilter' : 'courseFilter') + ' [data-f="all"]'), i = b.root.getElementById(a.tab === 'rooms' ? 'roomSearch' : 'courseSearch');
    all.click(); i.value = openArg; i.dispatchEvent(new Event('input', { bubbles: true })); openArg = '';
  }
}
function halls(){ if($('halls')) setHtml($('halls'), openId === 'rooms' ? hallsHtml() : ''); }
function heading(a){ $('app').style.setProperty('--c', a.c); $('appIcon').innerHTML = ICONS(a.id === 'person' ? 'squads' : a.id); $('appTitle').textContent = a.name; document.title = a.name + ' — THIRTY@RPR'; $('app').classList.toggle('roomy', !!a.tab || a.id === 'br'); }
function renderAll(){ hello(); drawDay(); renderTiles(); if(openId) renderApp(); }
// Opening an app turns the campus to the place it is about.
function openPlace(){
  var b = busySpot(), x;
  if(openId === 'timetable') return b.id; if(openId === 'mess') return mess(); if(openId === 'attendance') return 'lhc'; if(openId === 'squads') return 'sac'; if(openId === 'team') return 'spiral';
  if(openId === 'exams' && me){ x = exams().filter(function(e){ return e.iso >= E.todayISO(); })[0]; return x && placeOf(x.it.venue) || 'aud'; }
  return null;
}
var homeY = 0;
function route(first){
  var h = location.hash.slice(1).split('/'), id = h[0], arg = ''; try { arg = decodeURIComponent(h[1] || ''); } catch(e){}
  if(!BY_ID[id] || (BY_ID[id].rep && !isRep())) id = null;
  if(id === openId && arg === openArg && !first) return;
  if($('appBody').contains(document.activeElement)) document.activeElement.blur();   // a focused field would hold the old app's page in place
  var from = openId, was = from && '#' + from + (openArg ? '/' + openArg : ''), key = id && '#' + id + (arg ? '/' + arg : '');
  if(!id) trail = []; else if(trail[trail.length - 1] === key) trail.pop(); else if(was) trail.push(was);
  if(id !== 'timetable' && id !== 'person') seeing = null;
  openArg = arg; calOpen = false; $('backBtn').hidden = !trail.length;
  var tile = $('tiles').querySelector('[data-id="' + (id || from) + '"]'), box = tile && tile.firstChild.getBoundingClientRect();
  if(id && !from) homeY = scrollY;
  openId = id; $('home').hidden = !!id; $('app').hidden = !id; $('pin').hidden = !!id || !places[spot]; undo = null;
  document.title = 'Home (draft) — THIRTY@RPR'; if(id === 'resources') NATIVE.open(function(){ if(openId === 'resources') renderApp(); });
  if(id === 'settings' && window.__kzPreload) window.__kzPreload();   // so a Kaizen sign-in can open straight from a tap
  if(id){ heading(BY_ID[id]); $('appBody').__h = null; }
  renderAll(); showNames(); if(map3) map3.rest(!!openId); if(id) $('appBody').scrollTop = 0; scrollTo(0, id ? 0 : homeY);
  if(first) return;
  if(id) lookAt(openPlace(), 1000); else if(!map3 || !map3.running()){ lookAt(places[spot] ? spot : null, 900); arrived(spot); }
  if(id === 'find') $('find').focus(); else if(id && !$('panel').contains(document.activeElement)) $('appTitle').focus({ preventScroll: true }); else if(from){ tile = $('tiles').querySelector('[data-id="' + from + '"]'); if(tile) tile.focus({ preventScroll: true }); }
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

function init(){
  $('scrub').min = FROM; $('scrub').max = TO;
  document.addEventListener('click', function(e){
    var b = e.target.closest('button'); if(!b) return;
    var act = b.getAttribute('data-act'), m, k, f = document.activeElement;
    if(f && f !== b && f.matches('input, textarea, select') && $('appBody').contains(f)) f.blur();   // Safari keeps the field focused after a button is pressed
    if(appClick(b, act)) return;
    if(b.hasAttribute('data-day')) go(+b.getAttribute('data-day'));
    else if(b.dataset.look){ store(LOOK, b.dataset.look); dress(); b.parentNode.querySelectorAll('button').forEach(function(x){ x.setAttribute('aria-pressed', x === b); }); }
    else if(b.id === 'roomBtn'){ if(indoors){ stayOut = true; var at = indoors; leaveRoom(); lookAt(at, 0); roomUi(); } else { stayOut = false; enterRoom(roomHere()); } }
    else if(b.id === 'namesBtn'){ namesOn = !namesOn; showNames(); }
    else if(b.id === 'skyBtn') lookDown();
    else if(b.id === 'dayName') openCal();
    else if(b.id === 'wx'){ SKY.next(); moveTime(); }
    else if(b.id === 'backNow'){ view = { iso: E.todayISO(), t: null }; renderAll(); }
    else if(b.hasAttribute('data-place')){ k = places[b.getAttribute('data-place')]; m = b.getAttribute('data-place'); location.hash = ''; route(); lookAt(m, 1200, { d: 130 }); showSign(k[0], k[1], map3.roof(k[1], k[2]) + 1, k[2]); }
    else if(act === 'reload') location.reload();
    else if(act === 'classday'){ view = busyDay(); renderAll(); }
    else if(b.hasAttribute('data-att')){ att.iso = b.getAttribute('data-att'); renderApp(); }
    else if(b.hasAttribute('data-month')){ var d = E.isoToDate(att.month + '-15'); d.setMonth(d.getMonth() + +b.getAttribute('data-month')); att.month = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); renderApp(); }
    else if(b.hasAttribute('data-v')){ m = marks(); k = b.parentNode.getAttribute('data-key'); if(m[k] === b.getAttribute('data-v')) delete m[k]; else m[k] = b.getAttribute('data-v'); undo = null; saveMarks(m); renderApp(); }
    else if(act === 'allday' || act === 'allpast'){
      m = marks(); undo = JSON.stringify(m); var today = E.todayISO(), min = E.nowMinutes();
      sessions().forEach(function(s){ if(act === 'allday' ? s.iso === att.iso : !m[s.key] && (s.iso < today || (s.iso === today && s.e <= min))) m[s.key] = 'a'; });
      saveMarks(m); renderApp();
    }
    else if(act === 'undo'){ saveMarks(JSON.parse(undo)); undo = null; renderApp(); }
  });
  document.addEventListener('submit', function(e){
    e.preventDefault(); if(e.target.id !== 'login') return appSubmit(e.target);
    var v = $('entry').value.trim().toUpperCase();
    if(!D.roster[v]){ $('loginErr').textContent = 'That entry number isn\'t in the 2026 batch list. It looks like 2026AIB1001.'; return; }
    me = D.roster[v]; myElective(); stale = true; document.activeElement.blur(); renderTiles(); try { localStorage.setItem('thirtyatrpr_entry', v); } catch(err){}
    daysOf(me); renderAll(); S.kzStart(); S.kpStart(); setTimeout(firstAsk, 400);
  });
  $('calPop').addEventListener('click', function(e){
    var b = e.target.closest('button'), g; if(!b){ if(e.target === this) this.close(); return; } e.stopPropagation();
    if(b.hasAttribute('data-calm')){ g = E.isoToDate(calMonth + '-15'); g.setMonth(g.getMonth() + +b.getAttribute('data-calm')); calMonth = g.getFullYear() + '-' + String(g.getMonth() + 1).padStart(2, '0'); fillCal(); this.querySelector('[data-calm="' + b.getAttribute('data-calm') + '"]').focus(); }
    else { this.close(); if(b.hasAttribute('data-pick')) toDay(b.getAttribute('data-pick')); }
  });
  $('hostels').addEventListener('click', function(e){ var b = e.target.closest('[data-hostel]'); if(b) pickHostel(b.getAttribute('data-hostel')); });
  $('hostels').addEventListener('cancel', function(e){ e.preventDefault(); pickHostel(''); });
  $('appBody').addEventListener('input', function(e){
    var el = e.target; if(el.hasAttribute('data-note')) saveNote('c', el.getAttribute('data-note'), el.value); else if(el.hasAttribute('data-link')) saveNote('l', el.getAttribute('data-link'), el.value);
  });
  $('appBody').addEventListener('change', function(e){ if(e.target.matches('[data-note],[data-link]')) setTimeout(renderApp, 0); });
  $('appBody').addEventListener('toggle', function(e){ var k = e.target.getAttribute('data-k'); if(!k) return; if(e.target.open) openNote = k; else if(openNote === k) openNote = null; }, true);
  $('scrub').addEventListener('input', function(){ view.t = +this.value; moveTime(); });
  $('scrub').addEventListener('change', renderTiles);
  $('appBody').addEventListener('input', function(e){ appInput(e.target); if(e.target.id === 'find') $('found').innerHTML = foundHtml(e.target.value); });
  $('appBody').addEventListener('keydown', function(e){ if(e.target.id === 'find' && e.key === 'Enter'){ var f = $('found').querySelector('.hit'); e.preventDefault(); if(f && e.target.value.trim()) f.click(); } });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && openId && !$('calPop').open && !e.target.closest('.embed')) location.hash = ''; });
  var w = 0; addEventListener('resize', function(){ cancelAnimationFrame(w); w = requestAnimationFrame(function(){ if(!map3) return; map3.size(innerWidth, innerHeight); if(down) $('home').style.transform = 'translateY(' + dropBy() + 'px)'; reframe(0); }); });
  addEventListener('hashchange', function(){ route(); });
  $('mark').addEventListener('click', function(e){ if(!location.hash) e.preventDefault(); });
  SKY.load(moveTime); setInterval(function(){ if(document.hidden) return; SKY.load(moveTime); if(isLive()){ moveTime(); renderTiles(); } }, 30000);
  $('appBody').addEventListener('change', function(e){ appChange(e.target); });
  $('sizeBtn').addEventListener('click', function(){ var on = $('app').classList.toggle('wide'); store('thirtyatrpr_home_wide', on); sizeName(); });
  $('app').classList.toggle('wide', load('thirtyatrpr_home_wide', false)); sizeName();
  $('gear').innerHTML = ICONS('settings'); swipes(); if(D.debug) document.querySelector('.draft').textContent = 'Sem 1 data';
  started = true; document.body.classList.add('ready');
  myElective(); if(me){ daysOf(me); S.kzStart(); S.kpStart(); }
  setInterval(function(){ if(!document.hidden && openId === 'timetable' && $('kaizenPanel')) S.kzWidget(); if(!document.hidden && openId === 'rooms') halls(); }, 60000);
  route(true); startMap(); keepOffline();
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
    return caches.open(k).then(function(c){ return Promise.all([location.pathname, '/home/campus.json', '/home/around.json'].map(function(u){ return c.match(u).then(function(hit){ return hit || c.add(u); }); })); });
  }).catch(function(){});
}
function useOverlay(docs, how){ E.setOverlay(docs); S.fresh(); stale = true; live = how; if(started) renderAll(); }
function noLive(){
  if(live === 'ok' || live === 'saved') return;
  var c = load(S.OVERLAY_CACHE_KEY, null);
  if(c && c.docs && c.t && Date.now() - c.t < 864e5){ savedAt = c.t; useOverlay(c.docs, 'saved'); } else { live = 'fail'; if(started) renderAll(); }
}
document.addEventListener('thirty:overlay', function(){
  var docs = window.__liveOverlay || [], x = S.overlaySig(docs);
  store(S.OVERLAY_CACHE_KEY, { t: Date.now(), docs: docs });
  if(live === 'ok' && x === sig) return;
  sig = x; useOverlay(docs, 'ok');
});
document.addEventListener('thirty:overlay-failed', noLive);
if(window.__overlayFast && window.__overlayFast.then) window.__overlayFast.then(function(docs){ if(docs && !window.__liveOverlaySdk){ window.__liveOverlay = docs; document.dispatchEvent(new CustomEvent('thirty:overlay')); } });
document.addEventListener('DOMContentLoaded', init);
})();

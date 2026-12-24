/* The home page draft, /home-draft-1: the campus as a block world (world.js), what's on now, and every feature as its own app.
   The time slider, the way back to now and the live card follow Arinjay Garg's Cockpit. Attendance follows Yatharth
   Garg's and Arshdeep Singh's ideas. Full credits: build/team.json, shown in the Team app. */
(function(){
'use strict';
var E = ENGINE, D = E.DATA, esc = E.escapeHtml, T = E.toHHMM;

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
function nowT(){ return view.t == null ? E.nowMinutes() : view.t; }
function isLive(){ return view.t == null && view.iso === E.todayISO(); }
function longDay(iso){ return E.isoToDate(iso).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }); }
function shortDay(iso){ return E.isoToDate(iso).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); }
function daysTo(iso){ return Math.round((E.isoToDate(iso) - E.isoToDate(E.todayISO())) / 864e5); }
// The timetable is never shown without the branch reps' live changes, same rule as the dashboard.
function needsLive(iso){ return live !== 'ok' && E.dayContext(iso).baseClasses; }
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
// Sunrise and sunset at Ropar (31 N, 76.5 E) in IST minutes, good to a few minutes: enough to colour a sky.
function sunTimes(iso){
  var d = E.isoToDate(iso), n = Math.round((d - new Date(d.getFullYear(), 0, 1)) / 864e5) + 1, r = Math.PI / 180;
  var B = 2 * Math.PI * (n - 81) / 364, eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  var decl = 23.45 * r * Math.sin(2 * Math.PI * (284 + n) / 365);
  var h = Math.acos((Math.sin(-0.83 * r) - Math.sin(31 * r) * Math.sin(decl)) / (Math.cos(31 * r) * Math.cos(decl))) / r * 4;
  var noon = 720 + 4 * (82.5 - 76.5) - eot;
  return { rise: noon - h, set: noon + h };
}
function mixc(a, b, k){ return a.map(function(v, i){ return v + (b[i] - v) * k; }); }
function css(c){ return 'rgb(' + c.map(function(v){ return Math.round(v * 255); }).join() + ')'; }
// day, low sun, night: sunlight, soft light, and the sky's top and bottom
var LIGHTS = {
  day:   [[.6, .56, .46], [.56, .61, .7], [.2, .62, 1], [.72, .93, 1]],
  edge:  [[.8, .45, .22], [.55, .48, .62], [.45, .32, .7], [1, .7, .42]],
  night: [[.26, .28, .42], [.42, .43, .62], [.08, .08, .28], [.27, .24, .6]]
};
function lightAt(t, iso){
  var sun = sunTimes(iso), p = (t - sun.rise) / (sun.set - sun.rise), up = p > 0 && p < 1, near = Math.min(Math.abs(t - sun.rise), Math.abs(t - sun.set)), k = Math.min(1, near / 65);
  var base = LIGHTS[up ? 'day' : 'night'], c = LIGHTS.edge.map(function(e, i){ return mixc(e, base[i], k); });
  var a = Math.PI * Math.max(.09, Math.min(.91, p)), v = up || k < .5 ? [Math.cos(a) * .8, Math.sin(a) * .8 + .08, .5] : [-.45, .75, .5], l = Math.hypot(v[0], v[1], v[2]);
  return { dir: v.map(function(x){ return x / l; }), sun: c[0], amb: c[1], sky: [css(c[2]), css(c[3])], night: up ? Math.max(0, .5 - k) : Math.min(1, .5 + k), up: up };
}

/* ================= the campus ================= */
// Which building a room is in. Rooms the college hasn't placed (G12, "LAB") get no pin rather than a guess.
function placeOf(v){
  v = String(v || '').toUpperCase();
  return /SRC|LHC|\bM[1-6]\b/.test(v) ? 'lhc' : /SENATE/.test(v) ? 'senate' : /AUDI/.test(v) ? 'aud' : /^CS-?(\d|SH|LAB)/.test(v) ? 'cse' : /^EE-?(\d|SH)/.test(v) ? 'ee' : /^ME-?(\d|SH)/.test(v) ? 'me' : /^CY-?(\d|SH)/.test(v) ? 'chem' : /^S-?\d|SAB|KHORANA/.test(v) ? 'sab' : null;
}
var KIND = { senate: 'admin' }, TILT = 'ontouchstart' in window ? .72 : .62;
var map3 = null, places = {}, spot = null, sign = null, signOff = 0;
var calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
function freeSpace(){   // the part of the screen nothing covers
  var w = innerWidth, h = innerHeight, l = 0, r = w, t = 56, b = h, box;
  if(openId){ box = $('app').getBoundingClientRect(); if(box.left > w * .3) r = box.left; else b = Math.max(t + 60, Math.min(h, $('panel').offsetTop + $('app').offsetTop)); }
  else { box = $('now').getBoundingClientRect(); b = Math.min(h, $('tray').getBoundingClientRect().top); if(box.width < w * .6) l = box.right; else { b = Math.min(b, box.top); t = Math.min(110, b * .58); } }
  return { x: (l + r) / w - 1, y: 1 - (t + b) / h, w: r - l, h: b - t };
}
function lookAt(id, ms, extra){
  if(!map3) return;
  var p = places[id], f = freeSpace(), wide = !p, to = p ? { x: p[1], z: p[2] } : { x: 421, z: 170 };
  var tall = innerWidth / innerHeight < .8, room = Math.min(f.h / innerHeight / (tall ? .36 : .8), 1.1);
  to.d = (wide ? (tall ? 500 : 310) : tall ? 215 : 185) / Math.max(.75, room); to.yaw = wide ? .3 : .42; to.pitch = wide ? .7 : TILT;
  for(var k in extra) to[k] = extra[k];
  map3.look(to, f, ms);
}
function busySpot(){
  var t = nowT(), items = timed(view.iso), on = items.filter(function(i){ return t >= i.sMin && t < i.eMin; })[0], next = items.filter(function(i){ return i.sMin > t; })[0], it = on || next, id = it && placeOf(it.venue);
  var before = items.filter(function(i){ return i.eMin <= t; }).pop();
  return { it: it, id: id && places[id] ? id : null, from: before && placeOf(before.venue) };
}
function goTo(first){   // the student heads for the next class, and the camera goes along
  if(!map3) return;
  var b = busySpot(), key = b.id || 'none', it = b.it;
  $('pin').hidden = !b.id || !!openId;
  if(b.id) setHtml($('pin'), '<b style="--c:' + it.color + '">' + esc(E.baseCode(it.subject) || it.title) + '<span>' + esc(it.venue) + '</span></b>');
  if(key === spot && !first) return;
  var was = spot; spot = key; map3.glow(b.id && (KIND[b.id] || b.id));
  if(!b.id){ map3.stand(places.spiral[3], places.spiral[4] + 4); if(!openId) lookAt(null, first ? 0 : 1100); return; }
  var d = places[b.id], s = places[was] || places[b.from !== b.id && b.from] || places.mess1;
  if(first || !was || was === 'none') map3.stand(s[3], s[4]);
  if(first) lookAt(null, 0);
  var at = map3.front(d[1], d[2], .42);
  map3.go(at[0], at[1], function(){ if(!openId) lookAt(b.id, 900); });
  if(!openId) lookAt(b.id, 900, map3.running() ? { x: map3.me.x, z: map3.me.z, follow: true, d: innerWidth < innerHeight ? 150 : 120 } : null);
}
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
function showNames(){ $('namesBtn').hidden = !map3;  var on = !!map3 && (namesOn || openId === 'map'); $('names').hidden = !on; $('namesBtn').setAttribute('aria-pressed', namesOn); if(on) map3.redraw(); }
function onFrame(){ drawNames();  if(spot && places[spot]) pinTo($('pin'), places[spot][1], map3.roof(places[spot][1], places[spot][2]) + 2, places[spot][2], innerHeight < 700 && innerWidth < 760 ? 122 : 156); if(sign) pinTo($('sign'), sign.x, sign.y, sign.z); }
function startMap(){
  fetch('/home/campus.json').then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(d){
    places = d.places; map3 = WORLD;
    if(!WORLD.init($('world'), d, { calm: calm, onframe: onFrame })){ map3 = null; return; }
    WORLD.size(innerWidth, innerHeight); moveTime(); $('world').classList.add('in'); goTo(true); showNames(); if(openId) lookAt(openPlace(), 0);
  }).catch(function(e){ map3 = null; if(e) console.warn(e); });
  // Drag to turn the campus, tap a building for its name.
  var cv = $('world'), from = null, moved = 0, two = null, pts = {};
  cv.addEventListener('pointerdown', function(e){ pts[e.pointerId] = e; from = { x: e.clientX, y: e.clientY }; moved = 0; two = null; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', function(e){
    if(!map3) return;
    if(!pts[e.pointerId]){ var h = map3.pick(e.clientX, e.clientY); cv.style.cursor = h && h.name ? 'pointer' : 'grab'; return; }
    pts[e.pointerId] = e; var ids = Object.keys(pts);
    if(ids.length === 2){ var a = pts[ids[0]], b = pts[ids[1]], g = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if(two) map3.zoom(two / g); two = g; moved = 99; return; }
    var dx = e.clientX - from.x, dy = e.clientY - from.y; moved += Math.abs(dx) + Math.abs(dy); from = { x: e.clientX, y: e.clientY };
    if(moved > 6){ cv.style.cursor = 'grabbing'; map3.turn(-dx * .006, dy * .004); }
  });
  var up = function(e){ delete pts[e.pointerId]; if(moved <= 6 && e.type === 'pointerup' && map3){ var h = map3.pick(e.clientX, e.clientY); if(h && h.name) showSign(h.name, h.x, h.h + 1, h.z); } var l = Object.keys(pts)[0]; if(l) from = { x: pts[l].clientX, y: pts[l].clientY }; two = null; cv.style.cursor = 'grab'; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', function(e){ if(map3){ e.preventDefault(); map3.zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * .002)); } }, { passive: false });
}

/* ================= the day ================= */
function drawDay(){
  var at = function(t){ return Math.max(0, Math.min(100, (t - FROM) / (TO - FROM) * 100)); };
  setHtml($('track'), timed(view.iso).map(function(i){ return '<i style="left:' + at(i.sMin).toFixed(2) + '%;width:' + (at(i.eMin) - at(i.sMin)).toFixed(2) + '%;--c:' + i.color + '"></i>'; }).join(''));
  moveTime();
}
function moveTime(){
  var t = nowT(), l = lightAt(t, view.iso), mon = +view.iso.slice(5, 7), s = $('scrub'), k = Math.max(0, Math.min(1, (t - FROM) / (TO - FROM)));
  document.documentElement.style.setProperty('--sky1', l.sky[0]); document.documentElement.style.setProperty('--sky2', l.sky[1]);
  document.body.classList.toggle('dark', l.night > .5);
  // Rohit's winter look: snow on the trees in December and January.
  if(map3) map3.light(l, mon === 12 || mon === 1 ? 1 : 0);
  s.value = t; s.setAttribute('aria-valuetext', T(t)); $('thumb').style.left = k * 100 + '%'; setHtml($('thumb'), ICONS(l.up ? 'sun' : 'moon'));
  $('clock').textContent = T(t); $('dayName').textContent = view.iso === E.todayISO() ? 'Today' : shortDay(view.iso);
  $('backNow').hidden = isLive();
  nowText(); goTo();
}
function setHtml(el, h){ if(el.__h !== h){ el.innerHTML = h; el.__h = h; } }
function left(m){ var h = Math.floor(m / 60); return (h ? h + '\u00a0h' : '') + (h && m % 60 ? ' ' : '') + (m % 60 || !h ? m % 60 + '\u00a0min' : ''); }
function whereTill(it){ return (it.venue ? esc(it.venue) + ', ' : '') + 'until ' + T(it.eMin); }
function nowText(){
  var t = nowT(), items = timed(view.iso), box = $('nowText'), ctx = E.dayContext(view.iso), h;
  var on = items.filter(function(i){ return t >= i.sMin && t < i.eMin; })[0], next = items.filter(function(i){ return i.sMin > t; })[0];
  if(!me) h = '<h2>Where\'s your next class?</h2><p>Add your entry number, and the student on the map will run there.</p><a class="btn" href="#timetable">Add entry number</a>';
  else if(needsLive(view.iso)) h = live === 'fail' ? '<h2>Can\'t check for changes</h2><p>Your timetable is hidden because a class may have moved. Check your connection.</p><button class="btn" data-act="reload">Try again</button>'
    : '<h2>Checking for changes</h2><p>Getting the latest room and time changes from your branch reps.</p>';
  else if(on) h = '<h2>' + esc(on.title) + '</h2><p>' + whereTill(on) + '. ' + left(on.eMin - t) + ' left.' + (next ? '<br>Next: ' + esc(next.code || next.title) + ' at ' + T(next.sMin) + (next.venue ? ', ' + esc(next.venue) : '') : '<br>Nothing after this.') + '</p>';
  else if(next) h = '<h2>Free for ' + left(next.sMin - t) + '</h2><p>Next: ' + esc(next.title.length > 34 ? E.baseCode(next.subject) || next.title : next.title) + ' at ' + T(next.sMin) + (next.venue ? ', ' + esc(next.venue) : '') + '</p>';
  else if(items.length) h = '<h2>Done for the day</h2><p>' + items.length + (items.length === 1 ? ' class is' : ' classes are') + ' behind you.</p>';
  else h = '<h2>' + (view.iso > D.calendar.examWeeks[D.calendar.examWeeks.length - 1].end ? 'Semester break' : 'No classes') + '</h2><p>' +
    (ctx.note ? esc(ctx.note.replace(/ — no class.*$/, '')) + '. ' : '') + (view.iso > D.calendar.classesEnd ? 'The next semester\'s timetable isn\'t here yet.' : '') + '</p>' +
    (view.iso > D.calendar.classesEnd ? '<button class="btn" data-act="classday">Try it on a class day</button>' : '');
  var show = on || next, note = me && show && !needsLive(view.iso) && notes().c[noteKey(show, view.iso)];
  if(note) h += '<p class="note">' + esc(note) + '</p>';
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
  Object.keys(D.dateOverrides).sort().forEach(function(iso){ E.studentDay(me, iso).items.forEach(function(it){ if(/^(exam|quiz|lab exam)$/i.test(it.category || '')) out.push({ iso: iso, it: it }); }); });
  return out;
}
function menuFor(iso){ return (D.mess.menus || []).filter(function(m){ return iso >= m.validFrom && iso <= m.validTo; })[0]; }
function monthName(iso){ return E.isoToDate(iso).toLocaleDateString('en-GB', { month: 'long' }); }
function squads(){ var g = load('thirtyatrpr_groups', []); return Array.isArray(g) ? g : []; }
function squadNow(g){
  return (g.members || []).map(function(e){ return D.roster[e]; }).filter(Boolean).map(function(s){
    var t = nowT(), on = needsLive(view.iso) ? null : E.studentDay(s, view.iso).items.filter(function(i){ return i.sMin != null && t >= i.sMin && t < i.eMin; })[0];
    return { s: s, on: on };
  });
}
function classRow(it, past){
  var n = notes(), k = noteKey(it, view.iso), code = E.baseCode(it.subject) || it.subject || it.title, link = safeLink(n.l[code]);
  return '<details class="cls" data-k="' + esc(k) + '"' + (openNote === k ? ' open' : '') + '><summary>' + listRow(it, past) + (n.c[k] ? '<p class="note">' + esc(n.c[k]) + '</p>' : '') + '</summary><div class="edit">' +
    '<label>Note for this class<textarea class="input" rows="2" maxlength="600" data-note="' + esc(k) + '" placeholder="What was taught, or what to bring">' + esc(n.c[k] || '') + '</textarea></label>' +
    '<label>' + esc(code) + ' material<input class="input" type="url" inputmode="url" data-link="' + esc(code) + '" placeholder="Paste a Drive link" value="' + esc(n.l[code] || '') + '"></label>' +
    (link ? '<a href="' + esc(link) + '" target="_blank" rel="noopener">Open ' + esc(code) + ' material</a>' : '') + '<small>Only you can see these. They stay on this device.</small></div></details>';
}
function listRow(it, past){ return '<div class="row2' + (past ? ' past' : '') + '" style="--c:' + it.color + '"><time>' + T(it.sMin) + '</time><b class="sub">' + esc(it.title) + '</b><span class="where">' + (it.venue ? esc(it.venue) + ', ' : '') + 'till ' + T(it.eMin) + '</span></div>'; }
function dayBar(){ return '<div class="days"><button class="icon-btn" data-day="-1" aria-label="Previous day">&#8249;</button><b>' + longDay(view.iso) + '</b><button class="icon-btn" data-day="1" aria-label="Next day">&#8250;</button></div>'; }
function waiting(){ return '<p>' + (live === 'fail' ? 'Can\'t check for live changes right now, so the timetable stays hidden. Check your connection and reload.' : 'Checking for live changes…') + '</p>'; }

var APPS = [
  { id: 'timetable', c: '#2f86e0', badge: function(){ if(needsLive(view.iso)) return ''; var t = nowT(), n = timed(view.iso).filter(function(i){ return i.eMin > t; }).length; return n ? n + ' left' : ''; }, hint: 'Your classes, rooms and notes', name: 'Timetable', me: true, words: 'class classes schedule day week lecture lab tutorial today tomorrow note notes material slides drive',
    body: function(){
      if(needsLive(view.iso)) return dayBar() + waiting();
      var d = E.studentDay(me, view.iso), t = nowT(), un = d.items.filter(function(i){ return i.sMin == null; });
      return dayBar() + (d.note ? '<p>' + esc(d.note) + '</p>' : '') + (d.followsNote ? '<p>This day ' + esc(d.followsNote) + '.</p>' : '') +
        (timed(view.iso).map(function(i){ return classRow(i, view.iso === E.todayISO() && i.eMin <= t); }).join('') || (d.note ? '' : '<p>Nothing scheduled.</p>')) +
        un.map(function(i){ return '<div class="row2"><time>No time</time><b>' + esc(i.title) + '</b><span class="where">' + esc(i.rawTime || i.venue || '') + '</span></div>'; }).join('') +
        '<div class="acts"><a class="btn" href="/">Open the full dashboard</a></div>'; } },
  { id: 'map', c: '#35b44a', name: 'Campus map', words: 'map campus way direction hostel building mess gate walk where guest',
    body: function(){ return '<p>Drag the campus to look around, pinch or scroll to zoom, and tap a building for its name.</p><h2>Find your way</h2><p>The team is choosing between two maps. Try both and say in the group which one you would use.</p><div class="maps"><a href="/map-draft-1"><b>Map 1</b>Walk or drive between 64 places, with the route drawn for you. Led by Yatharth Shrivastava.</a><a href="/map-draft-2"><b>Map 2</b>The campus as a 2D game world, with roads for cars and paths for walking. Built by Piyush Tiwari.</a></div>'; } },
  { id: 'attendance', c: '#ffc21a', badge: function(){ var m = marks(), l = sessions().filter(function(s){ return m[s.key] === 'a' || m[s.key] === 'm'; }), a = l.filter(function(s){ return m[s.key] === 'a'; }).length; return l.length ? Math.floor(a / l.length * 100) + '%' : ''; }, hint: 'How many more classes you can miss', name: 'Attendance', me: true, words: 'attendance bunk miss skip 75 percent present absent calculator tracker',
    body: attBody },
  { id: 'mess', c: '#ff8a1f', badge: function(){ var t = nowT(), w = E.mealWindows(view.iso).filter(function(x){ return t >= x.s && t < x.e; })[0]; return w && menuFor(view.iso) ? w.label[0].toUpperCase() + w.label.slice(1) : ''; }, name: 'Mess', words: 'mess food menu breakfast lunch dinner eat hungry timings',
    body: function(){
      var m = menuFor(view.iso), wd = E.weekdayNameOf(view.iso), last = D.mess.menus[D.mess.menus.length - 1];
      if(!m) return dayBar() + '<p>There is no menu for this day yet. ' + (view.iso > last.validTo ? 'The last one ran until ' + E.isoToDate(last.validTo).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) + '. If you have the new one, send it in the group.' : '') + '</p>';
      return dayBar() + E.mealWindows(view.iso).map(function(w){ return '<div class="meal"><b>' + w.label[0].toUpperCase() + w.label.slice(1) + '</b><span>' + T(w.s) + ' to ' + T(w.e) + '</span><div>' + esc((m[w.label][wd] || []).join(', ')) + '</div></div>'; }).join(''); } },
  { id: 'exams', c: '#ea3f2e', badge: function(){ var n = exams().filter(function(x){ return x.iso >= view.iso; })[0]; if(!n) return ''; var d = Math.round((E.isoToDate(n.iso) - E.isoToDate(view.iso)) / 864e5); return d > 30 ? '' : d > 1 ? d + ' days' : d ? 'Tomorrow' : 'Today'; }, hint: 'Dates, halls and your seat', name: 'Exams', me: true, words: 'exam seat seating hall midsem endsem quiz date datesheet',
    body: function(){
      var all = exams(), today = E.todayISO(), up = all.filter(function(x){ return x.iso >= today; }), past = all.filter(function(x){ return x.iso < today; }).reverse();
      var row = function(x){ return '<div class="row2"><time>' + shortDay(x.iso).replace(/^\w+,? /, '') + '</time><b>' + esc(x.it.title) + '</b><span class="where">' + (x.it.sMin != null ? T(x.it.sMin) : '') + (x.it.venue ? ', ' + esc(x.it.venue) : '') + '</span></div>'; };
      return '<h2>Coming up</h2>' + (up.map(row).join('') || '<p>Nothing scheduled yet.</p>') + (past.length ? '<h2>Done</h2>' + past.map(row).join('') : ''); } },
  { id: 'squads', c: '#f0559b', badge: function(){ var g = squads(); if(!g.length || needsLive(view.iso)) return ''; return squadNow(g[0]).filter(function(x){ return !x.on; }).length + ' free'; }, hint: 'When your friends are free', name: 'Squads', me: true, words: 'squad friends group free together',
    body: function(){
      var g = squads();
      if(needsLive(view.iso)) return waiting();
      return (g.length ? '<p class="quiet">' + (isLive() ? 'Right now' : shortDay(view.iso) + ', ' + T(nowT())) + '</p>' + g.map(function(q){ return '<h2>' + esc(q.name || 'Squad') + '</h2>' + squadNow(q).map(function(x){
        return '<div class="row2"><time>' + (x.on ? 'In class' : 'Free') + '</time><b>' + esc(E.titleCase(x.s.name)) + '</b><span class="where">' + (x.on ? esc(x.on.code || x.on.title) + (x.on.venue ? ', ' + esc(x.on.venue) : '') : '') + '</span></div>'; }).join(''); }).join('')
        : '<p>A squad is a group of friends whose timetables you see together. You don\'t have one on this device yet.</p>') + '<div class="acts"><a class="btn" href="/">' + (g.length ? 'Edit on the dashboard' : 'Make one on the dashboard') + '</a></div>'; } },
  { id: 'rooms', c: '#12a5a0', name: 'Free rooms', href: '/spectate#rooms', words: 'room empty classroom study spectate venue src free' },
  { id: 'findtime', c: '#8a54d6', name: 'Find a time', href: '/spectate#time', words: 'ta tutorial schedule slot common free time meeting spectate extra class' },
  { id: 'spectate', c: '#38aef0', name: 'Spectate', href: '/spectate#day', words: 'spectate branch division group any guest course' },
  { id: 'br', c: '#46558f', name: 'BR Tools', href: '/br', words: 'br branch rep representative cancel move change class' },
  { id: 'team', c: '#c43fa8', name: 'Team', words: 'team credits people contributors who made about',
    body: function(){
      return TEAM.people.map(function(p){ return '<section class="person"><h2>' + esc(p.name) + '</h2>' + p.did.map(function(d){ return '<p>' + esc(d) + '</p>'; }).join('') +
          (p.github ? '<a href="https://github.com/' + p.github + '">GitHub</a>' : '') + (p.link ? (p.github ? ' &nbsp; ' : '') + '<a href="' + esc(p.link.href) + '">' + esc(p.link.label) + '</a>' : '') + '</section>'; }).join('') +
        '<h2>Timetable data</h2><p>These students shared or checked their branch\'s schedule.</p><ul class="data-people">' + TEAM.data.map(function(p){ return '<li>' + esc(p[0]) + ' <small>' + esc(p[1]) + '</small></li>'; }).join('') + '</ul>' +
        '<h2>Your name here</h2><p>An idea, a sketch, a corrected room or a line of code all count. Send it in the 30@RPR Team group or read <a href="https://github.com/yatharth1011/thirtyatrpr/blob/main/CONTRIBUTING.md">how to contribute</a>.</p>'; } },
  { id: 'find', c: '#fff0cc', name: 'Find', words: 'find search', body: function(){ return '<label><span class="sr">Find a feature or a place</span><input class="input" id="find" type="search" placeholder="Exam seat, lunch, library" autocomplete="off"></label><div id="found">' + foundHtml('') + '</div>'; } }
];
// Features by what they do, and places on the map by name.
function foundHtml(q){
  var words = q.toLowerCase().trim().split(/\s+/).filter(Boolean), hit = function(hay){ hay = hay.toLowerCase().split(/[^a-z0-9]+/); return words.every(function(w){ return hay.some(function(x){ return x.indexOf(w) === 0; }); }); };
  var a = APPS.filter(function(x){ return x.id !== 'find' && hit(x.name + ' ' + x.words); }), p = words.length && map3 ? Object.keys(places).filter(function(k){ return hit(places[k][0]); }) : [];
  if(!a.length && !p.length) return '<p>Nothing here by that name.</p>';
  return a.map(function(x){ return '<a class="hit" href="' + (x.href || '#' + x.id) + '"><span class="mini" style="--c:' + x.c + '">' + ICONS(x.id) + '</span>' + x.name + '</a>'; }).join('') +
    p.slice(0, 12).map(function(k){ return '<button class="hit" data-place="' + k + '"><span class="mini" style="--c:#35b44a">' + ICONS('map') + '</span>' + esc(places[k][0]) + '</button>'; }).join('');
}
var BY_ID = {}; APPS.forEach(function(a){ BY_ID[a.id] = a; });

/* attendance app */
var att = { month: null, iso: null };
function attBody(){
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
    return '<div class="mark-row"><div><b>' + esc(s.title) + '</b><small>' + T(s.s) + (s.venue ? ', ' + esc(s.venue) : '') + '</small></div><div class="pick" data-key="' + esc(s.key) + '">' +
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
  var list = me ? APPS : APPS.filter(function(a){ return !a.me; }).concat(APPS.filter(function(a){ return a.me; }));
  return list.map(function(a){
    var b = a.badge && (me || !a.me) ? a.badge() : '';
    return '<a class="tile" data-id="' + a.id + '" style="--c:' + a.c + '" href="' + (a.href || '#' + a.id) + '"><span class="blk"><span class="face">' + ICONS(a.id) + '</span></span><b>' + a.name + '</b>' + (b ? '<em>' + esc(b) + '</em>' : '') + '</a>';
  }).join('');
}
function renderTiles(){ setHtml($('tiles'), tilesHtml()); }
var openId = null, openNote = null;
function loginHtml(){ return '<p>Type your entry number. There is no password: it only looks up your schedule.</p><form class="login" id="login"><input class="input" id="entry" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="2026AIB1001" aria-label="Entry number"><button class="btn">Continue</button></form><div class="err" id="loginErr" role="alert"></div>'; }
function renderApp(){ var f = document.activeElement; if(openId && f && f.matches('textarea, #appBody input') && $('appBody').contains(f)) return; if(openId) setHtml($('appBody'), BY_ID[openId].me && !me ? loginHtml() : BY_ID[openId].body()); }
function renderAll(){ drawDay(); renderTiles(); if(openId) renderApp(); }
// Opening an app turns the campus to the place it is about.
function openPlace(){
  var b = busySpot(), x;
  if(openId === 'timetable') return b.id; if(openId === 'mess') return 'mess1'; if(openId === 'attendance') return 'lhc'; if(openId === 'squads') return 'sac'; if(openId === 'team') return 'spiral';
  if(openId === 'exams' && me){ x = exams().filter(function(e){ return e.iso >= E.todayISO(); })[0]; return x && placeOf(x.it.venue) || 'aud'; }
  return null;
}
var homeY = 0;
function route(first){
  var id = location.hash.slice(1); if(!BY_ID[id] || BY_ID[id].href) id = null;
  if(id === openId && !first) return;
  var from = openId, tile = $('tiles').querySelector('[data-id="' + (id || from) + '"]'), box = tile && tile.firstChild.getBoundingClientRect();
  if(id && !from) homeY = scrollY;
  openId = id; $('home').hidden = !!id; $('app').hidden = !id; $('pin').hidden = !!id || !places[spot]; undo = null;
  document.title = (id ? BY_ID[id].name : 'Home (draft)') + ' — THIRTY@RPR';
  if(id){ $('app').style.setProperty('--c', BY_ID[id].c); $('appIcon').innerHTML = ICONS(id); $('appTitle').textContent = BY_ID[id].name; $('appBody').__h = null; }
  renderAll(); showNames(); if(id) $('appBody').scrollTop = 0; scrollTo(0, id ? 0 : homeY);
  if(first) return;
  if(id) lookAt(openPlace(), 1000); else if(!map3 || !map3.running()) lookAt(places[spot] ? spot : null, 900);
  if(id === 'find') $('find').focus(); else if(id) $('appTitle').focus({ preventScroll: true }); else if(from){ tile = $('tiles').querySelector('[data-id="' + from + '"]'); if(tile) tile.focus({ preventScroll: true }); }
  if(id && box && box.width && !calm){   // the block you hit grows into its app
    var p = $('panel').getBoundingClientRect(), s = box.width / p.width;
    $('panel').animate([{ transform: 'translate(' + (box.left - p.left) + 'px,' + (box.top - p.top) + 'px) scale(' + s + ',' + box.height / p.height + ')' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.9,.25,1.08)' });
  }
}
function go(days){ if(view.t == null) view.t = view.iso === E.todayISO() ? E.nowMinutes() : null; view.iso = E.addDaysISO(view.iso, days); if(view.iso === E.todayISO()) view.t = null; renderAll(); }

function init(){
  $('scrub').min = FROM; $('scrub').max = TO;
  document.addEventListener('click', function(e){
    var b = e.target.closest('button'); if(!b) return;
    var act = b.getAttribute('data-act'), m, k;
    if(b.hasAttribute('data-day')) go(+b.getAttribute('data-day'));
    else if(b.id === 'namesBtn'){ namesOn = !namesOn; showNames(); }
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
    if(e.target.id !== 'login') return;
    e.preventDefault();
    var v = $('entry').value.trim().toUpperCase();
    if(!D.roster[v]){ $('loginErr').textContent = 'That entry number isn\'t in the 2026 batch list. It looks like 2026AIB1001.'; return; }
    me = D.roster[v]; document.activeElement.blur(); renderTiles(); try { localStorage.setItem('thirtyatrpr_entry', v); } catch(err){}
    renderAll();
  });
  $('appBody').addEventListener('input', function(e){
    var el = e.target; if(el.hasAttribute('data-note')) saveNote('c', el.getAttribute('data-note'), el.value); else if(el.hasAttribute('data-link')) saveNote('l', el.getAttribute('data-link'), el.value);
  });
  $('appBody').addEventListener('change', function(e){ if(e.target.matches('[data-note],[data-link]')) setTimeout(renderApp, 0); });
  $('appBody').addEventListener('toggle', function(e){ var k = e.target.getAttribute('data-k'); if(!k) return; if(e.target.open) openNote = k; else if(openNote === k) openNote = null; }, true);
  $('scrub').addEventListener('input', function(){ view.t = +this.value; moveTime(); });
  $('scrub').addEventListener('change', renderTiles);
  $('appBody').addEventListener('input', function(e){ if(e.target.id === 'find') $('found').innerHTML = foundHtml(e.target.value); });
  $('appBody').addEventListener('keydown', function(e){ if(e.target.id === 'find' && e.key === 'Enter'){ var f = $('found').querySelector('.hit'); if(f && e.target.value.trim()) f.click(); } });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && openId) location.hash = ''; });
  var w = 0; addEventListener('resize', function(){ cancelAnimationFrame(w); w = requestAnimationFrame(function(){ if(!map3) return; map3.size(innerWidth, innerHeight); lookAt(openId ? openPlace() : places[spot] ? spot : null, 0); }); });
  addEventListener('hashchange', function(){ route(); });
  $('mark').addEventListener('click', function(e){ if(!location.hash) e.preventDefault(); });
  setInterval(function(){ if(isLive()){ moveTime(); renderTiles(); } }, 30000);
  route(true); startMap();
  setTimeout(function(){ if(live === 'wait'){ live = 'fail'; renderAll(); } }, 12000);
}
document.addEventListener('thirty:overlay', function(){ live = 'ok'; E.setOverlay(window.__liveOverlay || []); renderAll(); });
document.addEventListener('thirty:overlay-failed', function(){ if(live !== 'ok'){ live = 'fail'; renderAll(); } });
document.addEventListener('DOMContentLoaded', init);
})();

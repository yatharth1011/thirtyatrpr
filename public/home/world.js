/* Pixel icons for /home-draft-1, 12 by 12, drawn for this site. One letter is one pixel; a dot is empty. */
var ICONS = (function(){
var P = { k: '#1c1b3a', w: '#ffffff', c: '#ffe9bd', y: '#ffd21f', r: '#ee3d2d', g: '#35b44a', G: '#1f8a3c', b: '#2f86e0', l: '#9fdcff', o: '#ff9226', p: '#ff6fae', n: '#8a5230', s: '#c9d0e4', t: '#e2a06f' };
var A = {
alert:     ['.....yy.....','.....yy.....','....yyyy....','....ykky....','...yykkyy...','...yykkyy...','..yyykkyyy..','..yyykkyyy..','.yyyyyyyyyy.','.yyyykkyyyy.','yyyyykkyyyyy','yyyyyyyyyyyy'],
timetable: ['.kk.....kk..','.kk.....kk..','kkkkkkkkkkkk','krrrrrrrrrrk','krrrrrrrrrrk','kwwwwwwwwwwk','kwbbwyywggwk','kwbbwyywggwk','kwwwwwwwwwwk','kwppwbbwoowk','kwppwbbwoowk','kkkkkkkkkkkk'],
map:       ['....kkkk....','...krrrrk...','..krrwwrrk..','..krrwwrrk..','..krrrrrrk..','...krrrrk...','kkkkkrrkkkkk','kggcckkccllk','kggcccccgllk','kgGGccccgllk','kGGGgccggglk','kkkkkkkkkkkk'],
attendance:['............','..........kk','.........kgk','kkkkkkkkkgkk','kwwwwwwkggk.','kwwwwwkggkk.','kkgkwkggkwk.','kggkkggkwwk.','kwkggggkwwk.','kwwkggkwwwk.','kwwwkkwwwwk.','kkkkkkkkkkk.'],
mess:      ['...s..s.....','..s..s..s...','...s..s..s..','..s..s..s...','............','kkkkkkkkkkkk','kroyrryorryk','.kkkkkkkkkk.','.kwwwwwwwsk.','..kwwwwwsk..','...kwwwsk...','....kkkk....'],
exams:     ['.kkkkkkkkk..','.kwwwwwwwkk.','.kwrrrrwwwk.','.kwwwwwwwwk.','.kwkkkwwkkkk','.kwwwwwkyyok','.kwkkkkyyokk','.kwwwkyyokk.','.kwkkcyokwk.','.kwwwkckwwk.','.kwwwkkwwwk.','.kkkkkkkkkk.'],
squads:    ['..kk....kk..','.knnk..kkkk.','.kttk..kttk.','.kttk..kttk.','.kkkk..kkkk.','kyyyykkbbbbk','kyyyykkbbbbk','ktyytkktbbtk','.kyyk..kbbk.','.kkkk..kkkk.','.kbbk..knnk.','.kkkk..kkkk.'],
buses:     ['............','.kkkkkkkkkk.','kyyyyyyyyyyk','kllkllkllklk','kllkllkllklk','kyyyyyyyyklk','kyyyyyyyyyyk','krrrrrrrrrrk','kykkkyykkkyk','kkkskkkkskkk','..kkk..kkk..','............'],
rooms:     ['..kkkkkkkkk.','..knnnnnnnk.','..knooooonk.','..knooooonk.','..knooooonk.','..knooooonk.','..knoooyonk.','..knoooyonk.','..knooooonk.','..knooooonk.','..knooooonk.','.kkkkkkkkkkk'],
findtime:  ['...kkkkkk...','.kkwwwwwwkk.','.kwwwkkwwwk.','kwwwwkkwwwwk','kwwwwkkwwwwk','kwwwwkkwwwwk','kwwwwkrrrwwk','kwwwwwwwwwwk','kwwwwwwwwwwk','.kwwwwwwwwk.','.kkwwwwwwkk.','...kkkkkk...'],
spectate:  ['............','kkkk....kkkk','kyyk....kyyk','kyykkkkkkyyk','kyyyykkyyyyk','kkkkkkkkkkkk','kllwkyykllwk','kllllkkllllk','kllllkkllllk','kbllk..kbllk','.kkkk..kkkk.','............'],
gate: ['kkk......kkk','kok......kok','kkkkkkkkkkkk','kokskskskkok','kokskskskkok','kkkkkkkkkkkk','kokskskskkok','kokskskskkok','kokskskskkok','kkkkkkkkkkkk','kok......kok','kkk......kkk'],
gym: ['............','............','..kk....kk..','.kbk....kbk.','kkbk....kbkk','kbbkkkkkkbbk','kbbksssskbbk','kbbkkkkkkbbk','kkbk....kbkk','.kbk....kbk.','..kk....kk..','............'],
cup: ['...s..s.....','..s..s......','...s..s.....','............','kkkkkkkkk...','knnnnnnnkkk.','kwwwwwwwk.kk','kwwwwwwwk.kk','kwwwwwwwkkk.','.kwwwwwk....','.kkkkkkk....','............'],
hours: ['...kkkkkk...','..kwwwwwwk..','.kwwwkkwwwk.','kwwwwkkwwwwk','kwwwwkkwwwwk','kwwwwkkwwwwk','kwwwwkkrrwwk','kwwwwwrrrrwk','kwwwwwwwwwwk','.kwwwwwwwwk.','..kwwwwwwk..','...kkkkkk...'],
news: ['..........kk','........kkrk','......kkrrrk','.kkkkkrrrrrk','kwwkrrrrrrrk','kwwkrrrrrrrk','kwwkrrrrrrrk','.kkkkkrrrrrk','..kok.kkrrrk','..kook..kkrk','...kok....kk','....k.......'],
resources: ['............','.kkkkk......','kooooook....','kookkkkkkkk.','kokwwwwwwwk.','kokwbbbbwwk.','kkyyyyyyyyyk','kyyyyyyyyyyk','kyyyyyyyyyyk','kyyyyyyyyyyk','kyyyyyyyyyyk','.kkkkkkkkkk.'],
courses:   ['............','kkkkkk.kkkkk','kwwwwwkwwwwk','kwbbbwkwrrwk','kwwwwwkwwwwk','kwbbbwkwrrwk','kwwwwwkwwwwk','kwbbwwkwrrwk','kwwwwwkwwwwk','kkkkkwkwkkkk','....kkkkk...','.....kkk....'],
settings:  ['....kkkk....','.kk.kssk.kk.','kssksssskssk','.kssssssssk.','..ksskkssk..','kkssk..ksskk','kkssk..ksskk','..ksskkssk..','.kssssssssk.','kssksssskssk','.kk.kssk.kk.','....kkkk....'],
br:        ['.kkk....kkk.','krrrk..kyyyk','krwrk..kywyk','krrrk..kyyyk','.krk....kyk.','..krk..kyk..','...krkkyk...','....kssk....','...kskksk...','..ksk..ksk..','.ksk....ksk.','.kk......kk.'],
team:      ['kkkkkkkkkkkk','kyyyyyyyyyyk','kkkyyyyyykkk','kykyywwyykyk','kykyywyyykyk','.kkyyyyyykk.','..kkyyyykk..','....kyok....','....kyok....','...kkkkkk...','..knnnnnnk..','..kkkkkkkk..'],
find:      ['...kkkkk....','..klllllk...','.klwwlllk...','.klwllllk...','.kllllllk...','.kllllllk...','..kllllk....','...kkkkok...','.......kok..','........kok.','.........kok','..........kk'],
bath:      ['............','...kkkkkk...','..k......k..','.kkkkkkkkkk.','.kllwllllwk.','.kbbbbbbbbk.','.kbwbbbbbbk.','.kbwbbbbbbk.','..kbwbbbbk..','..kbbbbbbk..','..kbbbbbbk..','...kkkkkk...'],
sun:       ['.....yy.....','.y...yy...y.','..y......y..','....yyyy....','...ywwyyy...','yy.ywyyyy.yy','yy.yyyyyy.yy','...yyyyoo...','....yyoo....','..y......y..','.y...yy...y.','.....yy.....'],
moon:      ['....www.....','..wwww......','.wwww.......','.www........','wwww........','wwww........','wwww........','wwwww.....w.','.wwwwww.www.','.wwwwwwwwws.','..wwwwwwws..','....wwwss...']
};
return function(id){
  var s = ''; A[id].forEach(function(row, y){ for(var x = 0; x < 12; ){ var c = row[x], e = x + 1; while(row[e] === c && e < 12) e++; if(P[c]) s += '<path fill="' + P[c] + '" d="M' + x + ' ' + y + 'h' + (e - x) + 'v1h-' + (e - x) + 'z"/>'; x = e; } });
  return '<svg class="px" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">' + s + '</svg>';
};
})();
/* The brighter stars seen from Ropar and the shapes people draw between them, for the night sky on /home-draft-1.
   Each constellation: name, stars as [right ascension in hours, declination in degrees, magnitude, tint (1 warm, -1 blue)] for the
   year 2000, then the lines as runs of star numbers. SKY turns the whole sphere with the hour and the date. */
var STARS = [
  ['Orion', [[5.919,7.41,.5,1],[5.419,6.35,1.64,-1],[5.679,-1.94,1.77,-1],[5.604,-1.2,1.69,-1],[5.533,-.3,2.23,-1],[5.242,-8.2,.13,-1],[5.796,-9.67,2.06,-1],[5.585,9.93,3.4]], [[0,2,3,4,1,7,0],[4,5,6,2]]],
  ['Big Dipper \u00b7 Saptarshi', [[11.062,61.75,1.79],[11.031,56.38,2.37],[11.897,53.69,2.44],[12.257,57.03,3.31],[12.9,55.96,1.77],[13.399,54.93,2.23],[13.792,49.31,1.86,-1]], [[0,1,2,3,0],[3,4,5,6]]],
  ['Little Dipper \u00b7 Pole Star', [[2.53,89.26,1.98],[17.537,86.59,4.35],[16.766,82.04,4.21],[15.734,77.79,4.3],[16.292,75.76,4.95],[15.345,71.83,3],[14.845,74.16,2.08,1]], [[0,1,2,3,4,5,6,3]]],
  ['Cassiopeia', [[.153,59.15,2.27],[.675,56.54,2.23,1],[.945,60.72,2.47],[1.43,60.24,2.68],[1.907,63.67,3.37]], [[0,1,2,3,4]]],
  ['Taurus \u00b7 Rohini', [[4.599,16.51,.85,1],[4.478,15.87,3.4],[4.33,15.63,3.65],[4.382,17.54,3.76],[4.477,19.18,3.53],[5.438,28.61,1.65,-1],[5.627,21.14,3],[4.011,12.49,3.47]], [[7,2,1,0,6],[2,3,4,5]]],
  ['Pleiades \u00b7 Krittika', [[3.791,24.11,2.87,-1],[3.819,24.05,3.63,-1],[3.748,24.11,3.7,-1],[3.763,24.37,3.87,-1],[3.772,23.95,4.18,-1],[3.753,24.47,4.3,-1]], []],
  ['Gemini', [[7.577,31.89,1.58],[7.755,28.03,1.14,1],[7.335,21.98,3.53],[7.069,20.57,3.79],[6.629,16.4,1.93],[6.732,25.13,2.98],[6.383,22.51,2.88],[6.248,22.51,3.28]], [[4,3,2,1,0,5,6,7]]],
  ['Canis Major \u00b7 Sirius', [[6.752,-16.72,-1.46,-1],[6.378,-17.96,1.98],[7.05,-23.83,3],[7.14,-26.39,1.84],[7.402,-29.3,2.45],[6.977,-28.97,1.5,-1]], [[1,0,2,3,4],[3,5]]],
  ['Canis Minor \u00b7 Procyon', [[7.655,5.22,.34],[7.453,8.29,2.9]], [[0,1]]],
  ['Auriga \u00b7 Capella', [[5.278,46,.08],[5.992,44.95,1.9],[5.995,37.21,2.62],[5.438,28.61,9],[4.95,33.17,2.69],[5.033,43.82,3]], [[0,1,2,3,4,5,0]]],
  ['Perseus', [[3.08,53.51,2.93],[3.405,49.86,1.79],[3.715,47.79,3],[3.964,40.01,2.89],[3.902,31.88,2.85],[3.136,40.96,2.12]], [[0,1,2,3,4],[1,5]]],
  ['Andromeda', [[.14,29.09,2.06],[.655,30.86,3.27],[1.162,35.62,2.05,1],[2.065,42.33,2.1,1]], [[0,1,2,3]]],
  ['Pegasus', [[.14,29.09,9],[23.063,28.08,2.42,1],[23.079,15.21,2.49],[.22,15.18,2.83],[22.691,10.83,3.4],[22.17,6.2,3.5],[21.736,9.88,2.39,1],[22.717,30.22,2.94]], [[0,1,2,3,0],[2,4,5,6],[1,7]]],
  ['Aries', [[2.833,27.26,3.6],[2.12,23.46,2,1],[1.911,20.81,2.64],[1.892,19.29,3.9]], [[0,1,2,3]]],
  ['Leo', [[10.14,11.97,1.35,-1],[10.122,16.76,3.5],[10.333,19.84,2,1],[10.278,23.42,3.4],[9.879,26.01,3.9],[9.764,23.77,2.98],[11.235,20.52,2.56],[11.818,14.57,2.14],[11.237,15.43,3.3]], [[5,4,3,2,1,0,8,7,6,2],[6,8]]],
  ['Virgo \u00b7 Chitra', [[13.42,-11.16,.98,-1],[12.694,-1.45,2.74],[12.927,3.4,3.4],[13.036,10.96,2.83],[12.332,-.67,3.9],[11.845,1.76,3.6],[13.578,-.6,3.37]], [[3,2,1,4,5],[1,0,6,2]]],
  ['Bo\u00f6tes \u00b7 Swati', [[14.261,19.18,-.05,1],[14.75,27.07,2.35],[15.258,33.31,3.47],[15.032,40.39,3.5],[14.535,38.31,3.03],[14.53,30.37,3.6],[13.911,18.4,2.68]], [[6,0,1,2,3,4,5,0]]],
  ['Corona Borealis', [[15.549,31.36,4.1],[15.464,29.11,3.7],[15.578,26.71,2.23],[15.712,26.3,3.8],[15.827,26.07,4.6],[15.96,26.88,4.1]], [[0,1,2,3,4,5]]],
  ['Corvus', [[12.263,-17.54,2.6],[12.498,-16.52,2.9],[12.573,-23.4,2.65],[12.169,-22.62,3]], [[0,1,2,3,0]]],
  ['Hercules', [[17.251,36.81,3.1],[16.715,38.92,3.5],[16.688,31.6,2.8],[17.005,30.93,3.9]], [[0,1,2,3,0]]],
  ['Scorpius \u00b7 Vrishchik', [[16.49,-26.43,1,1],[16.091,-19.81,2.6],[16.006,-22.62,2.3],[15.981,-26.11,2.9],[16.353,-25.59,2.9],[16.598,-28.22,2.8],[16.836,-34.29,2.3],[16.865,-38.05,3],[16.91,-42.36,3.6],[17.203,-43.24,3.3],[17.622,-43,1.87],[17.793,-40.13,3],[17.708,-39.03,2.4],[17.56,-37.1,1.62,-1],[17.513,-37.3,2.7]], [[1,2,4,0,5,6,7,8,9,10,11,12,13,14],[3,4]]],
  ['Sagittarius \u00b7 the Teapot', [[18.403,-34.38,1.85],[18.35,-29.83,2.7],[18.466,-25.42,2.8],[18.761,-26.99,3.17],[18.921,-26.3,2.05],[19.116,-27.67,3.3],[19.044,-29.88,2.6],[18.097,-30.42,2.98]], [[0,1,2,3,4,5,6,0,7,1],[3,6]]],
  ['Lyra \u00b7 Vega', [[18.616,38.78,.03,-1],[18.746,37.61,4.3],[18.835,33.36,3.5],[18.982,32.69,3.2],[18.908,36.9,4.3]], [[0,1,2,3,4,1]]],
  ['Cygnus', [[20.69,45.28,1.25],[20.371,40.26,2.2],[19.938,35.08,3.9],[19.512,27.96,3.1,1],[20.77,33.97,2.5],[19.75,45.13,2.9]], [[0,1,2,3],[4,1,5]]],
  ['Aquila \u00b7 Shravana', [[19.846,8.87,.77],[19.771,10.61,2.7,1],[19.922,6.41,3.7],[19.425,3.11,3.4],[19.09,13.86,3],[20.188,-.82,3.2],[19.104,-4.88,3.4]], [[4,1,0,2,5],[0,3,6]]],
  ['', [[6.399,-52.7,-.74],[22.961,-29.62,1.16],[.727,-17.99,2.04],[9.46,-8.66,1.98,1],[17.582,12.56,2.1],[17.943,51.49,2.2,1],[17.507,52.3,2.8],[14.073,64.38,3.65],[5.661,-34.07,2.6],[12.934,38.32,2.9],[5.545,-17.82,2.6],[5.471,-20.76,2.8]], []]
];
/* The sky over the campus on /home-draft-1: where the sun and moon really are at Ropar, and the weather there.
   Weather comes from Open-Meteo (free, no key, CC BY 4.0). Nothing about the visitor is sent, only the campus's own position. */
var SKY = (function(){
'use strict';
var R = Math.PI / 180, LAT = 30.97, LON = 76.47, KEY = 'thirtyatrpr_sky', SEEN = 'thirtyatrpr_seen_air', data = null, asked = 0, seen = null;
var URL_ = 'https://api.open-meteo.com/v1/forecast?latitude=' + LAT + '&longitude=' + LON + '&timezone=Asia%2FKolkata&past_days=1&forecast_days=7', F = 'temperature_2m,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,wind_gusts_10m,visibility';

/* ---- sun and moon: Meeus's formulas with their main terms, the moon seen from Ropar rather than the Earth's
   centre, and both lifted by the air near the horizon. Good to about a twentieth of a degree. x is east, y up, z south ---- */
function place(ra, dec, d, far){   // far: distance in Earth radii, when it is near enough to matter
  var H = R * (280.46062 + 360.98564737 * d + LON) - ra, f = R * LAT;
  var az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(f) - Math.tan(dec) * Math.cos(f)) + Math.PI, alt = Math.asin(Math.sin(f) * Math.sin(dec) + Math.cos(f) * Math.cos(dec) * Math.cos(H));
  if(far) alt -= Math.asin(Math.cos(alt) / far);
  var h = alt / R; if(h > -2) alt += R * Math.max(0, 1.02 / Math.tan(R * (h + 10.3 / (h + 5.11))) / 60) * Math.min(1, (h + 2) / 1.2);
  return { alt: alt / R, az: az, dir: [Math.sin(az) * Math.cos(alt), Math.sin(alt), -Math.cos(az) * Math.cos(alt)] };
}
function days(iso, t){ var p = iso.split('-'); return Date.UTC(+p[0], p[1] - 1, +p[2], 0, t - 330) / 864e5 - 10957.5; }   // since noon on 1 January 2000, in Greenwich
// The star sphere: where its three axes point over Ropar (towards 0 h, 6 h and the pole), as the columns of a turn.
function sphere(d){
  var s = R * (280.46062 + 360.98564737 * d + LON), f = R * LAT, S = Math.sin(s), C = Math.cos(s), sf = Math.sin(f), cf = Math.cos(f);
  return [-S, C * cf, C * sf, C, S * cf, S * sf, 0, sf, -cf];
}
// The star list as this year's directions: the Earth's axis has swung about a third of a degree since the list's year.
function stars(){
  var T = (Date.now() / 864e5 - 10957.5) / 365.25, pts = [], lines = [], names = [];
  STARS.forEach(function(c){
    var v = c[1].map(function(s){ var a = R * s[0] * 15, d = R * s[1], q = a + R * T * (46.1 + 20.04 * Math.sin(a) * Math.tan(d)) / 3600; d += R * T * 20.04 * Math.cos(a) / 3600; return [Math.cos(d) * Math.cos(q), Math.cos(d) * Math.sin(q), Math.sin(d), s[2], s[3] || 0]; }), m = [0, 0, 0];
    v.forEach(function(s){ if(s[3] < 9) pts.push.apply(pts, s); for(var i = 0; i < 3; i++) m[i] += s[i] / v.length; });
    c[2].forEach(function(r){ for(var i = 1; i < r.length; i++) lines.push.apply(lines, v[r[i - 1]].concat(v[r[i]])); });
    if(c[0]) names.push({ name: c[0], dir: m });
  });
  return { pts: pts, lines: lines, names: names };
}
function bodies(iso, t){   // t: minutes after midnight in India
  var d = days(iso, t), e = R * 23.4397;
  var S = function(x){ return Math.sin(R * x); }, C = function(x){ return Math.cos(R * x); };
  var M = 357.52911 + .98560028 * d, L = R * (280.46646 + .98564736 * d + 1.9146 * S(M) + .02 * S(2 * M) - .0057);
  var sun = place(Math.atan2(Math.sin(L) * Math.cos(e), Math.cos(L)), Math.asin(Math.sin(e) * Math.sin(L)), d);
  var D = 297.85019 + 12.19074912 * d, N = 134.9634 + 13.06499295 * d, A = 93.27209 + 13.22935024 * d;   // elongation, anomaly, distance from the node
  var l = R * (218.31645 + 13.17639648 * d + 6.2888 * S(N) + 1.274 * S(2 * D - N) + .6583 * S(2 * D) + .2136 * S(2 * N) - .1851 * S(M) - .1143 * S(2 * A) + .0588 * S(2 * D - 2 * N) + .0571 * S(2 * D - M - N) + .0533 * S(2 * D + N) + .0458 * S(2 * D - M) - .0409 * S(M - N) - .0347 * S(D) - .0304 * S(M + N));
  var b = R * (5.1281 * S(A) + .2806 * S(N + A) + .2777 * S(N - A) + .1732 * S(2 * D - A) + .0554 * S(2 * D - N + A) + .0463 * S(2 * D - N - A) + .0326 * S(2 * D + A));
  var far = (385001 - 20905 * C(N) - 3699 * C(2 * D - N) - 2956 * C(2 * D) - 570 * C(2 * N)) / 6378;
  var moon = place(Math.atan2(Math.sin(l) * Math.cos(e) - Math.tan(b) * Math.sin(e), Math.cos(l)), Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(l)), d, far);
  moon.lit = (1 - (sun.dir[0] * moon.dir[0] + sun.dir[1] * moon.dir[1] + sun.dir[2] * moon.dir[2])) / 2;
  return { sun: sun, moon: moon };
}

/* ---- colours by the sun's height: sunlight, soft light, top of the sky, horizon, glow round the sun ---- */
var STEPS = [
  [-18, [.2, .23, .38], [.36, .38, .58], [.03, .04, .15], [.13, .14, .34], [0, 0, 0]],
  [-8, [.17, .18, .3], [.4, .4, .62], [.09, .1, .32], [.38, .3, .55], [.3, .12, .12]],
  [-2, [.3, .16, .12], [.5, .43, .6], [.2, .2, .5], [.96, .5, .42], [.75, .3, .08]],
  [3, [.85, .45, .2], [.52, .46, .58], [.3, .4, .74], [1, .68, .44], [.6, .32, .08]],
  [10, [.85, .62, .36], [.52, .53, .62], [.3, .57, .92], [.98, .86, .68], [.32, .2, .06]],
  [24, [.68, .61, .48], [.54, .59, .69], [.2, .58, .98], [.74, .91, 1], [.1, .08, .04]]
];
function mix(a, b, k){ return a.map(function(v, i){ return v + (b[i] - v) * k; }); }
function css(c){ return 'rgb(' + c.map(function(v){ return Math.round(Math.max(0, Math.min(1, v)) * 255); }).join() + ')'; }
function light(iso, t, w){
  var o = bodies(iso, t), a = o.sun.alt, i = 0; while(i < STEPS.length - 2 && a > STEPS[i + 1][0]) i++;
  var k = Math.max(0, Math.min(1, (a - STEPS[i][0]) / (STEPS[i + 1][0] - STEPS[i][0]))), c = STEPS[i].slice(1).map(function(v, q){ return mix(v, STEPS[i + 1][q + 1], k); });
  var g = Math.max(0, w.cloud - .45) / .55, dull = Math.max(g * (w.rain ? 1 : .8), w.fog * .85), y = Math.max(.1, (c[3][0] + c[3][1] + c[3][2]) / 3), moon = o.moon.alt > 0 ? o.moon.lit : 0;
  c[0] = c[0].map(function(v){ return v * (1 - dull * .82) * (a < -6 ? .45 + .55 * moon : 1); }); c[1] = mix(c[1], c[1].map(function(){ return (c[1][0] + c[1][1] + c[1][2]) / 3 * (w.storm ? .8 : w.rain ? .95 : 1.06); }), dull);
  c[2] = mix(c[2], [y * .55, y * .6, y * .68], dull); c[3] = mix(c[3], w.fog > g ? [y * .9, y * .91, y * .92] : [y * .76, y * .8, y * .86], dull); c[4] = c[4].map(function(v){ return v * (1 - dull); });
  // Shadows fall from the sun, then from the moon; with neither up, a soft light from above.
  var s = a > -3 ? o.sun.dir : o.moon.alt > 6 ? o.moon.dir : [-.45, .75, .5], h = Math.hypot(s[0], s[2]) || 1, up = Math.max(.12, s[1]), n = Math.hypot(h, up);
  return { dir: [s[0] / n, up / n, s[2] / n], sun: c[0], amb: c[1], top: c[2], low: c[3], halo: c[4], sunAt: o.sun.dir, moonAt: o.moon.dir, alt: a, sky: [css(c[2]), css(c[3])],
    night: Math.max(0, Math.min(1, (3 - a) / 7)), up: a > -.83, az: o.sun.az, moonAlt: o.moon.alt, moonAz: o.moon.az, moonLit: o.moon.lit, eq: sphere(days(iso, t)) };
}

/* ---- weather ---- */
function name(c){ return c >= 95 ? 'Thunderstorm' : c === 65 || c === 67 || c === 82 ? 'Heavy rain' : c === 63 || c === 81 ? 'Rain' : c >= 61 ? 'Light rain' : c >= 51 ? 'Drizzle' : c >= 45 ? 'Fog' : c === 3 ? 'Cloudy' : c === 2 ? 'Partly cloudy' : c === 1 ? 'Mostly clear' : 'Clear'; }
function shape(v){
  var c = v.weather_code || 0, vis = v.visibility == null ? 2e4 : v.visibility, d = R * ((v.wind_direction_10m || 0) + 180), kmh = v.wind_speed_10m || 0, s = kmh / 3.6, foggy = c === 45 || c === 48 || vis < 1000, near = v.near, hazy = near && !foggy && c < 51 && vis <= 5100;
  return { cloud: Math.max((v.cloud_cover || 0) / 100, c >= 51 ? .75 : 0), rain: c >= 95 ? 1 : { 'Heavy rain': 1, Rain: .7, 'Light rain': .42, Drizzle: .22 }[name(c)] || 0, storm: c >= 95,
    fog: Math.max(foggy ? .6 : 0, .95 * Math.max(0, Math.min(1, 1 - Math.log(Math.max(vis, 50) / 200) / 3.91))),   // 200 m hides nearly everything, 10 km nothing
     wind: [Math.sin(d) * s, -Math.cos(d) * s], gust: (v.wind_gusts_10m || kmh * 1.4) / 3.6, kmh: v.wind_speed_10m == null ? null : Math.round(kmh), gustKmh: v.wind_gusts_10m ? Math.round(v.wind_gusts_10m) : null,
    from: ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round((v.wind_direction_10m || 0) / 45) % 8], temp: v.temperature_2m == null ? null : Math.round(v.temperature_2m), name: foggy && c < 51 ? 'Fog' : hazy ? (v.damp >= 80 ? 'Mist' : 'Haze') : name(c), live: true };
}
var CALM = { cloud: .18, rain: 0, storm: false, fog: 0, wind: [1.6, .6], gust: 2.5, kmh: null, temp: null, name: '', live: false };
var TRY = [null, ['Clear', 0, 5, 6, 2e4], ['Clouds', 2, 55, 14, 2e4], ['Light rain', 61, 85, 10, 9e3], ['Thunderstorm', 95, 100, 38, 5e3], ['Haze', 0, 10, 4, 2500], ['Fog', 45, 60, 3, 250], ['Windy', 1, 30, 45, 2e4]], tried = 0;
function at(iso, t, now){
  if(tried){ var p = TRY[tried], w = shape({ weather_code: p[1], cloud_cover: p[2], wind_speed_10m: p[3], wind_direction_10m: 300, visibility: p[4] }); w.name = p[0]; w.trial = true; return w; }
  if(!data) return CALM;
  // Now: the forecast's own visibility misses most winter haze, so what Chandigarh airport measured in the last two hours counts instead.
  if(now && data.current && Date.now() - data.got < 36e5) return shape(seen && Math.abs(Date.now() - seen.t) < 72e5 ? Object.assign({}, data.current, { visibility: seen.vis, damp: seen.damp, near: true, weather_code: seen.vis >= 1000 && /^4[58]$/.test(data.current.weather_code) ? 3 : data.current.weather_code }) : data.current);
  var h = data.hourly, i = h.time.indexOf(iso + 'T' + ('0' + Math.min(23, Math.round(t / 60))).slice(-2) + ':00'), v = {};
  if(i < 0 || h.weather_code[i] == null) return CALM;
  F.split(',').forEach(function(k){ v[k] = h[k][i]; }); return shape(v);
}
var AIR = 'https://mesonet.agron.iastate.edu/api/1/currents.json?station=VICG&network=IN__ASOS';   // Chandigarh airport's reports, kept by Iowa State University: free, no key
function look(done){
  try { var c = JSON.parse(localStorage.getItem(SEEN)); if(c && c.vis >= 0) seen = c; } catch(e){}
  fetch(AIR, { credentials: 'omit', referrerPolicy: 'no-referrer' }).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(j){
    var o = j.data && j.data[0]; if(!o || typeof o.vsby !== 'number' || !o.utc_valid) return; seen = { t: Date.parse(o.utc_valid), vis: Math.round(o.vsby * 1609.34), damp: o.relh || 0 }; try { localStorage.setItem(SEEN, JSON.stringify(seen)); } catch(e){} done();
  }).catch(function(){});
}
// A saved forecast can still cover a whole day after its current reading expires.
var saved, pending = false;
function temperatures(iso){
  var h = (data || saved || {}).hourly;
  if(!h || !h.temperature_2m) return null;
  var i = h.time.indexOf(iso + 'T00:00'), out = [];
  if(i < 0) return null;
  for(var n = 0; n < 24; n++){
    var v = h.temperature_2m[i + n];
    if(h.time[i + n] !== iso + 'T' + ('0' + n).slice(-2) + ':00' || typeof v !== 'number' || !isFinite(v)) return null;
    out.push(v);
  }
  return out;
}
function load(done){
  if(!data){ try { var c = JSON.parse(localStorage.getItem(KEY)); if(c && c.hourly && c.hourly.time){ saved = c; if(Date.now() - c.got < 9e5) data = c; } } catch(e){} if(data){ look(done); return done(); } }
  if(Date.now() - asked < 9e5 || (data && Date.now() - data.got < 9e5)) return; asked = Date.now(); look(done);
  pending = true; fetch(URL_ + '&current=' + F + '&hourly=' + F, { credentials: 'omit', referrerPolicy: 'no-referrer' }).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(j){
    pending = false; if(!j.hourly || !j.hourly.time) return done(); data = { got: Date.now(), current: j.current, hourly: j.hourly }; try { localStorage.setItem(KEY, JSON.stringify(data)); } catch(e){} done();
  }).catch(function(){ pending = false; done(); });   // no weather: the page keeps its plain clear sky
}
return { temperatures: temperatures, pending: function(){ return pending; }, light: light, stars: stars, place: place, days: days, at: at, load: load, bodies: bodies, next: function(){ tried = (tried + 1) % TRY.length; }, live: function(){ tried = 0; } };
})();
/* The block world on /home-draft-1: the campus as cubes, drawn with plain WebGL2. The data is public/home/campus.json?v=b37cdab2ce,
   made by build/blockworld.py from the team's campus map. At rest it draws the weather at about 25 frames a second,
   and not at all when the page is hidden or the visitor asks for less motion. */
var WORLD = (function(){
'use strict';
var soft = false;   // while the light glides under a finger, a phone draws fewer pixels
var gl, cv, cam = { x: 399, z: 140, d: 330, yaw: .42, pitch: .74, h: 1.5 }, off = { x: 0, y: 0 }, W = 1, H = 1, dpr = 1, D = null, ready = false;
var prog, U = {}, vao, count = 0, cube, texH, texS, H0, HT, HR, M0, H2, M2, kinds = [], EX = {}, light = null, glow = -1, dirty = false, raf = 0, last = 0;
var room = null, inner = {}, sheets = [0, 0], outside = null, fly = null, run = null, guide = null, resting = false, me = { x: 0, z: 0, a: 0, step: 0, on: false }, coins = [], onframe = function(){}, calm = false;
var held = false, lean = false,   // lean: native screens move over the campus (the Android app), so it leaves the graphics chip room
   tick = 0, wx = { cloud: 0, rain: 0, fog: 0, wind: [0, 0], gust: 0, storm: false }, blow = [0, 0], blown = [0, 0], drift = [0, 0], flash = 0, nextFlash = 0, pace = 40, slow = 0, timer = 0, skyP, rainP, landP, signP, milkP, board = {}, bare, rings = [], around = null, lens, fast = true;
var SKYF = 'uniform vec3 uS1,uS2,uHalo,uSd;uniform float uCl;' +
'vec3 base(vec3 d){float e=clamp(d.y,0.,1.);vec3 c=mix(uS2,uS1,pow(min(1.,e*2.1),.62));float a=max(dot(normalize(d.xz+1e-5),normalize(uSd.xz+1e-5)),0.);return c+uHalo*(pow(a,5.)*exp(-e*4.5)*.42+pow(max(dot(d,uSd),0.),60.)*.32);}' +
'float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}' +
'float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}' +
'float cl(vec2 p){return ns(p*.16)*.6+ns(p*.4+7.)*.28+ns(p+3.)*.12;}';
var QV = '#version 300 es\nout vec2 v;void main(){v=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(v,0,1);}';
// The sky: gradient and glow, pixel stars, sun and moon (its lit side faces the sun), and flat block clouds blown by the wind.
var QS = '#version 300 es\nprecision highp float;in vec2 v;out vec4 o;' + SKYF + 'uniform vec3 uF,uR,uU,uMd,uSunC,uAmb;uniform vec2 uFx,uOff,uDrift;uniform float uDrop,uNight,uTime,uFog,uRain,uBow;uniform mat3 uEq;' +
'float fb(vec2 p){return ns(p)*.5+ns(p*2.1+3.)*.27+ns(p*4.3+9.)*.15+ns(p*9.1+1.)*.08;}float cf(vec2 p){return cl(p)+(ns(p*1.3+2.)-.5)*.13+(ns(p*3.1+5.)-.5)*.075+(ns(p*7.3)-.5)*.035;}' +
'void main(){float gl=0.;vec2 q=(v-uOff)/uFx;vec3 r=uF+uR*q.x+uU*q.y;float h=length(r.xz),s=r.y/h+uDrop;vec3 d=normalize(vec3(r.xz/h,max(s,0.)).xzy);vec3 c=base(d);float clear=(1.-uFog)*(1.-uCl*.55);' +
'if(s>0.){vec3 eq=d*uEq,a=abs(eq);vec2 g=a.x>a.y&&a.x>a.z?eq.yz/eq.x+vec2(3.*sign(eq.x),0.):a.y>a.z?eq.xz/eq.y+vec2(9.*sign(eq.y),0.):eq.xy/eq.z+vec2(15.*sign(eq.z),0.);float st=hs(floor(g*330.)+11.);if(st>.9925)c+=vec3(.8,.85,1.)*uNight*clear*(.07+.2*fract(st*4700.))*smoothstep(.0,.12,d.y);' +
'vec3 e1=normalize(cross(vec3(0,1,0),uMd)),e2=cross(uMd,e1);\n#ifdef HI\n' +
// The moon as it looks from here: the real phase, smooth, with its dark seas, and the unlit part just visible by earthlight.
'vec2 mq=vec2(dot(d,e1),dot(d,e2))/.034;float m2=dot(mq,mq);if(dot(d,uMd)>.9&&uMd.y>-.03){float ml=clamp(.5-.5*dot(uMd,uSd),0.,1.);c+=vec3(.55,.62,.8)*exp(-sqrt(m2)*.9)*.16*ml*uNight*clear;if(m2<1.){vec3 N=e1*mq.x+e2*mq.y-uMd*sqrt(1.-m2);float li=smoothstep(-.04,.2,dot(N,uSd));vec2 g=mq*2.1+vec2(3.7,8.2);float sea=smoothstep(.44,.66,fb(g*.75))*.42,cr=fb(g*3.2)*.3;' +
'vec3 mc=vec3(1.,.97,.9)*(.98-sea-cr*.5+.12)*(.82+.18*sqrt(1.-m2));float e=smoothstep(1.,.9,m2);c=mix(c,mix(c+vec3(.025,.03,.045)*uNight,mc,li*(.3+.7*uNight)*clear),e);gl=max(gl,li*.22*uNight*clear*e);}}' +
// The sun: a small, dazzling disc, redder and dimmer at the edge and near the horizon, with the glare the air gives it.
'float sa=acos(clamp(dot(d,uSd),-1.,1.)),su=smoothstep(-.03,.02,uSd.y)*clear*(1.-uRain*.8);vec3 sc=mix(vec3(1.,.42,.14),vec3(1.,.96,.86),smoothstep(-.02,.32,uSd.y));c+=sc*su*(exp(-sa*5.)*.2+exp(-sa*22.)*.42);float sd=smoothstep(.0205,.0185,sa);c=mix(c,max(c,sc*(1.35-.2*sa/.02)),sd*su);gl=max(gl,sd*su);' +
// Clouds: soft heaps that are bright toward the sun, grey underneath and rimmed with light when it is behind them.
'vec2 cp=d.xz/(d.y+.09)*9.+uDrift;float ct=.74-uCl*.52,cn=cf(cp);float cd=smoothstep(ct-.03,ct+.17,cn);if(cd>0.){vec2 ld=normalize(uSd.xz+1e-5)*(1.2-uSd.y*.7);float th=0.;for(int i=1;i<=4;i++)th+=max(0.,cf(cp+ld*float(i)*.75)-ct+.03);float lt=exp(-th*(2.6+uRain*2.5)),pd=1.-exp(-cd*5.),fw=pow(max(dot(d,uSd),0.),10.);' +
' vec3 lc=mix(vec3(1.),uSunC*1.35+.12,.75)*(1.-uNight*.82)+uSunC*uNight*.35,sh=mix(mix(uS1,uS2,.6)*.86,vec3(.74,.78,.85),.5*(1.-uNight)*smoothstep(.1,.5,uSd.y))*(1.-uRain*.22);vec3 cc=mix(sh,max(lc,sh),lt*pd*.85+.08)+uSunC*fw*(1.-cd)*1.1*su;c=mix(c,cc,cd*.94*smoothstep(0.,.1,d.y));gl*=1.-cd*.92;}' +
'float k;vec2 mp;' +
'\n#else\n' +
'vec2 mp=(floor(vec2(dot(d,e1),dot(d,e2))/.0065)+.5)*.0065/.046;if(dot(d,uMd)>.9&&dot(mp,mp)<1.&&uMd.y>-.03){vec3 N=e1*mp.x+e2*mp.y-uMd*sqrt(1.-dot(mp,mp));float li=smoothstep(-.05,.12,dot(N,uSd));c=mix(c,vec3(1.,.97,.86)*(.86+.14*hs(floor(mp*3.))),li*(.25+.75*uNight)*clear);}' +
'e1=normalize(cross(vec3(0,1,0),uSd));e2=cross(uSd,e1);mp=(floor(vec2(dot(d,e1),dot(d,e2))/.0065)+.5)*.0065/.04;float k=dot(mp,mp);if(dot(d,uSd)>.8&&uSd.y>-.06){c+=vec3(1.,.7,.35)*.2*exp(-k*.12)*clear;if(k<1.)c=mix(c,mix(vec3(1.,.9,.6),vec3(1.,.98,.86),smoothstep(0.,.25,uSd.y)),clear*(1.-uRain*.6));}' +
'\n#endif\n' +
'float bw=(acos(clamp(dot(d,-uSd),-1.,1.))-.7)/.055;if(uBow>0.&&bw>0.&&bw<1.)c=mix(c,clamp(abs(mod((1.-bw)*4.8+vec3(0,4,2),6.)-3.)-1.,0.,1.),uBow*.45);' +
'\n#ifndef HI\n' +
'vec2 p=floor(d.xz/(d.y+.075)*9.+uDrift);float n=cl(p),t=.74-uCl*.52;if(n>t){float den=smoothstep(t,t+.06,n),sh=smoothstep(-.05,.1,cl(p+normalize(uSd.xz+1e-5)*2.)-n+.02);vec3 cc=mix(uS2*1.02+uSunC*.32+.05,uS1*.45+uS2*.42,clamp(sh*.45+uCl*.25+uRain*.35,0.,.95));c=mix(c,cc,den*.93*smoothstep(.0,.07,d.y));}' +
'\n#endif\n}' +
'o=vec4(mix(c,uS2,uFog*.9),1.-gl*(1.-uFog));}';
// Haze shared by the campus and the land round it. Distances are in views (uD), so zooming in clears the air as it does for real.
var HAZE = 'uniform float uD,uFog,uRain;float haze(vec3 V,vec3 w,vec2 dr){float l=length(V),s=l/uD;float f=(.014+uFog*1.5+uRain*(.05+.12*ns(w.xz*.02+dr*2.)))*pow(max(s-.45,0.),1.4)*(uFog>0.?.75+.5*ns(w.xz*.03+dr*.6)*1.4:1.)*(1.1-.4*clamp(w.y/12.,0.,1.));return clamp(1.-exp(-f-4.*pow(l/11000.,4.)),0.,1.);}';
// The land round the campus, from build/surroundings.py: k is the cover (trees, scrub, grass, fields, buildings, bare, water).
var LV = '#version 300 es\nprecision highp float;layout(location=0) in vec3 p;layout(location=1) in uvec2 k;uniform mat4 uVP;uniform vec2 uOff;out vec3 w;flat out int n;flat out int m;void main(){w=vec3(p.x,p.y*.5-.06,p.z);n=int(k.x);m=int(k.y);gl_Position=uVP*vec4(w,1);gl_Position.xy+=uOff*gl_Position.w;}';
var LF = '#version 300 es\nprecision highp float;in vec3 w;flat in int n;flat in int m;out vec4 o;' + SKYF + HAZE + 'uniform vec3 uSun,uSunC,uAmb,uEye;uniform float uNight,uTime;uniform vec2 uDrift;' +
'void main(){vec3 N=n==0?vec3(0,1,0):n==1?vec3(1,0,0):n==2?vec3(-1,0,0):n==3?vec3(0,0,1):vec3(0,0,-1);vec2 q=w.xz-N.xz*.05;float fine=clamp(1.4-length(fwidth(w.xz))*.35,0.,1.),mid=clamp(1.3-length(fwidth(w.xz))*.03,0.,1.);vec3 col;float em=0.;' +
'float r=hs(floor(q*2.))-.5,b=hs(floor(q/4.)+3.);vec2 g=q+10.*vec2(ns(q*.011),ns(q*.011+9.));vec2 fd=floor(g/vec2(52.,37.));float f=hs(fd+2.);' +
'if(m==0)col=mix(vec3(.13,.23,.09),vec3(.24,.35,.14),b*mid*.7+.3*ns(q*.09)+.2*(1.-mid));else if(m==1)col=mix(vec3(.43,.43,.25),vec3(.32,.37,.19),b*.5+.5*ns(q*.07));else if(m==2)col=mix(vec3(.38,.44,.21),vec3(.55,.52,.32),ns(q*.05)*.7+ns(q*.31)*.3);' +
'else if(m==3){vec2 c0=floor(g/66.),u=g-c0*66.;float s1=hs(c0+5.);if(s1>.5)u=u.yx;vec2 cut=vec2(s1*7.3-floor(s1*7.3)>.45?2.:1.,floor(2.+hs(c0+8.)*4.)),part=floor(u/66.*cut),e=fract(u/66.*cut)*66./cut;f=hs(c0*7.+part*vec2(3.,1.7)+2.);float f2=hs(c0*5.+part+11.);' +
'col=f<.5?mix(vec3(.31,.41,.18),vec3(.42,.5,.24),f2):f<.72?mix(vec3(.4,.45,.22),vec3(.5,.52,.29),f2):f<.78?vec3(.6,.57,.25):f<.9?mix(vec3(.5,.42,.29),vec3(.58,.5,.36),f2):vec3(.6,.54,.37);float ed=min(min(e.x,66./cut.x-e.x),min(e.y,66./cut.y-e.y));vec2 un=ns(q*.031)*vec2(.2,.1)+ns(q*.13)*vec2(.12,0.);' +
'col*=.86+un.x;col.r*=.97+un.y;col=mix(vec3(.45,.49,.27)*(.9+.2*ns(q*.004)),col,.25+.75*mid);col*=1.-.08*step(.5,fract(e.y*.5))*fine;col=mix(col,vec3(.47,.45,.29),(1.-smoothstep(.35,.9+2.*(1.-fine),ed))*.6*mid);}' +
'else if(m==4){col=b<.45?vec3(.86,.83,.77):b<.62?vec3(.78,.62,.5):b<.8?vec3(.72,.73,.74):vec3(.9,.78,.62);if(n>0){float wn=step(.35,fract(w.y))*step(.4,fract((q.x+q.y)*.8));col=mix(col,vec3(.3,.36,.44),wn*.7*fine);em=wn*fine*step(.45,hs(floor((q.x+q.y)*.8+w.y*vec2(7,3))))*uNight;}em=max(em,(1.-fine)*step(.86,hs(floor(q/3.)))*uNight*.9);}' +
'else if(m==5)col=mix(vec3(.72,.64,.5),vec3(.62,.55,.42),ns(q*.06));else col=vec3(.24,.37,.4);' +
'col*=1.+r*.12*fine;float lit=1.;if(uCl>.12&&uCl<.93)lit=1.-.6*smoothstep(.62-uCl*.3,.72-uCl*.3,cl(floor(w.xz/2.)*.16+uDrift*.5));col*=1.-.24*uRain;vec3 L=uAmb*(n==0?1.:n<3?.8:.9)+uSunC*max(dot(N,uSun),0.)*lit;' +
'vec3 V=w-uEye;vec3 hz=base(normalize(vec3(V.x,0.,V.z)));vec3 c=mix(col*L,vec3(1.,.8,.45),em);if(m==6){vec3 R=reflect(normalize(V),vec3(0,1,0));c=mix(c,base(R),.72)+uSunC*pow(max(dot(normalize(R+.02*vec3(ns(q*.7+uTime)-.5,0.,ns(q*.7-uTime)-.5)),uSd),0.),90.)*1.2;}o=vec4(mix(c,hz,haze(V,w,uDrift)),1);}';
// Rain: real drops in the air in front of the camera. Each keeps its place in the world while it falls, so near ones pass fast and far
// ones hang back, and the wind leans them all the same way.
var RV = '#version 300 es\nprecision highp float;uniform mat4 uVP,uVQ;uniform vec2 uOff,uPx,uWind;uniform vec3 uC;uniform float uTime,uRain;uniform highp sampler2D uGb;out vec2 v;out float a;float h(float n){return fract(sin(n*12.9898)*43758.5453);}' +
'void main(){float i=float(gl_InstanceID);vec3 B=vec3(76.,58.,76.);vec3 s=vec3(h(i+.1),h(i+.37),h(i+.71));float z=h(i+.93);vec3 d=vec3(uWind.x*26.+(z-.5)*1.5,-46.-14.*z,uWind.y*26.+(s.x-.5)*1.5);vec3 p=uC+mod(s*B+d*uTime-uC,B)-B*.5;' +
'float ln=.032+.02*z;vec4 A=uVP*vec4(p,1),E=uVP*vec4(p+d*ln,1);vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);ivec2 rc=ivec2(floor(p.xz*2.)),rs=textureSize(uGb,0);bool cov=rc.x>=0&&rc.y>=0&&rc.x<rs.x&&rc.y<rs.y&&texelFetch(uGb,rc,0).a*31.875>p.y;if(cov||A.w<3.||E.w<3.){gl_Position=vec4(2,2,2,1);return;}vec2 P=A.xy/A.w,Q=E.xy/E.w,t=(Q-P)*uPx;float L=max(length(t),.001);vec2 nn=vec2(-t.y,t.x)/L;' +
'float wd=clamp(46./A.w,.9,2.6);vec2 S=mix(P,Q,q.y)+nn*(q.x-.5)*2.*wd/uPx*1.6;v=vec2(q.x*2.-1.,q.y);a=smoothstep(3.,12.,A.w)*(1.-smoothstep(46.,74.,A.w))*(.35+.65*z)*min(1.,L/6.);vec4 Z=uVQ*vec4(p,1);gl_Position=vec4(S+uOff,clamp(Z.z/Z.w,-1.,1.),1);}';
var RF = '#version 300 es\nprecision highp float;in vec2 v;in float a;out vec4 o;uniform vec3 uS1,uS2;uniform float uNight,uRain;void main(){float e=(1.-v.x*v.x)*smoothstep(0.,.55,v.y)*(1.-smoothstep(.86,1.,v.y));o=vec4(mix(uS1*.4+uS2*.6,vec3(.93,.97,1.),.62-.3*uNight),1.)*e*a*(.2+.22*uRain)*(1.-.35*uNight);}';
// Two places lie far lower than the roads about them, so deep that crossing one is almost a trek (Yatharth): the field north of Brahmaputra, whose edge
// they drew and which falls away right at the side of Brahmaputra's road (e: the bank breaks off sharply at the top), and the rose garden. The land is worked out as if it were level, and the hollows are only pressed in when it is drawn, so shadows, light and
// walking need not know of them. d is how deep, in blocks of 3 m, and a guess; b is how wide the bank is, r how rough the bottom: both are flat for the most part, the garden's for events, the field's as if made ready to build on.
var DIPS = [{ p: [[207.83,179.67],[207.83,187.50],[209.00,190.67],[209.00,193.83],[207.83,198.50],[206.67,204.00],[222.67,204.83],[224.25,203.00],[234.08,186.67],[234.83,185.60],[236.17,184.80],[237.58,184.67],[239.83,185.67],[254.17,194.33],[256.83,192.33],[262.83,178.67],[261.50,175.83],[256.17,175.17],[249.67,176.67],[242.00,178.67],[219.83,177.50]], d: 1.55, b: 1.8, r: .03, e: 1 },
  { p: [[348.33,182.17],[366.67,182.00],[387.33,182.00],[388.17,184.17],[389.00,188.67],[393.33,194.33],[396.83,198.33],[397.17,204.67],[364.00,205.67],[360.33,200.67],[358.33,197.33],[348.33,197.33]], d: 1.3, b: 2.6, r: 0 }];
DIPS.forEach(function(D){ D.lo = [0, 1].map(function(i){ return Math.min.apply(0, D.p.map(function(q){ return q[i]; })); }); D.hi = [0, 1].map(function(i){ return Math.max.apply(0, D.p.map(function(q){ return q[i]; })); }); });
function dip(x, z){
  for(var k = 0; k < DIPS.length; k++){
    var D = DIPS[k]; if(x <= D.lo[0] || z <= D.lo[1] || x >= D.hi[0] || z >= D.hi[1]) continue;
    for(var i = 0, n = D.p.length, d = 1e9, on = false; i < n; i++){ var a = D.p[i], b = D.p[(i + 1) % n], ex = b[0] - a[0], ez = b[1] - a[1], wx = x - a[0], wz = z - a[1], t = Math.max(0, Math.min(1, (wx * ex + wz * ez) / (ex * ex + ez * ez)));
      d = Math.min(d, Math.hypot(wx - ex * t, wz - ez * t)); if((a[1] > z) !== (b[1] > z) && x < ex * (z - a[1]) / ez + a[0]) on = !on; }
    var s = on ? Math.min(1, d / D.b) : 0; return D.d * s * (D.e ? 2 - s : s * (3 - 2 * s)) * (1 - D.r + D.r * Math.sin(x * .83 + z * .41) * Math.sin(z * .97 - x * .29));
  }
  return 0;
}
var DIPG = (function(){ var f = function(v){ return v.toFixed(2); }, v2 = function(q){ return 'vec2(' + f(q[0]) + ',' + f(q[1]) + ')'; };
  return DIPS.map(function(D, k){ var n = D.p.length; return 'const vec2 DP' + k + '[' + n + ']=vec2[' + n + '](' + D.p.map(v2).join(',') + ');'; }).join('') + 'float dip(vec2 p){' + DIPS.map(function(D, k){ var n = D.p.length, P = 'DP' + k;
    return 'if(all(greaterThan(p,' + v2(D.lo) + '))&&all(lessThan(p,' + v2(D.hi) + '))){float d=1e9;bool on=false;for(int i=0;i<' + n + ';i++){vec2 a=' + P + '[i],b=' + P + '[(i+1)%' + n + '],e=b-a,w=p-a,g=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(g,g));if((a.y>p.y)!=(b.y>p.y)&&p.x<e.x*w.y/e.y+a.x)on=!on;}return on?' + f(D.d) + (D.e ? '*(1.-pow(1.-min(1.,sqrt(d)/' + f(D.b) + '),2.))*(' : '*smoothstep(0.,' + f(D.b) + ',sqrt(d))*(') + f(1 - D.r) + '+' + f(D.r) + '*sin(p.x*.83+p.y*.41)*sin(p.y*.97-p.x*.29)):0.;}'; }).join('') + 'return 0.;}'; })();
var VS = '#version 300 es\nprecision highp float;layout(location=0) in vec3 p;layout(location=1) in uvec2 k;invariant gl_Position;\n#ifdef HI\nuniform int uMir;\n#endif\nuniform mat4 uVP,uM;uniform int uMat;uniform vec2 uOff,uWind,uBlow;uniform float uTime;out vec3 w;flat out vec3 vn;flat out int mm;flat out int tr0;out vec2 fq;int m;' +
DIPG + 'const vec3 N[8]=vec3[8](vec3(0,1,0),vec3(1,0,0),vec3(-1,0,0),vec3(0,0,1),vec3(0,0,-1),vec3(0,-1,0),vec3(0),vec3(0));' +
'void main(){vec4 q=uM*vec4((p+vec3(22000.,0.,22000.))*.015625,1);w=q.xyz;uint kx=k.x&7u;tr0=int(k.x>>3);vn=kx==6u?vec3(0):kx==7u?vec3(9):normalize(mat3(uM)*N[kx]);m=uMat<0?int(k.y):uMat;mm=m;{int id=gl_VertexID&3;fq=vec2(id==1||id==2?1.:0.,id>=2?1.:0.);}if(m>=8&&m<15){float a=length(uWind),L=min(.4,.008*a+.001*a*a);vec2 dr=uWind/max(a,.01),g=q.xz-uBlow;float ph=q.x*.1+q.z*.07;q.xz+=(dr*(.5+.32*sin(dot(g,dr)*.09)+.22*sin(uTime*1.7+ph))+vec2(dr.y,-dr.x)*.3*sin(uTime*2.3+ph*1.3))*L*q.y;}\n#ifndef LEVEL\nfloat dp=dip(q.xz);q.y-=dp;\n#endif\ngl_Position=uVP*q;gl_Position.xy+=uOff*gl_Position.w;\n#ifdef HI\nif(uMir>0&&kx==0u&&q.y<.3)gl_Position=vec4(2.,2.,2.,1.);\n#endif\n}';
// The ground. uGa says, softly from cell to cell, how paved, how much road, how dry and how overgrown a place is, so edges curve instead of
// stepping; uGb which paving it is, how far off the middle of the road, which way the road runs, and how high the roof above it is.
var NAT = 'vec3 tn(float t){return t<.36?mix(vec3(.34,.435,.19),vec3(.44,.495,.25),smoothstep(.02,.34,t)):t<.6?mix(vec3(.44,.495,.25),vec3(.63,.585,.38),smoothstep(.34,.6,t)):t<.8?mix(vec3(.63,.585,.38),vec3(.615,.515,.39),smoothstep(.6,.76,t)):mix(vec3(.615,.515,.39),vec3(.8,.7,.5),smoothstep(.8,1.,t));}vec3 nat(vec2 p,float t,float wd){float n1=ns(p*.7+3.),n2=ns(p*2.3);vec3 c=tn(t+(n1-.5)*.15+(n2-.5)*.12);' +
' if(wd>.02)c=mix(c,mix(vec3(.24,.3,.13),vec3(.5,.43,.27),smoothstep(.3,.7,ns(p*.62+1.7))),wd*.72);return c*(.9+.12*ns(p*.5+20.)+.1*n2);}';
var PAVE = 'float ln1(float x,float w,float f){return 1.-smoothstep(w,w+f*1.2,abs(x));}' +
// a road: slabs of concrete poured in bays, worn darker where wheels run, dusty at the sides, cracked and patched here and there; the highway is tarmac
'vec3 road(vec2 p,float ac,vec2 dir,float ph,bool dash,bool hw,float edge,out float line){float al=dot(p,dir)+ph,f=max(length(fwidth(p)),.0004),nr=clamp(1.4-f*7.,0.,1.),b1=ns(p*.23+4.),b2=ns(p*1.1),b3=ns(p*3.7);line=0.;vec3 c;if(hw){c=vec3(.385,.38,.385)*(.86+.2*b1+.1*b2);float z=min(abs(al-0.),9.);' +
'  float wt=ln1(ac,.022,f)*step(.42,fract(al*.33))+ln1(abs(ac)-1.66,.02,f);line=wt*(.62+.3*b3);c=mix(c,vec3(.55,.5,.42),smoothstep(.3,.75,b2)*.5*smoothstep(1.55,1.95,abs(ac)));}' +
' else{float bay=floor(al/1.5),sd=step(0.,ac),h=h1(vec3(bay,sd,floor(dir.x*9.)+3.));if(dash)line=ln1(ac-.03,.02,f)*step(abs(fract(al/3.+.5)-.5),.16)*(.55+.4*b3);c=vec3(.715,.68,.61)*(.94+.08*h)*(.92+.09*b1+.06*b2);float jn=max(ln1(ac,.009,f),ln1((fract(al/1.5)-.5)*1.5-.75+step(fract(al/1.5),.5)*1.5,.009,f));c*=1.-.32*jn*clamp(1.3-f*9.,.25,1.);' +
'  float wh=1.-smoothstep(.05,.16,abs(abs(abs(ac)-.42)-.17));c*=1.-.075*wh*(.5+b1);if(h>.955)c*=.84;float ck=abs(ns(p*.9+bay*3.7)-.5);c*=1.-.26*step(.9,h)*(1.-smoothstep(.002,.006+f*.3,ck))*smoothstep(.5,.62,b2)*nr;' +
'  float st=smoothstep(.7,.85,ns(p*vec2(1.3,1.1)+40.));c*=1.-.1*st;}' +
' c=mix(c,vec3(.64,.56,.44),(1.-smoothstep(0.,.17,edge))*(.12+.5*b2));return nr>0.?c*(1.+(h1(vec3(floor(p*26.),2.))-.5)*.06*nr):c;}' +
// kind 50, the cycle sheds' sides: level metal bars painted cream, a little rust, open between (Yatharth's pictures)
// the lanes between the departments: I-shaped blocks of 20 cm that lock into one another, standing and lying by turns; the red ones step down in slanting lines, every fourth in a row (campus tour of 2025)
'vec3 iblock(vec2 p,float red){float f=max(length(fwidth(p)),.0004)*15.,nr=clamp(1.5-f*1.7,0.,1.),nj=clamp(1.3-f*2.6,0.,1.);vec2 g=p*15.,c=floor(g),t=fract(g);float s=mod(c.x+c.y,2.)<.5?.15:-.15;vec2 q=s*(smoothstep(.1,.3,min(t.yx,1.-t.yx))*2.-1.)*vec2(1.,-1.);' +
' vec2 lo=t+q,hi=1.+q-t;float e=min(min(lo.x,lo.y),min(hi.x,hi.y));if(lo.x<0.)c.x-=1.;else if(hi.x<0.)c.x+=1.;else if(lo.y<0.)c.y-=1.;else if(hi.y<0.)c.y+=1.;float h=h1(vec3(c,5.)),r=1.-step(.5,mod(c.x+c.y*1.+400.,4.));' +
' if(red>=0.)r=red;float w=smoothstep(.3,.75,ns(p*.55+3.));vec3 G=vec3(.62,.61,.555),R=mix(vec3(.70,.335,.285),vec3(.70,.47,.42),w*.7),k=mix(mix(G,R,red<0.?.27:red),mix(G,R,r)*(.88+.24*h),nr);k*=1.-.42*nj*(1.-smoothstep(.02,.05+f*.35,abs(e)));k=mix(k,vec3(.42,.45,.28),nj*.5*smoothstep(.66,.8,ns(p*1.9+30.)));return k*(.9+.12*ns(p*.31+8.)+.08*ns(p*1.4));}' +
// the striped walks: grey slabs, a line of cream bricks, a red band, another line, over and over, 4.4 m to a round (the same tour). u runs along the walk
'vec3 stripe(float u,float v,vec2 p){float f=max(length(fwidth(p)),.0004),nr=clamp(1.35-f*4.,0.,1.),nj=clamp(1.3-f*30.,0.,1.),b=fract(u/1.43)*1.43,n=floor(u/1.43);vec3 G=vec3(.66,.65,.605),R=vec3(.605,.415,.36),Y=vec3(.80,.75,.63),c;' +
' float cr=step(.46,b)*step(b,.5)+step(.63,b)*step(b,.67)+step(1.,b)*step(b,1.04)+step(1.39,b),rd=step(.5,b)*step(b,.63)+step(1.04,b)*step(b,1.39),h=h1(vec3(floor(v*(rd>.5?5.:2.6)+n*.5),n,floor(b*3.)));' +
' c=(cr>.5?Y:rd>.5?R:G)*(.93+.12*h);float jv=cr>.5?abs(fract(v*14.)-.5)/14.:abs(fract(v*(rd>.5?5.:2.6)+n*.5)-.5)/(rd>.5?5.:2.6);float edge=cr>.5?14.:rd>.5?5.:2.6;c*=1.-.3*nj*step(.5/edge-.006,jv);' +
' c=mix(vec3(.665,.585,.53),c,nr);return c*(.9+.12*ns(p*.31+8.)+.09*ns(p*1.4));}' +
// interlocking pavers: each brick its own shade, sand in the joints, some courses red
'vec3 brick(vec2 p,vec3 a,vec3 r2,float mixr){float f=max(length(fwidth(p)),.0004),nr=clamp(1.3-f*8.,0.,1.);vec2 g=p*vec2(7.5,15.);float row=floor(g.y);g.x+=mod(row,2.)*.5+.07*sin(g.y*3.14159);vec2 id=vec2(floor(g.x),row),fr=fract(g);float h=h1(vec3(id,5.));vec3 c=mix(a,r2,step(1.-mixr,h1(vec3(floor(id*.5),8.))));' +
' c*=mix(1.,.86+.26*h,nr);c*=1.-.24*nr*max(1.-smoothstep(.02,.02+f*5.,min(fr.x,1.-fr.x)*.5),1.-smoothstep(.04,.04+f*10.,min(fr.y,1.-fr.y)));return c*(.93+.09*ns(p*.31+8.)+.07*ns(p*1.4));}';
var FS = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n#ifdef HI\nprecision highp sampler2DShadow;uniform sampler2DShadow uSh;uniform sampler2D uMi;uniform mat4 uLV;uniform vec4 uLp;uniform vec2 uPx;uniform int uMir;\n#endif\nin vec3 w;flat in vec3 vn;flat in int mm;flat in int tr0;in vec2 fq;int m;out vec4 o;' +
'uniform vec4 uIn[8],uWm[6],uGl;uniform sampler2D uH,uS,uGa,uGb;uniform vec3 uSun,uSunC,uAmb;uniform sampler2D uL;uniform vec2 uTent;uniform int uGlow,uMat;uniform float uNight,uTime;uniform vec3 uEye;uniform vec2 uDrift;uniform float uRoom;uniform sampler2D uLm;uniform vec2 uHall;uniform vec4 uMs[2];uniform vec2 uSl[5];uniform vec4 uWho[16];uniform vec4 uKey;' + SKYF + HAZE +
'float h1(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}' +
'\n#ifdef HI\nfloat bmp(vec2 p){return ns(p)*.6+ns(p*2.3+5.)*.4;}\n#endif\n' +
'float ht(ivec2 c){ivec2 s=textureSize(uH,0);if(c.x<0||c.y<0||c.x>=s.x||c.y>=s.y)return 0.;return texelFetch(uH,c,0).r*255.;}' +
// SAB's front: square blocks that each lean out by their own amount, four rows to a floor. Beside the corner entrance they are red, grey, beige
// and white, and every one carries its letter of the genetic code: A on red, C on grey, U on beige, G on white.
'vec3 tl(float u,float y,float sd,vec3 W,vec3 E,vec3 R,float cl,float far){float g=floor(y/1.65),v=(y-g*1.65)/.4;if(v>=4.)return W*(.9-.12*far);float i=floor(u/.36),r=floor(v),a=h1(vec3(i,g*4.+r,sd)),b=h1(vec3(i,g,sd+5.)),t=h1(vec3(i,g*4.+r,sd+8.)),c=mod(i,15.);vec2 f=vec2(fract(u/.36),fract(v));' +
' vec3 col=W;int L=3;if(cl>.5){float k=b<.6?h1(vec3(i,g,sd+6.)):a;bool red=c==9.||(c==10.&&a<.45)||(g==1.&&(c==2.||c==5.||c==12.||(c==8.&&a<.5)))||a>.94;if(red){col=R;L=0;}else if(k<.3){col=vec3(.66,.68,.69);L=1;}else if(k<.52){col=E;L=2;}else if(k<.68)col=vec3(.82,.83,.84);}' +
' float d=.06+.2*t;vec3 base=col;col*=.9+.14*t+.05*f.y;if(f.y<d)col=W*.55;else if(f.x<.05+.1*a)col*=.74;if(cl>.5&&far>.35){ivec2 p=ivec2(floor((f-vec2(.38,d+.18))/.1));if(p.x>=0&&p.x<3&&p.y>=0&&p.y<5){int B=L==0?11245:L==1?29263:L==2?23407:29551;if((B>>(p.y*3+p.x)&1)==1)col=mix(col,L==0?vec3(1):base*(L==3?.72:1.32),far);}}' +
' return mix(base*.93,col,.2+.8*far);}' +
NAT + PAVE + 'const vec3 SL=vec3(.29,.3,.32);int ST=0;float carved(vec2 g){float a=ns(g),b=ns(g*2.3+9.);return smoothstep(.5,.58,a)*.65+smoothstep(.52,.6,b)*.35*(.4+.6*step(.5,a));}float roofAt(vec2 p){ivec2 c=ivec2(floor(p*2.)),s=textureSize(uGb,0);if(c.x<0||c.y<0||c.x>=s.x||c.y>=s.y)return 0.;return texelFetch(uGb,c,0).a*31.875;}'+DIPG+'void main(){m=mm;vec3 n=vn,gn=vn;if(uMat<0&&vn.y>.9&&vn.y<1.1&&w.y<.01&&dip(w.xz)>0.){vec2 c=w.xz;n=gn=normalize(vec3(dip(c+vec2(.2,0.))-dip(c-vec2(.2,0.)),.4,dip(c+vec2(0.,.2))-dip(c-vec2(0.,.2))));}bool sk=vn.x>5.;if(sk||dot(vn,vn)<.1){gn=normalize(cross(dFdx(w),dFdy(w)));if(dot(gn,w-uEye)>0.)gn=-gn;if(sk)n=abs(gn.y)>.5?vec3(0.,sign(gn.y),0.):abs(gn.x)>abs(gn.z)?vec3(sign(gn.x),0.,0.):vec3(0.,0.,sign(gn.z));}vec3 q=w-n*.02;ivec2 c=ivec2(floor(q.xz*2.));bool dyn=uMat>=0,slp=false;'+'\n#if PART==3\n'+'if(!sk&&!dyn&&m>=16&&n.y==0.&&uRoom<.5){vec3 g2=normalize(cross(dFdx(w),dFdy(w)));if(dot(g2,w-uEye)>0.)g2=-g2;if(dot(g2,n)<.985){slp=true;gn=g2;for(int i=1;i<8&&texelFetch(uH,clamp(c,ivec2(0),textureSize(uH,0)-1),0).r<=0.;i++)c=ivec2(floor((w-n*.25*float(i)).xz*2.));}}'+'\n#endif\n'+'vec3 px=floor(q*8.);float grain=clamp(1.3-length(fwidth(w*16.))*.62,0.,1.);float far=clamp(1.3-length(fwidth(w*8.))*.62,0.,1.);' +
'float r=far>0.?mix((h1(px)-.5)*far*.8,h1(floor(q*16.)+31.)-.5,grain*.65):0.,rb=h1(floor(q)+7.);vec3 col;float em=0.,gs=0.,pj=0.;vec3 nn=n;float ao=1.;bool lay=false;float soil=0.,gw0=0.,EDG=9.;' +
// The leaves are drawn twice: first (4) only where they are, with the gaps between them, then (2) the colour of the nearest ones, so no hidden leaf is ever coloured.
'\n#if PART==4\nif(tr0>0)for(int i=0;i<8;i++)if(uIn[i].w>0.&&tr0==int(uIn[i].z+.5)&&distance(w.xz,uIn[i].xy)<5.&&h1(vec3(floor(gl_FragCoord.xy),float(i)))<uIn[i].w)discard;if(!dyn&&length(fwidth(w))<.45){float hl=h1(floor(q*7.)+vec3(17.,5.,29.));vec3 X=dFdx(w),Y=dFdy(w);vec2 fa=dFdx(fq),fb=dFdy(fq);float D=fa.x*fb.y-fa.y*fb.x;if(abs(D)>1e-12){vec3 U=(X*fb.y-Y*fa.y)/D,Vv=(Y*fa.x-X*fb.x)/D;vec2 sz=vec2(length(U),length(Vv)),e=(.5-abs(fq-.5))*sz;float mn=min(sz.x,sz.y),r0=min(.3*mn,.3),h9=h1(floor(q*11.)+vec3(3.,8.,1.));vec2 k=max(r0-e,0.);if(length(k)>r0*(.86+.3*hl)||min(e.x,e.y)<min(.09,.12*mn)*(h9*2.2-.8)*far)discard;nn=normalize(n+(U/max(sz.x,.001)*(fq.x-.5)+Vv/max(sz.y,.001)*(fq.y-.5))*1.5);}if(hl>1.-.06*far)discard;}o=vec4(0.);return;\n#endif\n#if PART==1\n' +
'if(!dyn&&uRoom<.5&&n.y>.5&&(abs(w.y)<.004||m==1&&w.y<.07&&w.y>0.)&&!sk&&dot(vn,vn)>.1){vec2 sz=vec2(textureSize(uGa,0)),uv=w.xz*2./sz;vec4 G=texture(uGa,uv);vec4 T4=texelFetch(uGb,c,0);int cl=int(T4.r*255.+.5);float ph=0.;bool dash=false;if(cl>195&&cl<252){dash=cl>223;ph=float((cl-196)%28)*.2142857;cl=3;}bool red=cl==252;if(red)cl=4;float fw=max(length(fwidth(w.xz)),.0004);if(cl<255){lay=true;' +
' float t=G.b,wd=G.a;bool rd=cl==3;vec3 g0=G.r>.5+.9*fw&&cl!=255?vec3(0):nat(w.xz,t,wd);if(m>=16&&texelFetch(uL,ivec2(m-16,0),0).a*255.>10.5&&texelFetch(uL,ivec2(m-16,0),0).a*255.<11.5&&t<.99){float cr=clamp(1.4-fw*4.5,0.,1.);vec3 f0=t<.6?tn(t)*vec3(1.02,.98,1.05):mix(vec3(.5,.415,.33),vec3(.67,.575,.45),smoothstep(.72,.82,t));f0*=.93+.09*ns(w.xz*.22+7.)+.07*ns(w.xz*vec2(.9,5.));g0=mix(g0,f0,t<.6?.62:.94);g0*=1.-.09*cr*step(.5,fract(w.z*2.4+ns(w.xz*.6)*.35));}g0*=1.+(h1(vec3(floor(w.xz*18.),1.))-.5)*.3*clamp(1.3-fw*14.,0.,1.);' +
' float hd2=smoothstep(.5-.9*fw,.5+.9*fw,G.r);float dq=(G.r-.5)*1.3;EDG=dq;vec3 hc=g0;if(G.r>.5-.9*fw){float an=T4.b*3.14159265,ac=(texture(uGb,uv).g-.5)*8.;vec2 dir=vec2(cos(an),sin(an));if(rd||cl==254){float li;hc=road(w.xz,ac,dir,ph,dash,cl==254,max(0.,(G.g-.5)*1.3),li);hc=mix(hc,vec3(.93,.92,.88),li);}else if(red)hc=iblock(w.xz,-1.);else if(cl==4){hc=brick(w.xz,vec3(.685,.65,.6),vec3(.7,.5,.42),.16);}else if(cl==5)hc=brick(w.xz*.8,vec3(.72,.685,.63),vec3(.63,.6,.56),.4);else if(cl==2)hc=vec3(.86,.75,.54)*(.9+.2*ns(w.xz*2.));else lay=false;' +
'  if(lay&&!rd&&cl!=254)hc=mix(hc,vec3(.56,.47,.35),(1.-smoothstep(0.,.16,dq))*(.2+.55*ns(w.xz*2.1)));}if(lay){float e1=smoothstep(.3,.5,G.r);g0=mix(g0,vec3(.56,.48,.35)*(.85+.3*ns(w.xz*3.)),e1*(1.-hd2)*(.25+.6*ns(w.xz*1.3+5.)));' +
'   if(rd&&G.g>.375&&G.g<.5&&G.r-G.g<.12){float an=T4.b*3.14159265,al=dot(w.xz,vec2(cos(an),sin(an)))+ph;vec3 kb=mix(vec3(.15),vec3(.87,.86,.82),step(.5,fract(al*2.66667)))*(.78+.3*ns(w.xz*4.));kb=mix(kb,vec3(.52),clamp(fw*5.-.25,0.,1.));g0=mix(g0,kb,smoothstep(.385,.4,G.g));}' +
'   col=mix(g0,hc,hd2);soil=1.-hd2;m=hd2>.5?(cl<8?cl:3):0;if(cl==254)m=3;if(m==0&&t<.5&&wd<.4&&far>.3){float fl=h1(px+91.);if(fl>.995)col=mix(col,fl>.9992?vec3(.93,.9,.5):fl>.9975?vec3(.5,.36,.2):vec3(.64,.5,.27),far*.8);}}else{m=cl;if(hd2<.5){lay=true;col=g0;m=0;}}}}' +
'\n#endif\n#if PART==2\nif(false){}\n#else\n' +
'if(lay){}else if(m>=16){int k=m-16;vec4 K=texelFetch(uL,ivec2(k,0),0);vec3 A=texelFetch(uL,ivec2(k,2),0).rgb,B2=texelFetch(uL,ivec2(k,3),0).rgb,RF=texelFetch(uL,ivec2(k,1),0).rgb;int st=int(K.a*255.+.5);ST=st;col=K.rgb;float ys=texelFetch(uL,ivec2(k,1),0).a*4.,top=uRoom>.5?0.:ht(c)*ys;bool air=top<.5||sk;if(uRoom>.5)ys=1.;' +
' if(!dyn&&st==52){vec4 T4=texelFetch(uGb,c,0);int cl=int(T4.r*255.+.5);float ph=cl>195&&cl<252?float((cl-196)%28)*.2142857:0.,an=T4.b*3.14159265,al=(dot(w.xz,vec2(cos(an),sin(an)))+ph)*2.66667,fw=fwidth(al),st1=fract(al*2.);col=mix(vec3(.17,.165,.16),vec3(.83,.81,.75),step(.5,fract(al)));float wr=ns(w.xz*6.+w.y*9.);col=mix(col,vec3(.52,.5,.46),smoothstep(.55,.85,wr)*.75);col*=(.8+.3*ns(w.xz*3.))*(1.-.45*clamp(1.4-fw*3.,0.,1.)*(1.-smoothstep(.03,.07,min(st1,1.-st1))));col=mix(col,vec3(.5),clamp(fw*1.6-.4,0.,1.));}else if(!dyn&&st==39){float a1=h1(floor(q*15.)),a2=h1(floor(q*5.)+4.);col=mix(vec3(.2,.32,.11),vec3(.36,.47,.17),a1*.65+.35*ns(w.xz*.7))*(.84+.26*a2);col=mix(col,vec3(.5,.55,.22),step(.93,a1)*far*.6);if(n.y>.5)col*=1.18;else col*=mix(.6,1.,clamp(w.y*4.,0.,1.));}else if(dyn){}else if(st==23){col=K.rgb;em=max(uRoom,uNight);}else if(n.y>.5){col=RF;if(st==51)col=A=iblock(w.xz,.8*smoothstep(.33,.31,EDG));else if(st==42){vec2 g=w.xz,z2=g*vec2(7.,14.);z2.y+=abs(fract(z2.x*.5)-.5)*2.;vec2 id=vec2(floor(z2.x),floor(z2.y));float f3=max(length(fwidth(g)),.0004),nr=clamp(1.35-f3*7.,0.,1.),h=h1(vec3(id,4.)),rd=step(.5,fract((id.x+id.y*2.)*.25+step(.86,h)*.5));vec3 a1=mix(col,A,rd)*(.88+.24*h1(vec3(id,9.)));float jn=max(1.-smoothstep(.03,.03+f3*9.,min(fract(z2.x),1.-fract(z2.x))),1.-smoothstep(.05,.05+f3*17.,min(fract(z2.y),1.-fract(z2.y))));a1*=1.-.26*jn;float wv=.5+.5*sin((g.x+g.y)*5.);col=mix(mix(col,A,.47+.08*wv),a1,nr)*(.93+.1*ns(g*.4)+.06*ns(g*1.7));}else if(st>=25&&st<=28||st==33||st==34||st==47){vec2 g=w.xz;float sm=clamp(1.4-length(fwidth(g))*3.2,0.,1.),t=0.,av=.4;' +
'   if(st==25||st==27){col=A=iblock(g,-1.);}else if(st==28||st==47){col=A=st==28?stripe(g.y,g.x,g):stripe(g.x,g.y,g);}else if(st==26){float b=max(step(fract(g.x*.25),.12),step(fract(g.y*.25),.12));t=b;av=.23;col*=1.-.1*sm*max(step(fract(g.x),.06),step(fract(g.y),.06));}' +
'   else if(st==27){vec2 e=abs(fract(g*.8)-.5);t=step(e.x+e.y,.14);av=.05;col*=1.-.09*sm*max(step(fract(g.x*1.6),.08),step(fract(g.y*1.6),.08));}else if(st==47){float b=fract(g.x*1.3);t=step(b,.36);av=.36;col*=1.-.12*sm*max(step(abs(b-.68),.02),step(fract(g.y*1.3+.5*step(.68,b)),.035));}else if(st>=33){vec2 e=st==33?g.yx:g;float b=fract(e.x/.85);t=step(b,.14);av=.14;col*=1.-.13*sm*(1.-t)*max(step(fract(e.y*1.1+.5*step(.57,b)),.045),step(abs(b-.57),.022));t*=1.-.55*step(fract(e.y*5.),.14)-.4*step(abs(b-.07),.012);}else{t=step(.5,fract(g.y*1.));av=.5;}' +
'   col=mix(col,A,mix(av,t,sm)*(st==25?.85:1.));}if(st==8){vec2 d=w.xz-uTent;float rr=length(d),an=atan(d.y,d.x)*2.546+.5;float rib=abs(fract(an)-.5)*rr*.785/2.;float ring=abs(fract(rr/3.6)-.5);col=mix(col,A,step(rib,.07)*.85);col=mix(col,A,step(ring,.045)*step(3.,rr)*.7);}' +
'  else if(st==4&&!air){vec2 g=vec2(q.x*1.6,q.z*1.35),f=fract(g);float fw=max(length(fwidth(g)),.001),nr=clamp(1.5-fw*2.,0.,1.),on=step(.27,f.y)*step(.06,fract(q.x*.16+.1))*step(.16,h1(vec3(floor(q.x*.32),floor(q.z*.45),5.)));vec3 pv=vec3(.2,.225,.3)*(.9+.2*h1(vec3(floor(g),2.)));pv=mix(pv,vec3(.55,.58,.63),step(f.x,.05)*nr);col=mix(col,mix(vec3(.4,.4,.42),mix(col,pv,on),nr),1.);}else if(st==12){col*=.84+.2*step(.5,fract(q.x*2.));}else if(st==11){col*=.92+.1*step(.5,fract(q.z*.5));}' +
'  if(!air&&st!=1){vec2 f=fract(q.xz*2.);float tp=top/ys-.1;if((f.x<.25&&ht(c-ivec2(1,0))<tp)||(f.x>.75&&ht(c+ivec2(1,0))<tp)||(f.y<.25&&ht(c-ivec2(0,1))<tp)||(f.y>.75&&ht(c+ivec2(0,1))<tp))col=mix(K.rgb,vec3(1),.35);}col*=1.+r*.09;if(!air&&uRoom<.5){float s1=ns(w.xz*.42+3.),s2=ns(w.xz*1.6+9.);float lm=dot(col,vec3(.33)),gy=1.-smoothstep(.06,.2,max(max(col.r,col.g),col.b)-min(min(col.r,col.g),col.b));gy*=smoothstep(.55,.7,lm)*(st==5||st==1&&far<0.?0.:1.);col=mix(col,vec3(.735,.7,.64)*(.55+.55*lm),.62*gy);col*=.95+.06*s1+.06*s2;float gr=smoothstep(.42,.8,ns(w.xz*vec2(3.1,.7)+31.)*.35+s2*.25+ns(w.xz*.55+60.)*.4);col=mix(col,col*vec3(.7,.67,.62),gr*mix(.35,.6,gy));}}' +
'\n#if PART==3\n' +
' else if(n.y>-.5){float u=abs(n.x)>.5?q.z:q.x,y=q.y*ys,iu=floor(u),fu=u-iu,s=floor(y/2.),fs=y/2.-s,sd=n.x*3.+n.z*5.;vec3 gl=vec3(.24,.34,.44);bool win=false;float pane=iu;' +
'  if(st==0){win=fu>.28&&fu<.74&&fs>.38&&fs<.8;gl=A;}' +
'  else if(st==2){float b=floor(iu/3.),k3=iu-b*3.;if(k3<2.){pane=b;if(fs<.4)col=s<1.?K.rgb:K.rgb*.8;else if(fs<.9){win=true;gl=vec3(.3,.36,.42);if(u-b*3.>.95&&u-b*3.<1.08)win=false;}if(fs<.06)col*=.8;}else win=fu>.3&&fu<.7&&fs>.45&&fs<.78;}' +
// The department blocks, after a campus tour of 2025: four floors. Panels of grey stone in two courses to a floor, some dark, with single and wide windows in the
// department's colour; along the fronts of Mechanical and Electrical deep bays in heavy frames instead, wide and narrow in turn, with sheets of glass above.
'  else if(st==3){s=floor(y/1.5);fs=y/1.5-s;float pw=length(fwidth(vec2(u,y))),ln=clamp(1.3-pw*9.,0.,1.);bool fr=n.z<-.5&&(abs(w.z-147.83)<1.3&&u>384.&&u<400.3||abs(w.z-146.3)<1.3&&u>485.&&u<501.);vec3 lt=vec3(.79,.79,.77),dk=vec3(.35,.355,.375);if(s<.5)fs=fs<.28?0.:.08+(fs-.28)*1.27;' +
'   if(!fr){vec2 pi=vec2(floor(u*4.),floor(y/.75));float t=h1(vec3(pi,sd));col=t<.46?lt:t<.66?vec3(.71,.7,.66):t<.84?vec3(.63,.63,.61):dk;col*=1.-.32*ln*max(step(fract(u*4.),.05),step(fract(y/.75),.035));float kd=h1(vec3(iu,s,sd+9.)),hw=kd<.3?.13:kd<.62?.24:kd<.76?.42:0.,x=abs(fu-.5);float v=(fs-.22)/.64;if(hw>0.&&x<hw&&v>0.&&v<1.){float e=.035;if(x>hw-e||v<.05||v>.96||abs(v-.24)<.025||hw>.3&&abs(x-.02)<.02)col=A;else{win=true;gl=v<.24?vec3(.42,.52,.55):vec3(.2,.29,.33);pane=iu;}}}' +
'   else{float mu=u+.85*mod(s,2.),mi=floor(mu/1.9),x=mu-mi*1.9;vec3 stn=h1(vec3(mi,s,4.))<.24?dk:vec3(.8,.785,.74);col=stn*(1.-.28*ln*step(fract(u*3.3),.04));bool cw=s>1.5&&h1(vec3(floor(u/4.7),2.,7.))<.6;if(cw&&fs>.06&&(fs<.94||s<2.5)){float px2=fract(u*2.6);if(px2<.06||abs(fs-.3)<.018||abs(fs-.92)<.02)col=mix(A,vec3(.6,.62,.62),.45);else{win=true;gl=fs<.3?vec3(.4,.55,.58):vec3(.3,.45,.5);pane=floor(u*2.6);}}' +
'    else if(x>1.5){if(fs>.05&&fs<.96){float X=(x-1.5)/.4;if(X<.09||X>.91||fs<.09||fs>.92||abs(fs-.27)<.02||abs(fs-.4)<.02||abs(X-.5)<.03&&fs>.4)col=A;else{win=true;gl=fs<.27?vec3(.4,.55,.58):vec3(.24,.38,.42);pane=mi+.5;}}}' +
'    else if(x>.28&&x<1.22&&fs>.1&&fs<.86){col=vec3(.67,.63,.54)*(fs>.62?mix(.55,.86,(.86-fs)/.24):x<.34?.72:1.);float X=(x-.36)/.8;if(X>0.&&X<1.&&fs>.13&&fs<.62){if(X<.035||X>.965||fs<.16||fs>.595||abs(fs-.27)<.014||abs(fract(X*3.+.5)-.5)<.05)col=A;else{win=true;gl=fs<.27?vec3(.4,.55,.58):vec3(.22,.36,.4);pane=mi;}}}}' +
'   if(y>5.72){win=false;col=lt*(.9-.2*ln*step(fract(u*4.),.05));}if(y<.42&&!win){col=vec3(.17,.175,.19)*(1.+.25*h1(vec3(floor(u*2.4),floor(y*4.8),sd)));}}' +
'  else if(st==4){if(y<2.){col=A;win=mod(iu,3.)<1.&&fu>.2&&fu<.7&&y>.7&&y<1.6;gl=B2;if(y<.35)col=SL;}else{float su=u*2.,b=mod(iu,9.);col=K.rgb*(fract(su*.5)<.5?1.:.9);if(b<1.){float X=fu-.5,Y=fs-.5;col=min(abs(X-Y),abs(X+Y))<.1||abs(X)>.42?vec3(.95,.94,.9):B2*1.15;}else{win=fract(su)>.3&&fract(su)<.74&&fs>.16&&fs<.84&&h1(vec3(floor(su),s,sd))<.74;gl=B2;pane=floor(su);}if(fs<.06)col*=.84;}}' +
'  else if(st==5){if(fs>.26&&mod(u,4.)>.35){win=true;gl=A;pane=floor(u*.5);if(fract(u*.5)<.06)gl*=.6;}if(fs>.22&&fs<.27)col*=.8;}' +
'  else if(st==6){float b=mod(u,4.);if(y<.35||b<.45){}else if(y>top-1.5&&y<top-.12&&fract(u*2.)<.56)col=vec3(.97,.96,.93);else if(y>top-.55)col=A;else if(fs<.1)col=K.rgb*.93;else{float f=(b-.45)/1.183;if(fract(f)<.09||fract(f)>.96||fs<.17||abs(fs-.52)<.03||fs>.95)col=vec3(.94,.75,.17);else{win=true;gl=B2*.72;pane=floor(u);}}}' +
'  else if(st==7){if(y<2.)col=A;else if(mod(iu,5.)<1.)col=mix(A,K.rgb,.15);else if(mod(iu,5.)==3.&&fs<.3)col=B2;win=y>.3&&fu>.25&&fu<.75&&fs>.36&&fs<.8;gl=vec3(.33,.4,.47);}' +
'  else if(st==12)col*=.84+.2*step(.5,fract(u*2.));' +
'  else if(st==21){col=y<.42?SL:y>7.05?K.rgb*(fract(y*3.)<.1?.8:1.):tl(u,y-.45,sd,K.rgb,A,B2,1.,far);}' +
'  else if(st==50){float ru=ns(vec2((w.x+w.z)*5.,floor(w.y*27.)*3.1));col=mix(vec3(.80,.77,.69),vec3(.55,.36,.22),smoothstep(.62,.85,ru)*.8)*(.9+.14*ns(w.xz*7.+w.y));}else if(st==29){col=K.rgb*(.98+.04*step(.5,fract(u*.5)));if(y<.42)col=SL;else if(mod(iu,6.)<4.&&fu>.3&&fu<.62&&fs>.5&&fs<.72){win=true;gl=A;}}' +
'  else if(st==22){col*=(fract(u*4.)<.1?.84:1.)*(.95+.08*h1(vec3(floor(u*4.),1.,sd)));float g=fract(u/1.25)*1.25,v=y-.3;if(g>.14&&g<1.11&&v>0.&&v<.82){if(g<.25||g>1.||v<.11||v>.71)col=A;else{win=true;gl=B2;pane=floor(u/1.25);}}}' +
'  else if(st==24){float b=floor(u/1.2),f2=u-b*1.2;vec3 fr=s<1.?vec3(.16,.17,.19):s<2.?vec3(.24,.45,.7):vec3(.83,.66,.36);if(f2>.28&&f2<.92&&fs>.3&&fs<.86){if(fs>.8)col=vec3(.62,.62,.61);else if(f2<.35||f2>.85||fs<.36||abs(f2-.6)<.02)col=fr;else{win=true;gl=vec3(.25,.31,.38);pane=b;if(s<1.&&fract(u*8.)<.3){win=false;col=fr;}}}else if(fs<.05)col*=.88;}' +
'  else if(st>=13&&st<=15){float jo=max(step(fract(y*1.5),.09),step(fract(u*.5+.5*mod(floor(y*1.5),2.)),.04));col*=(1.-.2*jo*far)*(.96+.07*h1(vec3(floor(u*.5),floor(y*1.5),sd)));if(y<.7)col=SL*(.92+.14*h1(vec3(floor(u*2.),floor(y*3.),sd)));' +
'   bool lo=y>.78&&y<1.7&&mod(u,4.)>.6,hi=st==15&&y>2.9&&y<3.8&&mod(u,4.)>.6&&h1(vec3(floor(u*.25),5.,sd))>.2;if(st>13&&(lo||hi)){float g=mod(u,4.)-.6,v=lo?y-.78:y-2.9;if(fract(g/1.134)<.07||v<.08||v>.84)col=A;else{win=true;gl=B2;pane=floor(u);}}}' +
'  else if(st==16){bool ew=abs(n.x)>.5,side=q.z<(ew?198.8:199.5)&&n.z<.5;float x=mod(ew?208.2-u:u,10.),o=mod(s,2.),f=0.;bool W=false;if(ew&&u>211.)x=221.4-u<.8?2.05+(221.4-u):4.2+mod(220.6-u,3.6);' +   // Brahmaputra, from the user's photo: rooms, a tall glass strip, a wide dark panel, staggered rooms, then a plain bay between brown columns
'   if(side){col=K.rgb*.93;if(!ew&&mod(iu,2.)<1.&&fs>.36&&fs<.68&&((fu>.1&&fu<.32)||(fu>.42&&fu<.64))){win=true;gl=vec3(.27,.32,.38);pane=iu;}}' +   // round the north corner: plain, with small windows in pairs
'   else if(x<2.1){float b=floor(x/.525);W=(b==1.||b==2.)==(o<.5);f=fract(x/.525);pane=floor(u/.525);if(!W)col=A;}' +
'   else if(x<2.8){if(x>2.24&&x<2.66&&fs>.05){win=true;gl=vec3(.2,.29,.34);pane=floor(u/10.)+200.;if(abs(fs-.5)<.02||abs(x-2.45)<.012){win=false;col=vec3(.3,.33,.34);}}}' +
'   else if(x<4.2){col=mix(A,B2,.7);if(x>3.6&&x<3.94&&fs>.28&&fs<.68){win=true;gl=vec3(.27,.32,.38);pane=floor(u);if(abs(x-3.77)<.014){win=false;col=K.rgb;}}}' +
'   else if(x<7.8){float a=mod(x-4.2+o*.9,1.8);W=a<1.1;f=fract(a/.55);pane=floor(u/.55);if(!W)col=A;}' +
'   else col=x<8.||x>9.8||fs<.17?A:K.rgb*.97;' +
'   if(W){col=K.rgb*(f<.05||f>.95?.86:.97);if(f>.3&&f<.8&&fs>.26&&fs<.66){win=abs(f-.55)>.025;if(!win)col=vec3(.42,.38,.34);gl=vec3(.27,.32,.38);}}if(!side&&x<7.8&&fs<.08&&!(x>2.24&&x<2.66))col=K.rgb;}' +
// Raavi, after the tour of 2025: white concrete, blank walls between full-height fins, deep bays with a maroon window band, balconies with a yellow or green panel, and on every third stretch long open corridors.
'  else if(st==17){float g=floor(u/5.),q5=u-g*5.;vec3 mr=vec3(.40,.13,.12),sh=vec3(.5,.48,.45);bool fin=q5>1.5&&q5<1.68||q5>2.78&&q5<2.96||q5>3.82&&q5<4.06;col=K.rgb*(.965+.05*ns(vec2(u*1.7,y*.9)+g))*(1.-.1*smoothstep(.5,.75,ns(vec2(u*5.,y*.55)+7.)));' +
'   if(mod(g,3.)>1.5&&q5<2.9){if(fs>.36&&fs<.84){col=mix(vec3(.13,.13,.14),vec3(.3,.29,.28),(fs-.36)*1.4);float cx=floor(u*4.),ch=h1(vec3(cx,s,sd));if(ch>.8&&fs<.6)col=mix(vec3(.42,.27,.27),vec3(.32,.35,.42),step(.9,ch));}}' +
'   else if(fin)col=K.rgb*.93;else if(q5>1.68&&q5<2.78){if(fs>.1&&fs<.9){float X=(q5-1.68)/1.1;col=sh*(fs>.66?.7:1.);if(fs>.16&&fs<.5&&X>.05&&X<.95){if(X<.09||X>.91||fs<.19||fs>.47||abs(fract(X*4.)-.5)>.44||abs(fs-.34)<.012)col=mr;else{win=true;gl=vec3(.2,.17,.18);pane=u;}}}}' +
'   else if(q5>2.96&&q5<3.82){float X=(q5-2.96)/.86;float ch=h1(vec3(g,s,sd+2.));if(fs>.06&&fs<.92){col=sh*.95;if(fs>.4&&fs<.76&&(X>.12&&X<.44||X>.56&&X<.88))col=X<.16||X>.84||abs(X-.5)<.1||fs>.73?mr:vec3(.17,.15,.16);if(X>.3&&fs<.38)col=ch<.36?vec3(.88,.7,.3):ch<.62?vec3(.66,.78,.56):fs>.34||fract(fs*13.)<.3?vec3(.5,.49,.46):sh*.85;}}' +
'   else if(q5>4.06){float X=(q5-4.06)/.94;if(X>.28&&X<.7&&fs>.3&&fs<.8){if(X<.34||X>.64||fs<.34||fs>.76||abs(X-.49)<.015)col=mr;else{win=true;gl=vec3(.2,.21,.24);pane=g;}}}if(fs<.03&&!fin)col*=.9;}' +
'  else if(st==18){float t=y-.45,g=floor(t/1.65),b=mod(u,26.);bool op=b>6.&&y>4.;col=y<.42?SL:y>7.05||op?K.rgb*(!op&&fract(y*3.)<.1?.8:1.):tl(u,t,sd,K.rgb,A,B2,0.,far);' +
'   if(op&&y<7.05){float f=(y-4.)/1.5;f-=floor(f);win=f>.34&&f<.86&&mod(u,5.)>.6;gl=A;pane=floor(u);if(win&&abs(f-.4)<.03){win=false;col=vec3(.75,.79,.81);}if(f<.05)col*=.72;}' +
'   else if(y>.45&&y<7.05){float i=floor(u/.72),v=t-g*1.65;win=h1(vec3(i,g,sd+2.))<.16&&fract(u/.72)<.5&&v>.42&&v<1.6;gl=A;pane=i;}' +
'   if(y>7.72)col=fract(u*3.)<.3||y>7.92?vec3(.86,.85,.82):vec3(.33,.19,.18);}' +
'  else if(st==19){float b=mod(u,4.);if(y<.3)col*=.9;else if(b>.7&&b<3.6&&y>.7&&y<1.75){if(fract((b-.7)*1.03)<.1||y<.8||y>1.65)col=A;else{win=true;gl=B2;pane=iu;}}}' +
'  else if(st==20){if(fract(u*1.4)<.16||fract(y*1.1)<.14)col=A;}' +
'  else if(st==30){vec2 e=w.xz-uHall;nn=normalize(vec3(e.x,0.,e.y));float a=atan(e.x,e.y)*6.2,rw=floor(y*1.7);col*=(1.-.2*far*max(step(fract(y*1.7),.07),step(fract(a*.7+.5*mod(rw,2.)),.03)))*(.97+.05*h1(vec3(floor(a*.7+.5*mod(rw,2.)),rw,3.)));}' +
'  else if(st==32){float v=y-1.12,m3=mod(iu,3.);bool sab=n.x>.5||n.z<-.5;if(y<.1)col=SL;' +   // the Lecture Halls: smooth plaster below, ribbed grey sheeting above; toward SAB only a few narrow windows, in pairs
'   else if(v<0.){if(sab){if(mod(iu,6.)<1.&&fu>.2&&fu<.62&&y>.24&&y<1.02){if(fu<.25||fu>.57||y<.28||y>.98||abs(y-.74)<.016)col=A;else{win=true;gl=B2*.6;pane=iu;}}}else if(fu>.25&&fu<.75&&y>.24&&y<1.02){if(fu<.3||fu>.7||y<.28||y>.98||abs(y-.74)<.016)col=A;else{win=true;gl=B2;pane=iu;}}}' +
'   else if(v<.05)col*=.8;else{float f=fu<.5?fu-.12:fu-.55;col=mix(K.rgb,vec3(.7,.73,.78),.5)*(fract(y*11.)<.3?1.-.16*far:1.);if((!sab||(m3>.5&&m3<1.5))&&v>.3&&v<.9&&f>0.&&f<.33){if(f<.045||f>.285||v<.35||v>.85||abs(v-.52)<.022)col=vec3(.93,.94,.95);else{win=true;gl=B2;pane=iu*2.+step(.5,fu)+61.;}}else if(sab&&m3<.5&&fu<.07)col*=.7;}}' +
'  else if(st==31){vec4 M=uMs[A.r>.5?1:0];float dx=w.x-M.x,ax=abs(dx),fl=M.w,tp=fl+.1,v=-9.,bn=3.,e=ax-M.z;bool two=fl>2.5,fr=e<=0.;if(fr){if(n.z<-.5){v=(-e-.4)/2.;bn=two?2.:5.;}}else if(n.z<.5&&n.x*dx>-.1&&abs(e-w.z+M.y)<1.){nn=normalize(vec3(sign(dx),0.,-1.));v=((e+w.z-M.y)*.707-.4)/2.;if(dx<0.&&v<1.)v=-9.;}' +
'   float g=two?floor(y/1.5):0.,yy=two?y/1.5-g:y*.5,lo=two?.14:.26,hi=two?.84:.8,f=(fract(v)-.05)/.9;vec3 Y=vec3(.93,.68,.12);if(y<.1)col=SL;else if(y>tp-.2)col=vec3(.21,.21,.23);' +
'   else if(!two&&fr&&ax<1.65&&n.z<-.5){if(y<1.4){float c=fract(ax*1.5);if(c<.07||c>.93||y>1.32||abs(y-.95)<.03)col=Y;else{win=true;gl=vec3(.5,.56,.58);pane=floor(ax*1.5);}}}' +
'   else if(v>=0.&&v<bn&&f>0.&&f<1.&&yy>lo&&yy<hi){float c=fract(f*3.),h=(yy-lo)/(hi-lo);if(c<.05||c>.95||h<.05||h>.95||abs(h-.68)<.025||abs(h-.34)<.018)col=Y;else{win=true;gl=vec3(.17,.38,.58);pane=floor(v)*3.+floor(f*3.)+(fr?0.:40.);}}' +
'   else if(two&&!fr&&v>4.1&&v<4.7&&yy>.4&&yy<.62){float c=fract((v-4.1)*5.);if(c<.12||yy<.44||yy>.58)col=Y;else{win=true;gl=vec3(.17,.38,.58);pane=floor(v*5.);}}}' +
'  else if(st==35){vec2 e=w.xz-uSl[4];if(dot(e,e)<6.)nn=normalize(vec3(e.x,0.,e.y))*(dot(e,n.xz)<0.?-1.:1.);else{float bd=9.;int bi=0;vec2 bt=vec2(1,0);float bu=0.;for(int i=0;i<4;i++){vec2 a=uSl[i],t=uSl[(i+1)%4]-a;float L=length(t);t/=L;float ds=abs(dot(w.xz-a,vec2(t.y,-t.x)));if(ds<bd){bd=ds;bi=i;bt=t;bu=dot(w.xz-a,t);}}nn=vec3(bt.y,0.,-bt.x);' +   // the west block of the Lecture Halls and its circle
'   if(y<.1&&y>=0.)col=SL;if((bi==0||bi==3)&&bu>.35){float a=fract((bu-.35)/.66)*.66;pane=floor((bu-.35)/.66);if(a>.1&&a<.44&&y>.84&&y<1.2){if(a<.14||a>.4||y<.88||y>1.16)col=A;else{win=true;gl=B2;}}}}}' +
'  else if(st==36){vec2 t=vec2(-0.8584,0.5130),e=vec2(-0.5130,-0.8584);float a=dot(w.xz-vec2(397.8812,178.9483),t);bool out_=a<.0||a>4.5749;vec2 m=out_&&dot(n.xz,a<0.?-t:t)>0.?(a<0.?-t:t):dot(n.xz,e)>0.?e:-e;nn=vec3(m.x,0.,m.y);}' +   // the Lecture Halls' entrance: thin rows lit as straight walls
'  else if(st==9){win=fu>.3&&fu<.72&&y>.7&&y<top-.9;gl=A;}' +
'  else if(st==10){float bn=w.y*.86,b=floor(bn),fb2=fract(bn),z=mod(b,2.)<.5?1.25:3.1,dt=clamp(1.6-length(fwidth(w*z))*1.6,0.,1.);vec2 g=vec2(u+sd*7.+b*13.,w.y)*z;float e=.09,h0=carved(g),hx=carved(g+vec2(e,0.)),hy=carved(g+vec2(0.,e));vec2 sl=vec2(hx-h0,hy-h0);float up=mix(-1.,1.,uNight);' +
'   float ed=min(fb2,1.-fb2)/.86;if(w.y>.25&&w.y<4.42)sl.y+=(smoothstep(.05,.02,ed))*.35*sign(fb2-.5);col*=(.93+.1*h0+.08*ns(w.xz*9.+w.y*7.))*(1.+dt*clamp(sl.y*up*1.1-sl.x*.55,-.55,.4))*(1.-dt*.2*smoothstep(.05,.5,length(sl))*(1.-h0));}' +
'  else if(st==41){vec2 g=vec2(u,w.y)*5.;vec2 i=floor(g);float d=9.,id=0.;for(int k=0;k<9;k++){vec2 o2=vec2(float(k%3)-1.,float(k/3)-1.),c2=i+o2+.5+(vec2(h1(vec3(i+o2,1.)),h1(vec3(i+o2,2.)))-.5)*.6;float e=length((g-c2)*vec2(.9,1.2));if(e<d){d=e;id=h1(vec3(i+o2,4.));}}col=mix(vec3(.42,.4,.37),mix(vec3(.52,.49,.46),vec3(.74,.71,.66),id),smoothstep(.62,.45,d))*(.9+.2*(1.-d));}' +
'  if(st==8)col=mix(col,A,.15);if(!air&&st!=1&&st!=12&&st!=31&&st!=35&&y>top-.14*ys&&y<top){col=mix(K.rgb,vec3(1),.5);win=false;}col*=1.+r*.1;if(uRoom<.5&&!dyn&&!air){float s1=ns(vec2(u*2.7,w.y*.22+sd*7.)),s2=ns(vec2(u*.35,w.y*.5)+sd);col*=.93+.12*s2;col=mix(col,col*vec3(.74,.71,.66),smoothstep(.6,.85,s1)*.38*smoothstep(0.,2.5,w.y));col=mix(col,vec3(.5,.42,.32),(1.-smoothstep(0.,.32+.25*s1,w.y))*.34);}' +
'  if(win){pj=h1(vec3(pane,s,sd));float on=step(h1(vec3(pane,s,sd+3.)),k==uGlow?1.:.6)*uNight;gs=1.-on;col=mix(gl*(uRoom>.5?1.+.35*step(.62,fract(fs+fu*.4)):.85),(pj>.7?vec3(.93,.94,.9):vec3(1.,.8,.45))*(.78+.3*fs+.12*fract(pj*9.)),on);col=mix(col,gl*.35,uNight*(1.-on)*.7);em=on;}}' +
'\n#endif\n' +
' else if(uRoom<.5)col*=.7;if(!dyn&&em<.5&&k==uGlow)col=mix(col,vec3(1.,.93,.5),.16);}' +
'\n#endif\n' +
'else if(sk&&m==1){col=nat(w.xz,.2,0.)*(1.+(h1(vec3(floor(w.xz*18.),1.))-.5)*.3*far);}else if(m==0||m==1){vec3 a=m==0?vec3(.45,.58,.27):vec3(.43,.61,.27);float dr=ns(w.xz*.11)*.6+ns(w.xz*.43+7.)*.4;a=mix(a,vec3(.6,.58,.33),smoothstep(.42,.72,dr)*.6);a=mix(a,vec3(.56,.46,.33),smoothstep(.68,.8,dr)*.6);col=a*(1.+r*.24+(rb-.5)*.07);if(n.y>.5&&far>.3){float fl=h1(px+91.);if(fl>.994)col=mix(col,fl>.9994?vec3(1.,.42,.62):fl>.9988?vec3(1.,.93,.45):fl>.997?vec3(.5,.33,.18):vec3(.66,.47,.24),far*.9);}' +
' if(n.y<.5&&q.y<-.28-.25*step(.5,h1(vec3(px.x+px.z,1.,2.))))col=vec3(.62,.41,.25)*(1.+r*.3);if(q.y<-2.2)col=vec3(.5,.49,.56)*(1.+r*.25);}' +
'else if(m==2)col=vec3(.9,.77,.52)*(1.+r*.14);else if(m==3)col=vec3(.79,.75,.68)*(1.+r*.1);else if(m==4)col=vec3(.9,.82,.7)*(1.+r*.12);' +
'else if(m==5){float ch=mod(float(c.x+c.y),2.);col=mix(vec3(.88,.78,.67),vec3(.94,.86,.76),ch)*(1.+r*.08);}else if(m==6)col=vec3(.78,.5,.38)*(1.+r*.08);' +
'else if(m==7)col=mix(vec3(.7,.6,.38),vec3(.55,.66,.33),step(.55,h1(vec3(floor(w.xz/5.),4.))*.6+rb*.4))*(1.+r*.24);' +
'\n#if PART==2\n' +
'else if(m<14){float lv=far>.02?mix(h1(floor(q*7.)+3.),h1(floor(q*14.)+3.),.55):.5,cl2=h1(floor(q*1.9)+11.),tr=ns(w.xz*.21+13.),t2=m==12?ns(w.xz*.67+40.):0.;if(!dyn&&length(fwidth(w))<.45){float hl=h1(floor(q*7.)+vec3(17.,5.,29.));vec3 X=dFdx(w),Y=dFdy(w);vec2 fa=dFdx(fq),fb=dFdy(fq);float D=fa.x*fb.y-fa.y*fb.x;if(abs(D)>1e-12){vec3 U=(X*fb.y-Y*fa.y)/D,Vv=(Y*fa.x-X*fb.x)/D;vec2 sz=vec2(length(U),length(Vv)),e=(.5-abs(fq-.5))*sz;float mn=min(sz.x,sz.y),r0=min(.3*mn,.3),h9=h1(floor(q*11.)+vec3(3.,8.,1.));vec2 k=max(r0-e,0.);nn=normalize(n+(U/max(sz.x,.001)*(fq.x-.5)+Vv/max(sz.y,.001)*(fq.y-.5))*1.5);}}' +   // gaps between the leaves, seen close up
' vec3 a=m==8?vec3(.262,.37,.165):m==9?vec3(.315,.41,.18):m==10?vec3(.205,.315,.155):m==11?vec3(.36,.43,.26):m==12?vec3(.39,.4,.235):vec3(.4,.47,.2);a=mix(a,a*vec3(1.24,1.08,.9),smoothstep(.5,.78,tr)*.75);a=mix(a,a*vec3(.78,.9,.95),smoothstep(.55,.25,tr)*.7);if(m==12)a=mix(a,vec3(.47,.405,.28),smoothstep(.5,.72,t2)*.75);' +
' col=a*(.78+.36*cl2)*mix(1.,.74+.52*lv,.35+.65*far);col=mix(col,vec3(.55,.53,.2),step(.955,lv)*.5*far);if(m==13&&h1(floor(q*5.)+7.)>.56)col=mix(vec3(.83,.34,.55),vec3(.93,.55,.7),lv);col*=mix(.72,1.12,clamp((w.y-.5)/2.8,0.,1.));if(m==12)col*=1.18;if(n.y>.5)col*=1.13;}' +
'\n#else\nelse if(m<14)col=vec3(.3,.42,.17)*(1.+r*.3);\n#endif\n' +
'else if(m==14)col=mix(vec3(.4,.32,.25),vec3(.53,.46,.38),ns(vec2((q.x+q.z)*9.,q.y*1.3)))*(1.+r*.3);else col=vec3(.62,.41,.25)*(1.+r*.3);' +
// Brahmaputra's badminton court: a grey slab, a green court and white lines, all to the real size (13.4 by 6.1 m; a block is 3.07 m).
'if(n.y>.5&&!dyn&&uRoom<.5&&w.y<.05&&abs(w.x-238.58)<3.&&abs(w.z-202.17)<3.){vec2 e=w.xz-vec2(238.58,202.17);e=abs(vec2(dot(e,vec2(.9063,.4226)),dot(e,vec2(-.4226,.9063))));if(e.x<1.42&&e.y<2.55){float fw=max(length(fwidth(w.xz)),.0005);bool in1=e.x<1.&&e.y<2.19;col=(in1?vec3(.2,.47,.35):vec3(.6,.63,.58))*(1.+r*.07);' +
' vec4 X=abs(vec4(e.x-.985,e.x-.836,e.y-2.175,e.y-1.928));float ln=9.;if(in1){ln=min(min(X.x,X.y),min(X.z,X.w));ln=min(ln,abs(e.y-.645));if(e.y>.645)ln=min(ln,e.x);}col=mix(col,vec3(.95,.96,.94),clamp((.013+.5*fw-ln)/fw,0.,1.)*min(1.,.026/fw+.25));}}' +
'\n#ifdef HI\n' +
// Close up, every surface gets its own small bumps: plaster, bark, leaves, grass, paving. They fade out with distance so nothing shimmers.
'float hd=clamp(1.5-length(fwidth(w*34.))*.7,0.,1.);if(hd>0.&&!dyn&&em<.5&&gs<.5){vec2 g=abs(n.x)>.5?q.zy:abs(n.y)>.5?q.xz:q.xy;bool lf=m>=8&&m<14,gr=n.y>.5&&(m<2||m==7);float a=lf?13.:gr?30.:m>=16?17.:21.;vec2 k2=gr?vec2(1.,.55):m==14?vec2(1.6,.25):vec2(1.);' +
'float h0=bmp(g*a*k2),hx=bmp((g+vec2(.012,0.))*a*k2),hy=bmp((g+vec2(0.,.012))*a*k2);float am=(lf?.8:gr?.7:m>=16?.16:.4)*hd;vec2 dg=vec2(h0-hx,h0-hy)*am*2.4;nn=normalize(nn+(abs(n.x)>.5?vec3(0.,dg.y,dg.x):abs(n.y)>.5?vec3(dg.x,0.,dg.y):vec3(dg.x,dg.y,0.)));col*=1.+(h0-.5)*am*(m>=16?.5:.85);}' +
'\n#endif\n' +
'float lit=1.,mk=0.;if(uRoom<.5&&!dyn&&uGl.z>0.&&w.y<2.38){vec2 g=w.xz+uSun.xz*(2.42-w.y)/max(uSun.y,.12);vec2 e=smoothstep(vec2(-.3),vec2(.3),min(g-uGl.xy,uGl.zw-g));mk=e.x*e.y;}if(uRoom>.5){if(n.y<.5&&w.y<1.)ao=.86+.14*max(w.y,0.);}else if(!dyn){ivec2 sc=ivec2(floor((w.xz+n.xz*.25)*2.));ivec2 ts=textureSize(uS,0);if(n.y>.5)sc=c;' +
' if(sc.x>=1&&sc.y>=1&&sc.x<ts.x-1&&sc.y<ts.y-1){vec2 sp=(w.xz+n.xz*.25)*2.-.5,sf=fract(sp);ivec2 s0=ivec2(floor(sp));float a=0.,b=0.,y0=max(w.y,0.);for(int i=0;i<4;i++){ivec2 e=ivec2(i&1,i>>1);float g=(e.x==1?sf.x:1.-sf.x)*(e.y==1?sf.y:1.-sf.y);if(texelFetch(uH,s0+e,0).r*255.>y0+.1)continue;a+=g*step(texelFetch(uS,s0+e,0).r*31.875,y0+.2);b+=g;}lit=b>.01?a/b:step(texelFetch(uS,sc,0).r*31.875,y0+.2);}' +
' if(n.y>.5&&w.y>-.1){vec2 f=fract(q.xz*2.);float y=w.y+.5;float a=0.;' +
'  a=max(a,step(y,ht(c-ivec2(1,0)))*(1.-f.x));a=max(a,step(y,ht(c+ivec2(1,0)))*f.x);a=max(a,step(y,ht(c-ivec2(0,1)))*(1.-f.y));a=max(a,step(y,ht(c+ivec2(0,1)))*f.y);ao=1.-a*.34;}' +
' else if(n.y<.5&&w.y>0.)ao=.78+.22*clamp(w.y/2.,0.,1.);}' +
'\n#ifdef HI\n' +
// True shadows from the sun's own view of the campus, soft at the edge. Outside that view the simple ones carry on.
'if(uMir==0){vec4 lp=uLV*vec4(w+(abs(n.y)<.5&&abs(dot(nn,n))<.94?nn*.24:n*(uLp.x*1.6+.012)),1.);vec3 lq=lp.xyz*.5+.5;float ed=max(abs(lp.x),abs(lp.y));if(ed<1.){float t=0.;for(int i=0;i<9;i++)t+=texture(uSh,vec3(lq.xy+vec2(float(i%3)-1.,float(i/3)-1.)*uLp.y,lq.z-uLp.z));t/=9.;if(mk>0.){float b=0.;for(int i=0;i<25;i++)b+=texture(uSh,vec3(lq.xy+vec2(float(i%5)-2.,float(i/5)-2.)*uLp.y*.19/uLp.x,lq.z-uLp.z));t=mix(t,b/25.,mk);}lit=mix(t,lit,smoothstep(.86,1.,ed));}}' +
'\n#endif\n' +
'if(uRoom<.5&&uCl>.12&&uCl<.93)lit*=1.-.6*smoothstep(.62-uCl*.3,.72-uCl*.3,cl(floor(w.xz/2.)*.16+uDrift*.5));' +
'if(!dyn)for(int i=0;i<16;i++){vec4 W4=uWho[i];if(W4.w<=0.)break;vec3 e=(W4.xyz-w)/W4.w;if(dot(e,e)>9.)continue;float k=0.;for(int j=0;j<3;j++){vec3 f=e+vec3(0.,j==0?.12:j==1?.3:.48,0.);float t=dot(f,uSun),rr=j==1?.125:.1;if(t>0.)k=max(k,1.-smoothstep(rr*.6,rr*1.3+t*.05,length(f-uSun*t)));}lit*=1.-k;if(abs(e.y)<.04)ao*=1.-.4*(1.-smoothstep(.04,.2,length(e.xz)));}' +
'float wet=0.;bool dry=uRain>0.&&!dyn&&uRoom<.5&&roofAt(w.xz+n.xz*.05)>w.y+.35;if(uRain>0.&&!dyn&&!dry){col*=1.-.24*uRain;if(n.y>.5&&w.y<.3){wet=smoothstep(.58,.7,ns(w.xz*.23)*.75+ns(w.xz*1.3)*.25)*uRain*((m>1&&m<7)?.55:.16);float near=clamp(1.5-length(fwidth(w.xz))*9.,0.,1.);if(near>0.){vec2 u=w.xz*1.6,i=floor(u);float t=fract(uTime*1.3+h1(vec3(i,1.)));vec2 e=fract(u)-.5-.25*(vec2(h1(vec3(i,2.)),h1(vec3(i,3.)))-.5);float d=length(e),on=step(h1(vec3(i,floor(uTime*1.3+h1(vec3(i,1.))))),.25+.6*uRain);' +
'col+=on*near*((1.-smoothstep(0.,.05,abs(d-t*.42)))*(1.-t)*(.1+wet*.6)+(1.-smoothstep(.03,.07,d))*step(t,.12)*.4);}}}' +
'bool st0=dot(vn,vn)<.1;'+'\n#if PART==3\n'+'if(ST==50&&abs(gn.y)<.5){float sy=w.y*27.,s5=fwidth(sy),fr=clamp(1.7-s5*1.7,0.,1.),bt=abs(fract((w.x+w.z)*.62)-.5);if(bt>.014&&(fr>h1(vec3(floor(gl_FragCoord.xy),7.))?fract(sy)>.34:h1(vec3(floor(gl_FragCoord.xy),5.))>.36))discard;}if(ST==49){vec2 g=vec2(abs(gn.x)>abs(gn.z)?w.z:w.x,w.y+.004)*vec2(44.,52.),fz=fwidth(g);float fr=clamp(1.6-max(fz.x,fz.y)*1.6,0.,1.);bool thr=any(lessThan(fract(g),vec2(.16)));if(fr>h1(vec3(floor(gl_FragCoord.xy),7.))?!thr:h1(vec3(floor(gl_FragCoord.xy),5.))>.3)discard;}if(ST==48){gs=1.;pj=.5;col*=mix(1.,.45,uNight);}if(slp){nn=normalize(nn-n+gn);ao=1.;}if(sk){nn=normalize(nn-n+gn);if(n.y>.5&&ST==37){vec2 r=w.xz*7.;float k=ns(r+vec2(uTime*.7,ns(r*.6-uTime*.5)*2.));col*=.72+.5*k;col+=vec3(.2,.27,.27)*smoothstep(.74,.92,k)*(1.-uNight*.6);}else if(n.y>.5&&ST==38){float h=h1(vec3(floor(w.xz*11.),3.));col*=mix(1.,.72+.5*h,clamp(1.5-length(fwidth(w.xz*11.))*1.4,0.,1.));}else if(n.y>.5&&gn.y<.995&&m>=16){vec2 rd=normalize(vec2(-gn.z,gn.x)+1e-5);col*=1.-.2*step(fract(dot(w.xz,rd)*5.),.1)*clamp(1.3-length(fwidth(w.xz*5.))*1.4,0.,1.);}}if(st0){nn=gn;col=vec3(.56,.57,.6);ao=1.;}'+'\n#endif\n'+'float d=max(dot(nn,uSun),0.);float side=n.y>.5?1.:n.y<-.5?(uRoom>.5?1.15:.5):mix(.9,.8,nn.x*nn.x);vec3 L=uAmb*side*ao+uSunC*d*lit*mix(vec3(1.),vec3(.74,.87,1.02),mk);' +
'\n#ifdef HI\n' +
'if(m>=8&&m<14)L+=uSunC*vec3(.75,1.,.35)*lit*.5*pow(max(dot(normalize(w-uEye),uSun),0.),3.);if(uMir==0)L*=1.03;' +   // leaves glow when the sun is behind them
'\n#endif\n' +
// After dark the road lamps light the ground and walls near them and glow up through the leaves that hang over them, and lit windows spill a little onto the grass outside.
'if(uKey.w>0.)L=max(L,vec3(1.,.93,.84)*uKey.w*(.52+.5*max(dot(nn,uKey.xyz),0.)+(n.y>.5?.12:0.)));' +   // a soft lamp for people standing on the grass after dark
'if(uRoom<.5&&uNight>0.){vec3 g=texture(uLm,(w.xz+n.xz*.4)*2./vec2(textureSize(uH,0))).rgb;if(m>=8&&m<15)L+=uNight*vec3(1.,.9,.6)*g.b*2.2*smoothstep(.6,1.6,w.y)*exp(-max(w.y-1.9,0.)*.62)*(n.y<-.5?1.25:n.y>.5?.55:1.);L+=uNight*(vec3(1.,.87,.66)*g.b*1.1*max(0.,1.-g.r*.12-g.g*.5)*clamp((2.5-w.y)*1.6,0.,1.)*(n.y>.5?1.:.55)+vec3(.95,.8,.6)*g.r*.3*clamp(1.25-w.y*.3,0.,1.)*side+vec3(1.,.76,.48)*g.g*.4*(n.y>.5?step(w.y,.4):.3*exp(-w.y*.6)));for(int i=0;i<6;i++){vec3 q=w-uWm[i].xyz;L+=uNight*uWm[i].w*(i==3?vec3(1.,.5,.4):vec3(1.,.84,.5))*exp(-dot(q,q)*1.1);}}' +   // and strings of light and lit signs warm what is close to them
// Four floodlights on the grass shine up the Spiral, as in the photos of it at night: pale warm light rippling over the polished steel, brightest low down.
'if(uNight>0.&&uRoom<.5&&abs(w.x-441.5)<3.&&abs(w.z-106.83)<3.&&w.y<7.){float s0=0.;vec2 rp=vec2(w.x+w.z,w.y)*vec2(2.6,3.4)+nn.xy*4.;bool st9=w.y>.54&&length(w.xz-vec2(441.5,106.83))<1.55;for(int i=0;i<4;i++){vec3 e=vec3(441.5+(i<2?-1.75:1.75),.1,106.83+(i%2==0?-1.75:1.75))-w;float d2=dot(e,e);s0+=max(dot(nn,e/sqrt(d2))+(st9?.1:.12),0.)/(.55+d2*(st9?.2:.42));}L+=uNight*(st9?(vec3(1.,.7,.27)*(.65+.7*ns(rp*.8))+vec3(1.,.8,.45)*1.9*smoothstep(.55,.95,ns(rp*.7+3.))*pow(1.-abs(2.*ns(rp*1.3+ns(rp*.9)*1.5)-1.),5.))*s0*(n.y>.5?.6:3.3):vec3(1.,.68,.24)*s0*.6);}' +
'\n#if PART==3\n'+'if(uNight>0.&&ST==10){float up=max(0.,w.y);L+=uNight*vec3(1.,.7,.27)*(.3+.42*exp(-up*.5)+1.25*exp(-pow(length(vec2(fract((abs(n.x)>.5?w.z:w.x)*.42+.37)-.5,up*.3-.12))*3.1,2.)))*(n.y>.5?.3:1.);gw0=.12*exp(-up*.6);}if(ST==40)L+=uNight*vec3(1.,.8,.46)*(4.5*max(-n.y,0.)+1.3*(1.-abs(n.y)))*exp(-max(w.y-4.5,0.)*.45)*(max(abs(n.x),max(abs(n.y),abs(n.z)))>.99?.9:1.9);'+'\n#endif\n'+'vec3 V=w-uEye;vec3 hz=base(normalize(vec3(V.x,0.,V.z)));vec3 c3=mix(mix(col*L,col,em),uS1*.5+uS2*.5,wet);float gw=max(em,gw0)*uNight;' +
'\n#ifdef HI\n' +
// Wet ground mirrors what stands on it: the same campus drawn upside down, shaken a little by the rain.
'if(uMir==0&&uRain>0.&&!dyn&&!dry&&n.y>.5&&w.y<.3&&uRoom<.5){float wt=max(wet,uRain*((m>1&&m<7)||m>=16?.85:.1)*(.45+.55*smoothstep(.3,.7,ns(w.xz*.9))));vec2 sc=gl_FragCoord.xy*uPx+(vec2(ns(w.xz*7.+uTime*2.),ns(w.xz*7.-uTime*2.+9.))-.5)*.012;vec4 M=texture(uMi,sc);float fr=.5+.5*pow(1.-abs(normalize(V).y),2.);vec3 sk=base(reflect(normalize(V),vec3(0,1,0)));c3=mix(mix(col*L,col,em),mix(sk,M.rgb,M.a),clamp(wt*fr*1.15,0.,.85));}' +
'\n#endif\n' +
// Glass mirrors the sky across from it, clouds and all; each pane sits a hair off its neighbour, and a low sun flares in it.
// Polished steel at any slant (the Spiral): it mirrors the sky, the sun and the lawn, a little wavy from the hand-beaten sheets.
''+'\n#if PART==3\n'+'if(st0){vec2 bw=vec2(ns(w.xy*1.7+w.z),ns(w.zy*1.7+w.x+9.))-.5;vec3 e=reflect(normalize(V),normalize(nn+vec3(bw.x,bw.y*.6,bw.y)*.11));vec3 up=base(normalize(vec3(e.x,max(e.y,.02),e.z)));vec3 e0=reflect(normalize(V),nn);vec2 p=e0.xz/(max(e0.y,0.)+.075)*9.+uDrift;float t=.74-uCl*.52;up=mix(up,uS2*1.02+uSunC*.3,.7*smoothstep(t-.05,t+.1,cl(p))*smoothstep(.02,.2,e0.y));vec3 dn=vec3(.33,.34,.33)*(uAmb+uSunC*.4);vec3 e2=mix(dn,up,smoothstep(-.12,.06,e.y));c3=mix(c3,e2,.6)+uSunC*vec3(1.,.8,.55)*(pow(max(dot(e,uSd),0.),60.)*.9+pow(max(dot(e,uSd),0.),7.)*.22)*step(0.,uSd.y)*(1.-uCl*.8);}' +
''+'\n#endif\n'+''+'\n#if PART==3\n'+'if(gs>0.&&uRoom<.5&&!dyn){vec3 D=normalize(V),e3=reflect(D,sk?gn:n);e3.y=abs(e3.y)*.75+.03;e3=normalize(e3+(vec3(pj,fract(pj*7.),fract(pj*13.))-.5)*.05);vec3 e=base(e3);vec2 p=floor(e3.xz/(e3.y+.075)*9.+uDrift);float t=.74-uCl*.52;e=mix(e,uS2*1.02+uSunC*.3,.8*smoothstep(t,t+.06,cl(p)));float fr=.26+.55*pow(1.-abs(dot(D,n)),2.5);c3=mix(c3,e*.92,fr*gs*(.55+.45*lit))+vec3(1.,.84,.58)*(pow(max(dot(e3,uSd),0.),240.)*1.8+pow(max(dot(e3,uSd),0.),24.)*.16)*gs*lit*(1.-uCl*.8)*(1.-uFog)*step(0.,uSd.y);}'+'\n#endif\n'+'float hzz=haze(V,w,uDrift);o=vec4(uRoom>.5?c3:mix(c3,hz,hzz),1);' +
'\n#ifdef HI\n' +
'if(uMir==0)o.a=1.-clamp(gw*.42+gs*lit*pow(max(dot(reflect(normalize(V),n),uSd),0.),90.),0.,1.)*(1.-hzz);' +   // what is left of the alpha tells the bloom how much this spot shines
'\n#endif\n}';

// The named stars, brightest largest, and the thin lines between them. They sit on the turning sphere (uEq) and hide behind clouds and the moon.
var TV = '#version 300 es\nprecision highp float;layout(location=0) in vec4 p;layout(location=1) in float k;uniform mat3 uEq;uniform vec3 uF,uR,uU,uMd;uniform vec2 uFx,uOff,uDrift;uniform float uPx,uNight,uFog,uTime,uLine;out vec4 c;' + SKYF +
'void main(){vec3 d=uEq*p.xyz;float f=dot(d,uF);gl_Position=vec4(vec2(dot(d,uR),dot(d,uU))*uFx+uOff*f,0.,f);float t=.74-uCl*.52,n=cl(floor(d.xz/(max(d.y,0.)+.075)*9.+uDrift)),a=uNight*uNight*(1.-uFog)*(1.-.85*smoothstep(t,t+.06,n))*smoothstep(0.,.1,d.y)*step(dot(d,uMd),.9988);' +
'float s=clamp(8.2-1.35*p.w,2.6,9.);gl_PointSize=s*2.4*uPx;c=uLine>0.?vec4(.55,.7,1.,a*uLine):vec4(k>.5?vec3(1.,.8,.62):k<-.5?vec3(.76,.86,1.):vec3(1.,.98,.94),a*clamp(1.15-.16*p.w,.4,1.)*(1.+.05*sin(uTime*.7+p.x*90.)));}';
var TF = '#version 300 es\nprecision highp float;in vec4 c;out vec4 o;uniform float uLine;void main(){float a=c.a;if(uLine<=0.){vec2 q=abs(gl_PointCoord*2.-1.);a*=max(max(q.x,q.y)<.42?1.:0.,min(q.x,q.y)<.13?.45*(1.-max(q.x,q.y)):0.);}o=vec4(c.rgb,1.)*a;}';
var starP, night = {}, starList = null;
function points(data, size){ var v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, Math.min(4, size), gl.FLOAT, false, size * 4, 0); if(size > 4){ gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, size * 4, 16); } gl.bindVertexArray(null); return { v: v, n: data.length / size }; }
function drawStars(){
  if(!night.pts || light.night < .05 || wx.fog > .9) return; var u = starP.u; gl.useProgram(starP.p); shared(starP.p, u); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
  gl.uniformMatrix3fv(u.uEq, false, light.eq); gl.uniform3fv(u.uF, B.f); gl.uniform3fv(u.uR, B.r); gl.uniform3fv(u.uU, B.u); gl.uniform2f(u.uFx, B.fx, B.fy); gl.uniform3fv(u.uMd, light.moonAt); gl.uniform1f(u.uPx, dpr);
  gl.uniform1f(u.uLine, .2 + .4 * Math.max(0, Math.min(1, (.12 - cam.pitch) * 6))); gl.bindVertexArray(night.lines.v); gl.drawArrays(gl.LINES, 0, night.lines.n);
  gl.uniform1f(u.uLine, 0); gl.bindVertexArray(night.pts.v); gl.drawArrays(gl.POINTS, 0, night.pts.n); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
}
// Where light falls after dark, worked out once: red is the lit roads, one even soft band, green is the spill outside lit walls, blue the bright pool under each lamp.
function lampMap(){
  var nx = D.nx, ny = D.ny, a = new Float32Array(nx * ny), b = new Float32Array(nx * ny), t = new Float32Array(nx * ny), pool = new Float32Array(nx * ny), out = new Uint8Array(nx * ny * 3), L = D.lamps || [], R = 16, i, j, k, K = [1, 2, 3, 2, 1];
  for(k = 0; k < L.length; k += 2) for(j = Math.max(0, Math.floor(L[k + 1] - R)); j < Math.min(ny, L[k + 1] + R); j++) for(i = Math.max(0, Math.floor(L[k] - R)); i < Math.min(nx, L[k] + R); i++){ var q = 1 - (Math.pow(i + .5 - L[k], 2) + Math.pow(j + .5 - L[k + 1], 2)) / R / R; if(q > 0){ a[j * nx + i] += q * q; pool[j * nx + i] += Math.pow(4.84 / (4.84 + (1 - q) * R * R), 1.7) * Math.min(1, q * 3); } }
  // Every other bulb gives light by its height too: the low lights of the courtyards and walks, the four masts of the sports field.
  var lit = {}; for(k = 0; k < D.decks.length; k += 7) if(D.kinds[D.decks[k + 6]] && D.kinds[D.decks[k + 6]][4] === 23){
    var x = (D.decks[k] + D.decks[k + 2]) / 8, z = (D.decks[k + 1] + D.decks[k + 3]) / 8, h = D.decks[k + 5] / 4, key = Math.floor(x / 2) + ',' + Math.floor(z / 2), own = false; if(lit[key]) continue; lit[key] = 1;
    for(i = 0; i < L.length; i += 2) if(Math.abs(L[i] - x) < 1 && Math.abs(L[i + 1] - z) < 1){ own = true; break; } if(own) continue;
    var hh = Math.max(.9, h), far = Math.min(24, hh * 4), sq = hh * hh, give = h > 4 ? .8 : .5; for(j = Math.max(0, Math.floor(z - far)); j < Math.min(ny, z + far); j++) for(i = Math.max(0, Math.floor(x - far)); i < Math.min(nx, x + far); i++){ var dd = Math.pow(i + .5 - x, 2) + Math.pow(j + .5 - z, 2); if(dd < far * far) pool[j * nx + i] += give * Math.pow(sq / (sq + dd), 1.7) * Math.min(1, (1 - dd / far / far) * 3); }
  }
  for(i = 0; i < nx * ny; i++) b[i] = H0[i] > 1 ? 1 : 0;
  [1, nx, 1, nx].forEach(function(s){ for(i = 2 * nx; i < nx * (ny - 2); i++){ var v = 0; for(k = -2; k <= 2; k++) v += b[i + k * s] * K[k + 2]; t[i] = v / 9; } b.set(t); });
  for(i = 0; i < nx * ny; i++){ out[i * 3] = 255 * (1 - Math.exp(-a[i] * .45)); out[i * 3 + 1] = Math.min(255, b[i] * 400); out[i * 3 + 2] = 255 * (1 - Math.exp(-pool[i] * 1.6)); }
  gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, nx, ny, 0, gl.RGB, gl.UNSIGNED_BYTE, out);
  [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function(f){ gl.texParameteri(gl.TEXTURE_2D, f, gl.LINEAR); }); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function(f){ gl.texParameteri(gl.TEXTURE_2D, f, gl.CLAMP_TO_EDGE); });
}
// Signs: real lettering on small flat boards, painted once into one picture.
var GV = '#version 300 es\nprecision highp float;layout(location=0) in vec3 p;layout(location=1) in vec2 t;layout(location=2) in vec3 n;uniform mat4 uVP;uniform vec2 uOff;out vec3 w;out vec2 v;out vec3 N;void main(){w=p;v=t;N=n;gl_Position=uVP*vec4(p,1);gl_Position.xy+=uOff*gl_Position.w;}';
var GF = '#version 300 es\nprecision highp float;in vec3 w;in vec2 v;in vec3 N;out vec4 o;' + SKYF + HAZE + 'uniform sampler2D uT;uniform vec3 uSun,uSunC,uAmb,uEye;uniform float uNight;uniform vec2 uDrift;void main(){vec4 c=texture(uT,v);if(c.a<.5)discard;vec3 M=normalize(N),L=uAmb*.95+uSunC*max(dot(M,uSun),0.);vec3 V=w-uEye,k=c.rgb/c.a,K=k*mix(L,vec3(.9),uNight*.5);float hi=max(k.r,max(k.g,k.b)),lo=min(k.r,min(k.g,k.b));' +
  // polished steel: each letter mirrors the sky above and the ground below, and a glint slides along the name as the camera moves
  'float gl=0.;if(dot(N,N)>12.){float t=smoothstep(.25,.7,uNight);K=mix(K,k*1.12+.03,t);gl=t*smoothstep(.3,.75,hi);}else if(dot(N,N)>6.){if(lo>.55){K=mix(vec3(1.)*min(L+.25,vec3(1.)),vec3(1.,.83,.3),smoothstep(.25,.7,uNight));gl=smoothstep(.25,.7,uNight);}}' +   // letters that are lamps: white by day, yellow after dark; before them, signs lit from within
  'else if(dot(N,N)>2.&&lo>.42&&hi-lo<.17){vec3 e=normalize(V),b=normalize(M+vec3(0.,(lo-.8)*1.1,0.)),R=reflect(e,b);vec3 en=mix(vec3(.3,.31,.27)*L,base(normalize(vec3(R.x,abs(R.y)+.04,R.z))),smoothstep(-.12,.1,R.y));en=mix(vec3(dot(en,vec3(.33))),en,.3)*1.12;float g=pow(.5+.5*sin(dot(w,vec3(.8,-.7,.8))+dot(e,vec3(11.,5.,11.))),26.),f=pow(1.-abs(dot(e,M)),3.);K=mix(K,en*(.55+.6*lo),.5+.35*f)+(uSunC*.55+uAmb*.35+uNight*.25)*g+uSunC*pow(max(dot(R,uSun),0.),40.)*1.6;}o=vec4(mix(K,base(normalize(vec3(V.x,0.,V.z))),haze(V,w,uDrift)),1);' +
  '\n#ifdef HI\no.a=1.-gl*.6;\n#endif\n}';
// Burger House's printed front, painted by hand after a photo: the wall, the door beside its yellow poster, and the lit name board.
function poster(g, what, h){
  var T = function(s, x, y, z, c, f){ g.fillStyle = c || '#fff'; g.font = (f || '700 ') + z + 'px Rockwell,"Roboto Slab",Georgia,serif'; g.fillText(s, x, y); };
  var O = function(x, y, a, b, c, r){ g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r || 0, 0, 7); g.fill(); };
  var V = function(x, y, w, z){ g.strokeStyle = '#c8963a'; g.lineWidth = z; g.lineCap = 'butt'; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(x - w, y + w); g.lineTo(x, y); g.lineTo(x + w, y + w); g.stroke(); };
  var hex = function(x, y, w, k){ g.strokeStyle = '#e9e9ea'; g.lineWidth = w * .035; g.beginPath(); [[-1, -.36], [-.45, -.62], [.45, -.62], [1, -.36], [1, .36], [0, .82], [-1, .36]].forEach(function(p, i){ g[i ? 'lineTo' : 'moveTo'](x + p[0] * w, y + p[1] * w); }); g.closePath(); g.stroke(); bun(x, y - w * .72, w * .3); T('Burger', x, y - w * .06, w * .5); T('HOUSE', x, y + w * .32, w * .24); };
  var bun = function(x, y, w){ O(x, y + w * .42, w * .95, w * .3, '#d08a3c'); g.fillStyle = '#5a2e18'; g.fillRect(x - w, y + w * .05, w * 2, w * .32); g.fillStyle = '#d8352b'; g.fillRect(x - w * .95, y - w * .06, w * 1.9, w * .14); O(x, y - w * .08, w * 1.08, w * .16, '#6fae3a'); g.fillStyle = '#e39a45'; g.beginPath(); g.ellipse(x, y - w * .14, w, w * .72, 0, Math.PI, 0); g.fill(); for(var i = -2; i <= 2; i++) O(x + i * w * .3, y - w * (.55 - Math.abs(i) * .09), w * .06, w * .035, '#fbe6bb'); };
  var pizza = function(x, y, w){ O(x, y, w, w * .52, '#c98a45'); O(x, y - w * .03, w * .86, w * .42, '#f0bd45'); [[-.5, -.05], [-.1, -.22], [.35, -.12], [.1, .16], [-.3, .18], [.55, .1]].forEach(function(p, i){ O(x + p[0] * w, y + p[1] * w, w * .1, w * .06, i % 2 ? '#4f8f35' : '#c8321f'); }); };
  if(/^#(love|evol)/.test(what)){   // I ♥ IIT ROPAR, in two halves: saffron, white and green faces in black metal; from behind only the metal
    var back = what[1] === 'e', half = what.slice(-1) === '1', f = '900 ' + h * .98 + 'px "Arial Narrow",Arial,sans-serif'; if(back){ g.translate(512, 0); g.scale(-1, 1); }
    var ink = function(s, x, w){ g.font = f; g.save(); g.translate(x, h * .53); g.scale(w / g.measureText(s).width, 1); g.lineWidth = h * .11; g.strokeStyle = '#17181b'; g.strokeText(s, 0, 0); if(!back){ var c = g.createLinearGradient(0, -h * .36, 0, h * .36); [['#cd6235', 0, .35], ['#f4f2ec', .35, .65], ['#1f463b', .65, 1]].forEach(function(b){ c.addColorStop(b[1], b[0]); c.addColorStop(b[2], b[0]); }); g.fillStyle = c; g.fillText(s, 0, 0); } else { g.fillStyle = '#17181b'; g.fillText(s, 0, 0); } g.restore(); };
    if(!half) return void 'ROPAR'.split('').forEach(function(l, i){ ink(l, 58 + i * 99, 82); });
    ink('I', 34, 34); ink('I', 330, 34); ink('I', 384, 34); ink('T', 452, 84);
    g.beginPath(); g.moveTo(170, h * .94); g.bezierCurveTo(60, h * .55, 78, h * .06, 132, h * .06); g.quadraticCurveTo(162, h * .06, 170, h * .24); g.quadraticCurveTo(178, h * .06, 208, h * .06); g.bezierCurveTo(262, h * .06, 280, h * .55, 170, h * .94); g.closePath(); g.lineWidth = h * .07; g.strokeStyle = '#17181b'; g.stroke(); g.fillStyle = back ? '#17181b' : '#b3262b'; g.fill(); return;
  }
  if(what === '#crest'){   // Bake-o-Mocha's: a cream shield with a gold rim in a gold wreath
    var gold = '#c9973f', k = h / 512; [-1, 1].forEach(function(d){ for(var i = 0; i < 9; i++){ var a = 2.2 - i * .3, x = 256 + d * Math.sin(a) * 205 * k, y = 262 * k - Math.cos(a) * 205 * k; O(x, y, 44 * k, 19 * k, i % 2 ? '#dcb05a' : gold, d * (a - .5)); } });
    [[1, '#6d4a1f'], [.93, gold], [.8, '#f1e2bd']].forEach(function(q){ var w = 150 * k * q[0], t = 178 * k * q[0]; g.fillStyle = q[1]; g.beginPath(); g.moveTo(256 - w, 245 * k - t * .8); g.quadraticCurveTo(256, 245 * k - t * 1.15, 256 + w, 245 * k - t * .8); g.lineTo(256 + w, 245 * k + t * .25); g.quadraticCurveTo(256 + w * .8, 245 * k + t * .9, 256, 245 * k + t * 1.15); g.quadraticCurveTo(256 - w * .8, 245 * k + t * .9, 256 - w, 245 * k + t * .25); g.closePath(); g.fill(); });
    for(var i = -1; i < 2; i++){ O(256 + i * 58 * k, 168 * k, 24 * k, 34 * k, '#7a4d24'); g.fillStyle = '#7a4d24'; g.fillRect((256 + i * 58 - 17) * k + 256 * (1 - k), 178 * k, 34 * k, 44 * k); }
    g.fillStyle = gold; g.fillRect(256 - 200 * k, 232 * k, 400 * k, 74 * k); T('BAKE-O-MOCHA', 256, 270 * k, 49 * k, '#4a2c12'); T('CAFÉ', 256, 345 * k, 52 * k, '#7a4d24'); return;
  }
  if(what === '#juice'){   // Sohail's doors: two posters of tall glasses, fruit at the foot
    [[0, '#c9432c', ['#f39a1f', '#f6c42d', '#d8452f']], [256, '#7a4a86', ['#e06aa0', '#8a5a3a', '#f0a04a']]].forEach(function(q){ g.fillStyle = q[1]; g.fillRect(q[0] + 8, 4, 240, h - 8); g.fillStyle = 'rgba(255,240,200,.25)'; g.fillRect(q[0] + 8, 4, 240, h * .3);
      q[2].forEach(function(c, i){ var x = q[0] + 58 + i * 70, y = h * (.2 + i % 2 * .1); g.fillStyle = '#fff6e0'; g.fillRect(x - 27, y - 8, 54, h * .55 + 12); g.fillStyle = c; g.fillRect(x - 22, y, 44, h * .55); g.fillStyle = '#e8453a'; g.fillRect(x + 6, y - h * .13, 7, h * .13); });
      ['#f08a24', '#7fb23e', '#d8352b', '#f6c42d', '#f08a24'].forEach(function(c, i){ O(q[0] + 32 + i * 48, h * .9, 25, 25, c); }); }); return;
  }
  if(what === '#kerala'){   // Kerala Canteen's doors: idli, uttapam and vada on one, dosas on the other
    g.fillStyle = '#14130f'; g.fillRect(8, 4, 240, h - 8); g.fillRect(264, 4, 240, h - 8); g.strokeStyle = '#e8862a'; g.lineWidth = 5; g.strokeRect(272, 14, 224, h - 28);
    O(90, h * .16, 62, h * .09, '#3f8f3a'); [[60, .16], [92, .13], [118, .17]].forEach(function(q){ O(q[0], h * q[1], 26, h * .045, '#f6f1e6'); }); T('IDLY', 192, h * .13, 34); O(168, h * .43, 68, h * .09, '#e8a44a'); [[140, .42], [175, .46], [195, .41], [160, .4]].forEach(function(q){ O(q[0], h * q[1], 9, h * .014, '#c8321f'); }); T('UTTAPAM', 70, h * .34, 24, '#ff9a5a');
    [[56, .69], [98, .67], [78, .74]].forEach(function(q){ O(q[0], h * q[1], 28, h * .045, '#c9782a'); O(q[0], h * q[1], 8, h * .013, '#14130f'); }); T('VADA', 190, h * .68, 34, '#ff7a6a'); T('Good Food', 100, h * .87, 27, '#f4e6b8', 'italic 400 '); T('Good Mood', 130, h * .94, 27, '#f0a63a', 'italic 400 ');
    T('Delicious', 384, h * .1, 30, '#f4e6b8', 'italic 400 '); T('DOSA', 384, h * .21, 72, '#ffc21f'); g.fillStyle = '#d98a3a'; g.beginPath(); g.moveTo(290, h * .32); g.lineTo(484, h * .5); g.lineTo(316, h * .54); g.fill(); g.fillStyle = '#f0b45a'; g.beginPath(); g.moveTo(290, h * .32); g.lineTo(484, h * .5); g.lineTo(330, h * .46); g.fill();
    [.62, .73, .84].forEach(function(y){ O(340, h * y, 46, h * .04, '#d98a3a'); O(436, h * y, 34, h * .035, '#e8b25a'); }); T('GOOD FOOD  GOOD MOOD', 384, h * .92, 13, '#ffc21f'); return;
  }
  if(what === '#canteen'){ g.fillStyle = '#17180f'; g.fillRect(0, 0, 512, h); g.fillStyle = '#e7b93a'; g.fillRect(0, 0, 512, h * .1); g.fillStyle = '#3f7f35'; g.fillRect(0, h * .1, 120, h * .5); O(70, h * .72, 62, h * .2, '#e0913a'); O(150, h * .8, 34, h * .12, '#f6f1e6'); O(462, h * .7, 40, h * .2, '#4f8f35'); T('Kerala Canteen', 290, h * .42, h * .36, '#ffcf4a', 'italic 700 '); T('IIT Ropar', 310, h * .76, h * .22); return; }
  if(what === '#menu'){ g.fillStyle = '#f3efe2'; g.fillRect(0, 0, 512, h); g.fillStyle = '#3f9a4a'; g.fillRect(0, h * .84, 512, h * .16); g.fillStyle = '#cf5a2a'; g.fillRect(0, 0, 512, h * .13); g.fillStyle = '#54504a'; for(var i = 0; i < 24; i++) g.fillRect(24 + i % 3 * 115, h * (.2 + (i / 3 | 0) * .075), 60 + i * 37 % 40, h * .03); O(410, h * .48, 60, h * .26, '#7fb23e'); O(440, h * .5, 36, h * .2, '#f6c42d'); return; }
  if(what === '#nopark'){ g.fillStyle = '#ffd400'; g.fillRect(0, 0, 512, h); g.lineWidth = 26; g.strokeStyle = '#d8231f'; g.beginPath(); g.arc(256, h * .33, h * .22, 0, 7); g.stroke(); T('P', 256, h * .34, h * .3, '#16171a', '900 '); T('NO PARKING', 256, h * .76, 74, '#16171a'); return; }
  if(what === '#name'){ g.shadowColor = '#7fb4ff'; g.shadowBlur = 16; T('Burger House', 256, h * .58, h * .68); T('Burger House', 256, h * .58, h * .68); g.shadowBlur = 0; T('IIT ROPAR, PUNJAB', 416, h * .12, h * .14, '#dfe8ff'); return; }
  if(what === '#picture'){   // a framed print: a haloed figure seated on a pale ground
    g.fillStyle = '#f2e7a8'; g.fillRect(44, 44, 424, h - 88); g.strokeStyle = '#6d4a16'; g.lineWidth = 10; g.strokeRect(44, 44, 424, h - 88);
    O(256, h * .36, 96, 96, '#7d9a6a'); O(256, h * .36, 74, 74, '#f7e9a0'); O(256, h * .37, 36, 44, '#d9a765'); g.fillStyle = '#d8a522'; g.beginPath(); g.moveTo(214, h * .31); g.lineTo(256, h * .2); g.lineTo(298, h * .31); g.fill();
    O(256, h * .58, 74, 86, '#e0b070'); O(256, h * .74, 134, 40, '#c77a2c'); g.fillStyle = '#5f8f6a'; g.fillRect(236, h * .5, 40, h * .22); g.fillStyle = '#8a7a40'; g.fillRect(96, h * .84, 320, 12); return;
  }
  if(what === '#nescafe'){   // white letters on red, the N's stroke running over the rest of the name
    var z = h * .62; g.fillStyle = '#fff'; do { g.font = '700 ' + z + 'px Arial,sans-serif'; z--; } while(g.measureText('NESCAFÉ').width > 440); g.fillText('NESCAFÉ', 256, h * .6);
    var a0 = 256 - g.measureText('NESCAFÉ').width / 2; g.fillRect(a0 + 4, h * .19, g.measureText('NESCAF').width - 12, h * .075); return;
  }
  if(what === '#door'){
    g.fillStyle = '#f3cf62'; g.fillRect(12, 10, 288, h * .7); g.fillStyle = '#111'; g.fillRect(12, h * .7, 288, h * .3 - 10); pizza(105, h * .42, 82); bun(228, h * .26, 40); bun(238, h * .52, 26); T('PIZZA | BURGER', 156, h * .78, 22); T('SHAKES | ICE CREAM', 156, h * .88, 21);
    g.strokeStyle = '#b9bcc2'; g.lineWidth = 8; g.strokeRect(12, 10, 288, h - 20); g.fillStyle = '#17171a'; g.fillRect(316, 10, 184, h - 20); g.strokeRect(316, 10, 184, h - 20); T('WELCOME', 408, h * .13, 28); T('TO', 408, h * .21, 26); hex(408, h * .47, 66); T('BURGERS', 408, h * .69, 30); V(385, h * .84, 40, 7); V(440, h * .87, 34, 7); return;
  }
  hex(88, h * .43, 58); T('Best', 58, h * .635, 20, '#d9d9da', 'italic 400 '); T('BURGERS', 88, h * .71, 30); T('in town', 112, h * .78, 17, '#d9d9da', 'italic 400 ');
  g.fillStyle = '#2b2622'; g.fillRect(172, h * .03, 96, h * .46);
  g.fillStyle = '#efe6dc'; g.beginPath(); g.moveTo(286, h * .14); g.lineTo(324, h * .14); g.lineTo(312, h * .44); g.lineTo(298, h * .44); g.fill(); g.fillRect(302, h * .43, 6, h * .05); g.fillRect(290, h * .47, 30, 5); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(304, h * .14); g.lineTo(298, h * .03); g.stroke();
  [['#f08a24', 330], ['#f6a53a', 352], ['#7fb23e', 374], ['#cf3a2c', 396], ['#e8c14a', 416]].forEach(function(c){ O(c[1], h * .08, 13, 13, c[0]); }); bun(372, h * .34, 42); O(468, h * .2, 36, 18, '#c98a45', -.4); O(466, h * .18, 30, 9, '#6fae3a', -.4); O(470, h * .15, 28, 9, '#e0a85c', -.4); pizza(432, h * .57, 56);
  T('PIZZA | BURGER | SANDWICH', 284, h * .85, 16); T('SHAKES | ICE CREAM', 284, h * .92, 16); V(54, h * .85, 50, 9); V(54, h * .95, 22, 6);
  g.save(); g.translate(446, h * .86); g.rotate(-Math.PI / 2); V(0, 0, 44, 9); g.restore();
}
// The road's own signs, from the campus tour: 20 km/h, way in, a chevron, and the green board that says where each road goes
function roadSign(g, l, h){
  var F = function(z, w){ g.font = (w || 800) + ' ' + z + 'px "Kohinoor Devanagari","Noto Sans Devanagari",Arial,sans-serif'; }, T = function(t, x, y, z, c){ F(z); g.fillStyle = c || '#111'; g.fillText(t, x, y); };
  var arrow = function(x, y, r, a, c, w){ g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'butt'; g.beginPath(); g.moveTo(-r, 0); g.lineTo(r * .8, 0); g.moveTo(r * .2, -r * .65); g.lineTo(r * .9, 0); g.lineTo(r * .2, r * .65); g.stroke(); g.restore(); };
  var disc = function(y, r){ g.fillStyle = '#fff'; g.strokeStyle = '#d0201a'; g.lineWidth = r * .2; g.beginPath(); g.arc(256, y, r, 0, 6.3); g.fill(); g.stroke(); };
  if(l === '#ways'){   // residences to the left, the academic blocks ahead and to the right
    var W = [['निकास', 'EXIT', 0], ['आवास', 'RESIDENCES', Math.PI], ['एम विश्वेश्वरय्या ब्लॉक', 'M. VISVESVARAYA BLOCK', -Math.PI / 2], ['शैक्षिक ब्लॉक', 'ACADEMIC BLOCK', -Math.PI / 2], ['शैक्षिक ब्लॉक', 'ACADEMIC BLOCK', 0], ['आवास', 'RESIDENCES', 0]], q = h / 6;
    g.fillStyle = '#d9dedb'; g.fillRect(0, 0, 512, h);
    W.forEach(function(w, k){ var y = k * q; g.fillStyle = '#0e6455'; g.fillRect(0, y + 3, 512, q - 6); g.textAlign = 'left'; T(w[0], 20, y + q * .3, q * .34, '#fff'); T(w[1], 20, y + q * .7, q * .32, '#fff'); g.textAlign = 'center'; g.strokeStyle = '#fff'; g.lineWidth = 4; g.strokeRect(436, y + q * .16, 58, q * .68); arrow(465, y + q / 2, 21, w[2], '#fff', 6); }); return;
  }
  if(l === '#chevron'){ g.fillStyle = '#1a1a1a'; g.fillRect(0, 0, 512, h); g.fillStyle = '#f7a400'; [70, 230].forEach(function(x){ g.beginPath(); g.moveTo(x, h / 2); g.lineTo(x + 130, h * .08); g.lineTo(x + 215, h * .08); g.lineTo(x + 85, h / 2); g.lineTo(x + 215, h * .92); g.lineTo(x + 130, h * .92); g.fill(); }); return; }
  g.fillStyle = '#ffe21a'; g.fillRect(0, 0, 512, h);
  if(l === '#limit'){ T('SPEED LIMIT', 256, h * .1, 68); disc(h * .5, h * .31); T('20', 256, h * .52, h * .36); T('km/hr', 256, h * .92, 68); }
  else { disc(h * .44, h * .35); arrow(256, h * .44, h * .22, Math.PI, '#111', h * .07); T('WAY IN', 256, h * .91, 84); }
}
function signs(){
  var S = D.signs || [], c = document.createElement('canvas'), g = c.getContext('2d'), y = 0, at = [], P = [], I = [];
  // Five columns, each board under the shortest: a picture taller than the graphics card's limit (8192 on many phones, 4096 on some) leaves every board black
  var tall = [0, 0, 0, 0, 0], seen = {}, same = []; S.forEach(function(s, i){ var id = JSON.stringify(s.slice(4)); same.push(id in seen); if(id in seen){ at.push(at[seen[id]]); return; } seen[id] = i;   // boards that say the same share one place in the picture
    var h = Math.round(512 * s[5] / s[4]), q = tall.indexOf(Math.min.apply(null, tall)); at.push([q * 516, tall[q], h]); tall[q] += h + 4; }); y = Math.max.apply(null, tall);
  var fit = Math.min(1, gl.getParameter(gl.MAX_TEXTURE_SIZE) / Math.max(y, 2576)); c.width = 2576 * fit | 0; c.height = y * fit | 0 || 1; if(fit < 1) g.scale(c.width / 2576, c.height / y); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  S.forEach(function(s, i){
    var x = at[i][0], t = at[i][1], h = at[i][2], n = s[6].length, big = h / (n + .35); if(!same[i]){ if(s[7]){ g.fillStyle = s[7]; g.fillRect(x, t, 512, h); }
    s[6].forEach(function(l, k){
      if(l[0] === '#'){ g.save(); g.beginPath(); g.rect(x, t, 512, h); g.clip(); g.translate(x, t); (/^#(ways|chevron|limit|wayin)$/.test(l) ? roadSign : poster)(g, l, h); g.restore(); return; }
      if(l[0] === '@'){   // annam.ai: a round leaf curling into an a, then the name in lower case
        var r0 = h * .3, cx = x + r0 + 14, cy = t + h / 2; g.lineCap = 'round'; g.strokeStyle = '#4aa657'; g.lineWidth = h * .13; g.beginPath(); g.arc(cx, cy, r0, .5, 5.6); g.stroke(); g.strokeStyle = s[8]; g.beginPath(); g.arc(cx, cy, r0 * .42, -.4, 4.4); g.stroke(); g.beginPath(); g.moveTo(cx + r0, cy - r0 * .5); g.lineTo(cx + r0, cy + r0 * .8); g.stroke();
        g.fillStyle = s[8]; g.font = '700 ' + h * .66 + 'px Arial,sans-serif'; g.fillText(l.slice(1), x + 256 + r0 + 12, cy + h * .02, 480 - r0 * 2 - 40); return;
      }
      var f = function(z){ g.font = '700 ' + z + 'px "Noto Sans Devanagari","Kohinoor Devanagari","Noto Sans Gurmukhi",Arial,sans-serif'; }, z = big * (s[9] ? 1.05 : .8); f(z); z = Math.min.apply(null, (s[8] === 'silver' ? s[6] : [l]).map(function(m){ return Math.min(z, z * 470 / g.measureText(m).width); })); f(z);   // silver names: one size for every line
     
      var my = t + h * (k + .5 + .175) / (n + .35); if(s[9]){ g.strokeStyle = s[9]; g.lineWidth = z * .16; g.strokeText(l, x + 256, my); } if(s[8] === 'silver'){ g.fillStyle = '#0008'; g.fillText(l, x + 256 + z * .05, my + z * .06); var m = g.createLinearGradient(0, my - z * .45, 0, my + z * .4); m.addColorStop(0, '#ffffff'); m.addColorStop(.5, '#cfd6dd'); m.addColorStop(.55, '#a9b3bd'); m.addColorStop(1, '#e8edf1'); g.fillStyle = m; } else g.fillStyle = s[8] === 'light' ? '#fff' : s[8]; g.fillText(l, x + 256, my);
    });
    }
    // left and up along the board, as its reader sees them
    var a = { n: [1, 0, 0, 0, 1, 0, 0, 0, -1], s: [-1, 0, 0, 0, 1, 0, 0, 0, 1], w: [0, 0, -1, 0, 1, 0, -1, 0, 0], e: [0, 0, 1, 0, 1, 0, 1, 0, 0], u: [1, 0, 0, 0, 0, 1, 0, 1, 0] }[s[3]] || [-s[3][1], 0, s[3][0], 0, 1, 0, s[3][0], 0, s[3][1]], o = P.length / 8;
    var shine = /^(#crest|#nescafe|BAKE|BOM)/.test(s[6][0]) ? 4 : s[8] === 'light' ? 3 : s[8] === 'silver' ? 2 : 1;   // a long normal marks metal letters, a longer one lamps, for the shader
    [[1, 1], [1, -1], [-1, -1], [-1, 1]].forEach(function(q){ for(var k = 0; k < 3; k++) P.push([s[0], s[1], s[2]][k] + a[k] * q[0] * s[4] / 2 + a[3 + k] * q[1] * s[5] / 2 + a[6 + k] * .11); P.push((x + (q[0] > 0 ? 1 : 511)) / 2576, (t + (q[1] > 0 ? 1 : h - 1)) / (y || 1), a[6] * shine, a[7] * shine, a[8] * shine); });
    I.push(o, o + 1, o + 2, o, o + 2, o + 3);
  });
  var va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(P), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW);
  [[0, 3, 0], [1, 2, 12], [2, 3, 20]].forEach(function(q){ gl.enableVertexAttribArray(q[0]); gl.vertexAttribPointer(q[0], q[1], gl.FLOAT, false, 32, q[2]); }); gl.bindVertexArray(null);
  gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  board = { vao: va, n: I.length };
}
function drawSigns(){
  if(!board.n) return; var u = signP.u; gl.useProgram(signP.p); gl.bindVertexArray(board.vao); shared(signP.p, u); gl.uniform1i(u.uT, 3); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform3fv(u.uSun, light.dir); gl.uniform3fv(u.uEye, eye); gl.uniform1f(u.uD, clearTo());
  gl.drawElements(gl.TRIANGLES, board.n, gl.UNSIGNED_SHORT, 0); gl.disable(gl.CULL_FACE); if(crest.n){ gl.uniform1i(u.uT, 19); gl.bindVertexArray(crest.vao); gl.drawElements(gl.TRIANGLES, crest.n, gl.UNSIGNED_SHORT, 0); gl.uniform1i(u.uT, 3); } gl.enable(gl.CULL_FACE); drawFlag();
}
// The institute's emblem in granite before the gate, from its own photo: a round slab leaning toward the highway with the gear, the five figures,
// the book and the names standing up from it in pale stone, the motto on a ribbon in front, IIT in clipped plants on white pebbles at each side
// and ROPAR in white below. The relief is the logo itself, stacked a centimetre or two at a time, so its edges are true from every side.
var crest = {};
function emblem(){
  crest = {}; if(!D.emblem) return; var im = new Image(), ctx = gl; im.onload = function(){ if(ctx === gl) carve(im); }; im.src = D.emblem[5];
}
function carve(im){
  var S = 720, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), W2 = S * 2, H2_ = 1840, rnd = function(i){ var v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); }; c.width = W2; c.height = H2_;
  g.drawImage(im, 0, 0); var src = g.getImageData(0, 0, S, 880), n = S * 880, k, put = function(x, y, f){ var o = g.createImageData(S, 880); for(k = 0; k < n; k++){ var q = f(src.data[k * 4] / 255, k); o.data[k * 4] = q[0]; o.data[k * 4 + 1] = q[1]; o.data[k * 4 + 2] = q[2]; o.data[k * 4 + 3] = q[3]; } g.putImageData(o, x, y); };
  put(0, 0, function(a, i){ var v = 1 + (rnd(i) - .5) * .09; return [232 * v, 226 * v, 214 * v, a * 255]; });   // the top of the letters
  put(S, 0, function(a, i){ var v = 1 + (rnd(i) - .5) * .16; return [74 * v, 69 * v, 67 * v, a * 255]; });        // their sides
  put(0, 880, function(a, i){ var sh = src.data[Math.max(0, i - 4 * S - 3) * 4] / 255, v = 1 + (rnd(i) - .5) * .22, d = 1 - .45 * sh * (1 - a); return [(54 * v * d) * (1 - a) + 232 * a, (56 * v * d) * (1 - a) + 226 * a, (62 * v * d) * (1 - a) + 214 * a, 255]; });   // the slab under them, its shadows painted in
  g.save(); g.translate(S, 880); g.fillStyle = '#c9c5bb'; g.fillRect(0, 0, S, 400); for(k = 0; k < 9000; k++){ var b = 178 + rnd(k) * 77 | 0; g.fillStyle = 'rgb(' + b + ',' + (b - 3) + ',' + (b - 10) + ')'; g.beginPath(); g.ellipse(rnd(k + .3) * S, rnd(k + .7) * 400, 3 + rnd(k + .1) * 4, 2 + rnd(k + .2) * 3, rnd(k + .5) * 3, 0, 7); g.fill(); }   // pebbles
  g.clearRect(0, 400, S, 560); g.fillStyle = '#ece8dd'; g.font = '900 150px Arial,Helvetica,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; 'ROPAR'.split('').forEach(function(l, i){ g.fillText(l, 72 + i * 144, 490); });
  [0, 1].forEach(function(q){ for(k = 0; k < 7000; k++){ var x = rnd(k + q) * 340, y = 600 + rnd(k + q + .4) * 180, s = 40 + rnd(k + .9) * 60 | 0; g.fillStyle = q ? 'rgb(' + (s * .8 | 0) + ',' + (s * 1.15 | 0) + ',' + (s * .45 | 0) + ')' : 'rgb(' + (s * .5 | 0) + ',' + (s * .65 | 0) + ',' + (s * .3 | 0) + ')'; g.fillRect(q * 360 + x, y, 5, 4); } }); g.restore();   // leaves in the sun and in the shade
  var A = D.emblem, R = A[3], t = A[4] * Math.PI / 180, st = Math.sin(t), ct = Math.cos(t), P = [], I = [], hold = function(){ return P.length / 8; };
  var at = function(u, v, h){ return [A[0] - u, A[1] + v * st + h * ct, A[2] + v * ct - h * st]; }, N = [0, ct, -st], vert = function(p, x, y, nn){ P.push(p[0], p[1], p[2], x / W2, y / H2_, nn[0], nn[1], nn[2]); };
  var tile = function(u0, v0, u1, v1, h, x, y, w, hh, x0, y0, x1, y1){ var o = hold(); vert(at(u0, v1, h), x, y, N); vert(at(u1, v1, h), x + w, y, N); vert(at(u1, v0, h), x + w, y + hh, N); vert(at(u0, v0, h), x, y + hh, N); I.push(o, o + 1, o + 2, o, o + 2, o + 3); };
  // the round slab: its top, then its edge
  var m = 72, o = hold(), i, a; vert(at(0, 0, 0), S / 2, 880 + S / 2, N); for(i = 0; i <= m; i++){ a = i / m * 6.28318; vert(at(Math.cos(a) * R, Math.sin(a) * R, 0), S / 2 + Math.cos(a) * S / 2 * .996, 880 + S / 2 - Math.sin(a) * S / 2 * .996, N); if(i) I.push(o, o + i, o + i + 1); }
  for(i = 0; i < m; i++){ o = hold(); [[i, .1, 40], [i + 1, .1, 40], [i + 1, -.34, 20], [i, -.34, 20]].forEach(function(q){ a = q[0] / m * 6.28318; vert(at(Math.cos(a) * R, Math.sin(a) * R, q[1]), 30, 900, [-Math.cos(a), 0, Math.sin(a)]); }); I.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  for(k = 1; k <= 9; k++) tile(-R, -R, R, R, k * .011, k < 9 ? S : 0, 0, S, S);
  // the ribbon, lower and in front of it: its slab follows the forked ends
  var RW = 2.24, y0 = -3.12, y1 = -2.07, hr = 0, low = function(u, v, h){ return [A[0] - u, .2 + (v - y0) * .1 + h, A[2] + v]; }, px = function(x, y, h){ return [low((x / 1200 * 2 - 1) * RW, y1 - (y - 1060) / 258 * (y1 - y0), h), x / 1200 * S, 880 + 722 + (y - 1060) / 258 * 156]; };
  [[[210, 1105], [997, 1105], [997, 1315], [210, 1315]], [[14, 1068], [210, 1092], [210, 1165], [95, 1165]], [[95, 1165], [210, 1165], [210, 1290], [8, 1240]], [[997, 1092], [1188, 1068], [1105, 1165], [997, 1165]], [[997, 1165], [1105, 1165], [1190, 1240], [997, 1290]]].forEach(function(q){
    o = hold(); q.forEach(function(p){ var v = px(p[0], p[1], hr); vert(v[0], v[1], v[2], N); }); I.push(o, o + 1, o + 2, o, o + 2, o + 3); });
  [[14, 1068], [95, 1165], [8, 1240], [210, 1290], [210, 1315], [997, 1315], [997, 1290], [1190, 1240], [1105, 1165], [1188, 1068], [800, 1110], [390, 1110], [14, 1068]].forEach(function(p, i, L){ if(!i) return; var q = L[i - 1], a = px(q[0], q[1], hr)[0], b = px(p[0], p[1], hr)[0], c0 = px(p[0], p[1], hr - .3)[0], d0 = px(q[0], q[1], hr - .3)[0], e = [b[2] - a[2], 0, a[0] - b[0]], l = Math.hypot(e[0], e[2]); e = [e[0] / l, 0, e[2] / l]; o = hold(); [a, b, c0, d0].forEach(function(v){ vert(v, 30, 900, e); }); I.push(o, o + 1, o + 2, o, o + 2, o + 3); });
  for(k = 1; k <= 7; k++) { o = hold(); [[-RW, y1, 0, 0], [RW, y1, S, 0], [RW, y0, S, 156], [-RW, y0, 0, 156]].forEach(function(q){ vert(low(q[0], q[1], hr + k * .011), (k < 7 ? S : 0) + q[2], 722 + q[3], [0, 1, 0]); }); I.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  // the bank it stands on, as in entrance.py, and what lies on it
  var bank = function(x, z){ var dx = x - A[0], dz = z - A[2], r = Math.hypot(dx, dz) || 1e-6, top = A[1] - .1 + st * 1.97 * dz / r, out = 2 + top / .3, q = Math.min(1, Math.max(0, (r - 2) / (out - 2))); return top * (1 - q) * (1 - q) * (1 + 2 * q); };
  var lie = function(cx, cz, ax, az, w, h, up, x, y, tw, th, cut){ for(var j = 0; j < cut; j++) for(var i2 = 0; i2 < cut; i2++){ o = hold(); [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(function(q){ var s = (i2 + q[0]) / cut, r = (j + q[1]) / cut, X = cx + ax * (s - .5) * w - az * (r - .5) * h, Z = cz + az * (s - .5) * w + ax * (r - .5) * h; vert([X, bank(X, Z) + up, Z], x + s * tw, y + r * th, [0, 1, 0]); }); I.push(o, o + 1, o + 2, o, o + 2, o + 3); } };
  [[1, 2.62, .63, .127], [-1, -2.5, .88, -.158]].forEach(function(q){   // right and left: the letters' tops point at the emblem
    var s = q[0], cx = A[0] + q[1], cz = A[2] + q[2], th = -q[3], ax = Math.cos(th), az = Math.sin(th); lie(cx, cz, ax, az, 1.25, 2.2, .02, S, 880, 420, 400, 6);
    var bar = function(a, b, w, h){ for(var k2 = 1; k2 <= 6; k2++) lie(cx + ax * a - az * b, cz + az * a + ax * b, ax, az, w, h, .02 + k2 * .02, S + (k2 > 4 ? 360 : 0) + 20, 880 + 610, w * 180, h * 180, 2); }, T = s > 0 ? -1 : 1;
    bar(0, 0, .78, .17); bar(0, -T * .62, .78, .17); bar(s * .06, T * .66, .62, .17); bar(-s * .32, T * .66, .16, .6); });
  [-1.05, -.52, 0, .5, .99].forEach(function(q, i2){ var a2 = q * .53, rr = 2.93, cx = A[0] + Math.sin(a2) * rr, cz = A[2] + Math.cos(a2) * rr; for(var k2 = 1; k2 <= 4; k2++) lie(cx, cz, Math.cos(a2), -Math.sin(a2), .68, .76, .02 + k2 * .012, S + i2 * 144, 880 + 412, 144, 160, 3); });
  var va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(P), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW);
  [[0, 3, 0], [1, 2, 12], [2, 3, 20]].forEach(function(q){ gl.enableVertexAttribArray(q[0]); gl.vertexAttribPointer(q[0], q[1], gl.FLOAT, false, 32, q[2]); }); gl.bindVertexArray(null);
  gl.activeTexture(gl.TEXTURE19); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  var an = gl.getExtension('EXT_texture_filter_anisotropic'); if(an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); gl.activeTexture(gl.TEXTURE0); crest = { vao: va, n: I.length }; touch();
}
// The national flag, 30 by 20 ft, as real cloth: a net of threads that keep their length, held at the pole. The wind presses on each patch by how squarely it meets it
// and rubs along it, its weight pulls it down, and eddies carried along by the wind start the waves that run from the pole to the free end. In metres, seconds and kilograms. Lit after dark, as the rules ask.
var FLV = '#version 300 es\nprecision highp float;layout(location=0) in vec3 p;layout(location=1) in vec3 q;uniform mat4 uVP;uniform vec2 uOff;out vec3 w,nr;out vec2 v;void main(){v=vec2(gl_VertexID%31,gl_VertexID/31)/vec2(30.,20.);w=p;nr=q;gl_Position=uVP*vec4(p,1.);gl_Position.xy+=uOff*gl_Position.w;}';
var FLF = '#version 300 es\nprecision highp float;in vec3 w,nr;in vec2 v;out vec4 o;' + SKYF + HAZE + 'uniform vec3 uSun,uSunC,uAmb,uEye;uniform float uNight;uniform vec2 uDrift;void main(){vec3 n=normalize(nr),V=w-uEye;if(dot(n,V)>0.)n=-n;vec3 k=v.y<.3333?vec3(.96,.45,.1):v.y<.6667?vec3(.95,.94,.92):vec3(.03,.42,.13);vec2 e=(v-.5)*vec2(3.,2.);float r=length(e),f=max(fwidth(r),.0005),R=.31;' +
'float a=atan(e.y,e.x),sp=abs(fract(a/.2618+.5)-.5)*.2618*r,c=max(1.-smoothstep(.022,.022+f,abs(r-R+.02)),max(1.-smoothstep(.05,.05+f,r),(1.-smoothstep(.006+.006*(1.-r/R),.006+.006*(1.-r/R)+f,sp))*step(r,R)));k=mix(k,vec3(.03,.05,.42),c*step(r,R+.02));k*=.94+.06*sin(v.x*900.)*sin(v.y*700.)*clamp(1.-f*300.,0.,1.);' +
'float d=dot(n,uSun);vec3 L=uAmb*.95+uSunC*(max(d,0.)+.5*max(-d,0.));L=mix(L,vec3(1.,.95,.86)*(.75+.25*abs(n.y+.4)),uNight*.75);o=vec4(mix(k*L,base(normalize(vec3(V.x,0.,V.z))),haze(V,w,uDrift)),1.);}';
var cloth = null, NEAR_FLAG = 0;
function sew(F){
  var X = 31, Y = 21, n = X * Y, c = { X: X, Y: Y, p: new Float32Array(n * 3), o: new Float32Array(n * 3), out: new Float32Array(n * 6), at: tick, t: 0, dir: null, lx: F[3] * 3.07 / (X - 1), ly: F[4] * 3.07 / (Y - 1), wd: [0, 0] }, i, j, L = [];
  var add = function(a, b, soft){ var u = Math.abs(a % X - b % X) * c.lx, v = Math.abs((a / X | 0) - (b / X | 0)) * c.ly; L.push(a, b, Math.hypot(u, v), soft); };
  for(i = 0; i < X; i++) for(j = 0; j < Y; j++){ var k = j * X + i; if(i) add(k - 1, k, 1); if(j) add(k - X, k, 1); if(i && j){ add(k - X - 1, k, .2); add(k - X, k - 1, .2); } if(i > 1) add(k - 2, k, .018); if(j > 1) add(k - 2 * X, k, .018); }   // threads, the weave's give on the slant, and a little stiffness against folding
  var m = L.length / 4; c.A = new Uint16Array(m); c.B = new Uint16Array(m); c.K = new Float64Array(m); c.S = new Float64Array(m); c.W = new Uint8Array(m); for(i = 0; i < m; i++){ c.A[i] = L[i * 4] * 3; c.B[i] = L[i * 4 + 1] * 3; c.K[i] = L[i * 4 + 2]; c.W[i] = (L[i * 4] % X ? 1 : 0) + (L[i * 4 + 1] % X ? 2 : 0); c.S[i] = L[i * 4 + 3] / (c.W[i] === 3 ? 2 : 1); } return c;
}
function flagWind(c, dt){   // the wind 30 m up is about a fifth stronger than the one reported at 10 m, and swings a little
  var g = [blow[0] * 1.19, blow[1] * 1.19], a = calm ? 0 : .13 * Math.sin(tick * .31) + .08 * Math.sin(tick * .83 + 1), C = Math.cos(a), S = Math.sin(a), k = Math.min(1, dt * 3); if(calm) g = [wx.wind[0] * 1.19, wx.wind[1] * 1.19];
  c.wd[0] += (g[0] * C - g[1] * S - c.wd[0]) * k; c.wd[1] += (g[0] * S + g[1] * C - c.wd[1]) * k;
}
function blowFlag(c, h, rounds){   // one short step
  var X = c.X, Y = c.Y, n = X * Y, p = c.p, o = c.o, U = Math.hypot(c.wd[0], c.wd[1]), i, j, k, wx0 = c.wd[0], wz0 = c.wd[1], dx, dz;
  if(!c.dir){ c.dir = U > .05 ? Math.atan2(wz0, wx0) : .64; for(j = 0; j < Y; j++) for(i = 0; i < X; i++){ k = (j * X + i) * 3; p[k] = Math.cos(c.dir) * (.3 + i * c.lx * .5); p[k + 1] = -j * c.ly - i * c.lx * .86; p[k + 2] = Math.sin(c.dir) * (.3 + i * c.lx * .5) + .1 * Math.sin(i * .9); } o.set(p); }
  if(U > .4){ var tn = Math.atan2(wz0, wx0) - c.dir; tn = Math.atan2(Math.sin(tn), Math.cos(tn)); c.dir += tn * Math.min(1, h * U * .25); }   // the rings slide round the pole, so the cloth always trails downwind
  dx = Math.cos(c.dir); dz = Math.sin(c.dir); c.t += h;
  var wet = 1 + .7 * wx.rain, m = .16 * wet, M = m + .2, G = 9.8 * m / M * h * h, eddy = U * .17, t = c.t, keepV = Math.exp(-h * .25);   // cloth of 160 g a square metre; the air that moves along with it adds to what must be set going, not to the weight
  for(j = 0; j < Y; j++) for(i = 1; i < X; i++){
    k = (j * X + i) * 3; var l = (j * X + i - 1) * 3, r = (j * X + (i < X - 1 ? i + 1 : i)) * 3, u = ((j ? j - 1 : j) * X + i) * 3, d = ((j < Y - 1 ? j + 1 : j) * X + i) * 3;
    var ax = p[r] - p[l], ay = p[r + 1] - p[l + 1], az = p[r + 2] - p[l + 2], bx = p[d] - p[u], by = p[d + 1] - p[u + 1], bz = p[d + 2] - p[u + 2], nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
    var vx = (p[k] - o[k]) * keepV, vy = (p[k + 1] - o[k + 1]) * keepV, vz = (p[k + 2] - o[k + 2]) * keepV, s = p[k] * dx + p[k + 2] * dz - U * t * .8, y = p[k + 1];
    var e = eddy * (Math.sin(s * 1.5 + y * .5) + .7 * Math.sin(s * 2.7 - y * .9 + 1.3) + .45 * Math.sin(s * .62 + y * .3 + t * .7)), ev = eddy * .45 * Math.sin(s * 1.1 + y * 1.2 + 2.);
    var rx = wx0 - dz * e - vx / h, ry = ev - vy / h, rz = wz0 + dx * e - vz / h, sp = Math.hypot(rx, ry, rz), vn = rx * nx + ry * ny + rz * nz, q = .6 * 2.2 * sp / M * h, qn = q / (1 + q), f = .6 * .05 * sp / M * h, gx = vn * qn * h, w1 = f / (1 + f) * h;
    o[k] = p[k]; o[k + 1] = p[k + 1]; o[k + 2] = p[k + 2];
    p[k] += vx + nx * gx + (rx - nx * vn) * w1; p[k + 1] += vy + ny * gx + (ry - ny * vn) * w1 - G; p[k + 2] += vz + nz * gx + (rz - nz * vn) * w1;
  }
  for(j = 0; j < Y; j++){ k = j * X * 3; p[k] = o[k] = dx * .28; p[k + 1] = o[k + 1] = -j * c.ly; p[k + 2] = o[k + 2] = dz * .28; }
  for(var it = 0, A = c.A, B9 = c.B, K9 = c.K, S9 = c.S, W9 = c.W, E = A.length; it < rounds; it++) for(i = 0; i < E; i++){
    var wt = W9[i], a = A[i], b = B9[i]; if(!wt || it && S9[i] < .01) continue; var ex = p[b] - p[a], ey = p[b + 1] - p[a + 1], ez = p[b + 2] - p[a + 2], q2 = Math.sqrt(ex * ex + ey * ey + ez * ez) || 1e-6, z = (1 - K9[i] / q2) * S9[i];
    ex *= z; ey *= z; ez *= z; if(wt & 1){ p[a] += ex; p[a + 1] += ey; p[a + 2] += ez; } if(wt & 2){ p[b] -= ex; p[b + 1] -= ey; p[b + 2] -= ez; }
  }
  for(i = 0; i < n; i++) if(i % X){ k = i * 3; var rr = p[k] * p[k] + p[k + 2] * p[k + 2]; if(rr < .0361){ rr = .19 / (Math.sqrt(rr) || 1e-3); p[k] *= rr; p[k + 2] *= rr; } }   // it can't pass through the pole
}
function drawFlag(){
  var F = D.flag, K, i, j, k; NEAR_FLAG = 0; if(!F || room || play && play.room || !(K = kit('flag', FLV, FLF)).p) return;
  var far = Math.hypot(F[0] - eye[0], F[1] - eye[1], F[2] - eye[2]), X, Y, c = cloth; if(!c || c.gl !== gl){ c = cloth = sew(F); c.gl = gl; c.vao = gl.createVertexArray(); gl.bindVertexArray(c.vao); c.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, c.buf); gl.bufferData(gl.ARRAY_BUFFER, c.out.byteLength, gl.DYNAMIC_DRAW); [0, 1].forEach(function(a){ gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 24, a * 12); });
    var I = []; for(j = 0; j < 20; j++) for(i = 0; i < 30; i++){ k = j * 31 + i; I.push(k, k + 1, k + 31, k + 1, k + 32, k + 31); } gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW); }
  X = c.X; Y = c.Y; var cw = VP[3] * F[0] + VP[7] * F[1] + VP[11] * F[2] + VP[15], cx = VP[0] * F[0] + VP[4] * F[1] + VP[8] * F[2] + VP[12], cy = VP[1] * F[0] + VP[5] * F[1] + VP[9] * F[2] + VP[13], m = cw + 4 * Math.max(B.fx, B.fy), seen = cw > -4 && Math.abs(cx + off.x * cw) < m && Math.abs(cy + off.y * cw) < m; if(!seen){ c.at = tick; return; } NEAR_FLAG = !calm && far < 90 ? 1 : 0;
  var key = [wx.wind, wx.rain].join(), H1 = far > 60 ? 1 / 60 : 1 / 100, steps = 0, R9 = far > 60 ? 4 : 6; if(!c.set || calm && c.key !== key){ c.key = key; c.wd = [wx.wind[0] * 1.19, wx.wind[1] * 1.19]; steps = calm ? 360 : 110; if(!calm) H1 = 1 / 45; c.set = 1; c.at = tick; c.left = 0; }   // it is already flying, or hanging, when first seen
  else if(!calm && tick > c.at){ c.left = Math.min(.1, (c.left || 0) + tick - c.at); steps = Math.floor(c.left / H1); c.left -= steps * H1; flagWind(c, tick - c.at); c.at = tick; }
  R9 += Math.min(8, Math.hypot(c.wd[0], c.wd[1]) / 2.5 | 0);   // a hard wind pulls the threads harder
  for(i = 0; i < steps; i++) blowFlag(c, H1, R9);
  gl.bindVertexArray(c.vao);
  if(steps || !c.sent){ c.sent = 1; var p = c.p, o = c.out; for(j = 0; j < Y; j++) for(i = 0; i < X; i++){ k = (j * X + i) * 3; var l = (j * X + Math.max(0, i - 1)) * 3, r = (j * X + Math.min(X - 1, i + 1)) * 3, u0 = (Math.max(0, j - 1) * X + i) * 3, d = (Math.min(Y - 1, j + 1) * X + i) * 3, ax = p[r] - p[l], ay = p[r + 1] - p[l + 1], az = p[r + 2] - p[l + 2], bx = p[d] - p[u0], by = p[d + 1] - p[u0 + 1], bz = p[d + 2] - p[u0 + 2], q = k * 2;
      o[q] = F[0] + p[k] / 3.07; o[q + 1] = F[1] + p[k + 1] / 3.07; o[q + 2] = F[2] + p[k + 2] / 3.07; o[q + 3] = ay * bz - az * by; o[q + 4] = az * bx - ax * bz; o[q + 5] = ax * by - ay * bx; }
    gl.bindBuffer(gl.ARRAY_BUFFER, c.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, o); }
  var u = K.u; gl.useProgram(K.p); shared(K.p, u); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform3fv(u.uSun, light.dir); gl.uniform3fv(u.uEye, eye); gl.uniform1f(u.uD, clearTo()); gl.disable(gl.CULL_FACE); gl.drawElements(gl.TRIANGLES, 3600, gl.UNSIGNED_SHORT, 0); gl.enable(gl.CULL_FACE);
}
function sh(t, s){ var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if(!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; }
var early = null;
function compile(){ gl.getExtension('KHR_parallel_shader_compile'); var o = {}; [[VS, part(FS, 3)], [QV, QS], [RV, RF], [LV, LF], [GV, GF], [TV, TF], [MV, MF]].forEach(function(q){ o[q[0]] = linker(q[0], q[1]); }); o.kin = [linker(VS, part(FS, 1)), linker(VS, part(FS, 2)), linker(VS, part(FS, 4))]; return o; }
function unrle(a, n){ var o = new Uint8Array(n), k = 0; for(var i = 0; i < a.length; i += 2){ o.fill(a[i], k, k + a[i + 1]); k += a[i + 1]; } return o; }

// A tree is a trunk and a crown of overlapping blocks, no two alike: every one takes its lean, its gaps and its heavy side from where it
// stands. t is kind * 3 + size. 0 broad: a core with lumps of foliage round it, wider than tall, like a neem. 1 tall and narrow: ragged
// tufts climbing a stem, like a eucalyptus. 2 bush: no stem. 3 young: a thin stem and a small head. 4 broad, in flower.
// Each block is [x0, y0, z0, x1, y1, z1, the side that only faces its own tree, whether its underside shows].
// The thicket on the wild land: reeds and low bushes shoulder to shoulder, in uneven rows, higher and greener in clumps, thinning at its edge.
function brush(put, face){
  if(!D.scrub) return; var on = unrle(D.scrub, D.nx * D.ny), nx = D.nx, ny = D.ny, S = .75, X = Math.floor(nx / S), Z = Math.floor(ny / S), i, j, k;
  var hash = function(a, b){ var v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }, soft = function(x, z){ var a = Math.floor(x), b = Math.floor(z), u = x - a, v = z - b; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); return (hash(a, b) * (1 - u) + hash(a + 1, b) * u) * (1 - v) + (hash(a, b + 1) * (1 - u) + hash(a + 1, b + 1) * u) * v; };
  var H = new Uint8Array(X * Z), M = new Uint8Array(X * Z), gx = [], gz = []; for(i = 0; i <= X; i++) gx.push(i * S + (hash(i, 3) - .5) * .36); for(j = 0; j <= Z; j++) gz.push(j * S + (hash(j, 9) - .5) * .36);
  for(j = 0; j < Z; j++) for(i = 0; i < X; i++){
    var x = (i + .5) * S, z = (j + .5) * S; if(!on[(z | 0) * nx + (x | 0)]) continue;
    var rim = 0; for(k = 0; k < 4; k++) rim += on[Math.min(ny - 1, Math.max(0, z + [1.5, -1.5, 0, 0][k] | 0)) * nx + Math.min(nx - 1, Math.max(0, x + [0, 0, 1.5, -1.5][k] | 0))];
    var lush = z > 255 && z < 274 || x > 159 && x < 187 && z > 154 ? .5 : 0, big = soft(x * .16, z * .16) * (1 - lush) + lush,   // under the tall trees and on the marsh west of Chenab all is green
      mid = soft(x * .55 + 40, z * .55), r = hash(i, j), green = big * .7 + mid * .3; if(rim < 4 && r < .3) continue;
    H[j * X + i] = Math.max(2, Math.round((.3 + mid * .5 + Math.max(0, green - .5) * 1.5 + (r - .5) * .4) * (rim < 4 ? .6 : 1) * 8)); M[j * X + i] = green > .58 ? (r < .5 ? 10 : 8) : green > .5 && r < .5 ? 8 : 12;
  }
  for(j = 1; j < Z - 1; j++) for(i = 1; i < X - 1; i++){
    var n = j * X + i, h = H[n] / 8, m = M[n], a = gx[i], b = gx[i + 1], c = gz[j], d = gz[j + 1], l; if(!h) continue; put(a - .11, c - .11, b + .11, d + .11, h, 0, m);
    var t = hash(i + 7, j + 31); if(t < .3){ var tx = a + .12 + t, tz = c + .12 + (t * 37 % 1) * .3, tw = .26 + t * .6, th = h + .16 + t * .9; put(tx, tz, tx + tw, tz + tw, th, h - .05, m, true); }
    // a step of a hand's height is hidden by the tops, which overlap: no face for it
    if((l = H[n + 1] / 8) < h - .2) face(1, m, [b,l,c, b,h,c, b,h,d, b,l,d]); if((l = H[n - 1] / 8) < h - .2) face(2, m, [a,l,d, a,h,d, a,h,c, a,l,c]);
    if((l = H[n + X] / 8) < h - .2) face(3, m, [b,l,d, b,h,d, a,h,d, a,l,d]); if((l = H[n - X] / 8) < h - .2) face(4, m, [a,l,c, a,h,c, b,h,c, b,l,c]);
  }
}
// A crown is hollow. Where the view begins inside one, or cuts through one just before the camera, its far walls would hang in the air like green
// sheets. Those trees fade away, eight at most, and come back when the view has left them.
var crowns = [], within = {}, withinAt = 0, inside = new Float32Array(32);
function insideTrees(quiet){
  var now = performance.now(), dt = withinAt ? (now - withinAt) / 220 : 9, i, k, C, n = 0, f = B.f, near = B.n, wide = near * Math.hypot(1 / B.fx, 1 / B.fy) + .1, at = [0, 1, 2].map(function(a){ return eye[a] + f[a] * near; }), going = false; if(quiet || calm) dt = 9; withinAt = quiet ? 0 : now; inside.fill(0);
  for(k in within) within[k] -= dt;
  if(!room && at[1] - wide < 6) for(i = 0; i < crowns.length; i++){ C = crowns[i]; var r = C[2] + wide; if(Math.abs(at[0] - C[0]) > r || Math.abs(at[2] - C[1]) > r) continue;
    if(C[3].some(function(q){ var c = 0, h = .05, d = 0; for(var a = 0; a < 3; a++){ var m = (q[a] + q[a + 3]) / 2, e = (q[a + 3] - q[a]) / 2; c += (m - eye[a]) * f[a]; h += e * Math.abs(f[a]); d += Math.pow(Math.max(0, Math.abs(at[a] - m) - e), 2); } return Math.abs(c - near) < h && d < wide * wide; })) within[i] = Math.min(1, Math.max(0, within[i] || 0) + 2 * dt); }
  for(k in within){ if(within[k] <= 0) delete within[k]; else if(n < 8){ going = going || within[k] < 1; C = crowns[k]; inside.set([C[0], C[1], (+k + 1) % 31 + 1, within[k]], n++ * 4); } }
  if(going) touch();   // a fade that has begun is drawn to its end
}
function crown(x, z, t){
  var n = 0, r = function(){ var v = Math.sin((x * 12.9898 + z * 78.233 + ++n * 37.719)) * 43758.5453; return v - Math.floor(v); }, out = [], s = t % 3, k = t / 3 | 0, i, a, q;
  var lump = function(cx, cz, w, y0, y1, d, low, hide){ out.push([cx - w, y0, cz - d, cx + w, y1, cz + d, hide || 0, low]); };
  if(k === 2){ var g = [.3, .5, .74][s] * (.8 + r() * .45), h = [.3, .5, .85][s] * (.75 + r() * .5); lump(x, z, g, 0, h, g * (.65 + r() * .4), 0); a = r() * 6.3; lump(x + Math.cos(a) * g * .7, z + Math.sin(a) * g * .7, g * .62, 0, h * (.55 + r() * .3), g * .6, 0); if(s) lump(x - Math.cos(a) * g * .3, z - Math.sin(a) * g * .3, g * .5, h * .5, h * 1.28, g * .52, 0); return { c: out, stem: 0, base: 0, top: h, wide: g }; }
  // 5 cypress: a slim dark spindle; 6 palm: bare stem, fronds arching out; 7 clipped ball on a stem; 8 the light, flat-topped shade trees (gulmohar and its like)
  if(k === 5){ var hc = [1.1, 1.6, 2.2][s] * (.88 + r() * .24), wc = [.13, .17, .22][s]; for(i = 0; i < 4; i++) lump(x + (r() - .5) * .03, z + (r() - .5) * .03, wc * [.82, 1, .8, .45][i], [.06, .22, .52, .78][i] * hc, [.3, .6, .84, 1][i] * hc, wc * [.82, 1, .8, .45][i], 0); return { c: out, stem: .035, base: .08, top: hc, wide: wc }; }
  if(k === 6){   // fronds are slanted sheets that rise from the crown, arch over and droop, each folded along its middle
    var hp = [.45, 1.1, 2.3][s] * (.85 + r() * .3), wp = [.62, .8, .95][s], fr = []; a = r() * 6.3;
    for(i = 0; i < 18; i++){ var ring = i % 3, an = a + i * 2.4, cx6 = Math.cos(an), sz6 = Math.sin(an), len = wp * [1, 1.08, .86][ring] * (.9 + r() * .2), up = [1.15, .75, 1.5][ring], dr = [1.25, 1.35, 1.1][ring];
      var at6 = function(u, v){ var w6 = wp * .15 * Math.sin(Math.min(1, u * .82 + .16) * 3.14) * v, h6 = hp + wp * (.16 + up * u - dr * u * u) - Math.abs(w6) * .45; return [x + cx6 * len * u * (1 - .1 * u) - sz6 * w6, h6, z + sz6 * len * u * (1 - .1 * u) + cx6 * w6]; };
      for(q = 0; q < 4; q++) [-1, 1].forEach(function(v){ var u0 = q / 4, u1 = Math.min(1, q / 4 + .29); fr.push([].concat(at6(u0, 0), at6(u0, v), at6(u1, v), at6(u1, 0))); }); }
    lump(x, z, .07, hp + wp * .02, hp + wp * .22, .07, 0); return { c: out, fronds: fr, stem: [.05, .055, .07][s], base: hp + wp * .2 - .5, top: hp + wp * .6, wide: wp }; }
  // 10 the white-flowered trees before SAC (frangipani): low, forked, big leaves in rosettes at the ends, white flowers on top
  if(k === 10){ var Hf = [.75, 1.05, 1.35][s] * (.9 + r() * .2), Rf = [.34, .5, .64][s] * (.9 + r() * .2), nf = [6, 9, 12][s]; a = r() * 6.3; for(i = 0; i < nf; i++){ q = Rf * Math.sqrt((i + .2) / nf); var xf = x + Math.cos(a + i * 2.4) * q, zf = z + Math.sin(a + i * 2.4) * q, yf = Hf * (.96 - .42 * q * q / Rf / Rf - r() * .08), wf = Rf * (.27 + r() * .08); lump(xf, zf, wf, yf - Hf * .15, yf, wf * .9, 1); lump(xf, zf, wf * .55, yf, yf + .06, wf * .6, 0); for(var m9 = 0; m9 < 3; m9++) out.push([xf + (m9 - 1) * wf * .55 - .02, yf + .045, zf + (r() - .5) * wf - .02, xf + (m9 - 1) * wf * .55 + .025, yf + .085, zf + (r() - .5) * .02 + .02, 0, 0, 'lines']); } return { c: out, stem: [.03, .04, .05][s], base: Hf * .62 - .5, top: Hf, wide: Rf }; }
  if(k === 7){ var rb = [.2, .28, .38][s], hb = [.2, .34, .5][s]; lump(x, z, rb, hb + rb * .35, hb + rb * 1.65, rb, 1); lump(x, z, rb * .78, hb, hb + rb * 2, rb * .78, 0); lump(x, z, rb * 1.12, hb + rb * .65, hb + rb * 1.35, rb * .7, 0); lump(x, z, rb * .7, hb + rb * .65, hb + rb * 1.35, rb * 1.12, 0); return { c: out, stem: .03, base: hb, top: hb + rb * 2, wide: rb }; }
  if(k === 8){ var Ru = [.85, 1.35, 1.9][s] * (.86 + r() * .3), Tu = [1.5, 2.2, 2.9][s] * (.86 + r() * .28), Bu = Tu * .52, nu = [6, 9, 12][s], tu = r() * 6.3; for(i = 0; i < nu; i++){ a = tu + i * 2.4; q = Ru * Math.sqrt((i + .3) / nu); var fu = Ru * (.26 + r() * .12), yu = Bu + (Tu - Bu) * (.9 - .62 * q / Ru + (r() - .5) * .2); lump(x + Math.cos(a) * q * .86, z + Math.sin(a) * q * .86, fu, yu - .1 - r() * .1, yu + .08 + r() * .12, fu * (.75 + r() * .4), 1); } return { c: out, stem: [.045, .065, .09][s], base: Bu, top: Tu, wide: Ru }; }
  // 9 the layered trees by the department blocks: a thin straight trunk with flat tiers of branches, each a little shorter than the one below
  if(k === 9){ var H9 = [2.1, 2.9, 3.6][s] * (.88 + r() * .24), R9 = [.75, 1.08, 1.38][s] * (.88 + r() * .24), b9 = H9 * (.32 + r() * .08); for(i = 0; i < 6; i++){ var y9 = b9 + (H9 - b9) * i / 5.6, r9 = R9 * [.86, 1, .9, .74, .52, .28][i]; a = r() * 6.3; for(q = 0; q < 5; q++){ var a9 = a + q * 1.257 + (r() - .5) * .6, d9 = r9 * (.36 + r() * .3), w9 = r9 * (.3 + r() * .16), u9 = y9 + (r() - .4) * .16; lump(x + Math.cos(a9) * d9, z + Math.sin(a9) * d9, w9, u9, u9 + .1 + r() * .12, w9 * (.65 + r() * .5), 1); } if(i > 3) lump(x, z, r9 * .5, y9 - .06, y9 + (i > 4 ? .24 : .14), r9 * .5, 0); } return { c: out, stem: [.026, .036, .046][s], base: H9 * .86 - .5, top: H9, wide: R9 }; }
  // 11 casuarina: dark and feathery, a loose cone of thin drooping sprays
  if(k === 11){ var Hc = [1.7, 2.4, 3.1][s] * (.88 + r() * .24), Rc = [.6, .85, 1.1][s] * (.88 + r() * .24), bc = Hc * .14; for(i = 0; i < 13; i++){ var yc = bc + (Hc - bc) * i / 13, rc = Rc * (i < 3 ? .62 + i * .12 : .86 * (1 - (i - 3) / 11.5)); a = r() * 6.3; for(q = 0; q < (i > 8 ? 3 : 7); q++){ var ac = a + q * (i > 8 ? 2.09 : .898) + (r() - .5) * .7, dc = rc * (.35 + r() * .5), wc1 = .06 + rc * (.09 + r() * .07), yq = yc + (r() - .5) * .16; lump(x + Math.cos(ac) * dc, z + Math.sin(ac) * dc, wc1 * (.7 + r() * .7), yq, yq + .12 + r() * .2, wc1 * (.7 + r() * .7), i < 4 ? 1 : 0); } } lump(x, z, Rc * .1, Hc * .8, Hc * 1.05, Rc * .1, 0); return { c: out, stem: [.035, .045, .06][s], base: Hc * .85 - .5, top: Hc, wide: Rc }; }
  if(k === 3){ var h3 = [1.15, 1.5, 1.9][s] * (.85 + r() * .3), w3 = [.3, .4, .5][s] * (.85 + r() * .3), b3 = h3 * .42; lump(x + (r() - .5) * .1, z + (r() - .5) * .1, w3, b3, h3 * .86, w3 * .9, 1); lump(x + (r() - .5) * .26, z + (r() - .5) * .26, w3 * .62, b3 + .16, h3, w3 * .66, 0); return { c: out, stem: .05, base: b3, top: h3, wide: w3 }; }
  if(k === 1){
    var H = [2.9, 4.2, 5.4][s] * (.84 + r() * .32), w = [.42, .56, .7][s] * (.88 + r() * .26), b = H * (.2 + r() * .1), m = s ? 5 : 4, lx = (r() - .5) * .22, lz = (r() - .5) * .22;
    for(i = 0; i < m; i++){ q = i / (m - 1); a = r() * 6.3; var e = w * (i === 0 ? .74 : 1 - q * q * .62) * (.86 + r() * .28), o = w * (.34 - q * .16), y = b + (H - b) * (q * .8); lump(x + Math.cos(a) * o + lx * q, z + Math.sin(a) * o + lz * q, e, y, Math.min(H, y + (H - b) * (.3 + r() * .1)), e * (.78 + r() * .34), i < 2 ? 1 : 0); }
    return { c: out, stem: [.055, .075, .1][s], base: b, top: H, wide: w };
  }
  var R = [.8, 1.2, 1.68][s] * (.86 + r() * .3), T = [1.75, 2.7, 3.6][s] * (.86 + r() * .3), B0 = [.55, .8, 1.05][s] * (.85 + r() * .3), N = [4, 5, 6][s], turn = r() * 6.3, dy = T - B0;
  lump(x, z, R * .56, B0 + dy * .08, B0 + dy * .84, R * .58, 1);
  for(i = 0; i < N; i++){ a = turn + (i + (r() - .5) * .55) / N * 6.283; var c = Math.cos(a), d = Math.sin(a), f = R * (.36 + r() * .14), g2 = R * (.6 + r() * .2) * (r() < .16 ? .72 : 1), l0 = B0 + dy * r() * .26, l1 = l0 + dy * (.34 + r() * .2); lump(x + c * g2, z + d * g2, f, l0, l1, f * (.8 + r() * .34), 1, Math.abs(c) > Math.abs(d) ? (c > 0 ? 2 : 1) : (d > 0 ? 4 : 3)); }
  for(i = 0; i < (s ? 3 : 1); i++){ a = turn + 1 + (i + (r() - .5) * .5) / 3 * 6.283; q = R * (.3 + r() * .14); lump(x + Math.cos(a) * R * .36, z + Math.sin(a) * R * .36, q, B0 + dy * (.42 + r() * .1), T - dy * r() * .16, q * (.82 + r() * .3), 0); }
  return { c: out, stem: [.065, .095, .135][s], base: B0, top: T, wide: R };
}

function span(q){ var x = [q[0], q[3], q[6], q[9]], y = [q[1], q[4], q[7], q[10]], z = [q[2], q[5], q[8], q[11]], lo = Math.min, hi = Math.max; return [lo.apply(0, x), lo.apply(0, z), hi.apply(0, x), hi.apply(0, z), lo.apply(0, y), hi.apply(0, y)]; }   // x0, z0, x1, z1, y0, y1
function patches(q, step, each){   // a slanted sheet as many small upright boxes, for shade and for walking into
  var at = function(u, v){ return [0, 1, 2].map(function(i){ return (q[i] * (1 - u) + q[3 + i] * u) * (1 - v) + (q[9 + i] * (1 - u) + q[6 + i] * u) * v; }); }, d = function(a, b){ return Math.hypot(q[a] - q[b], q[a + 1] - q[b + 1], q[a + 2] - q[b + 2]); }, n = Math.ceil(Math.max(d(0, 3), d(9, 6)) / step), m = Math.ceil(Math.max(d(0, 9), d(3, 6)) / step), i, j;
  for(i = 0; i < n; i++) for(j = 0; j < m; j++) each(span([].concat(at(i / n, j / m), at((i + 1) / n, j / m), at((i + 1) / n, (j + 1) / m), at(i / n, (j + 1) / m))));
}
// A wall that runs at a slant is a staircase of cells. Where it climbs steadily, a straight wall from one outer corner to the next closes
// the little steps, with a piece of roof on top.
var slanted = null;
function slants(){
  if(slanted) return slanted; slanted = []; if(!H2 || !M2){ M2 = unrle(D.mat2, D.nx * D.ny * 4); H2 = unrle(D.hgt2, D.nx * D.ny * 4); } var nx = D.nx * 2, ny = D.ny * 2, tooth = {}, list = [], dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  var H = function(i, j){ return i < 0 || j < 0 || i >= nx || j >= ny ? 0 : H2[j * nx + i]; }, same = function(i, j, h, m){ return H(i, j) === h && M2[j * nx + i] === m; };
  // An inner corner: an empty cell with walls on two sides that meet. sx, sz point from the corner out over the empty cell.
  for(var j = 1; j < ny - 1; j++) for(var i = 1; i < nx - 1; i++) [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(function(s){
    var sx = s[0], sz = s[1], h = H(i - sx, j), m = M2[j * nx + i - sx], l = H(i, j); if(h < 2 || h <= l || m < 16 || !same(i, j - sz, h, m) || !same(i - sx, j - sz, h, m)) return;
    var a = 0, b = 0; while(a < 5 && same(i + sx * a, j - sz, h, m) && H(i + sx * a, j) === l) a++; while(b < 5 && same(i - sx, j + sz * b, h, m) && H(i, j + sz * b) === l) b++;   // how far the wall runs each way
    if(a > 4 || b > 4 || a > 2 && b > 2 || H(i + sx * a, j - sz) >= h || H(i - sx, j + sz * b) >= h) return;
    for(var u = 0; u < a; u++) for(var v = 0; v < b; v++) if((u + .5) / a + (v + .5) / b < 1.2 && H(i + sx * u, j + sz * v) !== l) return;
    var cx = i + (sx < 0 ? 1 : 0), cz = j + (sz < 0 ? 1 : 0), t = { x: cx, z: cz, ax: cx + sx * a, bz: cz + sz * b, sx: sx, sz: sz, a: a, b: b, h: h, l: l, k: m - 16 }; list.push(t); tooth[[t.ax, cz, sx, sz, h]] = t; tooth['b' + [cx, t.bz, sx, sz, h]] = t;
  });
  list.forEach(function(t){
    // only as part of a run: the next step starts where this one ends, and leans the same way
    var one = tooth['b' + [t.ax, t.z, t.sx, t.sz, t.h]], two = tooth[[t.x, t.bz, t.sx, t.sz, t.h]], like = function(o){ return o && Math.abs(Math.atan2(t.b, t.a) - Math.atan2(o.b, o.a)) < .6; }; if(!like(one) && !like(two)) return;
    var A = [t.ax / 2, t.z / 2], B = [t.x / 2, t.bz / 2], n = t.a <= t.b ? (t.sx > 0 ? 1 : 2) : (t.sz > 0 ? 3 : 4), p = t.sx * t.sz > 0 ? [A, B] : [B, A], C = [t.x / 2, t.z / 2];   // p runs so that the wall faces out
    for(var fill = [], u = 0; u < t.a; u++) for(var v = 0; v < t.b; v++) if((u + .5) / t.a + (v + .5) / t.b <= 1.01) fill.push((t.z - (t.sz < 0 ? 1 : 0) + t.sz * v) * nx + t.x - (t.sx < 0 ? 1 : 0) + t.sx * u);
    slanted.push({ h: t.h, fill: fill, n: n, k: t.k, wall: [p[0][0], t.l, p[0][1], p[0][0], t.h, p[0][1], p[1][0], t.h, p[1][1], p[1][0], t.l, p[1][1]], top: [C[0], t.h, C[1], p[1][0], t.h, p[1][1], p[0][0], t.h, p[0][1], p[0][0], t.h, p[0][1]] });
  });
  return slanted;
}
/* ---- the mesh: equal neighbours merge into one big face ---- */
var finishGround = null;
function mesh(){
  var nx = D.nx * 2, ny = D.ny * 2, cap = 1 << 17, vb = new ArrayBuffer(cap * 8), pi = new Int16Array(vb), by = new Uint8Array(vb), nv = 0;
  var whose = 0;   // which tree a leaf belongs to, 1 to 31, in the spare bits of its normal: trees near each other differ
  function face(n, m, a){   // four corners in blocks, kept to 1/64 of one (5 cm); 22000 less, so the whole campus fits in 16 bits
    if((nv + 4) > cap){ cap *= 2; var b = new ArrayBuffer(cap * 8); new Uint8Array(b).set(by); vb = b; pi = new Int16Array(vb); by = new Uint8Array(vb); }
    for(var i = 0; i < 4; i++, nv++){ pi[nv * 4] = Math.round(a[i * 3] * 64) - 22000; pi[nv * 4 + 1] = Math.round(a[i * 3 + 1] * 64); pi[nv * 4 + 2] = Math.round(a[i * 3 + 2] * 64) - 22000; by[nv * 8 + 6] = n | whose << 3; by[nv * 8 + 7] = m; }
  }
  function under(x0, y0, z0, x1, z1, m){ face(5, m, [x0,y0,z0, x1,y0,z0, x1,y0,z1, x0,y0,z1]); }   // seen only from the ground, looking up
  function box(x0, y0, z0, x1, y1, z1, m, skip){
    face(0, m, [x0,y1,z0, x0,y1,z1, x1,y1,z1, x1,y1,z0]); if(skip !== 1) face(1, m, [x1,y0,z0, x1,y1,z0, x1,y1,z1, x1,y0,z1]); if(skip !== 2) face(2, m, [x0,y0,z1, x0,y1,z1, x0,y1,z0, x0,y0,z0]);
    if(skip !== 3) face(3, m, [x1,y0,z1, x1,y1,z1, x0,y1,z1, x0,y0,z1]); if(skip !== 4) face(4, m, [x0,y0,z0, x0,y1,z0, x1,y1,z0, x1,y0,z0]);
  }
  var flat = function(n, m, a){ for(var q = 0; q < 12; q += 3){ a[q] /= 2; a[q + 2] /= 2; } face(n, m, a); };   // two cells to a block
  var done = new Uint8Array(nx * ny), i, j, k, a, b, bank = new Uint8Array(nx * ny);   // the banks of the hollow are drawn cell by cell
  DIPS.forEach(function(D){ for(j = Math.floor(D.lo[1] * 2) - 1; j <= D.hi[1] * 2 + 1; j++) for(i = Math.floor(D.lo[0] * 2) - 1; i <= D.hi[0] * 2 + 1; i++){ var c0 = dip(i / 2, j / 2), c1 = dip(i / 2 + .5, j / 2), c2 = dip(i / 2, j / 2 + .5), c3 = dip(i / 2 + .5, j / 2 + .5); if(Math.max(c0, c1, c2, c3) - Math.min(c0, c1, c2, c3) > .002) bank[j * nx + i] = 1; } });
  for(j = 0; j < ny; j++) for(i = 0; i < nx; i++){
    k = j * nx + i; if(done[k]) continue;
    var m = M2[k], h = H2[k]; a = b = 1; if(bank[k]){ flat(0, m, [i,h,j, i,h,j + 1, i + 1,h,j + 1, i + 1,h,j]); continue; } while(i + a < nx && !bank[k + a] && !done[k + a] && M2[k + a] === m && H2[k + a] === h) a++;
    for(b = 1; j + b < ny; b++){ var ok = true; for(var q = 0; q < a; q++){ var kk = k + b * nx + q; if(done[kk] || bank[kk] || M2[kk] !== m || H2[kk] !== h){ ok = false; break; } } if(!ok) break; }
    for(var r = 0; r < b; r++) done.fill(1, k + r * nx, k + r * nx + a);
    flat(0, m, [i,h,j, i,h,j + b, i + a,h,j + b, i + a,h,j]);
  }
  var at = function(x, z){ return x < 0 || z < 0 || x >= nx || z >= ny ? -4 : H2[z * nx + x]; }, mt = function(x, z, h){ return h > 0 ? M2[z * nx + x] : 0; };
  [[1, 1, 0], [2, -1, 0], [3, 0, 1], [4, 0, -1]].forEach(function(f){
    var alongZ = f[1] !== 0, A = alongZ ? nx : ny, B = alongZ ? ny : nx;
    for(var u = 0; u < A; u++) for(var v = 0; v < B; ){
      var x = alongZ ? u : v, z = alongZ ? v : u, h = at(x, z), l = at(x + f[1], z + f[2]);
      if(h <= l){ v++; continue; }
      var m = mt(x, z, h), e = v + 1;
      while(e < B){ var x2 = alongZ ? u : e, z2 = alongZ ? e : u; if(at(x2, z2) !== h || at(x2 + f[1], z2 + f[2]) !== l || mt(x2, z2, h) !== m) break; e++; }
      if(f[0] === 1) flat(1, m, [u + 1,l,v, u + 1,h,v, u + 1,h,e, u + 1,l,e]); else if(f[0] === 2) flat(2, m, [u,l,e, u,h,e, u,h,v, u,l,v]);
      else if(f[0] === 3) flat(3, m, [e,l,u + 1, e,h,u + 1, v,h,u + 1, v,l,u + 1]); else flat(4, m, [v,l,u, v,h,u, e,h,u, e,l,u]);
      v = e;
    }
  });
  slants().forEach(function(q){ face(q.n, 16 + q.k, q.wall); face(0, 16 + q.k, q.top); });
  HT = new Uint8Array(nx * ny); for(k = 0; k < nx * ny; k++) HT[k] = H2[k] * 8;
  var tall = function(x0, z0, x1, z1, h){ h = Math.min(255, Math.round(h * 8)); for(var j = Math.max(0, Math.round(z0 * 2)); j < Math.min(ny, Math.round(z1 * 2)); j++) for(var i = Math.max(0, Math.round(x0 * 2)); i < Math.min(nx, Math.round(x1 * 2)); i++) if(h > HT[j * nx + i]) HT[j * nx + i] = h; };
  HR = HT.slice(); var roof = function(x0, z0, x1, z1, h){ h = Math.min(255, Math.round(h * 8)); for(var j = Math.max(0, Math.round(z0 * 2)); j < Math.min(ny, Math.round(z1 * 2)); j++) for(var i = Math.max(0, Math.round(x0 * 2)); i < Math.min(nx, Math.round(x1 * 2)); i++) if(h > HR[j * nx + i]) HR[j * nx + i] = h; };   // what keeps the rain off: everything but the trees
  for(k = 0; k < D.trees.length; k += 3){
    var tx = D.trees[k] / 2 + .25, tz = D.trees[k + 1] / 2 + .25, tk = D.trees[k + 2] / 3 | 0, C = crown(tx, tz, D.trees[k + 2]), lm = tk === 0 ? [8, 9, 10, 8][(D.trees[k] * 7 + D.trees[k + 1] * 13) % 4] : [8, 11, 12, 9, 13, 10, 9, 8, 9, 8, 8, 11][tk];
    crowns.push([tx, tz, C.c.reduce(function(m, q){ return Math.max(m, tx - q[0], q[3] - tx, tz - q[2], q[5] - tz); }, 0), C.c]); if(C.stem){ box(tx - C.stem, 0, tz - C.stem, tx + C.stem, C.base + .5, tz + C.stem, 14); if(!tk && D.trees[k + 2] % 3){ box(tx - C.wide * .4, C.base - .02, tz - C.stem * .5, tx + C.wide * .34, C.base + .12, tz + C.stem * .5, 14); } }
    whose = crowns.length % 31 + 1; C.c.forEach(function(q){ box(q[0], q[1], q[2], q[3], q[4], q[5], q[8] ? 16 + D.kinds.findIndex(function(w){ return w[0] === q[8]; }) : lm, q[6]); if(q[7]) under(q[0], q[1], q[2], q[3], q[5], lm); tall(q[0], q[2], q[3], q[5], q[4]); }); (C.fronds || []).forEach(function(q){ face(0, lm, q); face(0, lm, [9, 10, 11, 6, 7, 8, 3, 4, 5, 0, 1, 2].map(function(w){ return q[w]; })); }); whose = 0;
  }
  brush(function(x0, z0, x1, z1, h, l, m, tuft){ if(tuft) return box(x0, l, z0, x1, h, z1, m); face(0, m, [x0,h,z0, x0,h,z1, x1,h,z1, x1,h,z0]); tall(x0, z0, x1, z1, h); }, face);
  // Things that hang in the air: bridges, the SAB canopy, the frames on the gate.
  for(k = 0; k < D.decks.length; k += 7){ var d = D.decks.slice(k, k + 7).map(function(v, q){ return q < 6 ? v / 4 : v; }); box(d[0], d[4], d[1], d[2], d[5], d[3], 16 + d[6]); if(d[4] >= .15) under(d[0], d[4], d[1], d[2], d[3], 16 + d[6]); if(d[5] > .3 && !/lattice|slats/.test(D.kinds[d[6]][0])) tall(d[0], d[1], d[2], d[3], d[5]); if(d[5] > .6 && !/lattice|slats/.test(D.kinds[d[6]][0])) roof(d[0], d[1], d[2], d[3], d[4] > .6 ? d[4] : d[5]); }
  for(k = 0; k < (D.skew || []).length; k += 13){ var sk = D.skew.slice(k + 1, k + 13); face(D.skew[k] > 999 ? 7 : 6, D.skew[k] > 1999 ? D.skew[k] - 2000 : 16 + D.skew[k] % 1000, sk); patches(sk, .4, function(b){ tall(b[0], b[1], b[2], b[3], b[5]); roof(b[0], b[1], b[2], b[3], b[5]); }); }   // flat faces at any slant
  finishGround = groundMap(face);
  // The person: round-numbered little boxes are drawn one by one from this unit cube.
  var cubeAt = nv / 4; box(-.5, 0, -.5, .5, 1, .5, 0); face(5, 0, [-.5,0,-.5, .5,0,-.5, .5,0,.5, -.5,0,.5]);
  sheets = [0, nv / 4 * 24]; for(k = 0; k < (D.clear || []).length; k += 6){ var g = D.clear, gk = D.kinds.findIndex(function(q){ return q[0] === 'glass'; }); box(g[k], g[k + 4], g[k + 1], g[k + 2], g[k + 5], g[k + 3], 16 + Math.max(0, gk)); face(5, 16 + Math.max(0, gk), [g[k],g[k + 4],g[k + 1], g[k + 2],g[k + 4],g[k + 1], g[k + 2],g[k + 4],g[k + 3], g[k],g[k + 4],g[k + 3]]); sheets[0] += 36; roof(g[k], g[k + 1], g[k + 2], g[k + 3], g[k + 4]); }   // see-through roofs
  inner = {}; Object.keys(D.rooms || {}).forEach(function(id){ var R = D.rooms[id].r, a = nv / 4; for(var q = 0; q < R.length; q += 7) box(R[q] / 4, R[q + 4] / 4, R[q + 1] / 4, R[q + 2] / 4, R[q + 5] / 4, R[q + 3] / 4, 16 + R[q + 6]); inner[id] = [(nv / 4 - a) * 6, a * 24];
    var all = R.concat(D.rooms[id].shut || []); for(q = R.length; q < all.length; q += 7) box(all[q] / 4, all[q + 4] / 4, all[q + 1] / 4, all[q + 2] / 4, all[q + 5] / 4, all[q + 3] / 4, 16 + all[q + 6]);   // closed for whoever walks in: the other walls, the ceiling and every underside
    for(q = 0; q < all.length; q += 7) if(all[q + 4] > 0) under(all[q] / 4, all[q + 4] / 4, all[q + 1] / 4, all[q + 2] / 4, all[q + 3] / 4, 16 + all[q + 6]); inner[id][2] = (nv / 4 - a) * 6; });
  // The campus in squares of 40 blocks: only those in view are drawn, the nearest first, solid things before leaves.
  var CH = 40, cw = Math.ceil(D.nx / CH), cn = cw * Math.ceil(D.ny / CH), big = 3 * cn, tally = new Uint32Array(big + 2), of = new Uint16Array(cubeAt), o8, f, z0; parts = [];
  for(i = 0; i <= big; i++) parts.push({ n: 0, at: 0, kin: i === big ? 1 : i / cn | 0, lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9] });
  for(f = 0; f < cubeAt; f++){
    var x0 = 1e9, x1 = -1e9; z0 = 1e9; var z1 = -1e9; for(i = 0; i < 4; i++){ var vx = (pi[(f * 4 + i) * 4] + 22000) / 64, vz = (pi[(f * 4 + i) * 4 + 2] + 22000) / 64; x0 = Math.min(x0, vx); x1 = Math.max(x1, vx); z0 = Math.min(z0, vz); z1 = Math.max(z1, vz); }
    var mk = by[f * 32 + 7], lies = by[f * 32 + 6] === 0 && (!pi[f * 16 + 1] || by[f * 32 + 7] === 1 && pi[f * 16 + 1] < 6), q9 = lies && (x1 - x0 > 60 || z1 - z0 > 60) ? big : Math.max(0, Math.min(cn - 1, Math.min(cw - 1, Math.max(0, (x0 + x1) / 2 / CH | 0)) + cw * Math.max(0, (z0 + z1) / 2 / CH | 0))) + (mk > 7 && mk < 14 ? 2 * cn : lies ? cn : 0), P = parts[q9]; of[f] = q9; P.n++;
    P.lo[0] = Math.min(P.lo[0], x0); P.hi[0] = Math.max(P.hi[0], x1); P.lo[2] = Math.min(P.lo[2], z0); P.hi[2] = Math.max(P.hi[2], z1); for(i = 0; i < 4; i++){ var vy = pi[(f * 4 + i) * 4 + 1] / 64; P.lo[1] = Math.min(P.lo[1], vy); P.hi[1] = Math.max(P.hi[1], vy); }
  }
  for(i = 0, f = 0; i <= big; i++){ parts[i].at = f; tally[i] = f; f += parts[i].n; }
  o8 = new Uint8Array(cubeAt * 32); for(f = 0; f < cubeAt; f++) o8.set(by.subarray(f * 32, f * 32 + 32), tally[of[f]]++ * 32); by.set(o8);
  var faces = nv / 4;
  var idx = new Uint32Array(faces * 6); for(i = 0; i < faces; i++) idx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
  vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(vb, 0, nv * 8), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.SHORT, false, 8, 0); gl.enableVertexAttribArray(1); gl.vertexAttribIPointer(1, 2, gl.UNSIGNED_BYTE, 8, 6);
  count = cubeAt * 6; cube = cubeAt * 24;
}
// The two pictures the ground is drawn from (see NAT and PAVE), one cell to half a block.
var KG = null, KH = .0625;   // the kerbs: how high (19 cm), and the two softened pictures they are traced from
function groundMap(face){
  var nx = D.nx * 2, ny = D.ny * 2, N = nx * ny, i, j, k, a, b, hard = new Uint8Array(N), road = new Uint8Array(N), cls = new Uint8Array(N), wild = D.kinds.map(function(q){ return /^(crop\d|earth|straw|river|wild)$/.test(q[0]); });
  // 0 grows, 1 paved, 2 a wall, which takes after whatever stands beside it
  var ways = D.ways || [], off = new Uint8Array(N).fill(128), run = new Uint8Array(N), near = new Float32Array(N).fill(99), high = new Uint8Array(N), step1 = new Uint8Array(N), chain = [], from = [];   // step1: how far along its road each cell lies, and whether that road has a painted line
  for(k = 0; k < N; k++){ var m = M2[k]; if(H2[k]) hard[k] = 2; else if(m < 2 || m === 7 || m >= 16 && wild[m - 16]) hard[k] = 0; else { hard[k] = 1; cls[k] = m; if(m === 3) road[k] = 1; } }
  // At a crossing the longer road runs straight through and the other begins at its edge, the way the slabs are poured.
  for(i = 0, a = -1; i < ways.length; i += 6){ if(!i || !(ways[i] === ways[i - 4] && ways[i + 1] === ways[i - 3] && ways[i + 4] === ways[i - 2])) chain.push([0, ++a]); from.push(a, chain[a][0]); chain[a][0] += Math.hypot(ways[i + 2] - ways[i], ways[i + 3] - ways[i + 1]); }
  chain.slice().sort(function(p, q){ return q[0] - p[0]; }).forEach(function(q, n){ chain[q[1]].push(n); });
  for(i = 0; i < ways.length; i += 6){
    var x0 = ways[i] * 2, z0 = ways[i + 1] * 2, x1 = ways[i + 2] * 2, z1 = ways[i + 3] * 2, w = ways[i + 4] * 2, L = Math.hypot(x1 - x0, z1 - z0) || 1, u = (x1 - x0) / L, v = (z1 - z0) / L, g = w + 3, an = Math.atan2(v, u); if(an < 0) an += Math.PI; if(an >= Math.PI) an -= Math.PI; var fl = Math.cos(an) * u + Math.sin(an) * v < 0 ? -1 : 1, qa = Math.round(an / Math.PI * 255) / 255 * Math.PI, ph = fl * (from[i / 3 + 1] + L / 4) - ((x0 + x1) * Math.cos(qa) + (z0 + z1) * Math.sin(qa)) / 4; ph = Math.round((ph / 6 - Math.floor(ph / 6)) * 28) % 28; ph += ways[i + 5] === 3 ? 224 : 196; if(ways[i + 5] === 4) ph = 252;   // numbers from 196 on are free: what the ground is made of ends at 195
    for(j = Math.max(0, Math.floor(Math.min(z0, z1) - g)); j < Math.min(ny, Math.max(z0, z1) + g); j++) for(a = Math.max(0, Math.floor(Math.min(x0, x1) - g)); a < Math.min(nx, Math.max(x0, x1) + g); a++){
      var px = a + .5 - x0, pz = j + .5 - z0, t = px * u + pz * v, c = (pz * u - px * v) * fl, e = Math.max(0, -t, t - L), q = Math.hypot(c, e) + (ways[i + 5] === 4 ? 1 : ways[i + 5] ? 0 : 4); if(ways[i + 5] && ways[i + 5] < 4 && q <= w) q -= 9000 - chain[from[i / 3]][2] * 50; k = j * nx + a; if(q > g + 4 || q >= near[k]) continue;
      near[k] = q; step1[k] = ph; off[k] = Math.max(0, Math.min(255, Math.round(127.5 + c / 2 / 8 * 255))); run[k] = Math.round(an / Math.PI * 255); high[k] = ways[i + 5] === 2; if(high[k] && cls[k] === 3) cls[k] = 254;
    }
  }
  // Roads and paths keep their true edges: how far each cell is from the edge of the nearest one is worked out from the traced lines, not from the
  // cells, and where two roads meet the corner between them is rounded. Only paving that no line explains (yards, squares) is left to the cells.
  var lines = [1, 0].map(function(isRoad){
    var A = new Float32Array(N).fill(99), B = new Float32Array(N).fill(99), DA = new Float32Array(N), DB = new Float32Array(N), T = new Float32Array(N).fill(99), TD = new Float32Array(N), seen = [], R = isRoad ? 3.4 : 1.6, merge = function(){
      seen.forEach(function(k){ if(T[k] < A[k]){ B[k] = A[k]; DB[k] = DA[k]; A[k] = T[k]; DA[k] = TD[k]; } else if(T[k] < B[k]){ B[k] = T[k]; DB[k] = TD[k]; } T[k] = 99; }); seen = []; };
    for(var i = 0; i < ways.length; i += 6){ if((ways[i + 5] > 0 && ways[i + 5] < 4) !== !!isRoad) continue;
      if(i && !(ways[i] === ways[i - 4] && ways[i + 1] === ways[i - 3] && ways[i + 4] === ways[i - 2])) merge();
      var x0 = ways[i] * 2, z0 = ways[i + 1] * 2, x1 = ways[i + 2] * 2, z1 = ways[i + 3] * 2, w = ways[i + 4] * 2, L = Math.hypot(x1 - x0, z1 - z0) || 1, u = (x1 - x0) / L, v = (z1 - z0) / L, g = w + R + 1, an = Math.atan2(v, u);
      for(var j = Math.max(0, Math.floor(Math.min(z0, z1) - g)); j < Math.min(ny, Math.max(z0, z1) + g); j++) for(var a = Math.max(0, Math.floor(Math.min(x0, x1) - g)); a < Math.min(nx, Math.max(x0, x1) + g); a++){
        var px = a + .5 - x0, pz = j + .5 - z0, t = px * u + pz * v, d = Math.hypot(pz * u - px * v, Math.max(0, -t, t - L)) - w, k = j * nx + a; if(d < R + 1 && d < T[k]){ if(T[k] === 99) seen.push(k); T[k] = d; TD[k] = an; }
      } }
    merge(); for(var k = 0; k < N; k++) if(B[k] < R && A[k] > -1){ var r = R * Math.abs(Math.sin(DA[k] - DB[k])); if(B[k] < r) A[k] = Math.min(A[k], Math.max(r, A[k]) - Math.hypot(Math.max(0, r - A[k]), r - B[k])); }
    return A; });
  var RD = lines[0], PD = lines[1], area = function(on, more){   // the cells of `on` that lie beyond the lines, and those of `more` within three steps of them
    var o = new Uint8Array(N), q = [], n, k; for(k = 0; k < N; k++) if(on(k)){ o[k] = 1; q.push(k); }
    for(n = 0; n < 3; n++){ var f = []; q.forEach(function(k){ [k - 1, k + 1, k - nx, k + nx].forEach(function(c){ if(c >= 0 && c < N && !o[c] && more(c)){ o[c] = 1; f.push(c); } }); }); q = f; } return o; };
  var roadArea = area(function(k){ return road[k] && RD[k] > 1.7; }, function(k){ return road[k]; }), isPath = function(k){ return cls[k] !== 3 && PD[k] < 1.7; };
  var hardArea = area(function(k){ return hard[k] === 1 && (cls[k] === 3 || cls[k] === 254 ? roadArea[k] : PD[k] > 1.7); }, function(k){ return hard[k] === 1; }), line = function(d){ return Math.max(0, Math.min(1, .5 - d * .34)); };
  // Where a yard runs up to a road the true edge divides them: cells of road beyond it take after the yard, cells of yard within it after the road.
  var turned = []; for(k = 0; k < N; k++) if(hard[k] === 1 && RD[k] > -2 && RD[k] < 2.5){ var isR = cls[k] === 3 || cls[k] === 254; if(isR !== RD[k] > 0) continue; if(isR && roadArea[k]) continue;
    for(b = 1; b < 4; b++){ var to = [k - b, k + b, k - b * nx, k + b * nx].filter(function(c){ return c >= 0 && c < N && hard[c] === 1 && (cls[c] === 3 || cls[c] === 254) !== isR && (b < 2 || hard[k + (c - k) / b] === 1 && (b < 3 || hard[k + (c - k) / b * 2] === 1)); }); if(to.length){ turned.push(k, cls[to[0]]); break; } } }
  for(k = 0; k < turned.length; k += 2) cls[turned[k]] = turned[k + 1];
  // Softened with a small bell curve over the cells that count, so a staircase of cells becomes a curve; the paving under the soft edge is its neighbour's.
  var soft = function(src, one){ var A = new Float32Array(N), W = new Float32Array(N), B = [1, 4, 6, 4, 1], T; for(k = 0; k < N; k++){ if(hard[k] !== 2){ A[k] = src[k] === one ? 1 : 0; W[k] = 1; } } [1, nx].forEach(function(s){ [A, W].forEach(function(X){ T = X.slice(); for(k = 2 * s; k < N - 2 * s; k++) if(edge[k]) X[k] = (T[k - 2 * s] + T[k + 2 * s] + 4 * (T[k - s] + T[k + s]) + 6 * T[k]) / 16; }); }); for(k = 0; k < N; k++) A[k] = W[k] > .02 ? A[k] / W[k] : 0; return A; };
  var edge = new Uint8Array(N); for(j = 3; j < ny - 3; j++) for(i = 3; i < nx - 3; i++){ k = j * nx + i; if(hard[k] !== hard[k + 1] || hard[k] !== hard[k + nx] || road[k] !== road[k + 1] || road[k] !== road[k + nx]) for(b = -3; b < 4; b++) for(a = -3; a < 4; a++) edge[k + b * nx + a] = 1; }
  for(k = 0; k < N; k++) if(hard[k] === 1) hardArea[k] = hardArea[k] ? 1 : 0;
  var P = soft(hardArea, 1), Q = soft(roadArea, 1); for(k = 0; k < N; k++) if(hard[k] !== 2){ var q1 = line(RD[k]); Q[k] = Math.max(Q[k], q1); P[k] = Math.max(P[k], q1, line(PD[k])); if(!cls[k] && RD[k] < 1.6) cls[k] = high[k] ? 254 : 3; }
  KG = { P: P, Q: Q, c: cls, nx: nx }; kerbs(face); return function(){
  var dry = new Float32Array(N), rough = new Float32Array(N), tn = unrle(D.tone || [9, D.nx * D.ny], D.nx * D.ny), ga = new Uint8Array(N * 4), gb = new Uint8Array(N * 4);
  for(k = 0; k < N; k++) if(!cls[k]) for(b = 1; b < 4 && !cls[k]; b++) { var n4 = edge[k] && [k - b, k + b, k - b * nx, k + b * nx, k - b - b * nx, k + b + b * nx, k - b + b * nx, k + b - b * nx]; if(n4) for(a = 0; a < 8; a++) if(n4[a] >= 0 && n4[a] < N && hard[n4[a]] === 1){ gb[k * 4] = cls[n4[a]] || 3; break; } if(gb[k * 4]) break; }
  // Under a tree the soil is bare and littered with leaves.
  var shade2 = new Uint8Array(N); for(k = 0; k < D.trees.length; k += 3) if((D.trees[k + 2] / 3 | 0) !== 2){ var r = [2, 3, 4][D.trees[k + 2] % 3]; for(b = -r; b <= r; b++) for(a = -r; a <= r; a++){ var h2 = 1 - Math.hypot(a, b) / (r + .6); i = D.trees[k] + a; j = D.trees[k + 1] + b; if(h2 > 0 && i >= 0 && j >= 0 && i < nx && j < ny){ var s2 = j * nx + i; shade2[s2] = Math.max(shade2[s2], h2 * 120); } } }
  // Broad patches, some lusher and some drier, wandering in and out of one another.
  var zw = (nx >> 2) + 2, zh = (ny >> 2) + 2, Z = new Float32Array(zw * zh), rnd = function(x, y){ var v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); }, soft2 = function(x, y){ var a = Math.floor(x), b = Math.floor(y), f = x - a, g = y - b; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return (rnd(a, b) * (1 - f) + rnd(a + 1, b) * f) * (1 - g) + (rnd(a, b + 1) * (1 - f) + rnd(a + 1, b + 1) * f) * g; };
  for(j = 0; j < zh; j++) for(i = 0; i < zw; i++){ var X = i * 2, Y = j * 2, X2 = X + 3 * soft2(X * .13 + 5, Y * .13 + 5), Y2 = Y + 3 * soft2(X * .13 + 50, Y * .13 + 50); Z[j * zw + i] = (soft2(X2 * .06, Y2 * .06) - .5) * .17 + (soft2(X2 * .21 + 9, Y2 * .21 + 9) - .5) * .2; }
  for(j = 0; j < ny; j++) for(i = 0; i < nx; i++){
    k = j * nx + i; var fx = Math.max(0, i / 2 - .25), fz = Math.max(0, j / 2 - .25), ix = Math.min(D.nx - 2, fx | 0), iz = Math.min(D.ny - 2, fz | 0), o = iz * D.nx + ix, ax = fx - ix, az = fz - iz, t0 = tn[o], t1 = tn[o + 1], t2 = tn[o + D.nx], t3 = tn[o + D.nx + 1];
    var zx = i / 4, zz = j / 4, zi = zx | 0, zj = zz | 0, zo = zj * zw + zi, za = zx - zi, zb = zz - zj, swell = (Z[zo] * (1 - za) + Z[zo + 1] * za) * (1 - zb) + (Z[zo + zw] * (1 - za) + Z[zo + zw + 1] * za) * zb;
    var d = swell + (((t0 & 31) * (1 - ax) + (t1 & 31) * ax) * (1 - az) + ((t2 & 31) * (1 - ax) + (t3 & 31) * ax) * az) / 31, ro = (((t0 >> 5) * (1 - ax) + (t1 >> 5) * ax) * (1 - az) + ((t2 >> 5) * (1 - ax) + (t3 >> 5) * ax) * az) / 3; if(shade2[k] && d < .72) d += (.72 - d) * shade2[k] / 255;
    ga[k * 4] = P[k] * 255; ga[k * 4 + 1] = Q[k] * 255; ga[k * 4 + 2] = Math.max(0, Math.min(1, d)) * 255; ga[k * 4 + 3] = ro * 255; if(cls[k]) gb[k * 4] = cls[k]; if(gb[k * 4] === 3) gb[k * 4] = step1[k] && step1[k] < 252 ? step1[k] : 196; else if(gb[k * 4] === 4 && step1[k] === 252) gb[k * 4] = 252; gb[k * 4 + 1] = off[k]; gb[k * 4 + 2] = run[k]; gb[k * 4 + 3] = HR[k];
  }
  [[16, ga], [17, gb]].forEach(function(q){ gl.activeTexture(gl.TEXTURE0 + q[0]); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, nx, ny, 0, gl.RGBA, gl.UNSIGNED_BYTE, q[1]); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function(f){ gl.texParameteri(gl.TEXTURE_2D, f, gl.LINEAR); }); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function(f){ gl.texParameteri(gl.TEXTURE_2D, f, gl.CLAMP_TO_EDGE); }); }); gl.activeTexture(gl.TEXTURE0);
  };
}
function soften(A, x, z){ var nx = KG.nx, u = Math.max(0, Math.min(nx - 1.01, x * 2 - .5)), v = Math.max(0, Math.min(D.ny * 2 - 1.01, z * 2 - .5)), i = u | 0, j = v | 0, k = j * nx + i; u -= i; v -= j; return (A[k] * (1 - u) + A[k + 1] * u) * (1 - v) + (A[k + nx] * (1 - u) + A[k + nx + 1] * u) * v; }
function kerbed(x, z){ return soften(KG.P, x, z) - soften(KG.Q, x, z) < .12 && KG.c[Math.floor(z * 2) * KG.nx + Math.floor(x * 2)] === 3 && !H2[Math.floor(z * 2) * KG.nx + Math.floor(x * 2)]; }
function kerbAt(x, z){   // how high the ground stands just beyond a road's edge: the kerb, then turf falling back to the lawn
  var d = KG ? (.5 - soften(KG.Q, x, z)) * 1.47 : -1; return d < 0 || d > .7 || !kerbed(x, z) ? 0 : d < .12 ? KH : KH * (.7 - d) / .58; }
// Real kerb stones along both sides of every road, and the turf level with them (Yatharth, and the campus tour of 2025). The edge is the line where
// the softened picture of the roads passes one half: traced cell by cell, joined into long runs, then thinned to as few straight pieces as it needs.
function kerbs(face){
  var Q = KG.Q, nx = KG.nx, ny = D.ny * 2, next = {}, prev = {}, spot = {}, i, j, mat = 16 + D.kinds.findIndex(function(q){ return q[0] === 'kerbst'; });
  var cut = function(a, b){ return (.5 - a) / (b - a); }, put = function(id, x, z){ spot[id] = [(x + .5) / 2, (z + .5) / 2]; return id; };
  for(j = 0; j < ny - 1; j++) for(i = 0; i < nx - 1; i++){
    var k = j * nx + i, a = Q[k], b = Q[k + 1], c = Q[k + nx + 1], d = Q[k + nx], n = (a > .5 ? 1 : 0) + (b > .5 ? 2 : 0) + (c > .5 ? 4 : 0) + (d > .5 ? 8 : 0); if(!n || n === 15) continue;
    var T = function(){ return put(k * 2, i + cut(a, b), j); }, B = function(){ return put((k + nx) * 2, i + cut(d, c), j + 1); }, L = function(){ return put(k * 2 + 1, i, j + cut(a, d)); }, R = function(){ return put(k * 2 + 3, i + 1, j + cut(b, c)); }, add = function(p, q){ next[p] = q; prev[q] = p; };   // the road always on the same hand
    if(n === 1) add(L(), T()); else if(n === 2) add(T(), R()); else if(n === 3) add(L(), R()); else if(n === 4) add(R(), B()); else if(n === 5){ add(L(), T()); add(R(), B()); } else if(n === 6) add(T(), B()); else if(n === 7) add(L(), B());
    else if(n === 8) add(B(), L()); else if(n === 9) add(B(), T()); else if(n === 10){ add(T(), R()); add(B(), L()); } else if(n === 11) add(B(), R()); else if(n === 12) add(R(), L()); else if(n === 13) add(R(), T()); else add(T(), L());
  }
  var used = {}, out = function(p){ var e = .12, x = soften(Q, p[0] - e, p[1]) - soften(Q, p[0] + e, p[1]), z = soften(Q, p[0], p[1] - e) - soften(Q, p[0], p[1] + e), l = Math.hypot(x, z) || 1; return [x / l, z / l]; };
  var up = function(m, q){ var s = 0; for(var w = 0; w < 4; w++){ var o = (w + 1) % 4; s += q[w][0] * q[o][2] - q[o][0] * q[w][2]; } if(s > 0) q.reverse(); face(0, m, [].concat.apply([], q)); };
  var run = function(P){   // one unbroken length of kerb
    var len = 0, keep = [0, P.length - 1], w; for(w = 1; w < P.length; w++) len += Math.hypot(P[w][0] - P[w - 1][0], P[w][1] - P[w - 1][1]); if(len < 1.2) return;
    var thin = function(a, b){ var far = 0, at = 0, dx = P[b][0] - P[a][0], dz = P[b][1] - P[a][1], l = Math.hypot(dx, dz); for(var w = a + 1; w < b; w++){ var d = l < .01 ? Math.hypot(P[w][0] - P[a][0], P[w][1] - P[a][1]) : Math.abs((P[w][0] - P[a][0]) * dz - (P[w][1] - P[a][1]) * dx) / l; if(d > far){ far = d; at = w; } } if(far > .035){ keep.push(at); thin(a, at); thin(at, b); } };
    thin(0, P.length - 1); keep.sort(function(a, b){ return a - b; }); var S = keep.map(function(w){ return P[w]; }), ends = Math.hypot(S[0][0] - S[S.length - 1][0], S[0][1] - S[S.length - 1][1]) > .6;
    var low = function(a, b){ var l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.min(.5, .4 / l); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }; if(ends){ S.splice(1, 0, low(S[0], S[1])); S.splice(S.length - 1, 0, low(S[S.length - 1], S[S.length - 2])); }
    var G = S.map(function(p, w){ var o = out(p), h = ends && (!w || w === S.length - 1) ? 0 : KH; return [p, [p[0] + o[0] * .12, p[1] + o[1] * .12], [p[0] + o[0] * .7, p[1] + o[1] * .7], h]; });
    for(w = 1; w < G.length; w++){ var a = G[w - 1], b = G[w], ox = a[1][0] - a[0][0] + b[1][0] - b[0][0], oz = a[1][1] - a[0][1] + b[1][1] - b[0][1], r = (b[0][0] - a[0][0]) * -oz + (b[0][1] - a[0][1]) * ox > 0 ? [b, a] : [a, b];
      face(6, mat, [r[0][0][0], 0, r[0][0][1], r[0][0][0], r[0][3], r[0][0][1], r[1][0][0], r[1][3], r[1][0][1], r[1][0][0], 0, r[1][0][1]]);
      up(mat, [[a[0][0], a[3], a[0][1]], [a[1][0], a[3], a[1][1]], [b[1][0], b[3], b[1][1]], [b[0][0], b[3], b[0][1]]]);
      up(1, [[a[1][0], a[3], a[1][1]], [a[2][0], 0, a[2][1]], [b[2][0], 0, b[2][1]], [b[1][0], b[3], b[1][1]]]); }
  };
  var follow1 = function(id){ var P = []; while(id !== undefined && !used[id]){ used[id] = 1; P.push(spot[id]); id = next[id]; } if(id !== undefined && P.length > 2) P.push(spot[id]);
    var R = []; P.concat([null]).forEach(function(p){ var o = p && out(p), ok = p && kerbed(p[0] + o[0] * .1, p[1] + o[1] * .1); if(ok) R.push(p); else { if(R.length > 2) run(R); R = []; } }); };
  Object.keys(next).forEach(function(id){ if(prev[id] === undefined) follow1(+id); }); Object.keys(next).forEach(function(id){ if(!used[id]) follow1(+id); });
}
function tex(unit, data){
  var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, D.nx * 2, D.ny * 2, 0, gl.RED, gl.UNSIGNED_BYTE, data);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}
// For each column, how high the shade reaches: walk toward the sun and see what stands in the way.
var shadeKey = '', peak = 1, talls = null, job = null;
function shade(s, bit){   // bit: the time is being dragged, so the work is cut into slices of a few milliseconds and the picture never waits for it
  var key = s.map(function(v){ return v.toFixed(2); }).join(); if(key === shadeKey && !(job && !bit)) return; if(bit && job) return void (job.next = s);
  // Heights and results are in eighths of a block, steps in half blocks. The tallest thing sets how far a shadow can reach.
  var nx = D.nx * 2, ny = D.ny * 2, hl = Math.hypot(s[0], s[2]) || 1e-6, dx = s[0] / hl, dz = s[2] / hl, drop = s[1] / hl * 4, n = Math.min(56, Math.ceil(peak / drop)), J = { out: new Uint8Array(nx * ny), sx: [], sz: [], sd: [], n: n, at: 0, next: null }, k;
  shadeKey = key; if(!talls || talls.of !== HT){ talls = []; for(k = 0; k < HT.length; k++) if(HT[k]) talls.push(k); talls = Int32Array.from(talls); talls.of = HT; }
  for(k = 1; k <= n; k++){ J.sx.push(Math.round(dx * k)); J.sz.push(Math.round(dz * k)); J.sd.push(k * drop); }
  if(bit){ job = J; setTimeout(slice, 0); } else { job = null; cast(J, 1e9); }
}
function slice(){ var J = job; if(!J || !ready) return void (job = null); if(!cast(J, 4)) return void setTimeout(slice, 6); job = null; touch(); if(J.next) shade(J.next, true); }
function cast(J, ms){   // true once the whole campus is done
  var nx = D.nx * 2, ny = D.ny * 2, out = J.out, end = performance.now() + ms, n = J.n, sx = J.sx, sz = J.sz, sd = J.sd;
  while(J.at < talls.length){
    for(var stop = Math.min(talls.length, J.at + 400); J.at < stop; J.at++){
      var q = talls[J.at], i = q % nx, j = (q - i) / nx, h = HT[q];   // each tall cell throws its shade away from the sun
      for(var k = 0; k < n; k++){ var v = h - sd[k]; if(v <= 0) break; var x = i - sx[k], z = j - sz[k]; if(x < 0 || z < 0 || x >= nx || z >= ny) break; var c = z * nx + x; if(v > out[c]) out[c] = v; }
    }
    if(J.at < talls.length && performance.now() > end) return false;
  }
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texS); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, nx, ny, gl.RED, gl.UNSIGNED_BYTE, out); return true;
}

/* ---- on foot: the campus at its real size (a block is 3.07 m, the student 1.8 m) ---- */
var ROOMY = 5.2;   // the rooms are built 5.2 times larger than the campus; you walk in them in campus sizes and only the picture is scaled
var play = null, solids = null, others = [], TALL = .5, STEP = .2, GIRTH = .105;
function solidGrid(){   // every wall, rail, step and trunk, listed under the blocks of ground it stands over
  if(solids) return solids; solids = { at: {}, b: [] };
  var add = function(x0, z0, x1, z1, y0, y1){ var n = solids.b.push([x0, z0, x1, z1, y0, y1]) - 1; for(var j = Math.floor(z0); j <= Math.floor(z1); j++) for(var i = Math.floor(x0); i <= Math.floor(x1); i++){ var k = j * D.nx + i; (solids.at[k] = solids.at[k] || []).push(n); } };
  for(var k = 0; k < D.decks.length; k += 7){ var d = D.decks; add(d[k] / 4, d[k + 1] / 4, d[k + 2] / 4, d[k + 3] / 4, d[k + 4] / 4, d[k + 5] / 4); }
  for(k = 0; k < D.trees.length; k += 3){ var tk = D.trees[k + 2] / 3 | 0, w = tk === 2 ? 0 : tk === 3 ? .05 : (tk === 1 ? [.055, .075, .1] : [.065, .095, .135])[D.trees[k + 2] % 3], x = D.trees[k] / 2 + .25, z = D.trees[k + 1] / 2 + .25; if(w) add(x - w, z - w, x + w, z + w, 0, 1.6); }
  for(k = 0; k < (D.skew || []).length; k += 13){ var s = D.skew.slice(k + 1, k + 13); if(Math.min(s[1], s[4], s[7], s[10]) < 3) patches(s, .15, function(b){ add.apply(null, b); }); }   // nobody gets up to the higher ones
  slants().forEach(function(s){ if(s.wall[1] < 1) patches(s.wall, .15, function(b){ add.apply(null, b); }); });
  for(k = 0; k < (D.ring || []).length; k += 4){ var q = D.ring; patches([q[k], 0, q[k + 1], q[k], 3, q[k + 1], q[k + 2], 3, q[k + 3], q[k + 2], 0, q[k + 3]], .12, function(b){ add.apply(null, b); }); }   // the campus wall can't be climbed: people come in by the Main Gate
  for(k = 0; k < (D.wire || []).length; k += 4){ q = D.wire; patches([q[k], 0, q[k + 1], q[k], 1.2, q[k + 1], q[k + 2], 1.2, q[k + 3], q[k + 2], 0, q[k + 3]], .12, function(b){ add.apply(null, b); }); }   // barbed wire: nobody slips through or hops over
  if(D.scrub){ var on = unrle(D.scrub, D.nx * D.ny); for(k = 0; k < on.length; k++) if(on[k]){ var bx = k % D.nx, bz = k / D.nx | 0; for(; on[k + 1] && (k + 1) % D.nx; ) k++; add(bx + .1, bz + .1, k % D.nx + .9, bz + .9, 0, 1.2); } }   // too thick to walk through
  var g = D.clear || []; for(k = 0; k < g.length; k += 6) add(g[k], g[k + 1], g[k + 2], g[k + 3], g[k + 4], g[k + 5]);
  return solids;
}
// What a body this wide meets around (x, z): is anything between y0 and y1, and the highest floor not above `y0`.
function meetIn(x, z, r, y0, y1){
  var R = D.rooms[play.room], k = ROOMY * 4, o = { hit: false, floor: 0 }, x0 = (x - r) * k, x1 = (x + r) * k, z0 = (z - r) * k, z1 = (z + r) * k; y0 *= k; y1 *= k;
  if(x0 < 0 || z0 < 0 || x1 > R.size[0] * 4 || z1 > R.size[1] * 4) o.hit = true;
  [R.r, R.shut].forEach(function(L){ for(var q = 0; q < L.length; q += 7){ if(L[q] >= x1 || L[q + 2] <= x0 || L[q + 1] >= z1 || L[q + 3] <= z0) continue; if(L[q + 5] <= y0){ if(L[q + 5] / k > o.floor) o.floor = L[q + 5] / k; } else if(L[q + 4] < y1) o.hit = true; } });
  return o;
}
function meet(x, z, r, y0, y1){
  if(play && play.room) return meetIn(x, z, r, y0, y1);
  var x0 = x - r, x1 = x + r, z0 = z - r, z1 = z + r, o = { hit: false, floor: 0 }, S = solidGrid(), i, j;
  if(x0 < 1 || z0 < 1 || x1 > D.nx - 1 || z1 > D.ny - 1){ o.hit = true; return o; }
  for(j = Math.floor(z0 * 2); j <= Math.floor(z1 * 2); j++) for(i = Math.floor(x0 * 2); i <= Math.floor(x1 * 2); i++){ var h = H2[j * D.nx * 2 + i]; if(h > y0) o.hit = true; else if(h > o.floor) o.floor = h; }
  for(j = Math.floor(z0); j <= Math.floor(z1); j++) for(i = Math.floor(x0); i <= Math.floor(x1); i++){ var L = S.at[j * D.nx + i]; if(L) for(var q = 0; q < L.length; q++){ var b = S.b[L[q]]; if(b[0] >= x1 || b[2] <= x0 || b[1] >= z1 || b[3] <= z0) continue; if(b[5] <= y0){ if(b[5] > o.floor) o.floor = b[5]; } else if(b[4] < y1) o.hit = true; } }
  return o;
}
function walk(dt){
  var P = play, s = Math.min(.05, dt / 1000), c = Math.cos(P.yaw), n = Math.sin(P.yaw), top = P.run ? 2.75 : 1.3, k = 1 - Math.exp(-s * (P.air ? 3 : 11)), m = Math.min(1, Math.hypot(P.mx, P.my));   // an easy jog of 4 m/s, a sprint of 8.5
  if(P.ride){   // a cycle goes where it points: it turns toward where you push, tighter when slow, and rolls on when you let go. 9 m/s, 15 flat out
    var v = P.vx * Math.sin(P.a) + P.vz * Math.cos(P.a), t0 = m > .1 ? Math.atan2(c * P.mx - n * P.my, -n * P.mx - c * P.my) - P.a : 0; t0 = Math.atan2(Math.sin(t0), Math.cos(t0));
    P.a += Math.max(-1, Math.min(1, t0 * 2.5)) * (3.4 - Math.min(1.6, v * .4)) * s; var want = m > .1 ? (P.run ? 4.9 : 2.9) * m * Math.max(.2, Math.cos(t0)) : 0; v += (want - v) * (1 - Math.exp(-s * (want > v ? 1.6 : m > .1 ? 3 : 1.3))); if(v < .03) v = 0;
    P.vx = Math.sin(P.a) * v; P.vz = Math.cos(P.a) * v; P.jump = false;
  } else P.vx += ((c * P.mx - n * P.my) * top - P.vx) * k, P.vz += ((-n * P.mx - c * P.my) * top - P.vz) * k;
  if(P.jump && !P.air){ P.vy = 2.6; P.air = true; }
  var go = Math.hypot(P.vx, P.vz) * s, parts = Math.max(1, Math.ceil(go / .05)), dx = P.vx * s / parts, dz = P.vz * s / parts, lift = P.air ? .06 : P.ride ? .14 : STEP;   // a cycle takes a kerb, not a flight of steps
  if(meet(P.x, P.z, GIRTH, P.y + lift, P.y + TALL).hit) free: for(var r = .03; r < .6; r += .03) for(var w = 0; w < 6.28; w += .4) if(!meet(P.x + Math.cos(w) * r, P.z + Math.sin(w) * r, GIRTH, P.y + lift, P.y + TALL).hit){ P.x += Math.cos(w) * r; P.z += Math.sin(w) * r; break free; }   // caught on the edge of a bench: slip off it
  for(var i = 0; i < parts; i++){   // each way on its own, so you slide along a wall and don't stick to it
    if(!meet(P.x + dx, P.z, GIRTH, P.y + lift, P.y + TALL).hit) P.x += dx; else P.vx = 0;
    if(!meet(P.x, P.z + dz, GIRTH, P.y + lift, P.y + TALL).hit) P.z += dz; else P.vz = 0;
  }
  var floor = Math.max(meet(P.x, P.z, GIRTH, P.y + lift, P.y + TALL).floor, P.room ? 0 : kerbAt(P.x, P.z));
  // A kerb has to be climbed: it takes most of the speed out of a walk, more out of a cycle. Coming off it only jolts.
  if(!P.air && !P.room){ var rise = floor - (P.on || 0); if(Math.abs(rise) > .03 && Math.abs(rise) < .08){ var keep1 = rise > 0 ? P.ride ? .3 : .4 : .75; P.vx *= keep1; P.vz *= keep1; } } P.on = floor;
  if(P.air || floor < P.y - STEP * 1.1){ P.air = true; P.vy -= 7.2 * s; var y = P.y + P.vy * s; if(P.vy > 0 && meet(P.x, P.z, GIRTH, P.y + lift, y + TALL).hit){ P.vy = 0; y = P.y; } if(y <= floor && P.vy <= 0){ y = floor; P.vy = 0; P.air = false; } P.y = y; } else P.y = floor;
  P.eyeY += (P.y - P.eyeY) * (1 - Math.exp(-s * (P.air ? 30 : 14)));
  P.pace = Math.hypot(P.vx, P.vz); P.step += P.ride ? Math.min(P.pace, 3) * 3 * s : Math.min(P.pace, 1.75) * 8.5 * s;
  if(P.pace > .08 && !P.ride){ var t = Math.atan2(P.vx, P.vz) - P.a; t = Math.atan2(Math.sin(t), Math.cos(t)); P.a += t * (1 - Math.exp(-s * 12)); }
  P.wide += ((P.pace > (P.ride ? 3.2 : 1.6) && P.run ? 1 : 0) - P.wide) * (1 - Math.exp(-s * 5)); P.dt = s;
  if(P.ride && P.pace > .5){ var q = P.a - Math.PI - P.yaw; P.yaw += Math.atan2(Math.sin(q), Math.cos(q)) * (1 - Math.exp(-s * .9)); }   // the camera swings round behind the cycle
}
// Over the right shoulder. The camera is a small ball pushed out from the head; a wall in its way keeps it nearer.
function follow(){
  var P = play, cp = Math.cos(P.pitch), sp = Math.sin(P.pitch), cy = Math.cos(P.yaw), sy = Math.sin(P.yaw), at = [P.x, P.eyeY + (P.first ? .52 : .54) + (P.ride ? .06 : 0), P.z];
  cam.x = P.x; cam.z = P.z; cam.yaw = P.yaw; cam.pitch = P.pitch; cam.d = 26;
  if(P.first) return at;
  var free = function(d, m){ for(var t = 0; t < m; t += .05){ var u = Math.min(m, t + .05), y = at[1] + d[1] * u; if(y < .09 || meet(at[0] + d[0] * u, at[2] + d[2] * u, .1, y - .1, y + .1).hit) return t; } return m; };
  var s = free([cy, 0, -sy], .36); at = [at[0] + cy * s, at[1], at[2] - sy * s];
  var b = [sy * cp, sp, cy * cp], m = free(b, P.dist + (P.ride ? .35 : 0) + .5 * P.wide); P.gap = m < P.gap ? m : P.gap + (m - P.gap) * (1 - Math.exp(-(P.dt || .016) * 6)); return [at[0] + b[0] * P.gap, at[1] + b[1] * P.gap, at[2] + b[2] * P.gap];
}

/* ---- camera ---- */
function mul(a, b){ var o = new Float32Array(16); for(var c = 0; c < 4; c++) for(var r = 0; r < 4; r++){ var s = 0; for(var k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; }
var F = 1 / Math.tan(.26), VP, eye, B;
function matrices(){
  var cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch), cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
  var f = [-sy * cp, -sp, -cy * cp], r = [cy, 0, -sy], u = [-sy * sp, cp, -cy * sp], low = Math.max(cam.d < 40 ? .02 : .1, cam.pitch), back = Math.cos(low) * cam.d;
  if(play){ var K = play.room ? ROOMY : 1; eye = play.eye = follow().map(function(v){ return v * K; }); cp = Math.cos(cam.pitch); } else eye = [cam.x + sy * back, cam.h + Math.sin(low) * cam.d, cam.z + cy * back]; B = { f: f, r: r, u: u };   // below that the camera stays where it is and tilts up at the sky
  var dot = function(a){ return a[0] * eye[0] + a[1] * eye[1] + a[2] * eye[2]; }, n = play ? .055 * (K || 1) : Math.max(2, cam.d * .2), z = play ? 2600 : cam.d * 4 + 2500, asp = Math.min(W / H, 1.5);
  // On a wide screen the height sets the scale; on a tall one the width does, so a phone doesn't see only a sliver.
  // Looking up at the sky takes in twice as much of it, so a whole constellation fits.
  var up = Math.max(0, Math.min(1, (.02 - cam.pitch) * 3)), fy = F * Math.min(1, W / H / .8) * (1 - .5 * up * up * (3 - 2 * up)), fx;
  if(play) fy = 2.05 - .22 * play.wide; fx = fy * H / W;
  // Tilted low on a tall screen, the ground at the bottom of the picture is close by, so what counts as too close to draw has to be closer still.
  if(!play){ var down = sp + cp * (1 + off.y) / fy; B.foot = down > 0 ? eye[1] / down * .5 : 1e9; n = Math.max(cam.d < 40 ? .12 : 1, Math.min(n, B.foot)); }
  B.fx = fx; B.fy = fy; B.n = n; B.z = z;
  var V = new Float32Array([r[0],u[0],-f[0],0, r[1],u[1],-f[1],0, r[2],u[2],-f[2],0, -dot(r),-dot(u),dot(f),1]);
  // The land tips very slightly: a level sheet fitted to the survey heights (Copernicus) climbs 0.18 m to the west and 0.58 m south, per 1000 map units.
  if(!room && !(play && play.room)){ var tx = -0.00036, tz = 0.00113; for(var q = 0; q < 4; q++){ V[12 + q] -= (tx * eye[0] + tz * eye[2]) * V[4 + q]; V[q] += tx * V[4 + q]; V[8 + q] += tz * V[4 + q]; } }
  if(play && !play.room){ var dp = dip(play.x, play.z); for(q = 0; q < 4; q++) V[12 + q] += dp * V[4 + q]; }   // down in the hollow with whoever is walking there
  lens = function(n, z){ return mul(new Float32Array([fx,0,0,0, 0,fy,0,0, 0,0,-(z + n) / (z - n),-1, 0,0,-2 * z * n / (z - n),0]), V); }; VP = lens(n, z);
}
function project(x, y, z){
  var w = VP[3] * x + VP[7] * y + VP[11] * z + VP[15]; if(w <= 0) return null;
  return { x: ((VP[0] * x + VP[4] * y + VP[8] * z + VP[12]) / w + off.x + 1) / 2 * W, y: (1 - (VP[1] * x + VP[5] * y + VP[9] * z + VP[13]) / w - off.y) / 2 * H };
}
// The spot on flat ground under a point of the screen, or null in the sky and in the last stretch before it, where a pixel is a mile.
function ground(px, py){
  var a = (px / W * 2 - 1 - off.x) / B.fx, b = (1 - py / H * 2 - off.y) / B.fy, d = [0, 1, 2].map(function(i){ return B.f[i] + B.r[i] * a + B.u[i] * b; });
  if(d[1] > -.12 * Math.hypot(d[0], d[2])) return null;
  var t = -eye[1] / d[1]; return [eye[0] + d[0] * t, eye[2] + d[2] * t];
}
function pick(px, py){
  if(!ready || room) return null;
  var a = (px / W * 2 - 1 - off.x) / B.fx, b = (1 - py / H * 2 - off.y) / B.fy, d = [0, 1, 2].map(function(i){ return B.f[i] + B.r[i] * a + B.u[i] * b; });
  if(d[1] >= 0) return null;
  for(var t = (18 - eye[1]) / d[1]; t < 5000; t += .35){
    var x = eye[0] + d[0] * t, y = eye[1] + d[1] * t, z = eye[2] + d[2] * t, i = Math.floor(x), j = Math.floor(z), out = i < 0 || j < 0 || i >= D.nx || j >= D.ny;
    if(y < 0){   // open ground: the nearest named place, if one is close
      var best = null, bd = 9; Object.keys(D.places).forEach(function(n){ var p = D.places[n], r = Math.hypot(p[1] - x, p[2] - z); if(r < bd){ bd = r; best = { name: p[0], id: n, x: p[1], z: p[2], h: 2 }; } });
      return best;
    }
    if(!out && H0[j * D.nx + i] > y){ var k = M0[j * D.nx + i]; if(k < 16 || !D.kinds[k - 16][1]) return null; return { name: D.kinds[k - 16][1], id: D.kinds[k - 16][0], x: x, z: z, h: H0[j * D.nx + i] }; }
  }
  return null;
}

/* ---- drawing ---- */
function boxAt(m, sx, sy, sz, ox, oy, oz, base, piv, ang){   // a scaled cube at an offset, swung about a pivot height, then placed by `base`
  var c = Math.cos(ang || 0), s = Math.sin(ang || 0), p = piv || 0;
  var M = new Float32Array([sx,0,0,0, 0,sy * c,sy * s,0, 0,-sz * s,sz * c,0, ox, p + (oy - p) * c - oz * s, (oy - p) * s + oz * c, 1]);
  gl.uniformMatrix4fv(U.uM, false, mul(base, M)); gl.uniform1i(U.uMat, m); gl.drawElements(gl.TRIANGLES, 36, gl.UNSIGNED_INT, cube);
}
function place(x, y, z, a, s){ var c = Math.cos(a) * s, n = Math.sin(a) * s; return new Float32Array([c,0,-n,0, 0,s,0,0, n,0,c,0, x,y,z,1]); }
function person(at){
  if(play){ others.forEach(function(q){ if((q.room || null) === (play.room || null) && Math.hypot(q.x - play.x, q.z - play.z) < 70) walker(q); }); if(play.bike && !play.room) cycle(place(play.bike.x, play.bike.y, play.bike.z, play.bike.a, .19), EX.bag); if(!play.first && play.gap >= .22) walker(play); return; }
  if(at){ var P0 = place(at[0], at[1], at[2], at[3] + Math.sin(tick * .5) * .12, 1); return body(P0, 0); }
  // Life size close up (1.8 m), and never taller than the smallest hut. From far off a small red arrow over the head shows where to look.
  var s = Math.max(.19, Math.min(.34, cam.d * .0045)), y = (D.rise || []).reduce(function(h, q){ return me.x >= q[0] && me.x < q[2] && me.z >= q[1] && me.z < q[3] ? Math.max(h, q[4]) : h; }, H0[(me.z | 0) * D.nx + (me.x | 0)]), hop = run ? Math.abs(Math.sin(me.step)) * .7 * s : 0, sw = run ? Math.sin(me.step) * .9 : 0;
  body(place(me.x, y + hop, me.z, me.a, s), sw);
  if(cam.d > 45){ gl.disable(gl.DEPTH_TEST); var q = place(me.x, y + hop + 3.2 * s, me.z, cam.yaw, Math.min(.9, cam.d * .0055)), up = .35 + .2 * Math.sin(tick * 3); for(var i = 0; i < 4; i++) boxAt(EX.bag, .22 + i * .26, .24, .22 + i * .26, 0, up + i * .24, 0, q); gl.enable(gl.DEPTH_TEST); }   // nothing hides the arrow
}
function walker(Q){   // you, or someone playing with you
  var k = play.room ? ROOMY : 1, go = Math.min(1, Q.pace / 1.3), up = Q.air || Q.ride ? 0 : Math.abs(Math.sin(Q.step)) * .1 * go * .19, P = place(Q.x * k, (Q.y + up + (Q.ride ? .1 : 0)) * k, Q.z * k, Q.a, .19 * k);
  if(Q.ride) cycle(place(Q.x, Q.y, Q.z, Q.a, .19), Q.shirt == null ? EX.bag : Q.shirt);
  body(P, Q.air ? .5 : Math.sin(Q.step) * (.55 * go + .3 * (Q.wide || 0)), Q.shirt, Q.ride);
}
function cycle(P, paint){   // wheels of turned bars, a frame, a seat and handlebars
  [-.9, .9].forEach(function(z){ var b = mul(P, new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,z,1])); for(var i = 0; i < 4; i++){ boxAt(EX.hair, .1, 1.14, .47, 0, 0, 0, b, .57, i * .785); boxAt(EX.rim, .13, .86, .355, 0, .14, 0, b, .57, i * .785); } });
  boxAt(paint, .11, .12, 1.15, 0, 1.18, .12, P); boxAt(paint, .1, .75, .11, 0, .55, -.38, P, .55, -.12); boxAt(paint, .1, 1.05, .11, 0, .52, .78, P, .57, -.12); boxAt(paint, .1, .1, .95, 0, .52, -.45, P);
  boxAt(EX.hair, .34, .13, .5, 0, 1.32, -.42, P); boxAt(EX.hair, .95, .09, .1, 0, 1.6, .64, P);
}
function body(P, sw, shirt, ride){
  if(shirt == null && mine_) return dress(P, mine_, { t: tick, sw: sw, ride: ride });
  if(shirt == null) shirt = EX.shirt; var leg = ride ? [-.75 + sw * .8, -.75 - sw * .8] : [sw, -sw], arm = ride ? [-.95, -.95] : [-sw, sw];
  boxAt(EX.jeans, .42, .95, .5, -.27, 0, 0, P, .95, leg[0]); boxAt(EX.jeans, .42, .95, .5, .27, 0, 0, P, .95, leg[1]);
  boxAt(shirt, 1.05, 1.05, .6, 0, .95, 0, P); boxAt(shirt, .32, .95, .4, -.7, 1.02, 0, P, 1.95, arm[0]); boxAt(shirt, .32, .95, .4, .7, 1.02, 0, P, 1.95, arm[1]);
  boxAt(EX.bag, .8, .85, .35, 0, 1.05, -.47, P); boxAt(EX.skin, .95, .9, .9, 0, 2, 0, P); boxAt(EX.hair, 1.05, .38, 1.02, 0, 2.62, -.02, P); boxAt(EX.hair, 1.05, .6, .3, 0, 2.2, -.38, P);
  boxAt(EX.hair, .14, .2, .06, -.2, 2.33, .44, P); boxAt(EX.hair, .14, .2, .06, .2, 2.33, .44, P);
}
/* ---- people and things put on the grass for a page: the team, a squad, the road through the exams ---- */
var stage = null, dyes = {}, dyeN = 0;
// A colour of its own for a block. The palette has room for 48 of them; after that the oldest is painted over.
function dye(h){
  if(h in dyes) return dyes[h]; var i = 192 + dyeN++ % 48, v = parseInt(String(h).slice(1).replace(/^(.)(.)(.)$/, '$1$1$2$2$3$3'), 16) || 0; Object.keys(dyes).forEach(function(k){ if(dyes[k] === 16 + i) delete dyes[k]; });
  kinds.set([v >> 16, v >> 8 & 255, v & 255, 1], i * 4); gl.activeTexture(gl.TEXTURE2); gl.texSubImage2D(gl.TEXTURE_2D, 0, i, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, kinds.subarray(i * 4, i * 4 + 4)); gl.activeTexture(gl.TEXTURE0); return dyes[h] = 16 + i;
}
function joint(P, x, y, z, ax, az){ var c = Math.cos(ax), s = Math.sin(ax), d = Math.cos(az), e = Math.sin(az); return mul(P, new Float32Array([d,e,0,0, -e * c,d * c,s,0, e * s,-d * s,c,0, x,y,z,1])); }   // everything hung on it swings together
function soul(q, now){
  var t = tick + q.ph, on = q.pick, dt = now - q.t0, k = Math.min(1, Math.max(0, dt / q.ms)), x = q.x, z = q.z, a = q.a, sw = 0, y = 0;
  if(q.from && k < 1){ x = q.from[0] + (q.x - q.from[0]) * k; z = q.from[1] + (q.z - q.from[1]) * k; a = Math.atan2(q.x - q.from[0], q.z - q.from[1]); sw = Math.sin(dt * .011) * .7; y = Math.abs(sw) * .03; }
  else if(!calm) a += Math.sin(t * .37) * .16;
  if(q.hop){ var h = (now - q.hop) / 460; if(h < 1) y += Math.sin(Math.PI * Math.max(0, h)) * .17; else q.hop = 0; }
  q.at = [x, y, z]; dress(place(x, y, z, a + (q.turn || 0), .19 * (q.look.tall || 1)), q.look, { t: t, sw: sw, on: on || !!q.arms, pose: q.pose, arms: k < 1 && q.from ? '' : q.arms, head: q.head, mood: q.mood });
}
// One student in their own skin. P: where they stand. o: t the time, sw how far the legs swing, on picked (smiles and waves), pose, ride on a cycle.
function dress(P, c, o){
  var D_ = dye, t = o.t, sw = o.sw || 0, on = o.on, breathe = calm ? 0 : Math.sin(t * 1.9) * .018, sit = o.pose === 'desk' || o.pose === 'sit', skirt = c.low === 'skirt', bare = c.low === 'shorts';
  var top = D_(c.top), low = D_(c.legs), skin = c.skin ? D_(c.skin) : EX.skin, hair = D_(c.hair), white = D_('#f4f1e8'), dark = D_('#1c1b3a'), shoe = D_(c.shoe), trim = D_(c.trim);
  if(sit){   // at a desk, with a laptop: in class; or only sitting, on whatever is there
    [-.24, .24].forEach(function(s){ boxAt(low, .38, .4, .95, s, .62, .42, P); boxAt(bare ? skin : low, .34, .66, .36, s, .06, .78, P); boxAt(shoe, .38, .16, .56, s, 0, .86, P); });
    if(o.pose === 'desk'){ boxAt(D_('#8a5a2b'), 1, .12, .8, 0, .5, -.06, P); [-.4, .4].forEach(function(s){ boxAt(dark, .1, .5, .1, s, 0, -.36, P); });
    boxAt(D_('#c98d4f'), 2, .12, .95, 0, 1.42, 1.25, P); [-.88, .88].forEach(function(s){ boxAt(dark, .1, 1.42, .1, s, 0, 1.55, P); boxAt(dark, .1, 1.42, .1, s, 0, .95, P); });
    boxAt(D_('#aab2c8'), .78, .05, .5, 0, 1.54, 1.15, P); boxAt(D_('#aab2c8'), .78, .56, .06, 0, 1.56, 1.42, P, 1.56, .22); boxAt(D_('#9fe0ff'), .68, .46, .03, 0, 1.61, 1.375, P, 1.56, .22); } P = mul(P, new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,-.42,0,1]));
  } else {
    [-1, 1].forEach(function(s){ var L = joint(P, s * .26, .98, 0, o.ride ? -.75 + sw * s * .8 : sw * s * (skirt ? .5 : 1), 0); if(bare){ boxAt(skin, .36, .5, .42, 0, -.86, 0, L); boxAt(low, .43, .42, .5, 0, -.44, 0, L); } else boxAt(skirt ? skin : low, .4, .82, .46, 0, -.86, 0, L); boxAt(shoe, .44, .2, .64, 0, -.98, .07, L); boxAt(white, .45, .07, .65, 0, -.98, .07, L); });
    if(skirt) boxAt(low, 1.12, .62, .74, 0, .4, 0, P);
  }
  // clothes
  boxAt(top, 1.02, 1 + breathe, .58, 0, .96, 0, P);
  if(c.wear === 'jacket'){ boxAt(white, .34, .94, .03, 0, 1, .295, P); boxAt(trim, 1.04, .1, .6, 0, .94, 0, P); }
  else if(c.wear === 'hoodie'){ boxAt(top, .86, .3, .34, 0, 1.82, -.3, P); boxAt(trim, .56, .26, .04, 0, 1.12, .29, P); [-.1, .1].forEach(function(s){ boxAt(white, .04, .3, .03, s, 1.58, .3, P); }); }
  else if(c.wear === 'stripe') [1.16, 1.42].forEach(function(h){ boxAt(trim, 1.035, .13, .595, 0, h, 0, P); });
  else if(c.wear === 'shirt'){ boxAt(trim, .09, .9, .03, 0, 1, .295, P); [-.17, .17].forEach(function(s){ boxAt(trim, .28, .14, .07, s, 1.84, .27, P); }); [1.2, 1.45, 1.7].forEach(function(h){ boxAt(white, .05, .05, .03, 0, h, .315, P); }); boxAt(trim, .24, .22, .03, .28, 1.42, .295, P); }
  else if(c.wear === 'kurta'){ if(!sit) boxAt(top, 1.05, .52, .66, 0, .46, 0, P); boxAt(trim, .16, .5, .03, 0, 1.42, .295, P); boxAt(trim, .5, .09, .06, 0, 1.88, .27, P); if(!sit) boxAt(trim, 1.06, .07, .67, 0, .46, 0, P); }
  else { boxAt(trim, .44, .1, .06, 0, 1.87, .27, P); boxAt(trim, .2, .2, .03, .24, 1.55, .295, P); }
  if(c.bag){ var bag = D_(c.bag); boxAt(bag, .82, .92, .36, 0, 1.04, -.46, P); boxAt(dark, .5, .3, .06, 0, 1.12, -.66, P); [-.32, .32].forEach(function(s){ boxAt(bag, .13, .86, .04, s, 1.09, .3, P); }); }
  // arms: from the shoulder, bare below a short sleeve
  var up = o.pose === 'wave' || on ? 1 : 0, wave = Math.sin(t * 7) * .24;
  if(o.arms) limbs(P, c, o.arms, top, skin, trim, dark); else [-1, 1].forEach(function(s){
    var ax = sit ? -1.15 : o.ride ? -.95 : sw ? -sw * s : o.pose === 'phone' && s > 0 ? -1.25 : 0, az = s * (.1 + Math.sin(t * 1.9) * .015); if(up && s > 0 && !sw){ ax = 0; az = 2.6 + (calm ? 0 : wave); } if(o.pose === 'hips' && !up && !sw) az = s * .42;
    var A = joint(P, s * .66, 1.9, 0, ax, az), l = c.wear === 'tee' || c.wear === 'stripe' ? .44 : .74; boxAt(top, .31, l, .38, 0, -l + .05, 0, A); boxAt(skin, .25, .92 - l, .3, 0, -.9, 0, A); boxAt(skin, .27, .18, .32, 0, -1.02, 0, A); if(l > .5) boxAt(trim, .33, .08, .4, 0, -.7, 0, A);
    if(o.pose === 'phone' && s > 0 && !up && !sw) boxAt(dark, .2, .36, .06, 0, -1.2, .1, A, -1, 1.2);
  });
  // head
  var H = joint(P, 0, 1.96, 0, calm || sw ? 0 : o.pose === 'phone' && !on ? .24 : Math.sin(t * .8) * .03, calm ? 0 : Math.sin(t * .53) * .035); if(o.head) H = mul(joint(P, 0, 1.96, 0, 0, o.head[2] || 0), mul(place(0, 0, 0, o.head[0], 1), joint(ONE_, 0, 0, 0, o.head[1], 0))); boxAt(skin, .36, .12, .36, 0, -.05, 0, H); boxAt(skin, .9, .84, .84, 0, .05, 0, H);
  var cut = c.cut, brow = cut === 'none' || cut === 'turban' || cut === 'scarf' ? dark : hair; if(cut !== 'scarf' && cut !== 'long') [-.47, .47].forEach(function(s){ boxAt(skin, .1, .2, .2, s, .36, 0, H); });
  var shut = o.head ? 0 : !calm && t % 4.3 < .13; [-.21, .21].forEach(function(s){ if(shut || o.mood === 'sleep' || o.mood === 'wink' && s > 0) boxAt(dark, .17, .05, .03, s, .42, .425, H); else { boxAt(white, .19, .2, .03, s, .36, .425, H); boxAt(dark, .11, .16, .03, s, .37, .438, H); } boxAt(brow, .22, .06, .04, s, .62, .425, H); });
  boxAt(D_(darker(c.skin || '#e2a06f', .85)), .14, .13, .08, 0, .26, .44, H);
  if(c.face === 'beard'){ var fur = brow; boxAt(fur, .94, .24, .5, 0, .02, .22, H); [-.44, .44].forEach(function(s){ boxAt(fur, .06, .3, .3, s, .2, .2, H); }); boxAt(fur, .44, .08, .05, 0, .21, .43, H); } else if(c.face === 'moustache') boxAt(brow, .42, .08, .05, 0, .2, .435, H);
  if(o.mood === 'calm' || o.mood === 'sleep') on = false; if(o.mood === 'wow'){ boxAt(D_('#7a2a20'), .2, .2, .03, 0, .06, c.face === 'beard' ? .475 : .425, H); } else if(on){ boxAt(D_('#7a2a20'), .3, .12, .03, 0, .1, c.face === 'beard' ? .475 : .425, H); boxAt(white, .26, .05, .03, 0, .17, c.face === 'beard' ? .482 : .432, H); } else boxAt(D_(darker(c.skin || '#e2a06f', .7)), .24, .05, .03, 0, .12, c.face === 'beard' ? .475 : .425, H);
  if(cut === 'cap'){ boxAt(trim, 1.03, .34, 1.02, 0, .7, -.03, H); boxAt(trim, .8, .09, .42, 0, .7, .6, H); roots(hair, H); boxAt(hair, .96, .4, .12, 0, .36, -.43, H); }
  else if(cut === 'turban'){ boxAt(trim, 1.02, .22, .98, 0, .68, -.02, H); boxAt(trim, 1.1, .26, 1.04, 0, .84, -.04, H); boxAt(trim, .9, .18, .86, 0, 1.08, -.04, H); boxAt(D_(darker(c.trim, .82)), .46, .1, .04, 0, .7, .485, H, .74, 0); [-1, 1].forEach(function(s){ boxAt(D_(darker(c.trim, .82)), .5, .06, .04, s * .24, .9, .49, H); }); boxAt(trim, 1, .4, .3, 0, .34, -.32, H); }
  else if(cut === 'scarf'){ boxAt(trim, 1.04, .26, 1, 0, .78, -.03, H); boxAt(trim, 1.02, 1, .5, 0, -.16, -.27, H); [-.48, .48].forEach(function(s){ boxAt(trim, .1, .92, .86, s, -.1, 0, H); }); boxAt(trim, 1, .22, .8, 0, -.18, .1, H); boxAt(D_(darker(c.trim, .85)), .4, .5, .06, .16, -.62, .42, H); }
  else if(cut !== 'none'){ var far = -.35; roots(hair, H); boxAt(hair, .98, .26, .94, 0, .8, -.03, H); boxAt(hair, .96, cut === 'long' ? .98 : .56, .3, 0, cut === 'long' ? -.12 : .32, far, H);
    if(cut === 'side'){ boxAt(hair, .6, .2, .2, -.2, .72, .42, H); boxAt(hair, .82, .16, .8, -.08, 1.02, 0, H); }
    else if(cut === 'curly'){ [[-.3, .98, .2], [.05, 1.05, .1], [.32, .98, -.1], [-.15, 1.02, -.25], [.3, .84, .36], [-.32, .84, .36], [0, .86, .4]].forEach(function(v){ boxAt(hair, .36, .24, .34, v[0], v[1], v[2], H); }); }
    else if(cut === 'spike') [[-.32, .1], [0, .2], [.32, .05], [-.15, -.25], [.2, -.25]].forEach(function(v){ boxAt(hair, .24, .26, .26, v[0], 1.02, v[1], H); });
    else if(cut === 'wolf'){
      [[-.3, .96, .22, .1], [.06, 1.04, .12, -.08], [.34, .95, .02, .12], [-.2, 1.03, -.2, -.1], [.22, 1, -.26, .08]].forEach(function(v){ boxAt(hair, .4, .22, .38, v[0], v[1], v[2], H, 0, v[3]); });
      [[-.36, .66, .2], [-.13, .6, .26], [.12, .68, .18], [.35, .62, .24]].forEach(function(v){ boxAt(hair, .22, v[2], .13, v[0], v[1], .44, H); });   // a fringe in uneven pieces
      [-.47, .47].forEach(function(s){ boxAt(hair, .14, .5, .34, s, .3, .12, H); boxAt(hair, .12, .28, .3, s * .98, .055, -.24, H); });
      boxAt(hair, .98, .36, .22, 0, .13, -.42, H); [[-.36, .08, .2], [-.12, .05, .24], [.13, .1, .2], [.365, .055, .24]].forEach(function(v){ boxAt(hair, .25, v[2], .2, v[0], v[1], -.42, H); });   // one piece down the back, to the shoulders and never past them (Yatharth); only its lower edge is uneven
      }
    else if(cut === 'long'){ [-.45, .45].forEach(function(s){ boxAt(hair, .14, .78, .5, s, .1, -.12, H); }); boxAt(hair, .56, .14, .14, .16, .76, .42, H); }
    else { boxAt(hair, .9, .15, .14, 0, .74, .42, H); if(cut === 'pony'){ boxAt(trim, .26, .2, .14, 0, .66, -.56, H); var T = joint(H, 0, .74, -.64, .18 + (sw ? Math.abs(sw) * .5 : Math.sin(t * 1.3) * .04), 0); boxAt(hair, .3, .95, .24, 0, -.92, 0, T); } if(cut === 'bun'){ boxAt(hair, .44, .36, .44, 0, 1.02, -.18, H); boxAt(trim, .46, .07, .46, 0, 1.02, -.18, H); } } }
  if(c.extra === 'glasses' || c.extra === 'shades'){ [-.21, .21].forEach(function(s){ if(c.extra === 'shades') boxAt(dark, .34, .24, .04, s, .35, .455, H); else { boxAt(dark, .3, .05, .03, s, .59, .47, H); boxAt(dark, .3, .05, .03, s, .31, .47, H); [-.13, .13].forEach(function(e){ boxAt(dark, .05, .3, .03, s + e, .32, .47, H); }); } }); boxAt(dark, .14, .05, .03, 0, .5, .47, H); }
  if(c.extra === 'phones'){ boxAt(dark, 1.06, .1, .2, 0, cut === 'turban' ? 1.2 : 1.04, 0, H); [-.53, .53].forEach(function(s){ boxAt(dark, .1, .56, .16, s, .5, 0, H); boxAt(trim, .14, .34, .34, s, .28, 0, H); }); }
}
// Where hair grows on every head, whatever the style on top: over the ears and in front of them, behind them, and down the nape, all one piece with the crown.
function roots(hair, H){
  [-1, 1].forEach(function(s){ boxAt(hair, .08, .28, .66, s * .452, .56, -.03, H); boxAt(hair, .07, .24, .15, s * .452, .34, .19, H); boxAt(hair, .08, .46, .36, s * .452, .14, -.29, H); });
  boxAt(hair, .96, .3, .12, 0, .1, -.43, H); boxAt(hair, .78, .2, .1, 0, -.04, -.41, H);
}
var ONE_ = new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
// Arms with elbows, for a portrait. Each: [upper arm forward, out, forearm forward, out, what the hand does], the left one first.
var ARMS = {
  calm: [[0, .1, -.12, 0], [0, .1, -.12, 0]], wave: [[0, .1, -.12, 0], [-.3, .75, -.2, 2.2, 'open']], cross: [[-.62, -.1, -.34, -1.5], [-.5, -.1, -.5, -1.42]],
  think: [[-.55, .02, -.2, -1.5], [-.95, -.1, -1.5, -.62]], thumb: [[0, .1, -.12, 0], [-.7, .12, -.75, -1.2, 'thumb']], peace: [[0, .1, -.12, 0], [-.35, .6, -2.5, -.2, 'peace']],
  hips: [[.25, .85, -.2, -1.75], [.25, .85, -.2, -1.75]], cheer: [[-.1, 2.1, 0, .75, 'open'], [-.1, 2.1, 0, .75, 'open']], phone: [[0, .1, -.12, 0], [-.7, 0, -1.3, -.5, 'phone']], shrug: [[-.15, .35, -.6, 1.25, 'open'], [-.15, .35, -.6, 1.25, 'open']] };
function limbs(P, c, name, top, skin, trim, dark){
  var short = c.wear === 'tee' || c.wear === 'stripe', two = ARMS[name] || ARMS.calm; [-1, 1].forEach(function(s, i){
    var a = two[i], A = joint(P, s * .66, 1.9, 0, a[0], s * a[1]), F_ = joint(A, 0, -.44, 0, a[2], s * a[3]), h = a[4];
    boxAt(top, .31, short ? .42 : .52, .38, 0, short ? -.37 : -.47, 0, A); if(short) boxAt(skin, .25, .14, .3, 0, -.5, 0, A);
    boxAt(skin, .25, .5, .3, 0, -.48, 0, F_); if(!short){ boxAt(top, .3, .42, .36, 0, -.32, 0, F_); boxAt(trim, .33, .08, .39, 0, -.34, 0, F_); } boxAt(skin, .27, .2, .32, 0, -.62, 0, F_);
    if(h === 'open') boxAt(skin, .24, .14, .14, 0, -.75, 0, F_), boxAt(skin, .1, .16, .12, -s * .17, -.62, .04, F_);
    if(h === 'thumb'){ boxAt(skin, .27, .12, .13, -s * .23, -.5, .04, F_); [-.09, 0, .09].forEach(function(x){ boxAt(dark, .02, .02, .33, x, -.6, 0, F_); }); }
    if(h === 'peace') [-.08, .08].forEach(function(x){ boxAt(skin, .09, .28, .1, x * 1.15, -.88, 0, F_); }); if(h === 'phone') boxAt(dark, .22, .4, .07, 0, -.86, .16, F_);
  });
}
function darker(h, k){ var v = parseInt(h.slice(1), 16), c = function(n){ return ('0' + Math.min(255, Math.round((v >> n & 255) * k)).toString(16)).slice(-2); }; return '#' + c(16) + c(8) + c(0); }
var mine_ = null;   // your own skin, on you wherever you walk
// A castle, a tower or a flag. The flag on one that is behind you is green.
function keep(q){
  var P = place(q.x, 0, q.z, q.a, 1), S = dye('#cdbf9f'), T_ = dye('#a99977'), G = dye('#3a2f2a'), W = dye(light && light.night > .3 ? '#ffd76a' : '#5b6f8f'), F_ = dye(q.done ? '#35b44a' : '#ea3f2e'), pole = dye('#e9edf6'), t = tick * 3 + q.x;
  var teeth = function(x, z, w, h){ [-1, 0, 1].forEach(function(i){ [-1, 0, 1].forEach(function(j){ if(i || j) boxAt(S, w * .26, w * .24, w * .26, x + i * w * .37, h, z + j * w * .37, P); }); }); };
  var tower = function(x, z, w, h){ boxAt(S, w, h, w, x, 0, z, P); boxAt(T_, w * 1.08, w * .16, w * 1.08, x, 0, z, P); boxAt(T_, w * 1.14, w * .18, w * 1.14, x, h - w * .16, z, P); teeth(x, z, w * 1.14, h + w * .02); boxAt(W, w * .2, w * .34, .02, x, h * .58, z + w * .5, P); };
  var flag = function(x, y, z, k){ boxAt(pole, .035 * k, .75 * k, .035 * k, x, y, z, P); for(var i = 0; i < 6; i++) boxAt(F_, .08 * k, .26 * k, .025 * k, x + (.055 + i * .078) * k, y + (.47 + (calm ? 0 : Math.sin(t - i * .75) * .012 * (i + 1))) * k, (calm ? 0 : Math.sin(t - i * .75) * .012 * (i + 1)) * k, P); };
  if(q.kind === 'castle'){ tower(-.62, .1, .42, .92); tower(.62, .1, .42, .92); boxAt(S, 1.1, .66, .34, 0, 0, 0, P); for(var i = -2; i < 3; i++) boxAt(S, .12, .1, .34, i * .2, .66, 0, P); tower(0, -.3, .56, 1.3); boxAt(T_, .46, .5, .04, 0, 0, .17, P); boxAt(G, .34, .42, .04, 0, 0, .185, P); [-.1, 0, .1].forEach(function(x){ boxAt(T_, .025, .42, .04, x, 0, .195, P); }); flag(0, 1.42, -.3, 1); }
  else if(q.kind === 'tower'){ tower(0, 0, .6, 1.02); boxAt(T_, .36, .46, .04, 0, 0, .3, P); boxAt(G, .26, .38, .04, 0, 0, .315, P); flag(0, 1.12, 0, .9); }
  else { boxAt(T_, .3, .1, .3, 0, 0, 0, P); boxAt(S, .2, .08, .2, 0, .1, 0, P); flag(0, .14, 0, 1.05); }
}
function perform(now){
  var v = stage.yaw + .7, k = 1 - Math.min(1, (light.amb[1] + light.sun[1] * Math.max(0, light.dir[1])) / .95); if(U.uKey) gl.uniform4f(U.uKey, Math.sin(v) * .8, .6, Math.cos(v) * .8, Math.max(.8, .55 + .4 * k));
  (stage.path || []).forEach(function(p){ boxAt(dye('#e6d3a3'), p[2], .025, p[3], p[0], 0, p[1], ONE); });
  (stage.keeps || []).forEach(keep); stage.people.forEach(function(q){ soul(q, now); }); if(U.uKey) gl.uniform4f(U.uKey, 0, 0, 0, 0);
}
// How far apart things have to be before the air hides them. High over the map that follows the view; down among people it is the real distance.
function clearTo(){ if(!play && !stage) return cam.d; var f = wx.fog; if(f < .02) return 260; return 200 * Math.exp(3.91 * (1 - Math.min(1, f / .95))) / 3.07 / (.45 + Math.pow(2.6 / f, .714)); }
function onStage(){ return stage && !play && !room ? stage : null; }
function shared(p, u){   // what both the ground and the sky need to know
  gl.uniform3fv(u.uS1, light.top.map(function(v){ return v + flash * .35; })); gl.uniform3fv(u.uS2, light.low.map(function(v){ return v + flash * .4; })); gl.uniform3fv(u.uHalo, light.halo); gl.uniform3fv(u.uSd, light.sunAt); gl.uniform1f(u.uCl, wx.cloud);
  gl.uniform1f(u.uNight, light.night); gl.uniform1f(u.uTime, tick); gl.uniform1f(u.uRain, wx.rain); gl.uniform1f(u.uFog, wx.fog); gl.uniform2f(u.uDrift, drift[0], drift[1]);
  gl.uniform3fv(u.uSunC, light.sun); gl.uniform3fv(u.uAmb, light.amb.map(function(v){ return v + flash * .5; })); gl.uniform2f(u.uOff, off.x, off.y);
}
function drawSky(){
  var u = skyP.u; gl.useProgram(skyP.p); gl.bindVertexArray(bare); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); shared(skyP.p, u);
  gl.uniform3fv(u.uF, B.f); gl.uniform3fv(u.uR, B.r); gl.uniform3fv(u.uU, B.u); gl.uniform2f(u.uFx, B.fx, B.fy); gl.uniform1f(u.uDrop, eye[1] / 12000); gl.uniform3fv(u.uMd, light.moonAt); gl.uniform1f(u.uBow, wx.bow || 0); gl.uniformMatrix3fv(u.uEq, false, light.eq);
  gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
}
function drawLand(from, to, vp){
  if(!rings.length) return; var u = landP.u; gl.useProgram(landP.p); shared(landP.p, u); gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniform3fv(u.uSun, light.dir); gl.uniform3fv(u.uEye, eye); gl.uniform1f(u.uD, clearTo());
  for(var i = from; i < to; i++){ gl.bindVertexArray(rings[i].vao); gl.drawElements(gl.TRIANGLES, rings[i].n, gl.UNSIGNED_INT, 0); }
}
// One ring of land as flat-topped blocks: neighbours of the same cover and height join into one long top, and a side is drawn wherever the
// next block is lower. Trees and houses stand a few blocks up. Blocks under the campus or an inner ring are left out.
function ringMesh(R, inner){
  var n = R.n, k = unrle(R.k, n * n), h = unrle(R.h, n * n), s = R.s, y = new Int16Array(n * n), P = [], K = [], I = [], v = 0, skip = new Uint8Array(n * n), i, j, a;
  var hash = function(a, b){ var t = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return t - Math.floor(t); };
  for(j = 0; j < n; j++) for(i = 0; i < n; i++){
    a = j * n + i; var X = R.x + i * s, Z = R.z + j * s, c = k[a], r = hash(X, Z), up = 0, edge = !inner && X + s > -6 && Z + s > -6 && X < D.nx + 6 && Z < D.ny + 6;
    if(inner ? X >= inner.x && Z >= inner.z && X < inner.x + inner.n * inner.s && Z < inner.z + inner.n * inner.s : X >= 0 && Z >= 0 && X + s <= D.nx && Z + s <= D.ny) skip[a] = 1;
    if(!edge && s < 60) up = c === 0 ? (r < .74 ? 3 + Math.floor(r * 5) : 0) : c === 4 ? (r < .6 ? 2 + Math.floor(r * 7) : 0) : c === 1 ? (r < .2 ? 1 : 0) : 0;
    y[a] = (h[a] - 20) * R.u * 2 + up - (c === 6 && !edge ? 2 : 0);
  }
  var quad = function(nn, m, q){ for(var t = 0; t < 12; t++) P.push(q[t]); K.push(nn, m, nn, m, nn, m, nn, m); I.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4; };
  for(j = 0; j < n; j++) for(i = 0; i < n; ){
    a = j * n + i; if(skip[a]){ i++; continue; }
    var e = i + 1; while(e < n && e - i < 64 && !skip[j * n + e] && k[j * n + e] === k[a] && y[j * n + e] === y[a]) e++;
    var x0 = R.x + i * s, x1 = R.x + e * s, z0 = R.z + j * s, z1 = z0 + s, t = y[a], m = k[a]; quad(0, m, [x0,t,z0, x0,t,z1, x1,t,z1, x1,t,z0]);
    var o = e < n && !skip[a + e - i] ? y[j * n + e] : t; if(o < t) quad(1, m, [x1,o,z1, x1,o,z0, x1,t,z0, x1,t,z1]);
    o = i > 0 && !skip[a - 1] ? y[a - 1] : t; if(o < t) quad(2, m, [x0,o,z0, x0,o,z1, x0,t,z1, x0,t,z0]);
    [[1, 3], [-1, 4]].forEach(function(d){
      if(j + d[0] < 0 || j + d[0] >= n) return;
      for(var q = i; q < e; ){ var b = (j + d[0]) * n + q, lo = skip[b] ? t : y[b], f = q + 1; while(f < e && (skip[b + f - q] ? t : y[b + f - q]) === lo) f++;
        if(lo < t){ var xa = R.x + q * s, xb = R.x + f * s; quad(d[1], m, d[0] > 0 ? [xa,lo,z1, xb,lo,z1, xb,t,z1, xa,t,z1] : [xb,lo,z0, xa,lo,z0, xa,t,z0, xb,t,z0]); } q = f; }
    });
    i = e;
  }
  var va = gl.createVertexArray(), b1 = gl.createBuffer(), b2 = gl.createBuffer(), ib = gl.createBuffer(); gl.bindVertexArray(va);
  gl.bindBuffer(gl.ARRAY_BUFFER, b1); gl.bufferData(gl.ARRAY_BUFFER, new Int16Array(P), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.SHORT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, b2); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(K), gl.STATIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribIPointer(1, 2, gl.UNSIGNED_BYTE, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(I), gl.STATIC_DRAW); gl.bindVertexArray(null);
  return { vao: va, n: I.length };
}
// Until the real land arrives (or if it can't be fetched) the same rings are plain fields, so there is always a horizon.
function setLand(list){
  around = list; if(!ready) return;
  var L = list || [[4, 768], [16, 3072], [64, 12288]].map(function(r){ var n = 2 * r[1] / r[0]; return { s: r[0], n: n, x: 384 - r[1], z: 256 - r[1], u: 1, k: [3, n * n], h: [20, n * n] }; });
  rings.forEach(function(r){ gl.deleteVertexArray(r.vao); }); rings = L.map(function(r, i){ return ringMesh(r, L[i - 1]); }); touch();
}
// The same, one ring at a time with a breath between, so nothing moving on the screen catches.
function addLand(list){
  if(!ready){ around = list; return; } var made = [], step = function(i){ if(!ready){ around = list; made.forEach(function(r){ gl.deleteVertexArray(r.vao); }); return; } if(i < list.length){ made.push(ringMesh(list[i], list[i - 1])); setTimeout(step, 40, i + 1); return; } around = list; rings.forEach(function(r){ gl.deleteVertexArray(r.vao); }); rings = made; touch(); }; step(0);
}
// Milky glass, the first of the see-through roofs: what is behind it shows only as a soft blur, the softer the further behind it lies, under a faint blue milk.
// It reads a small copy of the picture so far; where depths are at hand, whatever stands in front of the glass is kept out of the blur.
var MV = '#version 300 es\nprecision highp float;layout(location=0) in vec3 p;uniform mat4 uVP;uniform vec2 uOff;out vec3 w;void main(){w=(p+vec3(22000.,0.,22000.))*.015625;gl_Position=uVP*vec4(w,1.);gl_Position.xy+=uOff*gl_Position.w;}';
var MF = '#version 300 es\nprecision highp float;in vec3 w;out vec4 o;uniform sampler2D uC,uZ;uniform vec2 uPx,uNf;uniform vec3 uEye,uF,uMilk;uniform vec2 uFp;float zl(vec2 t){float d=texture(uZ,t).r*2.-1.;return 2.*uNf.x*uNf.y/(uNf.y+uNf.x-d*(uNf.y-uNf.x));}' +
'void main(){vec2 t=gl_FragCoord.xy*uPx;float gz=max(dot(w-uEye,uF),.05),iz=1./gz,dx=dFdx(iz),dy=dFdy(iz),zb=uFp.y>0.?max(zl(t),gz):gz*1.5,R=min(.17*uFp.x*clamp((zb-gz)/zb,.05,1.),.11/uPx.y),L=max(0.,log2(R*.34*(uFp.y>0.?.5:1.)));vec4 s=vec4(0),a=vec4(0);' +
'for(int i=0;i<28;i++){float k=(float(i)+.5)/28.,g=float(i)*2.39996;vec2 d=vec2(cos(g),sin(g))*sqrt(k)*R,q=t+d*uPx;q=abs(q);q=1.-abs(1.-q);float e=exp(-2.*k);vec4 c=vec4(textureLod(uC,q,L).rgb,1.)*e;a+=c;if(uFp.y>0.){float pz=iz+dx*d.x+dy*d.y;if(pz>0.&&zl(q)<.985/pz)continue;}s+=c;}' +
'vec3 c=s.a>.02?s.rgb/s.a:a.rgb/a.a;o=vec4(mix(c*vec3(.88,.96,1.03),uMilk,.3),1.);}';
var milkT = null;
function drawMilk(){   // answers whether it was drawn
  var g = D.clear, high = hi.links && prog === hi.links.main.p, i, a, s; if(!D.milky || !milkP) return false; if(Math.hypot((g[0] + g[2]) / 2 - eye[0], g[4] - eye[1], (g[1] + g[3]) / 2 - eye[2]) > 130) return false;
  for(a = 0; a < 3; a++) for(s = -1; s < 2; s += 2){ var all = true; for(i = 0; i < 8 && all; i++){ var x = g[i & 1 ? 2 : 0], y = g[i & 2 ? 5 : 4], z = g[i & 4 ? 3 : 1], W4 = VP[3] * x + VP[7] * y + VP[11] * z + VP[15], C4 = VP[a] * x + VP[4 + a] * y + VP[8 + a] * z + VP[12 + a] + (a < 2 ? [off.x, off.y][a] * W4 : 0); if(W4 + s * C4 >= 0) all = false; } if(all) return true; }   // out of sight
  var w = high ? hi.T.ms.w : cv.width, h = high ? hi.T.ms.h : cv.height, tw = high ? w >> 1 || 1 : w, th = high ? h >> 1 || 1 : h, u = milkP.u; gl.activeTexture(gl.TEXTURE20);
  if(!milkT || milkT.w !== tw || milkT.h !== th || milkT.gl !== gl){ if(milkT && milkT.gl === gl){ gl.deleteTexture(milkT.t); gl.deleteFramebuffer(milkT.f); } milkT = { gl: gl, w: tw, h: th, t: gl.createTexture(), f: gl.createFramebuffer() }; gl.bindTexture(gl.TEXTURE_2D, milkT.t); gl.texStorage2D(gl.TEXTURE_2D, 1 + Math.floor(Math.log2(Math.max(tw, th))), gl.RGBA8, tw, th); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if(high){ gl.bindFramebuffer(gl.FRAMEBUFFER, milkT.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, milkT.t, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, hi.T.ms.f); } }
  if(high){ gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, hi.T.main.f); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, hi.T.main.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, milkT.f); gl.blitFramebuffer(0, 0, w, h, 0, 0, tw, th, gl.COLOR_BUFFER_BIT, gl.LINEAR); gl.bindFramebuffer(gl.FRAMEBUFFER, hi.T.ms.f); }
  else gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, w, h);
  gl.generateMipmap(gl.TEXTURE_2D); gl.activeTexture(gl.TEXTURE0);
  gl.useProgram(milkP.p); gl.bindVertexArray(vao); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform2f(u.uOff, off.x, off.y); gl.uniform1i(u.uC, 20); gl.uniform1i(u.uZ, high ? 7 : 20); gl.uniform2f(u.uPx, 1 / w, 1 / h); gl.uniform2f(u.uNf, B.n, B.z); gl.uniform3fv(u.uEye, eye); gl.uniform3fv(u.uF, B.f); gl.uniform2f(u.uFp, B.fy * h / 2, high ? 1 : 0);
  var up = Math.max(0, light.dir[1]) * .55, T3 = [.74, .85, .96]; gl.uniform3fv(u.uMilk, T3.map(function(t, j){ return Math.min(1, t * (light.amb[j] + light.sun[j] * up)); }));
  gl.drawElements(gl.TRIANGLES, 36, gl.UNSIGNED_INT, sheets[1]); return true;
}
// Translucent roofs go over everything solid, at one even strength.
function drawSheets(){
  if(!sheets[0]) return; var m = drawMilk() ? 36 : 0; if(sheets[0] === m) return; gl.useProgram(prog); gl.bindVertexArray(vao); gl.uniformMatrix4fv(U.uM, false, new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1])); gl.uniform1i(U.uMat, -1);
  gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, .46); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); gl.depthMask(false); gl.drawElements(gl.TRIANGLES, sheets[0] - m, gl.UNSIGNED_INT, sheets[1] + m * 4); gl.depthMask(true); gl.disable(gl.BLEND);
}
/* ---- only in the game: light in the air under the lamps, and water off the wheels ---- */
// Each lamp near you is one upright sheet turned to the camera. What it shows is worked out as a solid cone of lit air: thickest in the middle, fading down and at the sides.
var LAV = '#version 300 es\nprecision highp float;uniform mat4 uVP;uniform vec3 uEye;uniform vec4 uL[24];out vec2 v;flat out float a;flat out float sd;void main(){vec4 L=uL[gl_InstanceID];vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);vec2 e=L.xy-uEye.xz;float d=length(e);vec2 to=e/max(d,.01)*min(.22,d*.3);e=vec2(-e.y,e.x)/max(d,.01);v=vec2((q.x*2.-1.)*1.5,q.y*2.3);vec3 p=vec3(L.x+e.x*v.x-to.x,v.y+.01,L.y+e.y*v.x-to.y);a=L.z*smoothstep(.5,2.,d);sd=L.w;gl_Position=uVP*vec4(p,1.);}';
var LAF = '#version 300 es\nprecision highp float;in vec2 v;flat in float a;flat in float sd;out vec4 o;uniform float uTime,uRain,uFog;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}' +
'void main(){float y=(1.93-v.y)/1.93,r=.13+.95*y,c=0.;if(y>0.){float m=1.-v.x*v.x/(r*r);c=m>0.?m*sqrt(m)*(1.-y)*.75/(.55+y):0.;}vec2 e=vec2(v.x,v.y-1.9);float g=exp(-dot(e,e)*9.)*.5+exp(-dot(e,e)*60.)*.5;g*=smoothstep(1.5,.9,abs(v.x))*smoothstep(2.3,2.,v.y);float f=c*(.46+.34*uRain+.5*uFog)+g*(.4+.2*uRain+.3*uFog);' +
'if(uRain>0.&&y>0.){float n=floor(v.x*46.+sd),k=h(vec2(n,3.)),z=v.y*.8+uTime*(3.2+k*1.6)+k*9.;f+=c*uRain*1.3*step(.62,h(vec2(n,floor(z))))*smoothstep(.0,.25,fract(z))*smoothstep(.42,.25,fract(z));}o=vec4(vec3(1.,.8,.52)*f*a,0.);}';
// Drops thrown up behind the wheels: small soft dots, a little longer the way they fly.
var SPV = '#version 300 es\nprecision highp float;uniform mat4 uVP;uniform vec3 uR,uU;uniform vec4 uP[150];out vec2 v;out float a;void main(){vec4 P=uP[gl_InstanceID];v=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;float s=.006+.011*P.w;a=(1.-P.w)*smoothstep(0.,.08,P.w);gl_Position=P.w>=1.?vec4(2.,2.,2.,1.):uVP*vec4(P.xyz+uR*v.x*s+uU*v.y*s*1.25,1.);}';
var SPF = '#version 300 es\nprecision highp float;in vec2 v;in float a;out vec4 o;uniform vec3 uC;void main(){float e=max(0.,1.-dot(v,v));o=vec4(uC,1.)*e*a*.8;}';
var kits = {}, spray = [], sprayAt = 0;
function kit(n, v, f){   // built the first time the game needs it
  if(kits[n]) return kits[n]; var L = linker(v, f), u = {}; if(!gl.getProgramParameter(L.p, gl.LINK_STATUS)){ console.warn(n, gl.getShaderInfoLog(L.a), gl.getShaderInfoLog(L.b)); return kits[n] = { p: null }; }
  for(var i = gl.getProgramParameter(L.p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--){ var q = gl.getActiveUniform(L.p, i).name; u[q] = gl.getUniformLocation(L.p, q); } return kits[n] = { p: L.p, u: u };
}
function airy(K, src, dst){ gl.useProgram(K.p); gl.bindVertexArray(bare); gl.disable(gl.CULL_FACE); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFuncSeparate(src, dst, gl.ZERO, gl.ONE); gl.uniformMatrix4fv(K.u.uVP, false, VP); }   // the picture's own alpha stays: the glow stage reads it
function solid(){ gl.disable(gl.BLEND); gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.useProgram(prog); gl.bindVertexArray(vao); }
function drawLamps(){
  if(light.night < .05) return; var L = D.lamps || [], near = [], a = new Float32Array(96), i, K; for(i = 0; i < L.length; i += 2){ var d = Math.hypot(L[i] - eye[0], L[i + 1] - eye[2]); if(d < 48) near.push([d, L[i], L[i + 1], i]); }
  if(!near.length || !(K = kit('lamp', LAV, LAF)).p) return; near.sort(function(p, q){ return p[0] - q[0]; }); near = near.slice(0, 24); near.forEach(function(q, n){ a.set([q[1], q[2], light.night * Math.min(1, (48 - q[0]) / 18), q[3] % 97], n * 4); });
  airy(K, gl.ONE, gl.ONE); gl.uniform3fv(K.u.uEye, eye); gl.uniform4fv(K.u['uL[0]'], a); gl.uniform1f(K.u.uTime, calm ? 0 : tick % 600); gl.uniform1f(K.u.uRain, wx.rain); gl.uniform1f(K.u.uFog, wx.fog); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, near.length); solid();
}
function drawSpray(){
  var dt = Math.max(0, Math.min(.05, tick - sprayAt)); sprayAt = tick; if(calm || play.room || (!wx.rain && !spray.length)){ spray = []; return; }
  if(wx.rain) [play].concat(others).forEach(function(q){
    if(!q.ride || q.room || q.pace < .7 || Math.hypot(q.x - play.x, q.z - play.z) > 25) return; q.wet = (q.wet || 0) + dt * Math.min(q.pace, 5) * 62 * Math.min(1, .35 + wx.rain); var sx = Math.sin(q.a), sz = Math.cos(q.a);
    for(; q.wet >= 1; q.wet--){ if(spray.length >= 150) continue; var back = Math.random() < .7 ? -.24 : .2, w = (Math.random() - .5) * .8, k = q.pace * (.35 + Math.random() * .3), up = .35 + Math.random() * .22 * q.pace; spray.push({ x: q.x + sx * back, y: q.y + .03, z: q.z + sz * back, vx: sx * k + sz * w, vz: sz * k - sx * w, vy: up, f: q.y, t: 0, life: .35 + Math.random() * .25 }); }
  });
  var a = new Float32Array(600).fill(1); spray = spray.filter(function(p){ p.t += dt / p.life; p.vy -= 3.2 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; return p.t < 1 && p.y > p.f; }); if(!spray.length) return;
  spray.forEach(function(p, i){ a.set([p.x, p.y, p.z, p.t], i * 4); }); var K = kit('spray', SPV, SPF); if(!K.p) return;
  airy(K, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform3fv(K.u.uR, B.r); gl.uniform3fv(K.u.uU, B.u); gl.uniform4fv(K.u['uP[0]'], a); gl.uniform3fv(K.u.uC, light.amb.map(function(v, i){ return Math.min(1, v * 1.05 + light.sun[i] * .25 + .12); })); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, spray.length); solid();
}
function drawRain(){
  if(!wx.rain || calm) return; var u = rainP.u, k = 30;
  gl.useProgram(rainP.p); gl.bindVertexArray(bare); gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); shared(rainP.p, u); gl.uniform1i(u.uGb, 17);
  gl.uniformMatrix4fv(u.uVP, false, lens(1, 200)); gl.uniformMatrix4fv(u.uVQ, false, VP); gl.uniform2f(u.uPx, W, H); var sp = Math.hypot(wx.wind[0], wx.wind[1]) || 1, ln = Math.min(1.7, sp / 7) / sp * 50 / 26;   // a raindrop falls at about 7 m/s
  gl.uniform2f(u.uWind, wx.wind[0] * ln, wx.wind[1] * ln); gl.uniform1f(u.uTime, tick % 600); gl.uniform3f(u.uC, eye[0] + B.f[0] * k, eye[1] + B.f[1] * k, eye[2] + B.f[2] * k);
  var gust = .82 + .18 * Math.sin(tick * .7) * Math.sin(tick * .23 + 1); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, Math.round((500 + 6500 * wx.rain) * gust * (pace > 100 ? .4 : 1)));
  gl.disable(gl.BLEND); gl.depthMask(true); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
}
/* ---- high graphics: true soft shadows, beams of sunlight, contact shade, glow, wet reflections and finer surfaces ----
   Only devices that pass the test below (or a visitor who asks) get it. The plain picture never runs any of this. */
var hi = { want: 'auto', on: false, ok: null, scale: 1, state: '' }, HD = '#version 300 es\n#define HI\n';
var PF = '#version 300 es\nprecision highp float;precision highp sampler2D;in vec2 v;out vec4 o;';
var AIR = PF + 'precision highp sampler2DShadow;uniform sampler2D uZ;uniform sampler2DShadow uSh;uniform mat4 uLV;uniform vec3 uEye,uF,uR,uU,uSun;uniform vec2 uFx,uOff,uNf,uPx;uniform float uTime;' +
'float zl(vec2 t){float d=texture(uZ,t).r*2.-1.;return 2.*uNf.x*uNf.y/(uNf.y+uNf.x-d*(uNf.y-uNf.x));}vec3 ray(vec2 t){vec2 q=(t*2.-1.-uOff)/uFx;return uF+uR*q.x+uU*q.y;}' +
// this picture is half the size, so its own pixels fall exactly between two of the depth's: read the middle of one, or rounding goes either way and leaves bands
'void main(){vec2 t=(floor(gl_FragCoord.xy)*2.+.5)*uPx;float raw=texture(uZ,t).r,z=zl(t);vec3 r=ray(t),P=r*z;float ig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float ao=0.;' +
// contact shade: how much of the space just above this spot is filled
'if(raw<1.){vec2 e=uPx;vec3 a=ray(t+vec2(e.x,0))*zl(t+vec2(e.x,0)),a2=ray(t-vec2(e.x,0))*zl(t-vec2(e.x,0)),b=ray(t+vec2(0,e.y))*zl(t+vec2(0,e.y)),b2=ray(t-vec2(0,e.y))*zl(t-vec2(0,e.y));vec3 dx=abs(dot(a-P,uF))<abs(dot(a2-P,uF))?a-P:P-a2,dy=abs(dot(b-P,uF))<abs(dot(b2-P,uF))?b-P:P-b2;vec3 N=normalize(cross(dx,dy));' +
' vec2 rad=uFx*.5*.75/z;if(rad.y>uPx.y*1.5){rad=min(rad,vec2(.09));for(int i=0;i<10;i++){float k=(float(i)+ig)/10.,an=(float(i)*2.4+ig*6.283);vec2 s=(floor((t+vec2(cos(an),sin(an))*rad*k)/uPx)+.5)*uPx;vec3 d=ray(s)*zl(s)-P;float l=dot(d,d);ao+=max(0.,dot(d,N)/sqrt(l+1e-4)-.12)*(1.-smoothstep(.3,1.1,l));}ao=min(1.,ao*.17);}}' +
// sunbeams: walk along the line of sight through the lowest 14 blocks of air and see how much of it the sun reaches
'float far=raw<1.?z:uNf.y,t0=0.,t1=far;if(abs(r.y)>1e-4){float h0=-uEye.y/r.y,h1=(14.-uEye.y)/r.y;t0=max(0.,min(h0,h1));t1=min(far,max(h0,h1));}t1=min(t1,t0+160.);float s=0.,n=0.;if(t1>t0){for(int i=0;i<14;i++){vec3 p=uEye+r*mix(t0,t1,(float(i)+ig)/14.);vec4 q=uLV*vec4(p,1.);vec3 l=q.xyz*.5+.5;if(max(abs(q.x),abs(q.y))<1.){s+=texture(uSh,vec3(l.xy,l.z-.0006));n+=1.;}}s=n>0.?s/n:1.;s*=1.-exp(-(t1-t0)*.022);}' +
'float d16=clamp(z/uNf.y,0.,1.)*255.;o=vec4(ao,s,floor(d16)/255.,fract(d16));}';
var BLUR = PF + 'uniform sampler2D uT;uniform vec2 uD;uniform float uGet;void main(){vec2 t=v*.5+.5;vec4 c=vec4(0);float W=0.;for(int i=-4;i<=4;i++){float k=exp(-float(i*i)*.11);vec4 q=texture(uT,t+uD*float(i));c+=(uGet>.5?vec4(q.rgb*(1.-q.a),1.):q)*k;W+=k;}o=c/W;}';
// sky: how far off a spot is, 0 near and 1 at the horizon. The land past the campus is painted without a depth, so its distance comes from the height of the eye; the sun's glow then fades over the land without a line where the campus ends.
var FIN = PF + 'uniform sampler2D uT,uZ,uA,uB,uB2,uRay;uniform vec2 uNf,uHp,uOff,uFx;uniform vec3 uSunC,uSun,uF,uR,uU;uniform float uBeam,uNight,uAoK,uFilm,uEy;uniform vec4 uMo,uSf;' +
'float zl(vec2 t){float d=texture(uZ,t).r*2.-1.;return 2.*uNf.x*uNf.y/(uNf.y+uNf.x-d*(uNf.y-uNf.x));}' +
'void main(){vec2 t=v*.5+.5;vec3 c=texture(uT,t).rgb;float z=zl(t),W=.0001;if(uMo.z+abs(uMo.w)>.0004&&z>uMo.y){vec2 m=(t-vec2(.5,uMo.x))*uMo.z/z+vec2(uMo.w,0.);m*=min(1.,.03/max(length(m),1e-5));float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),n=1.;for(int i=0;i<8;i++){vec2 s=t+m*((float(i)+g)/8.-.5);if(zl(s)>uMo.y){c+=texture(uT,s).rgb;n+=1.;}}c/=n;}vec2 a=vec2(0);for(int i=0;i<16;i++){vec4 q=texture(uA,t+(vec2(float(i%4),float(i/4))-1.5)*uHp);float zz=(q.b*255.+q.a)/255.*uNf.y,k=1./(.02+abs(zz-z)/z);a+=q.rg*k;W+=k;}a/=W;c*=1.-a.x*uAoK*(1.-smoothstep(6.,14.,z/uNf.x));' +
'vec2 q=(v-uOff)/uFx;vec3 r=normalize(uF+uR*q.x+uU*q.y);float sky=z>uNf.y*.98?(r.y<-1e-4?uEy*dot(r,uF)/-r.y:1e6):z;sky=smoothstep(250.,2200.,sky);float ph=.1+.5*pow(max(dot(r,uSun),0.),4.)+.2*max(dot(r,uSun),0.);c+=min(uSunC*a.y*ph*uBeam,vec3(.6))*max(vec3(0),1.-c)*mix(1.,.45,sky);' +
'vec2 rp=uHp*2.;float ry=(texture(uRay,t).r*2.+texture(uRay,t+rp).r+texture(uRay,t-rp).r+texture(uRay,t+vec2(rp.x,-rp.y)).r+texture(uRay,t+vec2(-rp.x,rp.y)).r)/6.;c+=(uSunC*1.1+.08)*ry*max(vec3(0),1.-c*.8)*mix(1.,.16,sky);' +
'vec3 b=texture(uB,t).rgb,b2=texture(uB2,t).rgb;c+=(b*.55+b2*.75)*(1.-c*.5);' +
'if(uSf.z>0.){float vis=0.;for(int i=0;i<9;i++)vis+=step(.99999,texture(uZ,uSf.xy+(vec2(float(i%3),float(i/3))-1.)*vec2(.008/uSf.w,.008)).r);vis*=uSf.z/9.;if(vis>0.){vec2 A=vec2(uSf.w,1.),p=(t-.5)*A,s=(uSf.xy-.5)*A;vec3 f=vec3(0);for(int i=0;i<5;i++){float k=i==0?.32:i==1?.6:i==2?1.05:i==3?-.42:1.5,R=i==0?.035:i==1?.02:i==2?.1:i==3?.028:.055,q=length(p+s*k)/R;' +
'vec3 T=i==0?vec3(1.,.72,.4):i==1?vec3(.55,.9,.7):i==2?vec3(.5,.62,1.):i==3?vec3(1.,.6,.55):vec3(.9,.7,1.);f+=T*(1.-smoothstep(.82,1.,q))*(.35+.65*smoothstep(.3,.95,q))*(i==2?.09:.19);}vec2 e=p-s;f+=uSunC*(exp(-abs(e.y)*150.)*exp(-abs(e.x)*3.)*.42+exp(-dot(e,e)*26.)*.12);c+=f*vis*max(vec3(0),1.-c*.7);}}float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.07);c=mix(c,c*c*(3.-2.*c),.16);if(uFilm>0.){vec3 x=c*1.12;c=mix(c,clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.),.4);float y=dot(c,vec3(.3,.59,.11));c*=mix(vec3(.96,.99,1.06),vec3(1.05,1.01,.95),smoothstep(.1,.75,y));c*=1.-.1*dot(v,v);}c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;o=vec4(c,1);}';
// Light round the edges: from each spot look toward the sun on the screen and gather the bright sky on the way, so it spills past walls and leaves.
var RAY = PF + 'uniform sampler2D uZ,uT;uniform vec2 uS;uniform float uK,uAsp;void main(){vec2 t=v*.5+.5,d=(uS-t);float L=length(d*vec2(uAsp,1.));d*=min(1.,.75/max(L,.001))/24.;float ig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),s=0.,w=1.,W=0.;vec2 p=t+d*ig;for(int i=0;i<24;i++){if(p.x>0.&&p.x<1.&&p.y>0.&&p.y<1.){vec2 e=(p-uS)*vec2(uAsp,1.);s+=w*step(.99999,texture(uZ,p).r)*exp(-dot(e,e)*9.);}W+=w;w*=.955;p+=d;}o=vec4(vec3(s/W*uK*exp(-L*1.5)),1.);}';
// Blades of grass round whoever is on foot: tufts on a fixed grid that follows along, only where the lawn is bare, bending with the wind.
var GRV = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DShadow;uniform mat4 uVP,uLV;uniform vec4 uLp,uWho[16];uniform vec3 uEye,uSun,uSunC,uAmb;uniform vec2 uWind,uBlow;uniform float uTime,uNight,uRain;uniform int uN;uniform sampler2D uG,uLm,uGa;uniform sampler2DShadow uSh;out vec3 c;' +
'float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}' +
'float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}' +
NAT + DIPG + 'void main(){float S=.075;vec2 id=vec2(gl_InstanceID%uN,gl_InstanceID/uN)+floor(uEye.xz/S)-float(uN/2);int b=gl_VertexID/3,k=gl_VertexID%3;float h0=h(id),h2=h(id+31.7),h3=h(id*1.7+float(b)*7.3+3.);vec2 g=(id+vec2(h0,h2))*S+(vec2(h3,fract(h3*17.))-.5)*.07;float R=float(uN)*.5*S,d=length(g-uEye.xz);' +
'gl_Position=vec4(2.,2.,2.,1.);c=vec3(0);if(d>R||texelFetch(uG,ivec2(g*4.),0).r<.5)return;vec4 G=texture(uGa,g*4./vec2(textureSize(uG,0)));if(G.r>.47)return;float dr=G.b*1.3+.1*ns(g*.43+7.),H=(.018+.034*h3)*(1.-smoothstep(R*.6,R,d))*mix(1.,.45,smoothstep(.55,.8,dr));' +
'float an=h3*6.283,up=k==1?1.:0.;vec2 s=vec2(cos(an),sin(an));vec3 p=vec3(g.x,0.,g.y);p.xz+=s*(k==0?-.006:k==2?.006:0.);p.y+=up*H;float a=length(uWind);vec2 w=uWind/max(a,.01),q=g-uBlow;p.xz+=up*H*(vec2(-s.y,s.x)*(h2-.5)*1.1+w*min(.9,.05*a)*(.6+.4*sin(dot(q,w)*.9+h0*2.)));' +
'float l=1.;vec4 lp=uLV*vec4(g.x,.02,g.y,1.);if(max(abs(lp.x),abs(lp.y))<1.){vec3 e=lp.xyz*.5+.5;l=texture(uSh,vec3(e.xy,e.z-uLp.z));}for(int i=0;i<16;i++){if(uWho[i].w<=0.)break;vec3 e=uWho[i].xyz-vec3(g.x,0.,g.y);if(length(e.xz)<.09)return;for(int j=0;j<3;j++){vec3 f=e+vec3(0.,j==0?.12:j==1?.3:.48,0.);float t=dot(f,uSun);if(t>0.)l*=smoothstep(.07,.15+t*.05,length(f-uSun*t));}}' +
'vec3 A=nat(g,G.b,G.a)*1.04;A*=(.82+.36*h2)*mix(.72,1.22,up);vec3 V=normalize(p-uEye);vec3 lm=texture(uLm,g*2./vec2(textureSize(uG,0)/2)).rgb;' +
'c=A*(uAmb+uSunC*l*(max(uSun.y,0.)*.75+.16+up*.7*pow(max(dot(V,uSun),0.),3.))+uNight*(vec3(.95,.8,.6)*lm.r*.3+vec3(1.,.87,.66)*lm.b*1.15))*(1.-.24*uRain);p.y-=dip(p.xz);gl_Position=uVP*vec4(p,1.);}';
var lawn = null, GN = 170;
function lawnMap(){   // 77 cm cells: bare lawn, with nothing laid on it
  if(lawn) return; var w = D.nx * 4, h = D.ny * 4, a = new Uint8Array(w * h), i, j; for(j = 0; j < h; j++) for(i = 0; i < w; i++){ var k = (j >> 1) * D.nx * 2 + (i >> 1); if(M2[k] < 2 && !H2[k]) a[j * w + i] = 255; }
  for(var q = 0; q < D.decks.length; q += 7) if(D.decks[q + 4] < 1.2) for(j = Math.max(0, Math.floor(D.decks[q + 1])); j < Math.min(h, D.decks[q + 3]); j++) a.fill(0, j * w + Math.max(0, Math.floor(D.decks[q])), j * w + Math.min(w, Math.ceil(D.decks[q + 2])));
  lawn = gl.createTexture(); gl.activeTexture(gl.TEXTURE14); gl.bindTexture(gl.TEXTURE_2D, lawn); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, w, h, 0, gl.RED, gl.UNSIGNED_BYTE, a); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function(p){ gl.texParameteri(gl.TEXTURE_2D, p, gl.NEAREST); }); gl.activeTexture(gl.TEXTURE0);
}
function drawGrass(){
  lawnMap(); var L = hi.links.grass, u = L.u, n = hi.scale < .75 ? 110 : GN; gl.useProgram(L.p); gl.bindVertexArray(bare); gl.disable(gl.CULL_FACE);
  gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniformMatrix4fv(u.uLV, false, hi.LV); gl.uniform4f(u.uLp, hi.texel, 0, hi.bias, 0); gl.uniform4fv(u['uWho[0]'], who()); gl.uniform3fv(u.uEye, eye); gl.uniform3fv(u.uSun, light.dir); gl.uniform3fv(u.uSunC, light.sun); gl.uniform3fv(u.uAmb, light.amb);
  gl.uniform2f(u.uWind, blow[0], blow[1]); gl.uniform2f(u.uBlow, blown[0], blown[1]); gl.uniform1f(u.uNight, light.night); gl.uniform1f(u.uRain, wx.rain); gl.uniform1i(u.uN, n); gl.drawArraysInstanced(gl.TRIANGLES, 0, 9, n * n);
  gl.enable(gl.CULL_FACE); gl.useProgram(prog); gl.bindVertexArray(vao);
}
var SHN = 2048;
function prime(prog, U){ gl.useProgram(prog); gl.uniform1i(gl.getUniformLocation(prog, 'uL'), 2); gl.uniform2fv(gl.getUniformLocation(prog, 'uTent'), D.tent); gl.uniform2fv(gl.getUniformLocation(prog, 'uHall'), D.hall || [0, 0]); gl.uniform2fv(gl.getUniformLocation(prog, 'uSl'), D.slant || new Array(10).fill(0)); gl.uniform4fv(gl.getUniformLocation(prog, 'uWm'), D.warm || new Array(24).fill(0)); gl.uniform4fv(gl.getUniformLocation(prog, 'uGl'), D.milky || [0, 0, 0, 0]); gl.uniform4fv(gl.getUniformLocation(prog, 'uMs'), D.mess || [0, 0, 0, 0, 0, 0, 0, 0]); gl.uniform1i(U.uH, 0); gl.uniform1i(U.uS, 1); gl.uniform1i(U.uLm, 4); gl.uniform1i(U.uGa, 16); gl.uniform1i(U.uGb, 17); gl.uniform1i(U.uNz, 18); }
function linker(v, f){ var p = gl.createProgram(), a = gl.createShader(gl.VERTEX_SHADER), b = gl.createShader(gl.FRAGMENT_SHADER); gl.shaderSource(a, v); gl.compileShader(a); gl.shaderSource(b, f); gl.compileShader(b); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); return { p: p, a: a, b: b }; }
// Shaders are compiled in the background where the browser can, so the picture doesn't stop for them.
function hiBuild(){
  if(hi.links) return; var up = function(t){ return t.replace('#version 300 es\n', HD); };
  hi.links = { main: linker(up(VS), up(part(FS, 3))), main1: linker(up(VS), up(part(FS, 1))), main2: linker(up(VS), up(part(FS, 2))), main4: linker(up(VS), up(part(FS, 4))), depth: linker(VS.replace('300 es\n', '300 es\n#define LEVEL\n'), '#version 300 es\nprecision mediump float;void main(){}'), air: linker(QV, AIR), blur: linker(QV, BLUR), sky: linker(QV, up(QS)), sign: linker(GV, up(GF)), ray: linker(QV, RAY), fin: linker(QV, FIN), grass: linker(GRV, '#version 300 es\nprecision mediump float;in vec3 c;out vec4 o;void main(){o=vec4(c,1.);}') }; hi.t0 = performance.now(); hi.par = gl.getExtension('KHR_parallel_shader_compile'); hi.fail = false; hi.made = false;
}
function hiReady(){   // null while compiling
  if(hi.made) return true; if(hi.fail) return false; hiBuild(); var k = Object.keys(hi.links);
  if(hi.par ? !k.every(function(n){ return gl.getProgramParameter(hi.links[n].p, hi.par.COMPLETION_STATUS_KHR); }) : performance.now() - hi.t0 < 1500) return null;
  for(var i = 0; i < k.length; i++){ var L = hi.links[k[i]]; if(!gl.getProgramParameter(L.p, gl.LINK_STATUS)){ console.warn('High graphics: ' + k[i], gl.getProgramInfoLog(L.p), gl.getShaderInfoLog(L.a), gl.getShaderInfoLog(L.b)); hi.fail = true; return false; }
    L.u = {}; for(var j = gl.getProgramParameter(L.p, gl.ACTIVE_UNIFORMS) - 1; j >= 0; j--){ var n = gl.getActiveUniform(L.p, j).name; L.u[n] = gl.getUniformLocation(L.p, n); } }
  ['main', 'main1', 'main2', 'main4'].forEach(function(n){ prime(hi.links[n].p, hi.links[n].u); }); hi.links.main.u.kin = [hi.links.main1, hi.links.main2, hi.links.main4]; var T = function(u, o){ gl.useProgram(hi.links[u].p); Object.keys(o).forEach(function(n){ if(hi.links[u].u[n]) gl.uniform1i(hi.links[u].u[n], o[n]); }); };
  T('main', { uSh: 5, uMi: 6 }); T('main1', { uSh: 5, uMi: 6 }); T('main2', { uSh: 5, uMi: 6 }); T('air', { uZ: 7, uSh: 5 }); T('grass', { uNz: 18, uGa: 16, uG: 14, uSh: 5, uLm: 4 }); T('blur', { uT: 8 }); T('ray', { uZ: 7 }); T('fin', { uT: 8, uZ: 7, uA: 9, uB: 10, uB2: 11, uRay: 13 });
  var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHN, SHN);
  [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(function(q){ gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); });
  hi.shF = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, hi.shF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE0);
  hi.size = ''; hi.shKey = ''; hi.made = true; return true;
}
function hiTarget(unit, w, h, depth){   // a picture to draw into, read back on its own texture unit
  var t = gl.createTexture(), f = gl.createFramebuffer(), o = { f: f, t: [t], w: w, h: h }; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h); var P = function(k){ [[gl.TEXTURE_MIN_FILTER, k], [gl.TEXTURE_MAG_FILTER, k], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function(q){ gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); }); }; P(unit === 9 ? gl.NEAREST : gl.LINEAR);
  gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  if(depth === 'texture'){ var z = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, z); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, w, h); P(gl.NEAREST); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, z, 0); o.t.push(z); }
  else if(depth){ var b = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, b); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, b); o.r = [b]; }
  return o;
}
function hiDrop(){ (hi.T ? Object.keys(hi.T) : []).forEach(function(k){ var o = hi.T[k]; gl.deleteFramebuffer(o.f); (o.t || []).forEach(function(t){ gl.deleteTexture(t); }); (o.r || []).forEach(function(b){ gl.deleteRenderbuffer(b); }); }); hi.T = null; hi.size = ''; }
function hiSize(){
  var w = Math.max(2, Math.round(cv.width * hi.scale)), h = Math.max(2, Math.round(cv.height * hi.scale)), key = w + 'x' + h; if(key === hi.size) return; hiDrop();
  var T = hi.T = { main: hiTarget(8, w, h, 'texture'), air: hiTarget(9, w >> 1 || 1, h >> 1 || 1), b1: hiTarget(10, w >> 2 || 1, h >> 2 || 1), b2: hiTarget(11, w >> 4 || 1, h >> 4 || 1), t1: hiTarget(12, w >> 2 || 1, h >> 2 || 1), t2: hiTarget(12, w >> 4 || 1, h >> 4 || 1), ray: hiTarget(13, w >> 2 || 1, h >> 2 || 1), mir: hiTarget(6, w >> 1 || 1, h >> 1 || 1, true) };
  var n = Math.min(dpr * hi.scale > 1.3 ? 2 : 4, gl.getParameter(gl.MAX_SAMPLES)), c = gl.createRenderbuffer(), z = gl.createRenderbuffer(), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  gl.bindRenderbuffer(gl.RENDERBUFFER, c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.RGBA8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c);
  gl.bindRenderbuffer(gl.RENDERBUFFER, z); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, z); T.ms = { f: f, r: [c, z], w: w, h: h };
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) hi.fail = true; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE0); hi.size = key;
}
var WHO = 16;
// Everyone on foot nearby, for the shade at their feet: x, y, z and size.
function who(){
  var a = new Float32Array(WHO * 4); if(onStage()){ stage.people.slice(0, WHO).forEach(function(q, i){ var p = q.at || [q.x, 0, q.z]; a.set([p[0], p[1], p[2], q.look.tall || 1], i * 4); }); return a; } if(!play) return a; var k = play.room ? ROOMY : 1, n = 0, put = function(q){ if(n < 6 && (q.room || null) === (play.room || null)) a.set([q.x * k, (q.y + (q.ride ? .1 : 0)) * k, q.z * k, k], n++ * 4); };
  put(play); others.slice().sort(function(p, q){ return Math.hypot(p.x - play.x, p.z - play.z) - Math.hypot(q.x - play.x, q.z - play.z); }).slice(0, 5).forEach(put); return a;
}
// The ground and the leaves ask for soft noise many times for each spot: a picture of it, kept on the graphics chip, answers in one look.
var NZ = 'uniform sampler2D uNz;float ns(vec2 p){vec2 i=floor(p),f=p-i;return textureLod(uNz,(i+f*f*(3.-2.*f)+.5)/256.,0.).r;}', quick = function(s){ return s.replace(/float ns\(vec2 p\)\{[^}]*\}/, NZ); }; FS = quick(FS); GRV = quick(GRV);
// The same picture in three smaller programs, each much quicker than one that can do everything: 1 the ground, 2 leaves, 3 all the rest.
function part(s, n){ return s.replace('#version 300 es\n', '#version 300 es\n#define PART ' + n + '\n'); }
function noise(){
  var a = new Uint8Array(65536), s = 7; for(var i = 0; i < a.length; i++){ s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; a[i] = (Math.imul(s ^ s >>> 12, 0x297a2d39) >>> 24); }
  gl.activeTexture(gl.TEXTURE18); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, 256, 0, gl.RED, gl.UNSIGNED_BYTE, a); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function(f){ gl.texParameteri(gl.TEXTURE_2D, f, gl.LINEAR); }); gl.activeTexture(gl.TEXTURE0);
}
var parts = [];
function drawCampus(vp, from, wear){   // the squares this view can see; from: where the eye is, to draw the nearest first; wear: sets a program up, where each kind of thing has its own
  var seen = [], i, k, a, s, on = 0, moved = from ? [off.x, off.y, 0] : [0, 0, 0];   // the picture is moved to the free part of the screen, so its edges are too; the sun's view isn't
  for(i = 0; i < parts.length; i++){
    var P = parts[i]; if(!P.n) continue; var out = false;
    for(a = 0; a < 3 && !out; a++) for(s = -1; s < 2; s += 2){   // wholly past one side of the view
      var K = 1 + s * moved[a], A = K * vp[3] + s * vp[a], B2 = K * vp[7] + s * vp[4 + a], C = K * vp[11] + s * vp[8 + a], E = K * vp[15] + s * vp[12 + a];
      if(A * (A > 0 ? P.hi[0] + .5 : P.lo[0] - .5) + B2 * (B2 > 0 ? P.hi[1] + .5 : P.lo[1] - .5) + C * (C > 0 ? P.hi[2] + .5 : P.lo[2] - .5) + E < 0){ out = true; break; }
    }
    if(out) continue; if(from){ var dx = Math.max(P.lo[0] - from[0], 0, from[0] - P.hi[0]), dz = Math.max(P.lo[2] - from[2], 0, from[2] - P.hi[2]); P.d = dx * dx + dz * dz + [0, 2e7, 1e7][P.kin] + (i === parts.length - 1 ? 1e7 : 0); } seen.push(P);
  }
  if(from) seen.sort(function(a, b){ return a.d - b.d; });
  var strip = function(i, end){ for(var k, n; i < end; i = k){ n = seen[i].n; for(k = i + 1; k < end && seen[k].at === seen[i].at + n; k++) n += seen[k].n; gl.drawElements(gl.TRIANGLES, n * 6, gl.UNSIGNED_INT, seen[i].at * 24); } };
  if(!wear){ strip(0, seen.length); return; }
  for(i = 0; i < seen.length; i = k){
    var q = seen[i].kin; for(k = i + 1; k < seen.length && seen[k].kin === q; k++); on = 1;
    if(q === 2){ var deep = gl.getParameter(gl.DEPTH_FUNC); gl.colorMask(false, false, false, false); wear(U.kin[2]); strip(i, k); gl.colorMask(true, true, true, true); gl.depthFunc(gl.EQUAL); gl.depthMask(false); wear(U.kin[1]); strip(i, k); gl.depthFunc(deep); gl.depthMask(true); }
    else{ if(q) wear(U.kin[q - 1]); else if(i) wear({ p: prog, u: U }); strip(i, k); }
  }
  if(on) gl.useProgram(prog);
}
function campusPass(L, u, vp){   // the campus mesh with a given shader and view
  gl.useProgram(L); gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniformMatrix4fv(u.uM, false, ONE); gl.uniform1i(u.uMat, -1); gl.uniform2f(u.uWind, blow[0], blow[1]); gl.uniform2f(u.uBlow, blown[0], blown[1]); gl.bindVertexArray(vao); drawCampus(vp);
}
var ONE = new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
function hiShadow(){   // the campus as the sun sees it, over the part in view
  var L = light.dir, R = Math.max(onStage() ? 12 : 26, Math.min(430, cam.d * .8 + 10)), cx = cam.x + Math.sin(cam.yaw) * -R * .12, cz = cam.z - Math.cos(cam.yaw) * R * .12, hl = Math.hypot(L[0], L[2]) || 1, r = [L[2] / hl, 0, -L[0] / hl], u = [L[1] * r[2], L[2] * r[0] - L[0] * r[2], -L[1] * r[0]], st = 2 * R / SHN;
  var a = Math.round((cx * r[0] + cz * r[2]) / st) * st, b = Math.round((cx * u[0] + cz * u[2]) / st) * st, c = cx * L[0] + cz * L[2], Z = R + 90, key = [a, b, R, L, onStage() ? stage.n : ''].join();   // whole texels, so edges don't crawl as you move
  if(key === hi.shKey && !(Math.hypot(blow[0], blow[1]) > 1.5 && Math.abs(tick - hi.shT) > .11) && hi.shV === vao) return; hi.shKey = key; hi.shT = tick; hi.shV = vao;
  hi.LV = new Float32Array([r[0] / R, u[0] / R, -L[0] / Z, 0, r[1] / R, u[1] / R, -L[1] / Z, 0, r[2] / R, u[2] / R, -L[2] / Z, 0, -a / R, -b / R, c / Z, 1]); hi.texel = st; hi.bias = (st * 1.2 + .02) / Z * .5;
  gl.bindFramebuffer(gl.FRAMEBUFFER, hi.shF); gl.viewport(0, 0, SHN, SHN); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); gl.disable(gl.CULL_FACE);
  var D2 = hi.links.depth; gl.useProgram(D2.p); if(D2.u.uOff) gl.uniform2f(D2.u.uOff, 0, 0); if(D2.u.uTime) gl.uniform1f(D2.u.uTime, tick); campusPass(D2.p, D2.u, hi.LV); if(onStage() && stage.keeps){ var U1 = U; U = D2.u; stage.keeps.forEach(keep); U = U1; } gl.enable(gl.CULL_FACE); gl.disable(gl.POLYGON_OFFSET_FILL);
}
function hiCampus(u){ gl.uniformMatrix4fv(u.uLV, false, hi.LV); gl.uniform4f(u.uLp, hi.texel, 1.15 / SHN, hi.bias, 0); gl.uniform2f(u.uPx, 1 / hi.T.main.w, 1 / hi.T.main.h); gl.uniform1i(u.uMir, 0); }
function hiMirror(){   // for wet ground: the campus upside down
  var M = hi.links.main, u = M.u, T = hi.T.mir; gl.bindFramebuffer(gl.FRAMEBUFFER, T.f); gl.viewport(0, 0, T.w, T.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); if(!wx.rain) return;
  var turned = mul(VP, new Float32Array([1,0,0,0, 0,-1,0,0, 0,0,1,0, 0,0,0,1])), wear = function(L){ var u = L.u; gl.useProgram(L.p); shared(L.p, u); gl.uniform1i(u.uMir, 1); gl.uniform3fv(u.uEye, eye); gl.uniform1f(u.uD, clearTo()); gl.uniform1i(u.uGlow, glow); gl.uniform3fv(u.uSun, light.dir); gl.uniformMatrix4fv(u.uLV, false, hi.LV); gl.uniformMatrix4fv(u.uVP, false, turned); gl.uniformMatrix4fv(u.uM, false, ONE); gl.uniform1i(u.uMat, -1); gl.uniform2f(u.uWind, blow[0], blow[1]); gl.uniform2f(u.uBlow, blown[0], blown[1]); };
  gl.frontFace(gl.CW); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, null); gl.bindVertexArray(vao);   // it can't look into the picture it is painting
  var was = [prog, U]; prog = M.p; U = u; wear(M); drawCampus(turned, eye, wear); prog = was[0]; U = was[1]; gl.frontFace(gl.CCW); gl.bindTexture(gl.TEXTURE_2D, T.t[0]); gl.activeTexture(gl.TEXTURE0);
}
function hiFinish(to){   // everything after the scene itself
  var T = hi.T, quad = function(L, t, set){ gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.f : null); gl.viewport(0, 0, t ? t.w : cv.width, t ? t.h : cv.height); gl.useProgram(L.p); set(L.u); gl.drawArrays(gl.TRIANGLES, 0, 3); }, n = B.n, z = B.z, m = T.main;
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, T.ms.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, m.f); gl.blitFramebuffer(0, 0, m.w, m.h, 0, 0, m.w, m.h, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST);
  if(gl.invalidateFramebuffer) gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
  gl.bindVertexArray(bare); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
  var view = function(u){ gl.uniform3fv(u.uF, B.f); gl.uniform3fv(u.uR, B.r); gl.uniform3fv(u.uU, B.u); gl.uniform2f(u.uFx, B.fx, B.fy); gl.uniform2f(u.uOff, off.x, off.y); gl.uniform2f(u.uNf, n, z); gl.uniform3fv(u.uSun, light.dir); };
  // While the time is dragged the camera stands still, so the shadows, the beams and the glow are redrawn in turns, each every third frame.
  if(hi.turn < 0 || hi.turn === 1) quad(hi.links.air, T.air, function(u){ view(u); gl.uniform3fv(u.uEye, eye); gl.uniformMatrix4fv(u.uLV, false, hi.LV); gl.uniform2f(u.uPx, 1 / m.w, 1 / m.h); });
  var S = light.sunAt, sf = S[0] * B.f[0] + S[1] * B.f[1] + S[2] * B.f[2], sx = ((S[0] * B.r[0] + S[2] * B.r[2]) * B.fx / sf + off.x + 1) / 2, sy = ((S[0] * B.u[0] + S[1] * B.u[1] + S[2] * B.u[2]) * B.fy / sf + off.y + 1) / 2;
  var sees = sf > .15 && S[1] > -.04 ? Math.max(0, 1 - Math.max(0, Math.abs(sx - .5) - .5, Math.abs(sy - .5) - .5) * 2.2) * (1 - wx.cloud * .8) * (1 - wx.fog * .7) : 0;
  if(hi.turn < 0 || hi.turn === 2) quad(hi.links.ray, T.ray, function(u){ gl.uniform2f(u.uS, sx, sy); gl.uniform1f(u.uK, sees * 1.5); gl.uniform1f(u.uAsp, m.w / m.h); });
  var blur = function(unit, dx, dy, get){ return function(u){ gl.uniform1i(u.uT, unit); gl.uniform2f(u.uD, dx, dy); gl.uniform1f(u.uGet, get); }; }, use12 = function(t){ gl.activeTexture(gl.TEXTURE12); gl.bindTexture(gl.TEXTURE_2D, t.t[0]); };
  if(hi.turn < 0 || hi.turn === 2){ use12(T.b2); quad(hi.links.blur, T.t1, blur(8, 1 / T.t1.w, 0, 1)); use12(T.t1); quad(hi.links.blur, T.b1, blur(12, 0, 1 / T.t1.h, 0)); use12(T.b2); quad(hi.links.blur, T.t2, blur(10, 1 / T.t2.w, 0, 0)); use12(T.t2); quad(hi.links.blur, T.b2, blur(12, 0, 1 / T.t2.h, 0)); gl.activeTexture(gl.TEXTURE0); }
  var low = Math.max(0, 1 - light.dir[1]), clear = 1 - wx.cloud * .75;
  quad(hi.links.fin, to, function(u){ view(u); gl.uniform2f(u.uHp, 1 / T.air.w, 1 / T.air.h); gl.uniform3fv(u.uSunC, light.sun); gl.uniform1f(u.uBeam, (.4 + 1.25 * low * low) * clear * (1 + wx.fog)); gl.uniform1f(u.uAoK, .62 * (1 - Math.min(1, wx.fog * 1.3))); gl.uniform1f(u.uFilm, play ? 1 : 0); gl.uniform1f(u.uEy, Math.max(.2, eye[1])); var edge = Math.min(sx, 1 - sx, sy, 1 - sy); gl.uniform4f(u.uSf, sx, sy, play && edge > 0 ? Math.min(1, edge * 14) * Math.min(1, sees) : 0, m.w / m.h);
    var go = play && !calm ? Math.max(0, -(play.vx * Math.sin(play.yaw) + play.vz * Math.cos(play.yaw)) - 1.5) * .02 : 0, spin = play && !calm ? Math.atan2(Math.sin(play.yaw - (hi.yaw == null ? play.yaw : hi.yaw)), Math.cos(play.yaw - (hi.yaw == null ? play.yaw : hi.yaw))) / Math.max(.008, play.dt || .016) * .008 * B.fx * .5 : 0; hi.yaw = play ? play.yaw : null;
    gl.uniform4f(u.uMo, .5 + Math.tan(cam.pitch) * B.fy * .5, play ? play.gap + .45 : 9, go, Math.max(-.02, Math.min(.02, spin))); });
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
}
// The test: once the page has settled, draw a few high frames where nobody sees them, wait for the graphics chip to finish each, and time it.
// Only a device with room to spare passes. The answer is kept for a month, and thrown away early if the picture stutters later.
var HIKEY = 'thirtyatrpr_graphics';
function hiStore(o){ try { if(o) localStorage.setItem(HIKEY, JSON.stringify(o)); else localStorage.removeItem(HIKEY); } catch(e){} }
function hiLoad(){ try { return JSON.parse(localStorage.getItem(HIKEY)) || {}; } catch(e){ return {}; } }
function hiSay(s){ if(s !== hi.state){ hi.state = s; if(hi.tell) hi.tell(s); } }
function hiCost(){ var t = performance.now(), px = new Uint8Array(4); paint(true); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t; }
function hiTest(){
  if(hi.want !== 'auto' || hi.ok !== null || !ready || !light) return;
  if(document.hidden || room || resting || fly || run || play){ hi.wait = setTimeout(hiTest, 1500); return; }
  var r = hiReady(); if(r === null){ hiSay('testing'); hi.wait = setTimeout(hiTest, 200); return; } if(r === false) return hiJudge(false, 0);
  hiSay('testing'); var cost = [], step = function(){
    if(hi.want !== 'auto' || !ready) return; if(document.hidden || room || fly || run || play){ hi.wait = setTimeout(hiTest, 1500); return; }
    try { cost.push(hiCost()); paint(false); } catch(e){ console.warn(e); return hiJudge(false, 0); }   // the plain picture goes back on top in the same instant
    if(cost.length >= 5 && cost[cost.length - 1] > 90) return hiJudge(false, cost[cost.length - 1]);   // clearly too much: stop early
    if(cost.length < 16) return requestAnimationFrame(step); var c = cost.slice(5).sort(function(a, b){ return a - b; }), ok = c[5] <= 15 && c[9] <= 28; if(!ok && hi.scale > .7 && c[5] < 60){ hi.scale = hi.scale > .8 ? .8 : .65; cost = []; return requestAnimationFrame(step); } hiJudge(ok, c[5]);
  }; requestAnimationFrame(step);
}
function hiJudge(ok, ms){ hi.ok = ok; hi.ms = ms; hiStore({ ok: ok, at: Date.now(), ms: Math.round(ms * 10) / 10, scale: hi.scale }); hiSwitch(); }
function hiSwitch(){
  clearTimeout(hi.wait); hi.on = false; if(!ready) return;
  if(hi.want === 'off'){ hiDrop(); hiSay('off'); return touch(); }
  if(hi.want === 'on' || hi.ok){ var r = hiReady(); if(r === null){ hiSay('testing'); hi.wait = setTimeout(hiSwitch, 200); return; } hi.on = r; hiSay(r ? 'on' : 'cannot'); return touch(); }
  if(hi.ok === false){ hiDrop(); hiSay('plain'); return touch(); }
  hi.wait = setTimeout(hiTest, 4000);
}
// While it moves, watch the real pace: first draw it a little smaller, then go back to the plain picture for a week.
function hiWatch(ms){
  if(!hi.on || ms > 400) return; hi.n = (hi.n || 0) + 1; hi.sum = (hi.sum || 0) + ms; if(hi.n < 45) return; var avg = hi.sum / hi.n; hi.n = hi.sum = 0; if(avg < 30){ hi.bad = 0; return; } if(++hi.bad < 2) return; hi.bad = 0;
  if(hi.scale > .7){ hi.scale = hi.scale > .8 ? .8 : .65; return; } if(hi.want === 'on') return;   // asked for by hand: keep it, only smaller
  hi.ok = false; hiStore({ ok: false, at: Date.now() - 23 * 864e5 }); hiSwitch();
}
var quietly = false;   // a picture taken on its own, not one of a moving view
function draw(quiet){
  dirty = false; quietly = !!quiet; if(!ready || !light) return;
  if(room){ drawRoom(); if(!quiet) onframe(); return; }
  paint(hi.on && !hi.still); if(!quiet) onframe();
}
function paint(high){
  var P0 = prog, U0 = U, Y0 = skyP, G0 = signP; matrices(); gl.clearColor(0, 0, 0, 0);
  if(high){ hiSize(); hi.turn = hi.slide && !fly && !run && !play && hi.shV === vao ? ((hi.turn < 0 || hi.turn == null ? 2 : hi.turn) + 1) % 3 : -1; if(hi.turn < 1) hiShadow(); hiMirror(); prog = hi.links.main.p; U = hi.links.main.u; skyP = hi.links.sky; signP = hi.links.sign; gl.bindFramebuffer(gl.FRAMEBUFFER, hi.T.ms.f); gl.viewport(0, 0, hi.T.ms.w, hi.T.ms.h); gl.useProgram(prog); hiCampus(U); } else gl.viewport(0, 0, cv.width, cv.height);
  try { scene(); } finally { prog = P0; U = U0; skyP = Y0; signP = G0; }
  if(high) hiFinish(null);
}
// While the time is dragged, what lies behind the cards isn't painted: the depth there is set to the nearest, so nothing passes.
var under = null;
function cover(){
  if(!under || !hi.slide || play) return; var v = gl.getParameter(gl.VIEWPORT), k = v[2] / W; gl.enable(gl.SCISSOR_TEST); gl.clearDepth(0);
  under.forEach(function(r){ var x = Math.ceil((r[0] + 5) * k), w = Math.floor((r[2] - 5) * k) - x, y = Math.ceil((H - r[3] + 5) * k), h = Math.floor((H - r[1] - 34) * k) - y;   // the card's top edge moves when its text gets shorter
     if(w > 0 && h > 0){ gl.scissor(x, y, w, h); gl.clear(gl.DEPTH_BUFFER_BIT); } });
  gl.clearDepth(1); gl.disable(gl.SCISSOR_TEST);
}
function scene(){
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); cover();
  drawSky(); drawStars(); drawLand(1, 3, lens(Math.max(3, Math.min(play ? 1e9 : B.foot, Math.max(6, eye[1] * .4))), 32000)); gl.clear(gl.DEPTH_BUFFER_BIT); cover(); drawLand(0, 1, VP); gl.bindVertexArray(vao); insideTrees(quietly); var near = who(), wear = function(L){ var u = L.u; gl.useProgram(L.p); if(hi.links && prog === hi.links.main.p) hiCampus(u);
    shared(L.p, u); gl.uniform3fv(u.uEye, eye); gl.uniform1f(u.uD, clearTo()); gl.uniform2f(u.uWind, blow[0], blow[1]); gl.uniform2f(u.uBlow, blown[0], blown[1]);
    gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform1i(u.uGlow, glow); gl.uniform4fv(u['uIn[0]'], inside); gl.uniform3fv(u.uSun, light.dir); gl.uniform4fv(u['uWho[0]'], near); gl.uniformMatrix4fv(u.uM, false, ONE); gl.uniform1i(u.uMat, -1); };
  wear({ p: prog, u: U }); drawCampus(VP, eye, wear);
  drawGuide();
  var cs = Math.max(.24, Math.min(.42, cam.d * .004)); coins.forEach(function(c){ if(c.got) return; var P = place(c.x, .16, c.z, last / 260 + c.x, cs); boxAt(EX.coin, .8, 1, .22, 0, 0, 0, P); boxAt(EX.coin2, .3, .55, .26, 0, .22, 0, P); });
  if(onStage()) perform(performance.now()); else if(me.on || play) person();
  if((play || onStage()) && hi.on && !hi.still) drawGrass();
  drawSigns(); drawSheets();
  drawLamps(); if(play) drawSpray();
  drawRain();
}
// The inside of a place, in its own even light, over whatever the page puts behind the canvas.
function drawRoom(){
  var one = new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]); matrices(); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  if(play && D.rooms[room].open) drawSky();
  gl.useProgram(prog); gl.bindVertexArray(vao); shared(prog, U); gl.uniform1f(U.uRoom, 1); gl.uniform1f(U.uRain, 0); gl.uniform1f(U.uNight, 0); gl.uniform3f(U.uAmb, .74, .72, .7); gl.uniform3f(U.uSunC, .42, .38, .3); gl.uniform3f(U.uSun, .42, .8, .43);
  gl.uniform3fv(U.uEye, eye); gl.uniform1f(U.uD, clearTo()); gl.uniform2f(U.uWind, 0, 0); gl.uniform2f(U.uBlow, 0, 0); gl.uniformMatrix4fv(U.uVP, false, VP); gl.uniform1i(U.uGlow, -1); gl.uniform4fv(U['uWho[0]'], who()); gl.uniformMatrix4fv(U.uM, false, one); gl.uniform1i(U.uMat, -1);
  gl.drawElements(gl.TRIANGLES, inner[room][play ? 2 : 0], gl.UNSIGNED_INT, inner[room][1]); person(D.rooms[room].me); gl.uniform1f(U.uRoom, 0);
}
function ease(t){ return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
// While the campus moves, a device that falls behind draws a little less sharply, a step at a time, until the motion is smooth. If fewer
// pixels do not help (battery saver holds every page to 30 frames a second), the sharpness comes back and stays.
var crisp = 2, late = { n: 0, sum: 0, was: 0, done: false };
function keepUp(real){
  if(late.done || real > .15) return;
  if(real < .024){ late.n = Math.max(0, late.n - .5); if(!late.n) late.sum = 0; return; }
  late.n++; late.sum += real; if(late.n < 24) return;
  var mean = late.sum / late.n; late.n = late.sum = 0;
  if(late.was && mean > late.was * .92){ crisp = late.from; late.done = true; } else { late.was = mean; late.from = late.from || dpr; if(dpr <= 1.05){ late.done = true; return; } crisp = Math.max(1, dpr * .7); }
  resize();
}
function resize(){ dpr = Math.min(window.devicePixelRatio || 1, crisp, soft && matchMedia('(pointer:coarse)').matches ? 1 : lean ? 1.6 : 2); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); wiped = true; touch(); kick(); }
function frame(now){
  raf = 0; if(held && !wiped) return; if(!play && now - (frame.at || 0) < 12) return void kick(); frame.at = now; wiped = false;   // 60 a second is enough for the campus, also on a 120 Hz screen: the rest is for the page over it
  var dt = Math.max(0, Math.min(50, now - last)); last = now;
  if(play){ fly = null; off.x = off.y = 0; walk(dt); }
  if(fly){
    var t = Math.max(0, Math.min(1, (now - fly.t0) / fly.ms)), e = fly.smooth ? t * t * t * (t * (t * 6 - 15) + 10) : ease(t), a = fly.a, b = fly.b;
    if(b.follow && run){ b.x = me.x; b.z = me.z; }
    cam.x = a.x + (b.x - a.x) * e; cam.z = a.z + (b.z - a.z) * e; cam.d = fly.smooth ? a.d * Math.pow(b.d / a.d, e) : a.d + (b.d - a.d) * e + Math.sin(Math.PI * e) * fly.up; cam.yaw = a.yaw + (b.yaw - a.yaw) * e; cam.pitch = a.pitch + (b.pitch - a.pitch) * e; cam.h = a.h + (b.h - a.h) * e;
    off.x = a.ox + (b.ox - a.ox) * e; off.y = a.oy + (b.oy - a.oy) * e;
    if(t >= 1) fly = null;
  }
  if(run){
    run.s += dt * run.v; me.step += dt * .017;
    var i = Math.min(run.p.length - 1, Math.floor(run.s)), n = run.p[Math.min(run.p.length - 1, i + 1)], p = run.p[i], f = Math.min(1, run.s - i);
    me.x = p[0] + (n[0] - p[0]) * f; me.z = p[1] + (n[1] - p[1]) * f;
    var g = run.p[Math.min(run.p.length - 1, i + 3)]; if(g !== p) me.a = Math.atan2(g[0] - me.x, g[1] - me.z);
    coins.forEach(function(c){ if(c.i <= run.s) c.got = true; });
    if(!fly && run.follow && !stage){ cam.x += (me.x - cam.x) * Math.min(1, dt * .006); cam.z += (me.z - cam.z) * Math.min(1, dt * .006); }
    if(run.s >= run.p.length - 1){ var d = run.done; run = null; coins = []; me.a = cam.yaw; if(d) d(); }
  }
  var act = onStage() && !calm && stage.people.some(function(q){ return q.hop || q.from && now - q.t0 < q.ms; });
  var busy = fly || run || play || act, moved = dirty || busy;
  if(!calm){
    if(busy && hi.on && !document.hidden) hiWatch(now - (frame.was || now));
    var real = Math.min(200, now - (frame.was || now)) / 1000; frame.was = now; tick += real; // Wind in metres a second. It rises to the reported gusts and falls back; a cloud block is about 167 m, and the wind up there about twice as strong.
    var sp = Math.hypot(wx.wind[0], wx.wind[1]) || .01, puff = Math.max(-.5, Math.sin(tick * .43) * .5 + Math.sin(tick * .19 + 2) * .4 + Math.sin(tick * 1.07) * .2), k = (puff > 0 ? sp + (Math.max(wx.gust || 0, sp) - sp) * Math.min(1, puff * 1.2) : sp * (1 + puff * .6)) / sp;
    for(var a2 = 0; a2 < 2; a2++){ blow[a2] = wx.wind[a2] * k; blown[a2] += blow[a2] / 3.07 * real; drift[a2] += wx.wind[a2] * 2 / 167 * real; }
    if(wx.storm){ if(now > nextFlash){ if(nextFlash) flash = 1; nextFlash = now + 7000 + Math.random() * 9000; } flash = Math.max(0, flash - real * 2.2); } else flash = nextFlash = 0;   // one soft flash, seconds apart, never a flicker
    if(wx.rain && fast && !resting && !busy){ if(real > .03) frame.late = (frame.late || 0) + 1; else frame.late = Math.max(0, (frame.late || 0) - 1); if(frame.late > 25) fast = false; }   // rain runs at full speed only where the device keeps up
    if(busy && !hi.on && !document.hidden) keepUp(real);
    if(!busy){ slow = real * 1000 > pace + 70 ? slow + 1 : Math.max(0, slow - 1); if(slow > 14){ if(hi.on && hi.want !== 'on'){ hi.ok = false; hiStore({ ok: false, at: Date.now() - 23 * 864e5 }); hiSwitch(); } else pace = 220; slow = 0; } }   // a phone that can't keep up gets a slower sky
  }
  draw(!moved); if(fly || run || play || act) kick(); else if(!calm){ clearTimeout(timer); timer = setTimeout(kick, (wx.rain || NEAR_FLAG || Math.hypot(blow[0], blow[1]) > 6) && fast && !resting && !lean && pace < 100 ? 0 : pace > 100 ? pace : resting ? 90 : lean ? 46 : pace - 8); }
}
var wiped = false;   // a new size empties the canvas, so it is drawn once more even while it is held still
function kick(){ if(!raf && ready && (!held || wiped)) raf = requestAnimationFrame(frame); }
function touch(){ if(!dirty){ dirty = true; if(!fly && !run && ready) kick(); } }

/* ---- the way there: roads and paths are quick, grass is slow, walls are walls ---- */
// Granite steps up to a door: the way goes round them where there is level ground, a cycle can't take them.
var steps_; function raised(){ if(!steps_){ steps_ = new Uint8Array(D.nx * D.ny); var d = D.decks; for(var k = 0; k < d.length; k += 7) if(d[k + 4] < 6 && /^(slate|audp)$/.test((D.kinds[d[k + 6]] || [])[0])) for(var j = Math.max(0, Math.floor(d[k + 1] / 4) - 2); j < d[k + 3] / 4 + 2 && j < D.ny; j++) for(var i = Math.max(0, Math.floor(d[k] / 4) - 2); i < d[k + 2] / 4 + 2 && i < D.nx; i++) steps_[j * D.nx + i] = 1; } return steps_; }
var walls_; function fences(){ if(!walls_){ walls_ = Uint8Array.from(H0, function(v){ return v ? 1 : 0; }); (D.fenced || []).forEach(function(n){ walls_[n] = 1; }); } return walls_; }   // buildings and fences
// The ways that are worked out for somebody keep out of the girls' hostels unless they live in one; whoever walks by hand goes anywhere.
var barred = true; function groundsOf(p){ return (D.girls || []).filter(function(q){ return q.r.some(function(r){ return p[0] > r[0] && p[0] < r[2] && p[1] > r[1] && p[1] < r[3]; }); })[0]; }
function atGate(a, p){ var q = barred && groundsOf(p); return q ? q.g.slice().sort(function(m, n){ return Math.hypot(m[0] - a[0], m[1] - a[1]) + Math.hypot(m[0] - p[0], m[1] - p[1]) - Math.hypot(n[0] - a[0], n[1] - a[1]) - Math.hypot(n[0] - p[0], n[1] - p[1]); })[0] : p; }
var closed_; function closed(){ if(!closed_){ closed_ = fences().slice(); (D.girls || []).forEach(function(q){ q.r.forEach(function(r){ for(var j = Math.ceil(r[1] - .5); j + .5 < r[3]; j++) for(var i = Math.ceil(r[0] - .5); i + .5 < r[2]; i++) closed_[j * D.nx + i] = 1; }); }); } return closed_; }
function route(a, b, hand){
  if(barred && !hand){ var a0 = a; a = atGate(b, a); b = atGate(a0, b); }
  var nx = D.nx, N = nx * D.ny, cost = [5, 4, 2, 1, 1, 1.3, 3, 9], g = new Float32Array(N).fill(1e9), wall = barred && !hand ? closed() : fences(), up = raised(), from = new Int32Array(N).fill(-1), heap = [], bush = D.scrub ? unrle(D.scrub, N) : [];
  var snap = function(p){ var x = Math.floor(p[0]), z = Math.floor(p[1]), best = -1, bd = 1e9; for(var j = -9; j <= 9; j++) for(var i = -9; i <= 9; i++){ var X = x + i, Z = z + j; if(X < 0 || Z < 0 || X >= nx || Z >= D.ny || H0[Z * nx + X]) continue; var d = i * i + j * j + (cost[M0[Z * nx + X]] || 1) * 1.5; if(d < bd){ bd = d; best = Z * nx + X; } } return best; };
  var s = snap(a), t = snap(b); if(s < 0 || t < 0) return null;
  var put = function(k, v){ var i = heap.length; heap.push([v, k]); while(i){ var p = (i - 1) >> 1; if(heap[p][0] <= v) break; heap[i] = heap[p]; i = p; heap[i] = [v, k]; } };
  var get = function(){ var top = heap[0], x = heap.pop(); if(heap.length){ var i = 0; for(;;){ var c = i * 2 + 1; if(c >= heap.length) break; if(c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if(heap[c][0] >= x[0]) break; heap[i] = heap[c]; i = c; } heap[i] = x; } return top; };
  g[s] = 0; put(s, 0); var tx = t % nx, tz = Math.floor(t / nx);
  while(heap.length){
    var q = get(), k = q[1]; if(k === t) break;
    var x = k % nx, z = (k - x) / nx; if(q[0] > g[k] + Math.hypot(x - tx, z - tz) + .01) continue;
    for(var j = -1; j <= 1; j++) for(var i = -1; i <= 1; i++){
      var X = x + i, Z = z + j; if((!i && !j) || X < 0 || Z < 0 || X >= nx || Z >= D.ny) continue;
      var n = Z * nx + X; if(wall[n] || (i && j && (wall[z * nx + X] || wall[Z * nx + x]))) continue;
      var v = Math.fround(g[k] + ((bush[n] ? 60 : cost[M0[n]] || 1) + up[n]) * (i && j ? 1.414 : 1)); if(v < g[n]){ g[n] = v; from[n] = k; put(n, v + Math.hypot(X - tx, Z - tz)); }
    }
  }
  if(from[t] < 0 && t !== s) return null;
  var p = []; for(k = t; k >= 0; k = from[k]) p.unshift([k % nx + .5, Math.floor(k / nx) + .5]);
  return p.map(function(c, i){ if(!i || i === p.length - 1) return c; var a = 0, b = 0, m = 0; for(var o = -2; o <= 2; o++){ var r = p[Math.max(0, Math.min(p.length - 1, i + o))]; a += r[0]; b += r[1]; m++; } return [a / m, b / m]; });
}

function setGuide(p){
  if(!p || p.length < 2){ guide = null; return null; }
  var len = [0], total = 0;
  for(var i = 1; i < p.length; i++){ total += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); len.push(total); }
  if(total < .5){ guide = null; return null; }
  guide = { p: p, len: len, total: total };
  return p;
}
function drawGuide(){
  if(!guide || play || onStage() || room || hi.still) return;
  var p = guide.p, len = guide.len, total = guide.total, n = p.length - 1;
  var w = Math.max(.6, cam.d * .0058), dash = Math.max(2.2, cam.d * .018), period = dash + Math.max(1.8, cam.d * .014);
  var segs = [], s0 = 0, i0 = 0;
  while(s0 < total){
    var s1 = Math.min(total, s0 + dash);
    while(i0 < n && len[i0 + 1] <= s0) i0++;
    for(var i = i0; i < n && len[i] < s1; i++){
      var aL = len[i], bL = len[i + 1], sl = bL - aL; if(sl < 1e-4) continue;
      var t0 = Math.max(0, (s0 - aL) / sl), t1 = Math.min(1, (s1 - aL) / sl);
      var ax = p[i][0] + (p[i + 1][0] - p[i][0]) * t0, az = p[i][1] + (p[i + 1][1] - p[i][1]) * t0;
      var bx = p[i][0] + (p[i + 1][0] - p[i][0]) * t1, bz = p[i][1] + (p[i + 1][1] - p[i][1]) * t1;
      var dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz);
      if(l > 1e-3) segs.push([(ax + bx) / 2, (az + bz) / 2, Math.atan2(dx, dz), l]);
    }
    s0 += period;
  }
  if(!segs.length) return;
  gl.disable(gl.DEPTH_TEST);
  if(U.uKey) gl.uniform4f(U.uKey, 0, 1, 0, .28);
  var pad = w * .28;
  segs.forEach(function(g){ boxAt(EX.hair, w * 1.48, .03, g[3] + pad, 0, 0, 0, place(g[0], .14, g[1], g[2], 1)); });
  if(U.uKey) gl.uniform4f(U.uKey, 0, 1, 0, 1);
  segs.forEach(function(g){ boxAt(EX.coin, w, .05, g[3] + .02, 0, 0, 0, place(g[0], .15, g[1], g[2], 1)); });
  if(U.uKey) gl.uniform4f(U.uKey, 0, 0, 0, 0);
  gl.enable(gl.DEPTH_TEST);
}

var API = {
  // Before the campus data is here: open the graphics and start on the shaders, all at once and in the background where the browser can.
  warm: function(canvas){
    if(gl && gl.canvas === canvas) return true; gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' }); if(!gl) return false;
    if(canvas.addEventListener) canvas.addEventListener('webglcontextlost', function(e){ e.preventDefault(); early = null; }); early = compile(); return true;
  },
  init: function(canvas, data, opt){
    cv = canvas; D = data; calm = opt.calm; onframe = opt.onframe;
    if(!this.warm(canvas)) return false;
    M0 = unrle(D.mat, D.nx * D.ny); H0 = unrle(D.hgt, D.nx * D.ny);   // 3 m cells: walking, names, picking
    M2 = unrle(D.mat2, D.nx * D.ny * 4); H2 = unrle(D.hgt2, D.nx * D.ny * 4);   // 1.5 m cells: what is drawn
    var extra = { skin: '#e2a06f', hair: '#3a2418', shirt: '#ffcf1a', jeans: '#2b4fd0', bag: '#e8362f', coin: '#ffc81f', coin2: '#fff2a8' }, rgb = function(h){ if(h.length < 7) h = '#ffffff'; var v = parseInt(h.slice(1), 16); return [(v >> 16) / 255, (v >> 8 & 255) / 255, (v & 255) / 255]; };
    kinds = new Uint8Array(256 * 4 * 4);
    var put = function(i, row, c, a){ kinds.set(c.map(function(v){ return Math.round(v * 255); }).concat(a), (row * 256 + i) * 4); };
    D.kinds.forEach(function(k, i){ put(i, 0, rgb(k[2]), k[4]); put(i, 1, rgb(k[3]), Math.round((k[7] || 1) * 255 / 4)); put(i, 2, rgb(k[5]), 255); put(i, 3, rgb(k[6]), 255); });
    EX.rim = 16 + Math.max(0, D.kinds.findIndex(function(q){ return q[0] === 'steel'; }));
    Object.keys(extra).forEach(function(k, i){ EX[k] = 16 + 184 + i; put(184 + i, 0, rgb(extra[k]), 1); });
    var setup = function(){   // also after the graphics were lost: whatever was kept from before is gone or would be there twice
      crowns = []; kits = {}; cloth = lawn = milkT = null;
      var made = early || compile(); early = null;
      var link = function(v){ var L = made[v] || v, p = L.p, u = {}; if(!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error([gl.getProgramInfoLog(p), gl.getShaderInfoLog(L.a), gl.getShaderInfoLog(L.b)].join(' '));
        for(var i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--){ var n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p: p, u: u }; };
      var main = link(VS); prog = main.p; U = main.u; U.kin = made.kin.map(function(q){ q = link(q); prime(q.p, q.u); return q; }); skyP = link(QV); rainP = link(RV); landP = link(LV); signP = link(GV); starP = link(TV); milkP = link(MV); bare = gl.createVertexArray();
      prime(prog, U); hi.links = null; hi.made = hi.fail = false; hi.T = null; hi.size = '';
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 4, 0, gl.RGBA, gl.UNSIGNED_BYTE, kinds); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); lampMap(); if(starList){ night.pts = points(starList.pts, 5); night.lines = points(starList.lines, 5); }
      noise(); mesh(); finishGround(); signs(); emblem(); var Hx = H2.slice(); slants().forEach(function(q){ q.fill.forEach(function(k){ Hx[k] = q.h; }); }); texH = tex(0, Hx); texS = tex(1, new Uint8Array(D.nx * D.ny * 4)); peak = HT.reduce(function(a, b){ return Math.max(a, b); }, 1); shadeKey = '';
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
    };
    setup(); ready = true; setLand(around); matrices();
    // A phone may drop the drawing context in the background: build it again when it comes back.
    cv.addEventListener('webglcontextlost', function(e){ e.preventDefault(); ready = false; cv.classList.remove('in'); });
    cv.addEventListener('webglcontextrestored', function(){ rings = []; setup(); ready = true; setLand(around); if(light) shade(light.dir); hiSwitch(); cv.classList.add('in'); kick(); });
    return true;
  },
  size: function(w, h){ W = w; H = h; resize(); },
  light: function(l, w, bit){ light = l; wx = w; hi.slide = !!bit; if(soft !== !!bit && ready && !play){ soft = !!bit; if(window.devicePixelRatio > 1.25 && matchMedia('(pointer:coarse)').matches) this.size(W, H); } if(ready) shade(l.dir, bit); touch(); },
  land: addLand,
  stars: function(s){ starList = s; if(ready){ night.pts = points(s.pts, 5); night.lines = points(s.lines, 5); touch(); } },
  // Where a direction on the star sphere shows on screen, if it is up and in view.
  star: function(d){ var e = light.eq, v = [0, 1, 2].map(function(i){ return e[i] * d[0] + e[3 + i] * d[1] + e[6 + i] * d[2]; }), dot = function(a){ return a[0] * v[0] + a[1] * v[1] + a[2] * v[2]; }, f = dot(B.f); return f < .2 || v[1] < .08 || dot(light.moonAt) > .993 * Math.hypot(v[0], v[1], v[2]) ? null : { x: (dot(B.r) * B.fx / f + off.x + 1) / 2 * W, y: (1 - dot(B.u) * B.fy / f - off.y) / 2 * H, up: v[1], az: Math.atan2(v[0], -v[2]) }; },
  // 'auto' tests the device, 'on' and 'off' are the visitor's own choice. tell(state) hears: testing, on, plain, off, cannot.
  graphics: function(want, tell){ if(tell) hi.tell = tell; var o = hiLoad(); hi.want = want; hi.scale = want === 'auto' && o.scale || 1; hi.bad = 0; hi.ok = want === 'auto' && o.at > Date.now() - 30 * 864e5 ? o.ok : null; hiSwitch(); return hi; },
  lean: function(){ lean = true; },
  freeze: function(on){ held = on; if(!on) kick(); },   // the Android app is moving something: keep the last picture until it stops
  under: function(l){ under = l; },   // the cards over the campus: left, top, right, bottom
  rest: function(on){ resting = on; },   // an app covers most of the scene: draw it less often
  glow: function(id){ var g = id ? D.kinds.findIndex(function(k){ return k[0] === id; }) : -1; if(g !== glow){ glow = g; touch(); } },
  far: function(){ return fly ? fly.b.d : cam.d; },   // how far back the camera is, or will be once it arrives
  // to: {x,z,d,yaw,pitch,follow}, o: where the middle of the free part of the screen is (-1..1)
  look: function(to, o, ms){
    ['x', 'z', 'd', 'yaw', 'pitch', 'h'].forEach(function(k){ if(to[k] != null && !isFinite(to[k])) to[k] = null; });   // a place that isn't anywhere must not take the camera with it: the picture would stay black
    if(run) run.follow = !!to.follow;   // sent to look at something else, the camera no longer trails whoever is walking
    var at = fly ? fly.b : cam;   // what isn't asked for stays where the camera is going, not where it happens to be on the way
    var b = { x: to.x == null ? at.x : to.x, z: to.z == null ? at.z : to.z, d: to.d || at.d, yaw: to.yaw == null ? at.yaw : to.yaw, pitch: to.pitch == null ? at.pitch : to.pitch, h: to.h == null ? 1.5 : to.h, ox: o.x, oy: o.y, follow: to.follow };
    if(calm || !ms){ fly = null; cam.x = b.x; cam.z = b.z; cam.d = b.d; cam.yaw = b.yaw; cam.pitch = b.pitch; cam.h = b.h; off.x = b.ox; off.y = b.oy; return touch(); }
    fly = { a: { x: cam.x, z: cam.z, d: cam.d, yaw: cam.yaw, pitch: cam.pitch, h: cam.h, ox: off.x, oy: off.y }, b: b, t0: performance.now(), ms: ms, up: to.follow || to.smooth ? 0 : Math.min(60, Math.hypot(b.x - cam.x, b.z - cam.z) * .25), smooth: !!to.smooth };
    last = performance.now(); kick();
  },
  turn: function(dy, dp){ fly = null; if(run) run.follow = false; cam.yaw += dy; cam.pitch = Math.max(room ? .1 : -1.2, Math.min(room ? 1.25 : 1.52, cam.pitch + dp)); touch(); },
  // Slide over the ground so the spot under the fingers stays under them. dx and dy are in screen pixels.
  pan: function(dx, dy){
    if(!ready || !B) return; fly = null; if(run) run.follow = false;
    var u = 2 * cam.d / (H * B.fy), a = -dx * u, b = -dy * u / Math.max(.35, Math.sin(cam.pitch)), c = Math.cos(cam.yaw), s = Math.sin(cam.yaw), lim = function(v, lo, hi){ return Math.max(lo, Math.min(hi, v)); };
    cam.x = lim(cam.x + c * a + s * b, room ? -5 : 0, room ? 50 : D.nx); cam.z = lim(cam.z - s * a + c * b, room ? -5 : 0, room ? 42 : D.ny); touch();
  },
  zoom: function(k){ fly = null; cam.d = room ? Math.max(24, Math.min(300, cam.d * k)) : stage ? Math.max(stage.d * .45, Math.min(stage.d * 3, cam.d * k)) : Math.max(22, Math.min(900, cam.d * k)); touch(); },
  // Fingers on the campus: what was under point a goes under point b, while the map grows k times, turns by dy and tilts by dp.
  hold: function(a, b, k, dy, dp){
    if(!ready || !B) return; matrices(); var g = ground(a.x, a.y);
    if(k !== 1) this.zoom(1 / k); if(dy || dp) this.turn(dy, dp); fly = null; if(run) run.follow = false; matrices();
    var h = g && ground(b.x, b.y); if(!h) return this.pan(b.x - a.x, b.y - a.y);
    cam.x = Math.max(room ? -5 : 0, Math.min(room ? 50 : D.nx, cam.x + g[0] - h[0])); cam.z = Math.max(room ? -5 : 0, Math.min(room ? 42 : D.ny, cam.z + g[1] - h[1])); touch();
  },
  ground: function(x, y){ if(!ready) return null; matrices(); return ground(x, y); },
  // Step into a place, or back out with null. The camera that looks at the campus is kept for the way out.
  rooms: function(){ return D && D.rooms; },
  room: function(id, k, o, pitch){
    if(id && !(D.rooms && D.rooms[id])) return false; if(!id && !room) return true;
    fly = null; if(!room) outside = Object.assign({}, cam); room = id || null;
    if(room){ var c = D.rooms[id].cam; cam.x = c[0]; cam.z = c[1]; cam.d = c[2] * k; cam.yaw = c[3]; cam.pitch = pitch || c[4]; off.x = o.x; off.y = o.y; } else Object.assign(cam, outside);
    touch(); return true;
  },
  bar: function(on){ barred = !!on; },
  stand: function(x, z){ var p = route([x, z], [x, z]); run = null; coins = []; me.on = true; me.x = p ? p[0][0] : x; me.z = p ? p[0][1] : z; me.a = cam.yaw; touch(); },
  go: function(x, z, done, still, slow){   // still: the camera stays where it is; slow: an easy pace that someone can follow turn by turn
    var p = me.on && route([me.x, me.z], [x, z]); if(!p || p.length < 3 || calm){ this.stand(x, z); if(done) done(); return false; }
    var ms = slow ? Math.max(4000, p.length * 150) : Math.max(1400, Math.min(5200, p.length * 26)); run = { p: p, s: 0, v: (p.length - 1) / ms, follow: !still, done: done };
    coins = []; for(var i = 8; i < p.length - 3; i += 6) coins.push({ x: p[i][0], z: p[i][1], i: i });
    last = performance.now(); kick(); return ms;
  },
  inside: function(){ me.on = false; touch(); },   // through the door
  // The walk between two spots, in blocks (3.07 m each).
  way: function(a, b){ var p = route(a, b), n = 0; if(!p) return null; for(var i = 1; i < p.length; i++) n += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return n; },
  preview: function(a, b){ var p = a && b ? setGuide(route(a, b)) : setGuide(null); touch(); return p; },
  me: me, cam: cam, project: project, pick: pick, running: function(){ return !!run; }, following: function(){ return !!run && !!run.follow; },
  // Where to stand so the camera sees you: the first open ground in front of a building.
  front: function(x, z, yaw){ var free = 0; for(var s = 0; s < 60; s++){ var X = Math.floor(x + Math.sin(yaw) * s), Z = Math.floor(z + Math.cos(yaw) * s); if(X < 1 || Z < 1 || X >= D.nx - 1 || Z >= D.ny - 1) break; free = H0[Z * D.nx + X] ? 0 : free + 1; if(free === 5) return [X, Z]; } return [x, z]; },
  roof: function(x, z, r){ r = r || 4; var h = 0; for(var j = -r; j <= r; j++) for(var i = -r; i <= r; i++) h = Math.max(h, H0[Math.max(0, Math.min(D.ny - 1, (z + j) | 0)) * D.nx + Math.max(0, Math.min(D.nx - 1, (x + i) | 0))]); return h; },
  // Put people and things on the grass, or take them away with null. Someone who was already there stays where they are.
  stage: function(s){
    if(!s){ if(stage){ stage = null; touch(); } return; } var old = {}, now = performance.now(); (stage && stage.key === s.key ? stage.people : []).forEach(function(q){ old[q.id] = q; });
    s.people.forEach(function(q, i){ var o = old[q.id]; q.ph = i * 2.3; q.t0 = o ? o.t0 : now + (q.wait || 0); q.ms = o ? o.ms : q.ms || 1; q.hop = o && (!o.pick && q.pick || s.jump) && !calm ? now : o ? o.hop : 0; if(o && (o.x !== q.x || o.z !== q.z) && !calm){ q.from = [(o.at || [o.x])[0], (o.at || [0, 0, o.z])[2]]; q.t0 = now; q.ms = Math.max(350, Math.hypot(q.x - q.from[0], q.z - q.from[1]) * 620); } else if(o) q.from = o.from; });
    s.n = (stage ? stage.n : 0) + 1; stage = s; last = performance.now(); touch(); kick();
  },
  wear: function(c){ mine_ = c; touch(); },   // your own skin
  fit: function(w, h, o){ return H * F * Math.min(1, W / H / .8) / 2 / Math.min(o.w / w, o.h / h, w < 2 ? 520 : 260); },   // how far back to stand to see something this wide and high in a free part of the screen
  heads: function(){ return onStage() ? stage.people.map(function(q){ var p = q.at || [q.x, 0, q.z], t = q.look.tall || 1, a = project(p[0], p[1] + .66 * t, p[2]), b = project(p[0], p[1], p[2]); return { id: q.id, top: a, foot: b }; }) : []; },
  redraw: touch,
  still: function(){ if(!ready || !light || play || room) return ''; draw(true); return cv.toDataURL('image/jpeg', .85); },   // this very moment as a picture
  // On foot from (x, z), or back with null. What it returns is steered from outside: mx, my, run, jump, yaw, pitch, dist, first.
  play: function(x, z, yaw, y0){   // y0: stand exactly there, at that height, if nothing is in the way
    if(x == null){ if(play){ Object.assign(cam, play.was.cam); Object.assign(off, play.was.off); glow = play.was.glow; play = null; room = null; touch(); } return null; }
    if(!ready || room) return null; fly = null; run = null; coins = []; var same = y0 != null && !meet(x, z, GIRTH, y0 + STEP, y0 + TALL).hit, lift = same ? y0 + STEP : STEP, p = same ? null : route([x, z], [x, z], true), g = p ? p[0] : [x, z];
    if(!same) for(var r = 0; r < 12 && meet(g[0], g[1], GIRTH, STEP, TALL).hit; r += .25) for(var a = 0; a < 6.28; a += .5){ var q = [g[0] + Math.cos(a) * r, g[1] + Math.sin(a) * r]; if(!meet(q[0], q[1], GIRTH, STEP, TALL).hit){ g = q; break; } }
    var y = meet(g[0], g[1], GIRTH, lift, lift + TALL - STEP).floor;
    play = { x: g[0], y: y, z: g[1], eyeY: y, vx: 0, vy: 0, vz: 0, a: yaw + Math.PI, yaw: yaw, pitch: .14, dist: 1.7, gap: 1.7, step: 0, pace: 0, wide: 0, air: false, ride: false, bike: null, room: null, out: null, mx: 0, my: 0, run: false, jump: false, first: false, was: { cam: Object.assign({}, cam), off: Object.assign({}, off), glow: glow } };
    glow = -1; last = performance.now(); kick(); return play;
  },
  // Through a door on foot, and back out to where you came from.
  enter: function(id, at){
    var P = play, R = D.rooms[id]; if(!P || !R || !R.door) return false; if(P.ride) this.ride(false); P.out = P.out || { x: P.x, y: P.y, z: P.z, yaw: P.yaw }; P.room = room = id;
    var d = R.door; P.x = d[0] / ROOMY; P.z = d[1] / ROOMY; P.y = d[2] / ROOMY; P.yaw = d[3]; P.pitch = .1; if(at && !meetIn(at.x, at.z, GIRTH, at.y + STEP, at.y + TALL).hit) Object.assign(P, at);
    P.eyeY = P.y; P.a = P.yaw + Math.PI; P.vx = P.vy = P.vz = 0; P.air = false; P.gap = .4; return true;
  },
  exit: function(){ var P = play; if(!P || !P.room) return; P.room = room = null; Object.assign(P, P.out); P.out = null; P.yaw += Math.PI; P.a = P.yaw + Math.PI; P.eyeY = P.y; P.vx = P.vy = P.vz = 0; P.air = false; P.gap = .4; },
  // Straight to a place, on foot: the open spot nearest its door that you can walk away from, looking at (fx, fz).
  tp: function(x, z, fx, fz){
    var P = play; if(!P) return false; if(P.room){ P.room = room = null; P.out = null; } else if(P.ride) this.ride(false);
    var clear = function(X, Z, y){ var m = meet(X, Z, GIRTH, y + STEP, y + TALL); return m.hit ? null : m.floor; };
    var roomy = function(X, Z, y){   // small steps from here, up and down kerbs, until about 25 m away: a closed yard never gets that far
      var S = .2, seen = {}, q = [[0, 0, y]], n = 0; seen['0,0'] = 1;
      while(n < q.length && n < 9000){ var c = q[n++]; if(Math.hypot(c[0], c[1]) * S > 8) return true; for(var w = 0; w < 4; w++){ var i = c[0] + (w === 0) - (w === 1), j = c[1] + (w === 2) - (w === 3), k = i + ',' + j; if(seen[k]) continue; var f = clear(X + i * S, Z + j * S, c[2]); if(f == null) continue; seen[k] = 1; q.push([i, j, f]); } }
      return false; };
    for(var r = 0, tried = 0; r < 16 && tried < 40; r += .25) for(var a = 0, step = r ? Math.min(.8, .5 / r) : 7; a < 6.28; a += step){
      var X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r, y = clear(X, Z, 0); if(y == null) continue; tried++; if(!roomy(X, Z, y)){ r += .5; break; }
      P.x = X; P.z = Z; P.y = P.eyeY = y; P.yaw = Math.hypot(X - fx, Z - fz) > .5 ? Math.atan2(X - fx, Z - fz) : P.yaw; P.a = P.yaw + Math.PI; P.pitch = .1; P.vx = P.vy = P.vz = 0; P.air = false; P.gap = .4; last = performance.now(); return true;
    }
    return false;
  },
  // Get on a cycle, or off it and leave it standing there.
  ride: function(on){
    var P = play; if(!P || P.room || P.ride === on) return; P.ride = on; if(on){ P.bike = null; return; }
    P.bike = { x: P.x, y: P.y, z: P.z, a: P.a }; P.vx = P.vz = 0; for(var i = 0; i < 8; i++){ var w = P.a + Math.PI / 2 + i * .785, x = P.x + Math.sin(w) * .22, z = P.z + Math.cos(w) * .22; if(!meet(x, z, GIRTH, P.y + STEP, P.y + TALL).hit){ P.x = x; P.z = z; break; } }
  },
  cycles: function(){ return D.cycles || []; }, stairs: function(){ return D.flight; }, others: function(l){ others = l; }, shirt: function(k){ return 16 + Math.max(0, D.kinds.findIndex(function(q){ return q[0] === k; })); },
  over: function(q, up){ var k = play && play.room ? ROOMY : 1; return project(q.x * k, (q.y + up) * k, q.z * k); },
  // The campus from above, one dot to a block.
  plan: function(){
    var c = document.createElement('canvas'), g, m, i, tone = ['#8fae5e', '#8bb35c', '#ecd9a8', '#d8d0c0', '#ecdcc0', '#e6d2b8', '#cf9a7c', '#a8a868'], hex = function(h){ var v = parseInt(h.slice(1), 16); return [v >> 16, v >> 8 & 255, v & 255]; }; c.width = D.nx; c.height = D.ny; g = c.getContext('2d'); m = g.createImageData(D.nx, D.ny);
    for(i = 0; i < M0.length; i++){ var k = M0[i], t = hex(k < 16 ? tone[k] || tone[0] : D.kinds[k - 16][2].length > 6 ? D.kinds[k - 16][2] : '#ffffff'), s = H0[i] ? .86 : 1; m.data.set([t[0] * s, t[1] * s, t[2] * s, 255], i * 4); }
    g.putImageData(m, 0, 0); g.fillStyle = '#5f9a4a'; for(i = 0; i < D.trees.length; i += 3) g.fillRect(D.trees[i] / 2 - .25, D.trees[i + 1] / 2 - .25, 1, 1); return c;
  },
  // People photographed alone in studio light, on nothing, one picture each: { look,  arms, mood, turn: the body, head: [yaw, pitch, tilt], yaw, pitch: the camera, h: how high it aims, tall: how much it takes in }.
  portraits: function(list, w, h){
    if(!ready || !light) return []; var was = { cam: Object.assign({}, cam), off: Object.assign({}, off), light: light, wx: wx, W: W, H: H, dpr: dpr }, inn = room, foot = play, st = stage, out;
    room = play = stage = null; hi.still = true; W = w; H = h; dpr = 2; cv.width = w * 2; cv.height = h * 2; off.x = off.y = 0;
    light = Object.assign({}, light, { night: 0, amb: [.76, .75, .8], sun: [.4, .36, .29], dir: [Math.sin(-.6) * .78, .55, Math.cos(-.6) * .78] }); wx = { cloud: 0, rain: 0, fog: 0, wind: [0, 0], gust: 0, storm: false };
    // In the light of an hour of the day: its colours, but never so dark or so harsh that the face is lost.
    var studio = light, relight = function(l){ light = studio; if(l){ var m = function(v){ return (v[0] + v[1] + v[2]) / 3; }, s = m(l.amb) + m(l.sun) * .6, k = Math.max(.8, Math.min(1.08, s)) / Math.max(.05, s), even = function(v){ var g = m(v); return v.map(function(x){ return (x * .68 + g * .32) * k; }); }; light = Object.assign({}, studio, { amb: even(l.amb), sun: even(l.sun) }); } gl.uniform3fv(U.uAmb, light.amb); gl.uniform3fv(U.uSunC, light.sun); };
    try { out = list.map(function(o){ var c = o.look, pic = document.createElement('canvas'); pic.width = w * 2; pic.height = h * 2; cam.x = 449; cam.z = 224; cam.yaw = 0; cam.pitch = o.pitch || .04; cam.h = 60 + o.h * .19; cam.d = o.tall * .19 * F * Math.min(1, W / H / .8) / 2;
      matrices(); VP = lens(.06, 60); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST);
      gl.useProgram(prog); gl.bindVertexArray(vao); shared(prog, U); gl.uniform3fv(U.uEye, eye); gl.uniform1f(U.uD, 260); gl.uniformMatrix4fv(U.uVP, false, VP); gl.uniform1i(U.uGlow, -1); gl.uniform3fv(U.uSun, light.dir); gl.uniform1f(U.uRoom, 1); gl.uniform2f(U.uWind, 0, 0); gl.uniform2f(U.uBlow, 0, 0);
      relight(o.light); dress(place(449, 60, 224, cam.yaw + (o.turn || 0), .19), c, { t: 1, on: true, arms: o.arms || 'calm', mood: o.mood, head: o.head || [0, 0, 0] }); gl.uniform1f(U.uRoom, 0); pic.getContext('2d').drawImage(cv, 0, 0); return pic; });
    } finally { Object.assign(cam, was.cam); Object.assign(off, was.off); light = was.light; wx = was.wx; W = was.W; H = was.H; dpr = was.dpr; room = inn; play = foot; stage = st; hi.still = false; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); draw(true); }
    return out;
  },
  // Only what draw puts there, cut out, seen from v in the light l: for the stickers (build/stickers.js). arms: poses only they use.
  cast: function(v, l, n, arms, draw_){
    if(!ready || !light) return null; var was = { cam: Object.assign({}, cam), off: Object.assign({}, off), light: light, wx: wx, W: W, H: H, dpr: dpr }, inn = room, foot = play, st = stage, pic = document.createElement('canvas'); pic.width = pic.height = n * 2; Object.assign(ARMS, arms);
    room = play = stage = null; hi.still = true; W = H = n; dpr = 2; cv.width = cv.height = n * 2; off.x = off.y = 0; Object.assign(cam, v); light = Object.assign({}, light, l); wx = { cloud: 0, rain: 0, fog: 0, wind: [0, 0], gust: 0, storm: false };
    try {
      matrices(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST);
      gl.useProgram(prog); gl.bindVertexArray(vao); shared(prog, U); gl.uniform3fv(U.uEye, eye); gl.uniform1f(U.uD, 260); gl.uniformMatrix4fv(U.uVP, false, VP); gl.uniform1i(U.uGlow, -1); gl.uniform3fv(U.uSun, light.dir); gl.uniform1f(U.uRoom, 1); gl.uniform2f(U.uWind, 0, 0); gl.uniform2f(U.uBlow, 0, 0); gl.uniform3fv(U.uAmb, light.amb); gl.uniform3fv(U.uSunC, light.sun);
      draw_({ b: function(c, w, h, d, x, y, z, P, p, g){ boxAt(dye(c), w, h, d, x, y, z, P, p, g); }, place: place, mul: mul, joint: joint, dye: dye, dress: dress, cycle: cycle, ARMS: ARMS }); gl.uniform1f(U.uRoom, 0); pic.getContext('2d').drawImage(cv, 0, 0);
    } finally { Object.assign(cam, was.cam); Object.assign(off, was.off); light = was.light; wx = was.wx; W = was.W; H = was.H; dpr = was.dpr; room = inn; play = foot; stage = st; hi.still = false; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); shade(light.dir); draw(true); }
    return pic;
  },
  // Pictures of places, drawn by the same scene in the same instant, so the visitor never sees the camera leave.
  shots: function(list, l, w, h, high, sky){
    if(!ready || !light) return []; hi.still = !high;
    var inn = room, foot = play; room = play = null;
    var play_ = stage, h_ = cam.h; stage = null; cam.h = 1.5; var was = { cam: Object.assign({}, cam), off: Object.assign({}, off), light: light, wx: wx, W: W, H: H, dpr: dpr, on: me.on, coins: coins, glow: glow, guide: guide }, out;
    me.on = false; coins = []; glow = -1; guide = null; light = l; wx = sky || { cloud: .1, rain: 0, fog: 0, wind: [0, 0], gust: 0, storm: false }; shade(l.dir); W = w; H = h; dpr = 2; cv.width = w * 2; cv.height = h * 2; off.x = off.y = 0;
    try { out = list.map(function(v){ if(v.light){ light = v.light; wx = v.sky; shade(light.dir); } ['x', 'z', 'd', 'yaw', 'pitch'].forEach(function(k){ if(v[k] != null) cam[k] = v[k]; }); draw(true); var c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; c.getContext('2d').drawImage(cv, 0, 0); return c; }); }
    finally { Object.assign(cam, was.cam); Object.assign(off, was.off); light = was.light; wx = was.wx; W = was.W; H = was.H; dpr = was.dpr; me.on = was.on; coins = was.coins; glow = was.glow; guide = was.guide; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); shade(light.dir); room = inn; play = foot; hi.still = false; stage = play_; cam.h = h_; draw(true); }
    return out;
  }
};
API.graphics.state = function(){ return hi.state; }; return API;
})();

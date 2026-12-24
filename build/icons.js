/* Pixel icons for /home-draft-1, 12 by 12, drawn for this site. One letter is one pixel; a dot is empty. */
var ICONS = (function(){
var P = { k: '#1c1b3a', w: '#ffffff', c: '#ffe9bd', y: '#ffd21f', r: '#ee3d2d', g: '#35b44a', G: '#1f8a3c', b: '#2f86e0', l: '#9fdcff', o: '#ff9226', p: '#ff6fae', n: '#8a5230', s: '#c9d0e4', t: '#e2a06f' };
var A = {
timetable: ['.kk.....kk..','.kk.....kk..','kkkkkkkkkkkk','krrrrrrrrrrk','krrrrrrrrrrk','kwwwwwwwwwwk','kwbbwyywggwk','kwbbwyywggwk','kwwwwwwwwwwk','kwppwbbwoowk','kwppwbbwoowk','kkkkkkkkkkkk'],
map:       ['....kkkk....','...krrrrk...','..krrwwrrk..','..krrwwrrk..','..krrrrrrk..','...krrrrk...','kkkkkrrkkkkk','kggcckkccllk','kggcccccgllk','kgGGccccgllk','kGGGgccggglk','kkkkkkkkkkkk'],
attendance:['............','..........kk','.........kgk','kkkkkkkkkgkk','kwwwwwwkggk.','kwwwwwkggkk.','kkgkwkggkwk.','kggkkggkwwk.','kwkggggkwwk.','kwwkggkwwwk.','kwwwkkwwwwk.','kkkkkkkkkkk.'],
mess:      ['...s..s.....','..s..s..s...','...s..s..s..','..s..s..s...','............','kkkkkkkkkkkk','kroyrryorryk','.kkkkkkkkkk.','.kwwwwwwwsk.','..kwwwwwsk..','...kwwwsk...','....kkkk....'],
exams:     ['.kkkkkkkkk..','.kwwwwwwwkk.','.kwrrrrwwwk.','.kwwwwwwwwk.','.kwkkkwwkkkk','.kwwwwwkyyok','.kwkkkkyyokk','.kwwwkyyokk.','.kwkkcyokwk.','.kwwwkckwwk.','.kwwwkkwwwk.','.kkkkkkkkkk.'],
squads:    ['..kk....kk..','.knnk..kkkk.','.kttk..kttk.','.kttk..kttk.','.kkkk..kkkk.','kyyyykkbbbbk','kyyyykkbbbbk','ktyytkktbbtk','.kyyk..kbbk.','.kkkk..kkkk.','.kbbk..knnk.','.kkkk..kkkk.'],
rooms:     ['..kkkkkkkkk.','..knnnnnnnk.','..knooooonk.','..knooooonk.','..knooooonk.','..knooooonk.','..knoooyonk.','..knoooyonk.','..knooooonk.','..knooooonk.','..knooooonk.','.kkkkkkkkkkk'],
findtime:  ['...kkkkkk...','.kkwwwwwwkk.','.kwwwkkwwwk.','kwwwwkkwwwwk','kwwwwkkwwwwk','kwwwwkkwwwwk','kwwwwkrrrwwk','kwwwwwwwwwwk','kwwwwwwwwwwk','.kwwwwwwwwk.','.kkwwwwwwkk.','...kkkkkk...'],
spectate:  ['............','kkkk....kkkk','kyyk....kyyk','kyykkkkkkyyk','kyyyykkyyyyk','kkkkkkkkkkkk','kllwkyykllwk','kllllkkllllk','kllllkkllllk','kbllk..kbllk','.kkkk..kkkk.','............'],
resources: ['............','.kkkkk......','kooooook....','kookkkkkkkk.','kokwwwwwwwk.','kokwbbbbwwk.','kkyyyyyyyyyk','kyyyyyyyyyyk','kyyyyyyyyyyk','kyyyyyyyyyyk','kyyyyyyyyyyk','.kkkkkkkkkk.'],
courses:   ['............','kkkkkk.kkkkk','kwwwwwkwwwwk','kwbbbwkwrrwk','kwwwwwkwwwwk','kwbbbwkwrrwk','kwwwwwkwwwwk','kwbbwwkwrrwk','kwwwwwkwwwwk','kkkkkwkwkkkk','....kkkkk...','.....kkk....'],
settings:  ['....kkkk....','.kk.kssk.kk.','kssksssskssk','.kssssssssk.','..ksskkssk..','kkssk..ksskk','kkssk..ksskk','..ksskkssk..','.kssssssssk.','kssksssskssk','.kk.kssk.kk.','....kkkk....'],
br:        ['.kkk....kkk.','krrrk..kyyyk','krwrk..kywyk','krrrk..kyyyk','.krk....kyk.','..krk..kyk..','...krkkyk...','....kssk....','...kskksk...','..ksk..ksk..','.ksk....ksk.','.kk......kk.'],
team:      ['kkkkkkkkkkkk','kyyyyyyyyyyk','kkkyyyyyykkk','kykyywwyykyk','kykyywyyykyk','.kkyyyyyykk.','..kkyyyykk..','....kyok....','....kyok....','...kkkkkk...','..knnnnnnk..','..kkkkkkkk..'],
find:      ['...kkkkk....','..klllllk...','.klwwlllk...','.klwllllk...','.kllllllk...','.kllllllk...','..kllllk....','...kkkkok...','.......kok..','........kok.','.........kok','..........kk'],
sun:       ['.....yy.....','.y...yy...y.','..y......y..','....yyyy....','...ywwyyy...','yy.ywyyyy.yy','yy.yyyyyy.yy','...yyyyoo...','....yyoo....','..y......y..','.y...yy...y.','.....yy.....'],
moon:      ['....www.....','..wwww......','.wwww.......','.www........','wwww........','wwww........','wwww........','wwwww.....w.','.wwwwww.www.','.wwwwwwwwws.','..wwwwwwws..','....wwwss...']
};
return function(id){
  var s = ''; A[id].forEach(function(row, y){ for(var x = 0; x < 12; ){ var c = row[x], e = x + 1; while(row[e] === c && e < 12) e++; if(P[c]) s += '<path fill="' + P[c] + '" d="M' + x + ' ' + y + 'h' + (e - x) + 'v1h-' + (e - x) + 'z"/>'; x = e; } });
  return '<svg class="px" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">' + s + '</svg>';
};
})();

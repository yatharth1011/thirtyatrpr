/* The block world on /home-draft-1: the campus as cubes, drawn with plain WebGL2. The data is public/home/campus.json,
   made by build/blockworld.py from the team's campus map. At rest it draws the weather at about 25 frames a second,
   and not at all when the page is hidden or the visitor asks for less motion. */
var WORLD = (function(){
'use strict';
var gl, cv, cam = { x: 399, z: 140, d: 330, yaw: .42, pitch: .74 }, off = { x: 0, y: 0 }, W = 1, H = 1, dpr = 1, D = null, ready = false;
var prog, U = {}, vao, count = 0, cube, texH, texS, H0, HT, M0, kinds = [], EX = {}, light = null, glow = -1, dirty = false, raf = 0, last = 0;
var fly = null, run = null, resting = false, me = { x: 0, z: 0, a: 0, step: 0, on: false }, coins = [], onframe = function(){}, calm = false;
var tick = 0, wx = { cloud: 0, rain: 0, fog: 0, wind: [0, 0], gust: 0, storm: false }, blow = [0, 0], blown = [0, 0], drift = [0, 0], flash = 0, nextFlash = 0, pace = 40, slow = 0, timer = 0, skyP, rainP, landP, bare, rings = [], around = null, lens, fast = true;
var SKYF = 'uniform vec3 uS1,uS2,uHalo,uSd;uniform float uCl;' +
'vec3 base(vec3 d){float e=clamp(d.y,0.,1.);vec3 c=mix(uS2,uS1,pow(min(1.,e*2.1),.62));float a=max(dot(normalize(d.xz+1e-5),normalize(uSd.xz+1e-5)),0.);return c+uHalo*(pow(a,5.)*exp(-e*4.5)*.42+pow(max(dot(d,uSd),0.),60.)*.32);}' +
'float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}' +
'float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}' +
'float cl(vec2 p){return ns(p*.16)*.6+ns(p*.4+7.)*.28+ns(p+3.)*.12;}';
var QV = '#version 300 es\nout vec2 v;void main(){v=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(v,0,1);}';
// The sky: gradient and glow, pixel stars, sun and moon (its lit side faces the sun), and flat block clouds blown by the wind.
var QS = '#version 300 es\nprecision highp float;in vec2 v;out vec4 o;' + SKYF + 'uniform vec3 uF,uR,uU,uMd,uSunC,uAmb;uniform vec2 uFx,uOff,uDrift;uniform float uDrop,uNight,uTime,uFog,uRain,uBow;' +
'void main(){vec2 q=(v-uOff)/uFx;vec3 r=uF+uR*q.x+uU*q.y;float h=length(r.xz),s=r.y/h+uDrop;vec3 d=normalize(vec3(r.xz/h,max(s,0.)).xzy);vec3 c=base(d);float clear=(1.-uFog)*(1.-uCl*.55);' +
'if(s>0.){vec2 g=floor(vec2(atan(d.x,d.z),asin(d.y))*260.);float st=hs(g+11.);if(st>.986)c+=vec3(.9,.92,1.)*uNight*clear*(.6+.4*sin(uTime*(1.+st*2.)+st*900.))*smoothstep(.0,.07,d.y);' +
'vec3 e1=normalize(cross(vec3(0,1,0),uMd)),e2=cross(uMd,e1);vec2 mp=(floor(vec2(dot(d,e1),dot(d,e2))/.0065)+.5)*.0065/.046;if(dot(d,uMd)>.9&&dot(mp,mp)<1.&&uMd.y>-.03){vec3 N=e1*mp.x+e2*mp.y-uMd*sqrt(1.-dot(mp,mp));float li=smoothstep(-.05,.12,dot(N,uSd));c=mix(c,vec3(1.,.97,.86)*(.86+.14*hs(floor(mp*3.))),li*(.25+.75*uNight)*clear);}' +
'e1=normalize(cross(vec3(0,1,0),uSd));e2=cross(uSd,e1);mp=(floor(vec2(dot(d,e1),dot(d,e2))/.0065)+.5)*.0065/.04;float k=dot(mp,mp);if(dot(d,uSd)>.8&&uSd.y>-.06){c+=vec3(1.,.7,.35)*.2*exp(-k*.12)*clear;if(k<1.)c=mix(c,mix(vec3(1.,.9,.6),vec3(1.,.98,.86),smoothstep(0.,.25,uSd.y)),clear*(1.-uRain*.6));}' +
'float bw=(acos(clamp(dot(d,-uSd),-1.,1.))-.7)/.055;if(uBow>0.&&bw>0.&&bw<1.)c=mix(c,clamp(abs(mod((1.-bw)*4.8+vec3(0,4,2),6.)-3.)-1.,0.,1.),uBow*.45);' +
'vec2 p=floor(d.xz/(d.y+.075)*9.+uDrift);float n=cl(p),t=.74-uCl*.52;if(n>t){float den=smoothstep(t,t+.06,n),sh=smoothstep(-.05,.1,cl(p+normalize(uSd.xz+1e-5)*2.)-n+.02);vec3 cc=mix(uS2*1.02+uSunC*.32+.05,uS1*.45+uS2*.42,clamp(sh*.45+uCl*.25+uRain*.35,0.,.95));c=mix(c,cc,den*.93*smoothstep(.0,.07,d.y));}}' +
'o=vec4(mix(c,uS2,uFog*.9),1);}';
// Haze shared by the campus and the land round it. Distances are in views (uD), so zooming in clears the air as it does for real.
var HAZE = 'uniform float uD,uFog,uRain;float haze(vec3 V,vec3 w,vec2 dr){float l=length(V),s=l/uD;float f=(.014+uFog*1.5+uRain*(.05+.12*ns(w.xz*.02+dr*2.)))*pow(max(s-.45,0.),1.4)*(uFog>0.?.75+.5*ns(w.xz*.03+dr*.6)*1.4:1.)*(1.1-.4*clamp(w.y/12.,0.,1.));return clamp(1.-exp(-f-4.*pow(l/11000.,4.)),0.,1.);}';
// The land round the campus, from build/surroundings.py: k is the cover (trees, scrub, grass, fields, buildings, bare, water).
var LV = '#version 300 es\nprecision highp float;layout(location=0) in vec3 p;layout(location=1) in uvec2 k;uniform mat4 uVP;uniform vec2 uOff;out vec3 w;flat out int n;flat out int m;void main(){w=vec3(p.x,p.y*.5-.06,p.z);n=int(k.x);m=int(k.y);gl_Position=uVP*vec4(w,1);gl_Position.xy+=uOff*gl_Position.w;}';
var LF = '#version 300 es\nprecision highp float;in vec3 w;flat in int n;flat in int m;out vec4 o;' + SKYF + HAZE + 'uniform vec3 uSun,uSunC,uAmb,uEye;uniform float uNight,uTime;uniform vec2 uDrift;' +
'void main(){vec3 N=n==0?vec3(0,1,0):n==1?vec3(1,0,0):n==2?vec3(-1,0,0):n==3?vec3(0,0,1):vec3(0,0,-1);vec2 q=w.xz-N.xz*.05;float fine=clamp(1.4-length(fwidth(w.xz))*.35,0.,1.),mid=clamp(1.3-length(fwidth(w.xz))*.03,0.,1.);vec3 col;float em=0.;' +
'float r=hs(floor(q*2.))-.5,b=hs(floor(q/4.)+3.);vec2 g=q+10.*vec2(ns(q*.011),ns(q*.011+9.));vec2 fd=floor(g/vec2(52.,37.));float f=hs(fd+2.);' +
'if(m==0)col=mix(vec3(.16,.4,.18),vec3(.28,.52,.22),b*mid+.3*(1.-mid));else if(m==1)col=mix(vec3(.44,.5,.26),vec3(.36,.46,.24),b);else if(m==2)col=mix(vec3(.45,.6,.28),vec3(.56,.62,.34),ns(q*.05));' +
'else if(m==3){col=f<.44?vec3(.33,.58,.24):f<.66?vec3(.43,.66,.29):f<.75?vec3(.86,.76,.25):f<.88?vec3(.55,.66,.33):vec3(.68,.55,.38);col=mix(vec3(.44,.6,.29),col,.35+.65*mid);col*=1.-.07*step(.5,fract((hs(fd)>.5?g.x:g.y)*.5))*fine;}' +
'else if(m==4){col=b<.45?vec3(.86,.83,.77):b<.62?vec3(.78,.62,.5):b<.8?vec3(.72,.73,.74):vec3(.9,.78,.62);if(n>0){float wn=step(.35,fract(w.y))*step(.4,fract((q.x+q.y)*.8));col=mix(col,vec3(.3,.36,.44),wn*.7*fine);em=wn*fine*step(.45,hs(floor((q.x+q.y)*.8+w.y*vec2(7,3))))*uNight;}em=max(em,(1.-fine)*step(.86,hs(floor(q/3.)))*uNight*.9);}' +
'else if(m==5)col=mix(vec3(.72,.64,.5),vec3(.62,.55,.42),ns(q*.06));else col=vec3(.2,.42,.55);' +
'col*=1.+r*.12*fine;float lit=1.;if(uCl>.12&&uCl<.93)lit=1.-.6*smoothstep(.62-uCl*.3,.72-uCl*.3,cl(floor(w.xz/2.)*.16+uDrift*.5));col*=1.-.24*uRain;vec3 L=uAmb*(n==0?1.:n<3?.8:.9)+uSunC*max(dot(N,uSun),0.)*lit;' +
'vec3 V=w-uEye;vec3 hz=base(normalize(vec3(V.x,0.,V.z)));vec3 c=mix(col*L,vec3(1.,.8,.45),em);if(m==6){vec3 R=reflect(normalize(V),vec3(0,1,0));c=mix(c,base(R),.72)+uSunC*pow(max(dot(normalize(R+.02*vec3(ns(q*.7+uTime)-.5,0.,ns(q*.7-uTime)-.5)),uSd),0.),90.)*1.2;}o=vec4(mix(c,hz,haze(V,w,uDrift)),1);}';
// Rain: real drops in the air in front of the camera. Each keeps its place in the world while it falls, so near ones pass fast and far
// ones hang back, and the wind leans them all the same way.
var RV = '#version 300 es\nprecision highp float;uniform mat4 uVP;uniform vec2 uOff,uPx,uWind;uniform vec3 uC;uniform float uTime,uRain;out vec2 v;out float a;float h(float n){return fract(sin(n*12.9898)*43758.5453);}' +
'void main(){float i=float(gl_InstanceID);vec3 B=vec3(76.,58.,76.);vec3 s=vec3(h(i+.1),h(i+.37),h(i+.71));float z=h(i+.93);vec3 d=vec3(uWind.x*26.+(z-.5)*1.5,-46.-14.*z,uWind.y*26.+(s.x-.5)*1.5);vec3 p=uC+mod(s*B+d*uTime-uC,B)-B*.5;' +
'float ln=.032+.02*z;vec4 A=uVP*vec4(p,1),E=uVP*vec4(p+d*ln,1);vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);if(A.w<3.||E.w<3.){gl_Position=vec4(2,2,2,1);return;}vec2 P=A.xy/A.w,Q=E.xy/E.w,t=(Q-P)*uPx;float L=max(length(t),.001);vec2 nn=vec2(-t.y,t.x)/L;' +
'float wd=clamp(46./A.w,.9,2.6);vec2 S=mix(P,Q,q.y)+nn*(q.x-.5)*2.*wd/uPx*1.6;v=vec2(q.x*2.-1.,q.y);a=smoothstep(3.,12.,A.w)*(1.-smoothstep(46.,74.,A.w))*(.35+.65*z)*min(1.,L/6.);gl_Position=vec4(S+uOff,0,1);}';
var RF = '#version 300 es\nprecision highp float;in vec2 v;in float a;out vec4 o;uniform vec3 uS1,uS2;uniform float uNight,uRain;void main(){float e=(1.-v.x*v.x)*smoothstep(0.,.55,v.y)*(1.-smoothstep(.86,1.,v.y));o=vec4(mix(uS1*.4+uS2*.6,vec3(.93,.97,1.),.62-.3*uNight),1.)*e*a*(.2+.22*uRain)*(1.-.35*uNight);}';
var VS = '#version 300 es\nprecision highp float;layout(location=0) in vec3 p;layout(location=1) in uvec2 k;uniform mat4 uVP,uM;uniform int uMat;uniform vec2 uOff,uWind,uBlow;uniform float uTime;out vec3 w;flat out vec3 n;flat out int m;' +
'const vec3 N[6]=vec3[6](vec3(0,1,0),vec3(1,0,0),vec3(-1,0,0),vec3(0,0,1),vec3(0,0,-1),vec3(0,-1,0));' +
'void main(){vec4 q=uM*vec4(p*.03125,1);w=q.xyz;n=normalize(mat3(uM)*N[k.x]);m=uMat<0?int(k.y):uMat;if(m>=8&&m<15){float a=length(uWind),L=min(.4,.008*a+.001*a*a);vec2 dr=uWind/max(a,.01),g=q.xz-uBlow;float ph=q.x*.1+q.z*.07;q.xz+=(dr*(.5+.32*sin(dot(g,dr)*.09)+.22*sin(uTime*1.7+ph))+vec2(dr.y,-dr.x)*.3*sin(uTime*2.3+ph*1.3))*L*q.y;}gl_Position=uVP*q;gl_Position.xy+=uOff*gl_Position.w;}';
var FS = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;in vec3 w;flat in vec3 n;flat in int m;out vec4 o;' +
'uniform sampler2D uH,uS;uniform vec3 uSun,uSunC,uAmb;uniform sampler2D uL;uniform vec2 uTent;uniform int uGlow,uMat;uniform float uNight,uTime;uniform vec3 uEye;uniform vec2 uDrift;' + SKYF + HAZE +
'float h1(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}' +
'float ht(ivec2 c){ivec2 s=textureSize(uH,0);if(c.x<0||c.y<0||c.x>=s.x||c.y>=s.y)return 0.;return texelFetch(uH,c,0).r*255.;}' +
'void main(){vec3 q=w-n*.02;ivec2 c=ivec2(floor(q.xz));bool dyn=uMat>=0;vec3 px=floor(q*8.);float far=clamp(1.3-length(fwidth(w*8.))*.62,0.,1.);' +
'float r=(h1(px)-.5)*far,rb=h1(floor(q)+7.);vec3 col;float em=0.;float ao=1.;' +
'if(m>=16){int k=m-16;vec4 K=texelFetch(uL,ivec2(k,0),0);vec3 A=texelFetch(uL,ivec2(k,2),0).rgb,B2=texelFetch(uL,ivec2(k,3),0).rgb,RF=texelFetch(uL,ivec2(k,1),0).rgb;int st=int(K.a*255.+.5);col=K.rgb;float top=ht(c);bool air=top<.5;' +
' if(dyn){}else if(n.y>.5){col=RF;if(st==8){vec2 d=w.xz-uTent;float rr=length(d),an=atan(d.y,d.x)*2.546+.5;float rib=abs(fract(an)-.5)*rr*.785/2.;float ring=abs(fract(rr/3.6)-.5);col=mix(col,A,step(rib,.16)*step(1.6,rr)*.85);col=mix(col,A,step(ring,.045)*step(3.,rr)*.7);if(rr<1.7)col=B2;}' +
'  else if(st==4&&!air){vec2 g=fract(q.xz*vec2(.5,1.));if(g.x<.08||g.y<.14)col=vec3(.62,.67,.72);}else if(st==12){col*=.84+.2*step(.5,fract(q.x*2.));}else if(st==11){col*=.92+.1*step(.5,fract(q.z*.5));}else if(st!=1&&rb>.965)col=mix(col,vec3(.8,.84,.88),.7);' +
'  if(!air&&st!=1){vec2 f=fract(q.xz);if((f.x<.25&&ht(c-ivec2(1,0))<top)||(f.x>.75&&ht(c+ivec2(1,0))<top)||(f.y<.25&&ht(c-ivec2(0,1))<top)||(f.y>.75&&ht(c+ivec2(0,1))<top))col=mix(K.rgb,vec3(1),.35);}col*=1.+r*.09;}' +
' else if(n.y>-.5){float u=abs(n.x)>.5?q.z:q.x,y=q.y,iu=floor(u),fu=u-iu,s=floor(y/2.),fs=y/2.-s,sd=n.x*3.+n.z*5.;vec3 gl=vec3(.24,.34,.44);bool win=false;float pane=iu;' +
'  if(st==0){win=fu>.28&&fu<.74&&fs>.38&&fs<.8;gl=A;}' +
'  else if(st==2){float b=floor(iu/3.),k3=iu-b*3.;if(k3<2.){pane=b;if(fs<.4)col=h1(vec3(b,s,sd))<.55?A:B2;else if(fs<.9){win=true;gl=vec3(.3,.36,.42);if(u-b*3.>.95&&u-b*3.<1.08)win=false;}if(fs<.06)col*=.8;}else win=fu>.3&&fu<.7&&fs>.45&&fs<.78;}' +
'  else if(st==3){float su=floor(u*3.),t=h1(vec3(su,s,sd));col=t<.42?K.rgb:t<.72?vec3(.7,.73,.76):t<.86?vec3(.46,.5,.56):B2;float wu=fract(u*.5);if(h1(vec3(floor(iu/2.),s,sd+9.))<.36&&fs>.18&&fs<.88&&wu>.1&&wu<.9){if(fs>.28&&fs<.78&&wu>.2&&wu<.8){win=true;gl=vec3(.24,.31,.39);pane=floor(iu/2.);}else col=A;}else if(fs<.07)col=vec3(.55,.58,.62);}' +
'  else if(st==4){if(y<2.){col=A*.92;win=fu>.2&&fu<.8&&y>.5&&y<1.6;gl=vec3(.2,.26,.34);}else{float dr=mod(s,2.)<.5?1.:-1.,v=u*1.3+(fs-.5)*.42*dr+s*.37;pane=floor(v);win=fract(v)<.32&&fs>.12&&fs<.88;gl=B2;col=mix(K.rgb,vec3(.78,.82,.84),step(.66,fract(v)));if(fs<.06)col*=.8;}}' +
'  else if(st==5){if(fs>.26&&mod(u,4.)>.35){win=true;gl=A;pane=floor(u*.5);if(fract(u*.5)<.06)gl*=.6;}if(fs>.22&&fs<.27)col*=.8;}' +
'  else if(st==6){if(y>top-1.5&&y<top-.12)col=fract(u*1.5)<.5?A:vec3(1);else if(y<top-1.6){win=fu>.12&&fu<.88&&fs>.12;gl=B2;pane=iu;}}' +
'  else if(st==7){if(y<2.)col=A;else if(mod(iu,5.)<1.)col=mix(A,K.rgb,.15);else if(mod(iu,5.)==3.&&fs<.3)col=B2;win=y>.3&&fu>.25&&fu<.75&&fs>.36&&fs<.8;gl=vec3(.33,.4,.47);}' +
'  else if(st==12)col*=.84+.2*step(.5,fract(u*2.));' +
'  else if(st==9){win=fu>.3&&fu<.72&&y>.7&&y<top-.9;gl=A;}' +
'  else if(st==10){float cr=floor(q.y*2.4);if(fract(q.y*2.4)<.16||fract(u*1.2+cr*.5)<.07)col=A;else col*=.93+.14*h1(vec3(floor(u*1.2+cr*.5),cr,sd));}' +
'  if(st==8)col=mix(col,A,.15);if(!air&&st!=1&&st!=12&&q.y>top-.14){col=mix(K.rgb,vec3(1),.5);win=false;}col*=1.+r*.1;' +
'  if(win){float on=step(h1(vec3(pane,s,sd+3.)),k==uGlow?1.:.6)*uNight;col=mix(gl*(1.+.35*step(.62,fract(fs+fu*.4))),vec3(1.,.84,.45),on);col=mix(col,gl*.35,uNight*(1.-on)*.7);em=on;}}' +
' else col*=.7;if(!dyn&&em<.5&&k==uGlow)col=mix(col,vec3(1.,.93,.5),.16);}' +
'else if(m==0||m==1){vec3 a=m==0?vec3(.45,.68,.27):vec3(.46,.76,.29);col=a*(1.+r*.24+(rb-.5)*.07);if(n.y>.5&&far>.3){float fl=h1(px+91.);if(fl>.9965)col=mix(col,fl>.9985?vec3(1.,.42,.62):vec3(1.,.93,.45),far);}' +
' if(n.y<.5&&q.y<-.28-.25*step(.5,h1(vec3(px.x+px.z,1.,2.))))col=vec3(.62,.41,.25)*(1.+r*.3);if(q.y<-2.2)col=vec3(.5,.49,.56)*(1.+r*.25);}' +
'else if(m==2)col=vec3(.9,.77,.52)*(1.+r*.14);else if(m==3)col=vec3(.79,.75,.68)*(1.+r*.1);else if(m==4)col=vec3(.9,.82,.7)*(1.+r*.12);' +
'else if(m==5){float ch=mod(float(c.x+c.y),2.);col=mix(vec3(.88,.78,.67),vec3(.94,.86,.76),ch)*(1.+r*.08);}else if(m==6)col=vec3(.78,.5,.38)*(1.+r*.08);' +
'else if(m==7)col=mix(vec3(.7,.6,.38),vec3(.55,.66,.33),step(.55,h1(vec3(floor(w.xz/5.),4.))*.6+rb*.4))*(1.+r*.24);' +
'else if(m<14){col=m==8?vec3(.17,.5,.22):m==9?vec3(.24,.57,.25):m==10?vec3(.13,.43,.25):m==11?vec3(.36,.6,.24):m==12?vec3(.33,.6,.24):vec3(.5,.66,.27);col*=1.+r*.42;' +
' if(n.y>.5)col*=1.08;}' +
'else if(m==14)col=vec3(.5,.32,.2)*(1.+r*.3);else col=vec3(.62,.41,.25)*(1.+r*.3);' +
'float lit=1.;if(!dyn){ivec2 sc=ivec2(floor(w.xz+n.xz*.5-(n.y>.5?vec2(0):vec2(0))));ivec2 ts=textureSize(uS,0);if(n.y>.5)sc=c;' +
' if(sc.x>=0&&sc.y>=0&&sc.x<ts.x&&sc.y<ts.y)lit=texelFetch(uS,sc,0).r*31.875>max(w.y,0.)+.2?0.:1.;' +
' if(n.y>.5&&w.y>-.1){vec2 f=fract(q.xz);float y=w.y+.5;float a=0.;' +
'  a=max(a,step(y,ht(c-ivec2(1,0)))*(1.-f.x));a=max(a,step(y,ht(c+ivec2(1,0)))*f.x);a=max(a,step(y,ht(c-ivec2(0,1)))*(1.-f.y));a=max(a,step(y,ht(c+ivec2(0,1)))*f.y);ao=1.-a*.34;}' +
' else if(n.y<.5&&w.y>0.)ao=.78+.22*clamp(w.y/2.,0.,1.);}' +
'if(uCl>.12&&uCl<.93)lit*=1.-.6*smoothstep(.62-uCl*.3,.72-uCl*.3,cl(floor(w.xz/2.)*.16+uDrift*.5));' +
'float wet=0.;if(uRain>0.&&!dyn){col*=1.-.24*uRain;if(n.y>.5&&w.y<.3){wet=smoothstep(.6,.68,ns(floor(w.xz*2.)*.11))*uRain*((m>1&&m<7)?.55:.16);float near=clamp(1.5-length(fwidth(w.xz))*9.,0.,1.);if(near>0.){vec2 u=w.xz*1.6,i=floor(u);float t=fract(uTime*1.3+h1(vec3(i,1.)));vec2 e=fract(u)-.5-.25*(vec2(h1(vec3(i,2.)),h1(vec3(i,3.)))-.5);float d=length(e),on=step(h1(vec3(i,floor(uTime*1.3+h1(vec3(i,1.))))),.25+.6*uRain);' +
'col+=on*near*((1.-smoothstep(0.,.05,abs(d-t*.42)))*(1.-t)*(.1+wet*.6)+(1.-smoothstep(.03,.07,d))*step(t,.12)*.4);}}}' +
'float d=max(dot(n,uSun),0.);float side=n.y>.5?1.:n.y<-.5?.5:abs(n.x)>.5?.8:.9;vec3 L=uAmb*side*ao+uSunC*d*lit;' +
'vec3 V=w-uEye;vec3 hz=base(normalize(vec3(V.x,0.,V.z)));vec3 c3=mix(mix(col*L,col,em),uS1*.5+uS2*.5,wet);o=vec4(mix(c3,hz,haze(V,w,uDrift)),1);}';

function sh(t, s){ var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if(!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; }
function unrle(a, n){ var o = new Uint8Array(n), k = 0; for(var i = 0; i < a.length; i += 2){ o.fill(a[i], k, k + a[i + 1]); k += a[i + 1]; } return o; }

// Crowded trees overlap, and two leaf faces lying in exactly the same plane flicker as the graphics card swaps between them. So each
// tree is cut a little differently from every neighbour it touches: no two of their faces share a plane. In 32nds of a block.
function treeSizes(T){
  var wide = 1024, big = [38, 53, 61], at = new Int32Array(wide * wide), out = [], q, k;
  for(k = 0; k < T.length; k += 3){
    var x = T[k], z = T[k + 1], s = T[k + 2], cx = x * 32 + 16, cz = z * 32 + 16, near = [], best = null, score = -1;
    for(var j = -4; j <= 4; j++) for(var i = -4; i <= 4; i++){ var o = x + i >= 0 && z + j >= 0 && at[(z + j) * wide + x + i]; if(o && Math.max(Math.abs(i), Math.abs(j)) * 32 < big[s] + big[T[o * 3 - 1]]) near.push(out[o - 1][4]); }
    for(q = 0; q < 240 && score < 3; q++){
      var h = (x * 7 + z * 13 + q * 11) % 48, W = [27, 42, 50][s] + h % 6 * 2 + (q / 48 | 0) % 2, V = Math.round(W * .6) + (q / 48 | 0), top = [90, 128, 158][s] + (h / 6 | 0) * 4 + h % 3 + (q / 48 | 0), mid = [70, 98, 122][s] + (h * 5 % 8) * 3;
      var P = [[cx + W, cx + V], [cx - W, cx - V], [cz + W, cz + V], [cz - W, cz - V], [mid, top]], m = 3;
      for(var f = 0; f < 5 && m > score; f++) for(var a = 0; a < 2; a++){
        var v = P[f][a], e = v & 31; m = Math.min(m, Math.min(e, 32 - e) * 1.5);   // walls and roofs stand on whole blocks
        for(var t = 0; t < near.length; t++) m = Math.min(m, Math.abs(v - near[t][f][0]), Math.abs(v - near[t][f][1]));
      }
      if(m > score){ score = m; best = [W, V, mid, top, P, m]; }
    }
    out.push(best); at[z * wide + x] = out.length;
  }
  return out;
}

/* ---- the mesh: equal neighbours merge into one big face ---- */
function mesh(){
  var nx = D.nx, ny = D.ny, cap = 1 << 17, vb = new ArrayBuffer(cap * 8), pi = new Int16Array(vb), by = new Uint8Array(vb), nv = 0;
  function face(n, m, a){   // four corners in blocks
    if((nv + 4) > cap){ cap *= 2; var b = new ArrayBuffer(cap * 8); new Uint8Array(b).set(by); vb = b; pi = new Int16Array(vb); by = new Uint8Array(vb); }
    for(var i = 0; i < 4; i++, nv++){ pi[nv * 4] = Math.round(a[i * 3] * 32); pi[nv * 4 + 1] = Math.round(a[i * 3 + 1] * 32); pi[nv * 4 + 2] = Math.round(a[i * 3 + 2] * 32); by[nv * 8 + 6] = n; by[nv * 8 + 7] = m; }
  }
  function box(x0, y0, z0, x1, y1, z1, m){
    face(0, m, [x0,y1,z0, x0,y1,z1, x1,y1,z1, x1,y1,z0]); face(1, m, [x1,y0,z0, x1,y1,z0, x1,y1,z1, x1,y0,z1]); face(2, m, [x0,y0,z1, x0,y1,z1, x0,y1,z0, x0,y0,z0]);
    face(3, m, [x1,y0,z1, x1,y1,z1, x0,y1,z1, x0,y0,z1]); face(4, m, [x0,y0,z0, x0,y1,z0, x1,y1,z0, x1,y0,z0]);
  }
  var done = new Uint8Array(nx * ny), i, j, k, a, b;
  for(j = 0; j < ny; j++) for(i = 0; i < nx; i++){
    k = j * nx + i; if(done[k]) continue;
    var m = M0[k], h = H0[k]; a = 1; while(i + a < nx && !done[k + a] && M0[k + a] === m && H0[k + a] === h) a++;
    for(b = 1; j + b < ny; b++){ var ok = true; for(var q = 0; q < a; q++){ var kk = k + b * nx + q; if(done[kk] || M0[kk] !== m || H0[kk] !== h){ ok = false; break; } } if(!ok) break; }
    for(var r = 0; r < b; r++) done.fill(1, k + r * nx, k + r * nx + a);
    face(0, m, [i,h,j, i,h,j + b, i + a,h,j + b, i + a,h,j]);
  }
  var at = function(x, z){ return x < 0 || z < 0 || x >= nx || z >= ny ? -4 : H0[z * nx + x]; }, mt = function(x, z, h){ return h > 0 ? M0[z * nx + x] : 0; };
  [[1, 1, 0], [2, -1, 0], [3, 0, 1], [4, 0, -1]].forEach(function(f){
    var alongZ = f[1] !== 0, A = alongZ ? nx : ny, B = alongZ ? ny : nx;
    for(var u = 0; u < A; u++) for(var v = 0; v < B; ){
      var x = alongZ ? u : v, z = alongZ ? v : u, h = at(x, z), l = at(x + f[1], z + f[2]);
      if(h <= l){ v++; continue; }
      var m = mt(x, z, h), e = v + 1;
      while(e < B){ var x2 = alongZ ? u : e, z2 = alongZ ? e : u; if(at(x2, z2) !== h || at(x2 + f[1], z2 + f[2]) !== l || mt(x2, z2, h) !== m) break; e++; }
      if(f[0] === 1) face(1, m, [u + 1,l,v, u + 1,h,v, u + 1,h,e, u + 1,l,e]); else if(f[0] === 2) face(2, m, [u,l,e, u,h,e, u,h,v, u,l,v]);
      else if(f[0] === 3) face(3, m, [e,l,u + 1, e,h,u + 1, v,h,u + 1, v,l,u + 1]); else face(4, m, [v,l,u, v,h,u, e,h,u, e,l,u]);
      v = e;
    }
  });
  HT = H0.slice();
  var cut = treeSizes(D.trees);
  for(k = 0; k < D.trees.length; k += 3){
    var tx = D.trees[k] + .5, tz = D.trees[k + 1] + .5, s = D.trees[k + 2], t = (D.trees[k] * 7 + D.trees[k + 1] * 13) % 29, lm = t === 0 ? 12 : t === 1 ? 13 : 8 + t % 4;
    var z4 = cut[k / 3], wd = z4[0] / 32, w2 = z4[1] / 32, mid = z4[2] / 32, top = z4[3] / 32, base = [1, 1.25, 1.5][s];
    box(tx - .25, 0, tz - .25, tx + .25, base, tz + .25, 14); box(tx - wd, base, tz - wd, tx + wd, mid, tz + wd, lm); box(tx - w2, mid, tz - w2, tx + w2, top, tz + w2, lm);
    var R = s ? 1 : 0; for(j = -R; j <= R; j++) for(i = -R; i <= R; i++){ var c = (D.trees[k + 1] + j) * nx + D.trees[k] + i; HT[c] = Math.max(HT[c], Math.round(i || j ? mid : top)); }
  }
  // Things that hang in the air: bridges, the SAB canopy, the frames on the gate.
  for(k = 0; k < D.decks.length; k += 7){ var d = D.decks.slice(k, k + 7).map(function(v, q){ return q < 6 ? v / 4 : v; }); box(d[0], d[4], d[1], d[2], d[5], d[3], 16 + d[6]); if(!/lattice|slats/.test(D.kinds[d[6]][0])) for(j = Math.floor(d[1]); j < d[3]; j++) for(i = Math.floor(d[0]); i < d[2]; i++) HT[j * nx + i] = Math.max(HT[j * nx + i], Math.floor(d[5])); }
  // The person: round-numbered little boxes are drawn one by one from this unit cube.
  var cubeAt = nv / 4; box(-.5, 0, -.5, .5, 1, .5, 0); var faces = nv / 4;
  var idx = new Uint32Array(faces * 6); for(i = 0; i < faces; i++) idx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6);
  vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(vb, 0, nv * 8), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.SHORT, false, 8, 0); gl.enableVertexAttribArray(1); gl.vertexAttribIPointer(1, 2, gl.UNSIGNED_BYTE, 8, 6);
  count = cubeAt * 6; cube = cubeAt * 24;
}
function tex(unit, data){
  var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, D.nx, D.ny, 0, gl.RED, gl.UNSIGNED_BYTE, data);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}
// For each column, how high the shade reaches: walk toward the sun and see what stands in the way.
var shadeKey = '';
function shade(s){
  var key = s.map(function(v){ return v.toFixed(2); }).join(); if(key === shadeKey) return; shadeKey = key;
  var nx = D.nx, ny = D.ny, out = new Uint8Array(nx * ny), hl = Math.hypot(s[0], s[2]) || 1e-6, dx = s[0] / hl, dz = s[2] / hl, tan = s[1] / hl, n = Math.min(30, Math.ceil(17 / tan));
  var st = []; for(var k = 1; k <= n; k++) st.push([Math.round(dx * k), Math.round(dz * k), k * tan]);
  for(var j = 0; j < ny; j++) for(var i = 0; i < nx; i++){
    var mx = 0; for(k = 0; k < n; k++){ var x = i + st[k][0], z = j + st[k][1]; if(x < 0 || z < 0 || x >= nx || z >= ny) break; var v = HT[z * nx + x]; if(v && v - st[k][2] > mx) mx = v - st[k][2]; }
    out[j * nx + i] = Math.min(255, mx * 8);
  }
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texS); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, nx, ny, gl.RED, gl.UNSIGNED_BYTE, out);
}

/* ---- camera ---- */
function mul(a, b){ var o = new Float32Array(16); for(var c = 0; c < 4; c++) for(var r = 0; r < 4; r++){ var s = 0; for(var k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; }
var F = 1 / Math.tan(.26), VP, eye, B;
function matrices(){
  var cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch), cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
  var f = [-sy * cp, -sp, -cy * cp], r = [cy, 0, -sy], u = [-sy * sp, cp, -cy * sp];
  eye = [cam.x - f[0] * cam.d, 1.5 - f[1] * cam.d, cam.z - f[2] * cam.d]; B = { f: f, r: r, u: u };
  var dot = function(a){ return a[0] * eye[0] + a[1] * eye[1] + a[2] * eye[2]; }, n = Math.max(2, cam.d * .2), z = cam.d * 4 + 2500, asp = Math.min(W / H, 1.5);
  // On a wide screen the height sets the scale; on a tall one the width does, so a phone doesn't see only a sliver.
  var fy = F * Math.min(1, W / H / .8), fx = fy * H / W;
  B.fx = fx; B.fy = fy;
  var V = new Float32Array([r[0],u[0],-f[0],0, r[1],u[1],-f[1],0, r[2],u[2],-f[2],0, -dot(r),-dot(u),dot(f),1]);
  lens = function(n, z){ return mul(new Float32Array([fx,0,0,0, 0,fy,0,0, 0,0,-(z + n) / (z - n),-1, 0,0,-2 * z * n / (z - n),0]), V); }; VP = lens(n, z);
}
function project(x, y, z){
  var w = VP[3] * x + VP[7] * y + VP[11] * z + VP[15]; if(w <= 0) return null;
  return { x: ((VP[0] * x + VP[4] * y + VP[8] * z + VP[12]) / w + off.x + 1) / 2 * W, y: (1 - (VP[1] * x + VP[5] * y + VP[9] * z + VP[13]) / w - off.y) / 2 * H };
}
function pick(px, py){
  if(!ready) return null;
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
  gl.uniformMatrix4fv(U.uM, false, mul(base, M)); gl.uniform1i(U.uMat, m); gl.drawElements(gl.TRIANGLES, 30, gl.UNSIGNED_INT, cube);
}
function place(x, y, z, a, s){ var c = Math.cos(a) * s, n = Math.sin(a) * s; return new Float32Array([c,0,-n,0, 0,s,0,0, n,0,c,0, x,y,z,1]); }
function person(){
  var hop = run ? Math.abs(Math.sin(me.step)) * .7 : 0, sw = run ? Math.sin(me.step) * .9 : 0, P = place(me.x, H0[(me.z | 0) * D.nx + (me.x | 0)] + hop, me.z, me.a, 2);
  boxAt(EX.jeans, .42, .95, .5, -.27, 0, 0, P, .95, sw); boxAt(EX.jeans, .42, .95, .5, .27, 0, 0, P, .95, -sw);
  boxAt(EX.shirt, 1.05, 1.05, .6, 0, .95, 0, P); boxAt(EX.shirt, .32, .95, .4, -.7, 1.02, 0, P, 1.95, -sw); boxAt(EX.shirt, .32, .95, .4, .7, 1.02, 0, P, 1.95, sw);
  boxAt(EX.bag, .8, .85, .35, 0, 1.05, -.47, P); boxAt(EX.skin, .95, .9, .9, 0, 2, 0, P); boxAt(EX.hair, 1.05, .38, 1.02, 0, 2.62, -.02, P); boxAt(EX.hair, 1.05, .6, .3, 0, 2.2, -.38, P);
  boxAt(EX.hair, .14, .2, .06, -.2, 2.33, .44, P); boxAt(EX.hair, .14, .2, .06, .2, 2.33, .44, P);
}
function shared(p, u){   // what both the ground and the sky need to know
  gl.uniform3fv(u.uS1, light.top.map(function(v){ return v + flash * .35; })); gl.uniform3fv(u.uS2, light.low.map(function(v){ return v + flash * .4; })); gl.uniform3fv(u.uHalo, light.halo); gl.uniform3fv(u.uSd, light.sunAt); gl.uniform1f(u.uCl, wx.cloud);
  gl.uniform1f(u.uNight, light.night); gl.uniform1f(u.uTime, tick); gl.uniform1f(u.uRain, wx.rain); gl.uniform1f(u.uFog, wx.fog); gl.uniform2f(u.uDrift, drift[0], drift[1]);
  gl.uniform3fv(u.uSunC, light.sun); gl.uniform3fv(u.uAmb, light.amb.map(function(v){ return v + flash * .5; })); gl.uniform2f(u.uOff, off.x, off.y);
}
function drawSky(){
  var u = skyP.u; gl.useProgram(skyP.p); gl.bindVertexArray(bare); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); shared(skyP.p, u);
  gl.uniform3fv(u.uF, B.f); gl.uniform3fv(u.uR, B.r); gl.uniform3fv(u.uU, B.u); gl.uniform2f(u.uFx, B.fx, B.fy); gl.uniform1f(u.uDrop, eye[1] / 12000); gl.uniform3fv(u.uMd, light.moonAt); gl.uniform1f(u.uBow, wx.bow || 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
}
function drawLand(from, to, vp){
  if(!rings.length) return; var u = landP.u; gl.useProgram(landP.p); shared(landP.p, u); gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniform3fv(u.uSun, light.dir); gl.uniform3fv(u.uEye, eye); gl.uniform1f(u.uD, cam.d);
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
function drawRain(){
  if(!wx.rain || calm) return; var u = rainP.u, k = 30;
  gl.useProgram(rainP.p); gl.bindVertexArray(bare); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); shared(rainP.p, u);
  gl.uniformMatrix4fv(u.uVP, false, lens(1, 200)); gl.uniform2f(u.uPx, W, H); var sp = Math.hypot(wx.wind[0], wx.wind[1]) || 1, ln = Math.min(1.7, sp / 7) / sp * 50 / 26;   // a raindrop falls at about 7 m/s
  gl.uniform2f(u.uWind, wx.wind[0] * ln, wx.wind[1] * ln); gl.uniform1f(u.uTime, tick % 600); gl.uniform3f(u.uC, eye[0] + B.f[0] * k, eye[1] + B.f[1] * k, eye[2] + B.f[2] * k);
  var gust = .82 + .18 * Math.sin(tick * .7) * Math.sin(tick * .23 + 1); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, Math.round((500 + 6500 * wx.rain) * gust * (pace > 100 ? .4 : 1)));
  gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
}
function draw(quiet){
  dirty = false; if(!ready || !light) return;
  matrices(); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  drawSky(); drawLand(1, 3, lens(Math.max(6, eye[1] * .4), 32000)); gl.clear(gl.DEPTH_BUFFER_BIT); drawLand(0, 1, VP); gl.useProgram(prog); gl.bindVertexArray(vao); shared(prog, U); gl.uniform3fv(U.uEye, eye); gl.uniform1f(U.uD, cam.d); gl.uniform2f(U.uWind, blow[0], blow[1]); gl.uniform2f(U.uBlow, blown[0], blown[1]);
  gl.uniformMatrix4fv(U.uVP, false, VP); gl.uniform1i(U.uGlow, glow); gl.uniform3fv(U.uSun, light.dir);
  gl.uniformMatrix4fv(U.uM, false, new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1])); gl.uniform1i(U.uMat, -1);
  gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, 0);
  coins.forEach(function(c){ if(c.got) return; var P = place(c.x, .7, c.z, last / 260 + c.x, 1); boxAt(EX.coin, .8, 1, .22, 0, 0, 0, P); boxAt(EX.coin2, .3, .55, .26, 0, .22, 0, P); });
  if(me.on) person();
  drawRain(); if(!quiet) onframe();
}
function ease(t){ return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
function frame(now){
  raf = 0; var dt = Math.max(0, Math.min(50, now - last)); last = now;
  if(fly){
    var t = Math.max(0, Math.min(1, (now - fly.t0) / fly.ms)), e = ease(t), a = fly.a, b = fly.b;
    if(b.follow && run){ b.x = me.x; b.z = me.z; }
    cam.x = a.x + (b.x - a.x) * e; cam.z = a.z + (b.z - a.z) * e; cam.d = a.d + (b.d - a.d) * e + Math.sin(Math.PI * e) * fly.up; cam.yaw = a.yaw + (b.yaw - a.yaw) * e; cam.pitch = a.pitch + (b.pitch - a.pitch) * e;
    off.x = a.ox + (b.ox - a.ox) * e; off.y = a.oy + (b.oy - a.oy) * e;
    if(t >= 1) fly = null;
  }
  if(run){
    run.s += dt * run.v; me.step += dt * .017;
    var i = Math.min(run.p.length - 1, Math.floor(run.s)), n = run.p[Math.min(run.p.length - 1, i + 1)], p = run.p[i], f = Math.min(1, run.s - i);
    me.x = p[0] + (n[0] - p[0]) * f; me.z = p[1] + (n[1] - p[1]) * f;
    var g = run.p[Math.min(run.p.length - 1, i + 3)]; if(g !== p) me.a = Math.atan2(g[0] - me.x, g[1] - me.z);
    coins.forEach(function(c){ if(c.i <= run.s) c.got = true; });
    if(!fly && run.follow){ cam.x += (me.x - cam.x) * Math.min(1, dt * .006); cam.z += (me.z - cam.z) * Math.min(1, dt * .006); }
    if(run.s >= run.p.length - 1){ var d = run.done; run = null; coins = []; me.a = cam.yaw; if(d) d(); }
  }
  var busy = fly || run, moved = dirty || busy;
  if(!calm){
    var real = Math.min(200, now - (frame.was || now)) / 1000; frame.was = now; tick += real; // Wind in metres a second. It rises to the reported gusts and falls back; a cloud block is about 167 m, and the wind up there about twice as strong.
    var sp = Math.hypot(wx.wind[0], wx.wind[1]) || .01, puff = Math.max(-.5, Math.sin(tick * .43) * .5 + Math.sin(tick * .19 + 2) * .4 + Math.sin(tick * 1.07) * .2), k = (puff > 0 ? sp + (Math.max(wx.gust || 0, sp) - sp) * Math.min(1, puff * 1.2) : sp * (1 + puff * .6)) / sp;
    for(var a2 = 0; a2 < 2; a2++){ blow[a2] = wx.wind[a2] * k; blown[a2] += blow[a2] / 3.07 * real; drift[a2] += wx.wind[a2] * 2 / 167 * real; }
    if(wx.storm){ if(now > nextFlash){ if(nextFlash) flash = 1; nextFlash = now + 7000 + Math.random() * 9000; } flash = Math.max(0, flash - real * 2.2); } else flash = nextFlash = 0;   // one soft flash, seconds apart, never a flicker
    if(wx.rain && fast && !resting && !busy){ if(real > .03) frame.late = (frame.late || 0) + 1; else frame.late = Math.max(0, (frame.late || 0) - 1); if(frame.late > 25) fast = false; }   // rain runs at full speed only where the device keeps up
    if(!busy){ slow = real * 1000 > pace + 70 ? slow + 1 : Math.max(0, slow - 1); if(slow > 14){ pace = 220; slow = 0; } }   // a phone that can't keep up gets a slower sky
  }
  draw(!moved); if(fly || run) kick(); else if(!calm){ clearTimeout(timer); timer = setTimeout(kick, (wx.rain || Math.hypot(blow[0], blow[1]) > 6) && fast && !resting && pace < 100 ? 0 : pace > 100 ? pace : resting ? 90 : pace - 8); }
}
function kick(){ if(!raf && ready) raf = requestAnimationFrame(frame); }
function touch(){ if(!dirty){ dirty = true; if(!fly && !run && ready) kick(); } }

/* ---- the way there: roads and paths are quick, grass is slow, walls are walls ---- */
function route(a, b){
  var nx = D.nx, N = nx * D.ny, cost = [5, 4, 2, 1, 1, 1.3, 3, 9], g = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), heap = [];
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
      var n = Z * nx + X; if(H0[n] || (i && j && (H0[z * nx + X] || H0[Z * nx + x]))) continue;
      var v = g[k] + (cost[M0[n]] || 1) * (i && j ? 1.414 : 1); if(v < g[n]){ g[n] = v; from[n] = k; put(n, v + Math.hypot(X - tx, Z - tz)); }
    }
  }
  if(from[t] < 0 && t !== s) return null;
  var p = []; for(k = t; k >= 0; k = from[k]) p.unshift([k % nx + .5, Math.floor(k / nx) + .5]);
  return p.map(function(c, i){ if(!i || i === p.length - 1) return c; var a = 0, b = 0, m = 0; for(var o = -2; o <= 2; o++){ var r = p[Math.max(0, Math.min(p.length - 1, i + o))]; a += r[0]; b += r[1]; m++; } return [a / m, b / m]; });
}

return {
  init: function(canvas, data, opt){
    cv = canvas; D = data; calm = opt.calm; onframe = opt.onframe;
    gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' }); if(!gl) return false;
    M0 = unrle(D.mat, D.nx * D.ny); H0 = unrle(D.hgt, D.nx * D.ny);
    var extra = { skin: '#e2a06f', hair: '#3a2418', shirt: '#ffcf1a', jeans: '#2b4fd0', bag: '#e8362f', coin: '#ffc81f', coin2: '#fff2a8' }, rgb = function(h){ if(h.length < 7) h = '#ffffff'; var v = parseInt(h.slice(1), 16); return [(v >> 16) / 255, (v >> 8 & 255) / 255, (v & 255) / 255]; };
    kinds = new Uint8Array(256 * 4 * 4);
    var put = function(i, row, c, a){ kinds.set(c.map(function(v){ return Math.round(v * 255); }).concat(a), (row * 256 + i) * 4); };
    D.kinds.forEach(function(k, i){ put(i, 0, rgb(k[2]), k[4]); put(i, 1, rgb(k[3]), 255); put(i, 2, rgb(k[5]), 255); put(i, 3, rgb(k[6]), 255); });
    Object.keys(extra).forEach(function(k, i){ EX[k] = 16 + 128 + i; put(128 + i, 0, rgb(extra[k]), 1); });
    var setup = function(){
      var link = function(v, f){ var p = gl.createProgram(), u = {}; gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if(!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
        for(var i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--){ var n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p: p, u: u }; };
      var main = link(VS, FS); prog = main.p; U = main.u; skyP = link(QV, QS); rainP = link(RV, RF); landP = link(LV, LF); bare = gl.createVertexArray();
      gl.useProgram(prog); gl.uniform1i(gl.getUniformLocation(prog, 'uL'), 2); gl.uniform2fv(gl.getUniformLocation(prog, 'uTent'), D.tent);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 4, 0, gl.RGBA, gl.UNSIGNED_BYTE, kinds); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.uniform1i(U.uH, 0); gl.uniform1i(U.uS, 1);
      mesh(); texH = tex(0, H0); texS = tex(1, new Uint8Array(D.nx * D.ny)); shadeKey = '';
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
    };
    setup(); ready = true; setLand(around); matrices();
    // A phone may drop the drawing context in the background: build it again when it comes back.
    cv.addEventListener('webglcontextlost', function(e){ e.preventDefault(); ready = false; });
    cv.addEventListener('webglcontextrestored', function(){ rings = []; setup(); ready = true; setLand(around); if(light) shade(light.dir); kick(); });
    return true;
  },
  size: function(w, h){ W = w; H = h; dpr = Math.min(window.devicePixelRatio || 1, 2); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); touch(); },
  light: function(l, w){ light = l; wx = w; if(ready) shade(l.dir); touch(); },
  land: setLand,
  rest: function(on){ resting = on; },   // an app covers most of the scene: draw it less often
  glow: function(id){ var g = id ? D.kinds.findIndex(function(k){ return k[0] === id; }) : -1; if(g !== glow){ glow = g; touch(); } },
  // to: {x,z,d,yaw,pitch,follow}, o: where the middle of the free part of the screen is (-1..1)
  look: function(to, o, ms){
    var b = { x: to.x == null ? cam.x : to.x, z: to.z == null ? cam.z : to.z, d: to.d || cam.d, yaw: to.yaw == null ? cam.yaw : to.yaw, pitch: to.pitch || cam.pitch, ox: o.x, oy: o.y, follow: to.follow };
    if(calm || !ms){ fly = null; cam.x = b.x; cam.z = b.z; cam.d = b.d; cam.yaw = b.yaw; cam.pitch = b.pitch; off.x = b.ox; off.y = b.oy; return touch(); }
    fly = { a: { x: cam.x, z: cam.z, d: cam.d, yaw: cam.yaw, pitch: cam.pitch, ox: off.x, oy: off.y }, b: b, t0: performance.now(), ms: ms, up: to.follow ? 0 : Math.min(60, Math.hypot(b.x - cam.x, b.z - cam.z) * .25) };
    last = performance.now(); kick();
  },
  turn: function(dy, dp){ fly = null; if(run) run.follow = false; cam.yaw += dy; cam.pitch = Math.max(.1, Math.min(1.25, cam.pitch + dp)); touch(); },
  zoom: function(k){ fly = null; cam.d = Math.max(50, Math.min(900, cam.d * k)); touch(); },
  stand: function(x, z){ var p = route([x, z], [x, z]); run = null; coins = []; me.on = true; me.x = p ? p[0][0] : x; me.z = p ? p[0][1] : z; me.a = cam.yaw; touch(); },
  go: function(x, z, done, still){   // still: the camera stays where it is
    var p = me.on && route([me.x, me.z], [x, z]); if(!p || p.length < 3 || calm){ this.stand(x, z); if(done) done(); return false; }
    var ms = Math.max(1400, Math.min(5200, p.length * 26)); run = { p: p, s: 0, v: (p.length - 1) / ms, follow: !still, done: done };
    coins = []; for(var i = 8; i < p.length - 3; i += 6) coins.push({ x: p[i][0], z: p[i][1], i: i });
    last = performance.now(); kick(); return ms;
  },
  inside: function(){ me.on = false; touch(); },   // through the door
  // The walk between two spots, in blocks (3.07 m each).
  way: function(a, b){ var p = route(a, b), n = 0; if(!p) return null; for(var i = 1; i < p.length; i++) n += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return n; },
  me: me, cam: cam, project: project, pick: pick, running: function(){ return !!run; },
  // Where to stand so the camera sees you: the first open ground in front of a building.
  front: function(x, z, yaw){ var free = 0; for(var s = 0; s < 60; s++){ var X = Math.floor(x + Math.sin(yaw) * s), Z = Math.floor(z + Math.cos(yaw) * s); if(X < 1 || Z < 1 || X >= D.nx - 1 || Z >= D.ny - 1) break; free = H0[Z * D.nx + X] ? 0 : free + 1; if(free === 5) return [X, Z]; } return [x, z]; },
  roof: function(x, z, r){ r = r || 4; var h = 0; for(var j = -r; j <= r; j++) for(var i = -r; i <= r; i++) h = Math.max(h, H0[Math.max(0, Math.min(D.ny - 1, (z + j) | 0)) * D.nx + Math.max(0, Math.min(D.nx - 1, (x + i) | 0))]); return h; },
  redraw: touch
};
})();

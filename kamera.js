// Kamera -> liczby, którymi porusza się portret. Obraz z kamery nigdzie się nie wyświetla i nigdzie nie jest wysyłany.
// Strony są jak w lustrze: Twoje lewe oko to oko po lewej stronie ekranu.
const CZUL={obrot:1.2,pochyl:1.15,usta:1.7,wzrok:1.5}; // czułość: większa liczba to mocniejsza reakcja
const deg=180/Math.PI;

// surowe pomiary z jednej klatki; m to macierz głowy (kolumnami), b to siły ruchów twarzy
function pomiar(m,b){const g=n=>b[n]||0,r={};for(const n of['eyeBlink','eyeWide','eyeSquint','cheekSquint','browOuterUp','browDown','mouthSmile','mouthFrown','mouthPress','mouthUpperUp','mouthStretch','mouthDimple','noseSneer'])for(const[s,e]of[['L','Left'],['R','Right']])r[n+s]=g(n+e);
 for(const n of['browInnerUp','jawOpen','mouthRollLower','mouthPucker','mouthShrugLower'])r[n]=g(n);
 return{...r,yaw:-Math.atan2(m[8],m[10])*deg,pitch:Math.asin(cl(m[9],-1,1))*deg,rol:-Math.atan2(m[4],m[5]),
 lookL:g('eyeLookInLeft')-g('eyeLookOutLeft'),lookR:g('eyeLookOutRight')-g('eyeLookInRight'),
 gy:(g('eyeLookDownLeft')+g('eyeLookDownRight')-g('eyeLookUpLeft')-g('eyeLookUpRight'))/2,bok:g('mouthRight')-g('mouthLeft')}}

// Punkt zero: środkowa wartość z pierwszych klatek, bo kamera zwykle patrzy trochę z góry, a każda twarz w spoczynku jest inna.
const POZA=new Set(['yaw','pitch','rol','lookL','lookR','gy','bok']);
class Zero{constructor(){this.od()}od(){this.l=[];this.z=null}
 dodaj(p){if(this.z)return true;this.l.push(p);if(this.l.length<24)return false;this.z={};for(const k in p){const s=this.l.map(q=>q[k]).sort((a,b)=>a-b);this.z[k]=POZA.has(k)?s[12]:Math.min(s[12],k.startsWith('eyeSquint')?.6:.35)}return true}}

// pomiar bez punktu zero -> cele dla portretu
function cele(p,z){const o=(k,s=1)=>Math.max(0,p[k]-z[k])/(1-z[k])*s,c={...NEUTRAL};
 // powieki: razem, chyba że wyraźnie mrugasz jednym okiem
 let mL=cl((p.eyeBlinkL-z.eyeBlinkL-.08)/(.55-z.eyeBlinkL)),mR=cl((p.eyeBlinkR-z.eyeBlinkR-.08)/(.55-z.eyeBlinkR));if(Math.abs(mL-mR)<.4)mL=mR=(mL+mR)/2;else if(mL>mR){mL=1;mR*=.4}else{mR=1;mL*=.4}
 const sm=(o('mouthSmileL')+o('mouthSmileR'))/2,szer=(o('eyeWideL')+o('eyeWideR'))/2;
 for(const[s,m]of[['L',mL],['R',mR]]){const sq=o('eyeSquint'+s,1.5)+o('cheekSquint'+s,.8);c['o'+s]=m>.8?0:lerp(.74,.1,m)+szer*1.3-cl(sq)*.2;c['dl'+s]=cl(Math.max(sq,sm*1.1-.25));
  const wg=o('browInnerUp',.5)+o('browOuterUp'+s,.6);c['by'+s]=cl(wg*1.5-o('browDown'+s,.6),-.5,1.2);c['bi'+s]=cl(o('browDown'+s,1.3)-Math.max(0,o('browInnerUp')-o('browOuterUp'+s))*.95,-1,1);
  c['mc'+s]=o('mouthSmile'+s,1.25)+o('mouthDimple'+s,.4)-o('mouthFrown'+s,1.6)-o('mouthShrugLower',.25);c['look'+s]=cl((p['look'+s]-z['look'+s])*CZUL.wzrok,-1.1,1.1)}
 // wzrok razem, chyba że to prawdziwy zez
 if(c.lookL-c.lookR<1)c.lookL=c.lookR=(c.lookL+c.lookR)/2;
 // różnice między stronami trochę mocniej: krzywy uśmiech i jedna brew
 const d=c.mcL-c.mcR,b=c.byL-c.byR;if(Math.abs(d)>.12){c.mcL+=d*.55;c.mcR-=d*.55}if(Math.abs(b)>.2){c.byL+=b*.35;c.byR-=b*.35}for(const s of'LR')c['mc'+s]=cl(c['mc'+s],-.9,1.3);
 const gy=p.gy-z.gy;c.gy=cl(gy*(gy<0?2.4:1.3),-1.75,.9);if(c.gy<-.6&&Math.max(mL,mR)<.75)c.oL=c.oR=Math.max(c.oL,.74);
 c.mo=cl(o('jawOpen',CZUL.usta),0,1.35);c.zb=cl(Math.max((o('mouthUpperUpL')+o('mouthUpperUpR'))*.9,(o('mouthStretchL')+o('mouthStretchR'))*.8,sm*1.2*cl(c.mo*4))-.18);
 c.mp=cl(o('mouthPressL')*.65+o('mouthPressR')*.65)*(p.jawOpen>.1?0:1);c.ug=cl(o('mouthRollLower',1.4)-.25)*(p.jawOpen>.12?0:1);c.dz=cl(o('mouthPucker',1.1)-.12);c.ux=cl((p.bok-z.bok)*1.4,-1,1);
 c.zb*=cl(c.mo*5);if(sm>.45)c.mo=Math.max(c.mo,cl(o('mouthUpperUpL')+o('mouthUpperUpR')-.3)*.45);if(sm>.4&&c.mo>.2)c.zb=Math.max(c.zb,.8);c.nos=cl((o('noseSneerL')+o('noseSneerR'))*1.4-.1);if(sm>.55&&c.dlL>.5&&(mL+mR)/2>.45){c.wes=1;c.oL=c.oR=0}
 c.ru=sm*.35;c.ct=(p.yaw-z.yaw)*CZUL.obrot;c.pi=(p.pitch-z.pitch)*CZUL.pochyl;c.rol=cl((p.rol-z.rol)*.85,-.45,.45);return c}

const TEMPO={oL:32,oR:32,mo:26,lookL:22,lookR:22,gy:20,wes:60,ru:4,lza:5,pot:6,dz:18,gr:6,hy:9,jez:18};
const NEUTRAL={ct:0,pi:0,rol:0,oL:.72,oR:.72,dlL:0,dlR:0,byL:0,byR:0,biL:0,biR:0,lookL:0,lookR:0,gy:0,mcL:0,mcR:0,mo:0,mp:0,ug:0,dz:0,ux:0,zb:0,nos:0,wes:0,ru:0,zr:1,lza:0,pot:0,jez:0,gr:0,hy:0};
Twarz.prototype.zKamery=function(dt){this.T+=dt;const c=this.kam.c,q=this.q;if(this.mr<0){this.mr-=dt;if(this.mr<-.13)this.mr=1.5+Math.random()*3}else if(this.kam.sama)this.mr-=dt;else this.mr=1;for(const n in q)q[n]+=(c[n]-q[n])*(1-Math.exp(-dt*(NAK.v&&n!='mo'&&n!='gr'?Math.max(NAK.v,n[0]=='o'?13:n[0]=='l'||n=='gy'?18:4):TEMPO[n]||14)))};

// Miny z przycisku nakładają się na to, co widzi kamera; mówienie i ruch głowy zostają Twoje.
// Dawne miny Kai (MINY z twarz.js) to krótkie scenki: grają raz i same się kończą. Nowe (MINY_K) trwają, aż je wyłączysz.
const NAK={mina:null,t:0,dod:new Set()};
function scenka(n,t){const S=MINY[n].s;let i=0;while(i<S.length&&t>S[i][0]){t-=S[i][0];i++}if(i>=S.length)return null;
 const p={...SPOK,...S[i][1]},kat=SC[n][i]??0,st=Math.sign(kat)||1,wz=st*cl((p.gx+1)/2)*.85,takt=MINY[n].takt?Math.sin(NAK.t*8.4)*.05:0;
 return{c:{oL:p.o,oR:p.o,biL:p.bi,biR:p.bi,byL:p.by,byR:p.by,lookL:wz,lookR:wz,gy:p.gy,mcL:p.mc,mcR:p.mc,mp:p.mp,mo:p.mo,ug:p.ug,gr:p.gr,hy:p.hy,zr:p.zr,ru:p.ru},ct:kat*.55,pi:-p.hr*75,rol:takt,v:S[i][2]||5}}
function naloz(c,dt){NAK.t+=dt;NAK.v=0;const r={...c},dodaj=p=>{for(const n in p)r[n]=n=='mo'?Math.max(p[n],c.mo):p[n]},koniec=()=>{NAK.mina=null;NAK.zmiana?.()};
 if(NAK.mina){const m=NAK.mina;r.zb=r.nos=r.ux=r.dz=r.ug=r.mp=r.wes=r.dlL=r.dlR=0;if(m.stara){const q=scenka(m.stara,NAK.t);if(q){dodaj(q.c);r.ct+=q.ct;r.pi+=q.pi;r.rol+=q.rol;NAK.v=q.v}else koniec()}else{dodaj(m.ruch?m.ruch(NAK.t):m.p);if(m.czas&&NAK.t>m.czas)koniec()}}
 for(const m of NAK.dod)dodaj(m.p);return r}

// włącza i wyłącza sterowanie; c=null oddaje Kaję jej własnemu życiu. sama: bez kamery, więc mruga sama
function steruj(PT,c,sama=false){const t=PT.tw;if(!c){if(t.kam){t.kam=null;t.k=null;t.mr=1;PT.w=Math.abs(PT.th)<16?0:3;PT.zn=Math.sign(PT.th)||1;PT.th=cl(PT.th,-31,31);PT.sk=null;PT.sam=true;PT.prz=.8;PT.v=5;PT.id=''}return}
 if(!t.kam){t.kam={};t.q={...NEUTRAL};t.k=null;t.pi=t.rol=0;PT.id='';PT.sam=false;PT.prof=PT.wprof=false;PT.stro=null}
 t.kam.c=c;t.kam.sama=sama}

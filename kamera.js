// Kamera -> liczby, którymi porusza się portret. Obraz z kamery nigdzie się nie wyświetla i nigdzie nie jest wysyłany.
// Strony są jak w lustrze: Twoje lewe oko to oko po lewej stronie ekranu.
const CZUL={obrot:1.2,pochyl:1.15,usta:1.7,wzrok:1.5}; // czułość: większa liczba to mocniejsza reakcja
const deg=180/Math.PI;

// surowe pomiary z jednej klatki; m to macierz głowy (kolumnami), b to siły ruchów twarzy, l to punkty twarzy (już z proporcjami obrazu)
// Same siły ruchów słabo widzą mówienie, więc rozchylenie, szerokość i kąciki ust mierzymy wprost z punktów, w stosunku do rozstawu oczu.
function pomiar(m,b,l){const g=n=>b[n]||0,r={};for(const n of['eyeBlink','eyeWide','eyeSquint','browOuterUp','browDown','mouthSmile','mouthPress','mouthUpperUp','mouthLowerDown'])for(const[s,e]of[['L','Left'],['R','Right']])r[n+s]=g(n+e);
 for(const n of['browInnerUp','jawOpen','mouthRollLower','mouthPucker','mouthShrugLower'])r[n]=g(n);
 const od=(a,b)=>[0,1,2].map(i=>l[a][i]-l[b][i]),dl=v=>Math.hypot(...v),E=dl(od(33,263)),y=od(152,10),Y=dl(y),wys=k=>{const v=od(13,k);return(v[0]*y[0]+v[1]*y[1]+v[2]*y[2])/Y/E};
 return{...r,gap:dl(od(13,14))/E,szer:dl(od(61,291))/E,kL:wys(291),kR:wys(61),yaw:-Math.atan2(m[8],m[10])*deg,pitch:Math.asin(cl(m[9],-1,1))*deg,rol:-Math.atan2(m[4],m[5]),
 lookL:g('eyeLookInLeft')-g('eyeLookOutLeft'),lookR:g('eyeLookOutRight')-g('eyeLookInRight'),
 ...szpara(l,E),bw:(wyb(l,55,133,y)+wyb(l,285,362,y))/2/Y/E,br:dl(od(107,336))/E,gy:(g('eyeLookDownLeft')+g('eyeLookDownRight')-g('eyeLookUpLeft')-g('eyeLookUpRight'))/2,bok:g('mouthRight')-g('mouthLeft')}}
// jak szeroko otwarte są oczy (e) i jak szerokie są na obrazie (w); prawdziwa odległość powiek mówi o wiele więcej niż gotowe „mrugnięcie” od 0 do 1
const OCZY={L:[263,362,386,374,385,380,387,373],R:[33,133,159,145,158,153,160,144]};
const wyb=(l,a,b,y)=>(l[b][0]-l[a][0])*y[0]+(l[b][1]-l[a][1])*y[1]+(l[b][2]-l[a][2])*y[2]; // jak wysoko nad kącikiem oka jest brew
function szpara(l,E){const r={};for(const s of'LR'){const o=OCZY[s],d=(a,b)=>Math.hypot(l[a][0]-l[b][0],l[a][1]-l[b][1],l[a][2]-l[b][2]);r['e'+s]=(d(o[2],o[3])+d(o[4],o[5])+d(o[6],o[7]))/3/E;r['w'+s]=Math.hypot(l[o[0]][0]-l[o[1]][0],l[o[0]][1]-l[o[1]][1])/E}return r}
const PUNKTY=[55,285,107,336,10,13,14,61,152,291,...OCZY.L,...OCZY.R],punkty=(l,w,h)=>Object.fromEntries(PUNKTY.map(k=>[k,[l[k].x*w,l[k].y*h,l[k].z*w]]));

// Punkt zero: środkowa wartość z pierwszych klatek, bo kamera zwykle patrzy trochę z góry, a każda twarz w spoczynku jest inna.
const POZA=new Set(['yaw','pitch','rol','lookL','lookR','gy','bok','szer','kL','kR','eL','eR','wL','wR','bw','br']),GORA={eyeSquintL:.75,eyeSquintR:.75,browDownL:.7,browDownR:.7,mouthSmileL:.2,mouthSmileR:.2,gap:.03};
class Zero{constructor(){this.od()}od(){this.l=[];this.z=null}
 dodaj(p){if(this.z)return true;this.l.push(p);if(this.l.length<24)return false;this.z={};for(const k in p){const s=this.l.map(q=>q[k]).sort((a,b)=>a-b);this.z[k]=POZA.has(k)?s[12]:Math.min(s[12],GORA[k]??.35)}return true}}

// Czytnik pamięta ostatnią sekundę: odróżnia mówienie od miny i pilnuje, żeby mina nie migała.
// Przy mówieniu usta ciągle zmieniają kierunek; mina idzie w jedną stronę i zostaje. akt to droga ust minus to, co z niej zostało.
const prog=(x,a,b)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)};
class Czytnik{constructor(){this.h=[];this.mowa=0;this.s={};this.ow={h:[],f:1,d:0,zam:false,t:0,tj:0,jedno:0,m:1,dno:.22}}
 klatka(p,z,dt){const H=this.h;this.dt=dt;for(const q of H)q.w+=dt;H.push({w:0,g:p.gap,sz:p.szer,L:p.mouthSmileL,R:p.mouthSmileR});while(H.length>2&&H[0].w>.95)H.shift();
  let a=0;for(const[k,u]of[['g',1],['sz',.6]]){let d=0;for(let i=1;i<H.length;i++)d+=Math.abs(H[i][k]-H[i-1][k]);a+=(d-Math.abs(H[H.length-1][k]-H[0][k]))*u}this.akt=a;
  // samo uśmiechnięcie się i powrót to jeden zwrot, mowa ma ich kilka na sekundę
  let zw=0,kier=0,e=H[0].g;for(const q of H){const d=q.g-e;if(kier>=0&&d<-.022){if(kier)zw++;kier=-1;e=q.g}else if(kier<=0&&d>.022){if(kier)zw++;kier=1;e=q.g}else if(kier*d>0)e=q.g}
  const cel=prog(a,.15,.32)*(zw>1?1:zw?.3:0);this.mowa+=(cel-this.mowa)*(1-Math.exp(-dt*(cel>this.mowa?12:3.2)))}
 // Powieki. f: 1 to Twoje zwykłe otwarcie, 0 zamknięte, powyżej 1 wytrzeszczone. Kaja idzie za f płynnie, a zamyka oczy tylko wtedy, gdy Ty je zamykasz.
 powieki(p,z,dt){const O=this.ow,zs=(z.eL+z.eR)/2,E=Math.max(zs,.055)*O.m,D=O.dno*E,f=s=>cl((p['e'+s]*cl(zs/z['e'+s],.88,1.14)-D)/(E-D),0,2),a=f('L'),b=f('R');
  // przy obrocie głowy dalsze oko widać słabo, więc liczy się bliższe
  const wl=p.wL**4,wr=p.wR**4,u=wl/(wl+wr),widac=prog(Math.min(u,1-u),.12,.28),sr=lerp(a*u+b*(1-u),(a+b)/2,widac),rz=(a-b)*widac;
  // powolne dostrojenie: gdy ktoś zaczął ze zmrużonymi oczami, zwykłe otwarcie nie może zostać wytrzeszczem
  O.dl=sr>1.35?(O.dl||0)+dt:0;if(sr>.6)O.m=cl(O.m*(1+(Math.min(sr,1.6)-1)*dt/(O.dl>2.5?4:40)),.8,2);
  // jak wąskie jest Twoje oko, gdy jest zamknięte: uczymy się tego z mrugnięć, żeby spuszczony wzrok nie był mylony z zamkniętymi oczami
  {const g=Math.min(p.eL/z.eL,p.eR/z.eR)*zs/E;if(g<O.dno+.03&&widac>.5)O.dno+=(cl(g,.13,.3)-O.dno)*Math.min(1,dt*(g<O.dno?6:.6))}
  O.h.push([0,sr]);for(const q of O.h)q[0]+=dt;while(O.h[0][0]>.26+dt)O.h.shift();const szczyt=Math.max(...O.h.map(q=>q[1]));
  // mrugnięcie to szybki spadek; powolne przymykanie zostawia wąską szparę
  O.t+=dt;const mrug=szczyt-sr>.45&&sr<.5&&Math.min(a,b)<.45&&Math.max(a,b)<.62;
  if(!O.zam&&(mrug&&!(O.ost<.3)||sr<(p.gy-z.gy>.3?.05:.1))){O.zam=true;O.t=0}else if(O.zam&&O.t>.07&&(sr>(O.t<.3?.4:.2)&&!mrug||O.t>.17&&sr>.09&&p.gy-z.gy>.25)){O.zam=false;O.ost=0}
  O.ost=(O.ost??1)+dt;
  // jedno oko: dopiero wyraźne i przytrzymane
  const jest=Math.abs(rz)>.5&&Math.min(a,b)<.28&&Math.max(a,b)>.5&&!O.zam;O.tj=jest?O.tj+dt:0;if(O.tj>=.13)O.jedno=rz<0?-1:1;else if(O.jedno&&(Math.abs(rz)<.32||O.zam))O.jedno=0;
  // drobne drżenie znika, większy ruch przechodzi od razu
  const r=Math.abs(sr-O.f);O.f+=(sr-O.f)*(1-Math.exp(-dt*(3+70*Math.max(0,r-.04))));O.d+=(rz-O.d)*(1-Math.exp(-dt*4));
  const d=Math.sign(O.d)*Math.max(0,Math.abs(O.d)-.14)*.8,na=v=>v<1?Math.max(p.gy-z.gy>.25?.27:.17,.72*v):Math.min(1.2,.72+(v-1)*.85);
  O.oL=O.zam||O.jedno<0?0:na(O.jedno?Math.max(.6,a):O.f+d/2);O.oR=O.zam||O.jedno>0?0:na(O.jedno?Math.max(.6,b):O.f-d/2);O.sr=O.f;return O}
 // Siła uśmiechu 0..1. Lekki uśmiech daje lekki, wyraźny pełny. Raz rozpoznany trwa, dopóki naprawdę nie zejdzie z twarzy, także gdy usta falują od śmiechu albo mówisz z uśmiechem.
 sila(sm,sur,dt){const e=Math.max(sur,(this.obw??0)-dt*1.1);this.obw=e;this.sil=this.sil?e>.3:sm>.48;const c=this.sil?Math.max(prog(e,.28,.62),.35):prog(sm,.36,.62);this.moc=(this.moc??0)+(c-(this.moc??0))*(1-Math.exp(-dt*(c>(this.moc??0)?14:7)));return this.moc}
 // uśmiech przy mówieniu liczy się dopiero, gdy trwa: bierzemy najmniejszy z ostatnich 0,6 s
 trwa(k,x){let m=x;for(const q of this.h)if(q.w<.6)m=Math.min(m,q[k]);return lerp(x,m,this.mowa)}
 // poziom miny 0..1: włącza się po czasie po i gaśnie łagodnie; dwa progi, żeby nie migała na granicy
 // trzyma: tyle sekund mina czeka, gdy znak na chwilę zniknie (śmiech faluje, a nie ma się urywać)
 poz(n,x,po=.08,trzyma=0){const s=this.s[n]||(this.s[n]={t:0,on:false,l:0,z:0});s.t=x>.5?s.t+this.dt:x<.25?0:s.t;s.z=x>.25?0:s.z+this.dt;s.on=s.on?s.z<=trzyma:s.t>=po;const c=s.on?Math.max(x,trzyma?.8:.35):0;s.l+=(c-s.l)*(1-Math.exp(-this.dt*(c>s.l?13:7)));return s.l<.01?0:s.l}}

// Miny, które Kaja robi sama w reakcji na kamerę. p: rysunek miny, jak: podpowiedź na przycisku.
const obie=(n,v)=>({[n+'L']:v,[n+'R']:v});
const Z_KAMERY={
 cien:{n:'Cień uśmiechu',jak:'uśmiechnij się lekko',p:{mcL:.38,mcR:.55,...obie('o',.68),...obie('by',.14),...obie('bi',-.4),gy:.1,zr:1.15,ru:.3,zy:1}},
 zyczliwy:{n:'Życzliwy uśmiech',jak:'uśmiechnij się wyraźnie',p:{lan:'A',lt:1,mo:.2,...obie('mc',.9),...obie('o',.93),...obie('dl',.3),...obie('by',.3),...obie('bi',-.8),zr:1.3,ru:.4,zy:1}},
 smiech:{n:'Szczery śmiech',jak:'roześmiej się',p:{lan:'A',lt:3,...obie('mc',1),mo:.85,...obie('o',0),wes:1,...obie('by',.3),ru:.6,zy:.8}},
 chochlik:{n:'Chochlik',jak:'uśmiechnij się i zmarszcz brwi albo spójrz spod brwi',p:{lan:'B',lt:1,...obie('mc',1.1),mo:.1,...obie('dl',.32),...obie('o',.74),...obie('by',.12),...obie('bi',.8),zr:.9}},
 krzywy:{n:'Krzywy uśmieszek',jak:'unieś jeden kącik ust',p:{lan:'D',lt:1,mcL:.1,mcR:1.05,ux:.25,mo:.1,...obie('dl',.18),...obie('o',.86),byR:.42,byL:.1,biL:.25,biR:.1}},
 wstyd:{n:'Zawstydzona',jak:'uśmiechnij się i spuść wzrok',p:{lan:'C',lt:1,...obie('mc',.6),mo:.1,...obie('o',.86),...obie('by',.35),...obie('bi',-1),gy:.35,zr:1.2,ru:1.3,zy:1,hy:.2}},
 wdol:{n:'Spuszcza wzrok',jak:'popatrz w dół',p:{gy:.75,...obie('o',.5),...obie('bi',-.4),...obie('by',.08),...obie('mc',-.08),zr:1.1}},
 milczy:{n:'Przemilcza',jak:'zaciśnij usta',p:{mp:.95,mcL:-.16,mcR:-.05,...obie('bi',-.25),...obie('o',.62)}},
 brwi:{n:'Ciche zdziwienie',jak:'unieś same brwi',p:{...obie('by',.62),...obie('bi',-.25),...obie('o',1),mp:.15,zr:.9}},
 brew:{n:'Powątpiewa',jak:'unieś jedną brew',p:{byR:.95,byL:-.12,biL:.35,biR:0,...obie('o',.6),mcL:-.12,mcR:.06}},
 skupienie:{n:'Skupiona',jak:'lekko ściągnij brwi',p:{...obie('bi',.45),...obie('by',-.12),...obie('o',.56),...obie('dl',.2),mp:.3,zr:.9}},
 zdziwienie:{n:'Zdziwienie',jak:'unieś brwi i otwórz usta',p:{...obie('o',1.22),...obie('by',.95),mo:.8,sz:-.55,zr:.6}},
 smutek:{n:'Smutek',jak:'zrób podkówkę',p:{...obie('mc',-.6),...obie('o',.86),...obie('bi',-.95),...obie('by',.35),gy:-.1,zr:1.4}},
 zlosc:{n:'Złość',jak:'zmarszcz brwi',p:{...obie('bi',.95),...obie('by',-.35),...obie('o',.6),...obie('dl',.35),...obie('mc',-.35),mp:.35,zr:.75}},
 dziobek:{n:'Dzióbek',jak:'ściągnij usta i przytrzymaj',p:{dz:1,...obie('mc',0),...obie('o',.8),...obie('by',.35),...obie('bi',-.3),ru:.45,zr:1.15}},
 ucieka:{n:'Ucieka wzrokiem',jak:'uśmiechnij się i popatrz w bok',p:{...obie('look',.75),mcL:.5,mcR:.6,...obie('by',.22),...obie('bi',-.35),ru:.55,zr:1.1,zy:1}},
 szuka:{n:'Szuka słowa',jak:'mów i popatrz w bok',p:{...obie('look',-.7),gy:-.2,mo:.22,...obie('by',.28),...obie('bi',-.35),...obie('o',.74),zr:1.1}},
 blogo:{n:'Uśmiech z zamkniętymi oczami',jak:'uśmiechnij się i zamknij oczy',p:{...obie('o',0),...obie('mc',.6),...obie('by',.22),...obie('bi',-.25),ru:.45,zy:1}},
 zasluchana:{n:'Zasłuchana',jak:'przymknij powieki i rozchyl usta',p:{...obie('o',.52),mo:.14,...obie('by',.12),...obie('bi',-.35),zr:1.25}},
 przechyl:{n:'Przechyla głowę',jak:'przechyl głowę na bok',p:{rol:.14,byR:.3,byL:.08,...obie('bi',-.28),mcR:.22,mcL:.12,...obie('o',.66),zr:1.1,zy:1}},
 mruzy:{n:'Mruży oczy',jak:'zmruż oczy',p:{...obie('o',.5),...obie('dl',.6),...obie('bi',.4),byR:.25,mp:.3}},
 gora:{n:'Przewraca oczami',jak:'popatrz wysoko w górę',p:{gy:-1.7,...obie('o',.9),...obie('by',.3),mcL:-.35,mcR:-.1,mp:.3}},
 ukos:{n:'Zerka z ukosa',jak:'popatrz mocno w bok',p:{...obie('look',.95),...obie('o',.6),byR:.45,biL:.25,mcR:.15}},
 oczko:{n:'Oczko',jak:'mrugnij jednym okiem',p:{oR:0,oL:.85,byL:.3,byR:-.1,mcR:.75,mcL:.35,zy:.6,ru:.3}},
 zaduma:{n:'Zaduma',jak:'zamknij oczy na chwilę',p:{...obie('o',0),...obie('by',.15),...obie('bi',-.35),...obie('mc',.3),zy:.8,ru:.25}},
 grzywka:{n:'Kryje się za grzywką',jak:'pochyl głowę',p:{gr:.9,hy:.55,...obie('bi',-.45),...obie('o',.62)}}};

// pomiar bez punktu zero -> cele dla portretu. R: Czytnik
function cele(p,z,R=new Czytnik(),dt=.033){const o=(k,s=1)=>Math.max(0,p[k]-z[k])/(1-z[k])*s,c={...NEUTRAL};R.klatka(p,z,dt);const mowa=R.mowa,cisza=1-mowa;
 const po=R.powieki(p,z,dt),jedno=po.jedno,mL=po.oL?cl((1-po.oL/.72)*1.25):1,mR=po.oR?cl((1-po.oR/.72)*1.25):1,szeroko=prog(po.sr,1.18,1.5);
 const szer=Math.max((o('eyeWideL')+o('eyeWideR'))/2,szeroko*.4),sq=(o('eyeSquintL')+o('eyeSquintR'))/2,bd=(o('browDownL')+o('browDownR'))/2;
 for(const s of'LR'){c['o'+s]=po['o'+s];c['dl'+s]=cl(o('eyeSquint'+s,1.1));
  const wg=o('browInnerUp',.5)+o('browOuterUp'+s,.6);c['by'+s]=cl(wg*1.5-o('browDown'+s,.6),-.5,1.2)*lerp(1,.7,mowa);c['bi'+s]=cl(o('browDown'+s,1.3)-Math.max(0,o('browInnerUp')-o('browOuterUp'+s))*.95,-1,1)*lerp(1,.6,mowa);
  c['look'+s]=cl((p['look'+s]-z['look'+s])*CZUL.wzrok,-1.1,1.1)}
 // wzrok razem, chyba że to prawdziwy zez
 if(c.lookL-c.lookR<1)c.lookL=c.lookR=(c.lookL+c.lookR)/2;
 const b=c.byL-c.byR;if(Math.abs(b)>.2){c.byL+=b*.35;c.byR-=b*.35}
 const gy=p.gy-z.gy;c.gy=cl(gy*(gy<0?2.4:1.3),-1.75,.9);if(c.gy<-.6)for(const s of'LR')if(c['o'+s]>.3)c['o'+s]=Math.max(c['o'+s],.66);
 c.ct=(p.yaw-z.yaw)*CZUL.obrot;c.pi=(p.pitch-z.pitch)*CZUL.pochyl;c.rol=cl((p.rol-z.rol)*.85,-.45,.45);

 // --- usta: najpierw kształt mówienia, potem uśmiech ---
 const uL=Math.max(0,R.trwa('L',p.mouthSmileL)-z.mouthSmileL)/(1-z.mouthSmileL),uR=Math.max(0,R.trwa('R',p.mouthSmileR)-z.mouthSmileR)/(1-z.mouthSmileR),sm=(uL+uR)/2,us=Math.max(prog(sm,.13,.4),R.moc||0),wr=p.szer/z.szer-1,otw=Math.max(0,p.gap-z.gap-.012);
 c.mo=cl(Math.pow(otw/.27,.8)*(CZUL.usta/1.7)*lerp(1.12,.85,us),0,1.35);
 // „u” i „o” zbierają usta, „i” i „e” je rozciągają; „m”, „b”, „p” zaciskają, „f” i „w” chowają dolną wargę pod zęby
 c.sz=cl(wr*3.7,-1,1);if(c.sz>0)c.sz*=1-us;c.fw=cl(o('mouthRollLower',1.8)-.2)*mowa*cl(1-c.mo*2.5);c.mp=Math.max(mowa*.4*(1-prog(otw,.002,.02)),cl((o('mouthPressL')+o('mouthPressR'))*.65)*cisza*(1-prog(otw,.01,.03))*(1-us));
 const gorna=(o('mouthUpperUpL')+o('mouthUpperUpR'))/2,dolna=(o('mouthLowerDownL')+o('mouthLowerDownR'))/2;c.zb=Math.max(cl(gorna*1.3+dolna*1.2+Math.max(0,c.sz)*.7-.12)*cl(c.mo*6)*(1-prog(-c.sz,.1,.5))*(1-us),0);
 // zęby zaciśnięte: usta rozchylone, a szczęka nie opadła
 const szcz=(1-prog(p.jawOpen-z.jawOpen,.03,.09))*prog(otw,.035,.07)*(1-prog(otw,.16,.22))*prog(gorna+dolna+Math.max(0,c.sz),.12,.35);c.zb=Math.max(c.zb,szcz*.95*(1-us));c.mo=lerp(c.mo,Math.min(c.mo,.13),szcz);
 c.ug=cl(o('mouthRollLower',1.4)-.3)*cisza*(1-prog(otw,.01,.04));c.ux=cl((p.bok-z.bok)*1.2,-1,1)*cisza;
 const A=(uL-uR)*.8+((p.kL-z.kL)-(p.kR-z.kR))*4;
 // lekki uśmiech to u Kai cień uśmiechu, wyraźny to pełny uśmiech, a śmiech to śmiech
 const sur=(o('mouthSmileL')+o('mouthSmileR'))/2,moc=R.sila(sm,sur,dt),cichy=u=>Math.min(.62,u*.95);
 c.mcL=lerp(cichy(uL),cl(uL,0,1),moc);c.mcR=lerp(cichy(uR),cl(uR,0,1),moc);for(const s of'LR')c['by'+s]*=lerp(.85,1,moc);

 // --- rozpoznane miny ---
 const krz=prog(Math.abs(A),.3,.62),nis=1-p.bw/z.bw,bdA=(p.browDownL+p.browDownR-z.browDownL-z.browDownR)/2,zmarsz=Math.max(prog(bdA,.07,.2),prog(nis,.07,.14)*prog(1-p.br/z.br,.01,.05)*(1-prog(Math.abs(c.pi),6,10))),brewki=prog(Math.abs(c.byL-c.byR),.42,.75),spodelba=prog(-c.pi,5,10)*prog(-c.gy,.08,.3),oczy=(mL+mR)/2,X={};
 X.chochlik=R.poz('chochlik',us*prog(Math.max(sm,moc*.5),.18,.36)*Math.max(zmarsz,brewki,spodelba),.1,.2);
 X.smiech=R.poz('smiech',moc*prog(Math.max(sm,sur),.45,.65)*prog(oczy+sq*.5,.36,.54)*(1-prog(c.gy,.3,.5)*(1-prog(sq,.12,.3))*(po.zam?0:1))*(jedno?0:1)*(X.chochlik>.4?0:1),.09,.3);
 X.krzywy=R.poz('krzywy',us*krz*(1-X.chochlik)*(1-X.smiech),.12);
 X.wstyd=R.poz('wstyd',us*Math.max(prog(c.gy,.32,.52),prog(-c.pi,8,14))*(1-X.chochlik)*(1-X.smiech)*(1-.5*prog(moc,.7,1)),.12,.12);
 X.zyczliwy=R.poz('zyczliwy',moc*(1-Math.max(X.chochlik,X.krzywy)),.03);
 X.cien=R.poz('cien',prog(us,.1,.55)*(1-Math.max(X.chochlik,X.krzywy,X.wstyd,X.zyczliwy)),.12);
 const zadarta=1-prog(Math.abs(c.pi),7,14),u=Math.max(us,X.zyczliwy,X.chochlik,X.krzywy);
 X.zdziwienie=R.poz('zdziwienie',prog(c.mo,.55,.85)*Math.max(prog(szer,.1,.35),prog((c.byL+c.byR)/2,.35,.75),.75*prog(c.mo,.75,.95))*(1-u)*cisza,.2);
 X.zlosc=R.poz('zlosc',prog(bd,.2,.42)*(1-u),.15);
 X.smutek=R.poz('smutek',Math.max(prog(o('mouthShrugLower'),.12,.26)*lerp(.5,1,zadarta),.8*zadarta*prog(-(p.kL+p.kR-z.kL-z.kR)/2,.018,.034)*(1-prog(otw,.01,.03)),prog(-(c.biL+c.biR)/2,.55,.85)*prog(-(p.kL+p.kR-z.kL-z.kR)/2,.012,.03)*(1-prog(otw,.01,.03)))*(1-u)*(1-X.zlosc)*lerp(1,.4,mowa),.15);
 const inne=(1-u)*(1-X.zlosc)*(1-X.smutek)*(1-X.zdziwienie),dby=(c.byL-c.byR)/1.7;
 X.brew=R.poz('brew',prog(Math.abs(dby),.32,.6)*inne,.15);
 X.brwi=R.poz('brwi',prog((c.byL+c.byR)/2,.35,.65)*(1-prog(c.mo,.3,.5))*inne*(1-X.brew),.15);
 X.skupienie=R.poz('skupienie',prog(bd,.09,.2)*inne*(1-X.brew),.25);
 X.wdol=R.poz('wdol',prog(c.gy,.4,.62)*(po.zam?0:1)*inne,.15);
 X.milczy=R.poz('milczy',prog(Math.max((o('mouthPressL')+o('mouthPressR'))/2,o('mouthRollLower')),.3,.55)*(1-prog(otw,.01,.03))*inne*cisza,.25);
 X.dziobek=R.poz('dziobek',prog(o('mouthPucker'),.6,.85)*(1-prog(c.mo,.15,.35))*(1-u)*(1-X.smutek)*cisza,.3);
 X.gora=R.poz('gora',prog(-c.gy,1,1.5)*(1-u),.12);
 X.ukos=R.poz('ukos',prog(Math.abs(c.lookL),.55,.8)*(1-u)*(1-X.gora)*cisza,.2);
 // układy podpatrzone na nagraniach: ta sama mina, ale z uciekającym wzrokiem, spuszczoną powieką albo przechyloną głową
 const bok=prog(Math.abs(c.lookL),.3,.52);
 X.ucieka=R.poz('ucieka',us*bok*(1-X.chochlik)*(1-X.smiech),.08);
 X.szuka=R.poz('szuka',bok*(1-u)*Math.max(mowa,prog(otw,.03,.07)),.1);
 X.blogo=R.poz('blogo',us*(po.zam&&po.t>.22?1:0)*(1-X.smiech),.03);
 X.zasluchana=R.poz('zasluchana',prog(oczy,.2,.4)*(po.zam||jedno?0:1)*prog(otw,.006,.02)*(1-prog(otw,.1,.16))*inne*cisza*(1-X.wdol),.25);
 X.przechyl=R.poz('przechyl',prog(Math.abs(c.rol),.1,.17)*(1-X.chochlik)*(1-X.smiech)*(1-X.zlosc)*(1-X.smutek),.15);
 X.oczko=R.poz('oczko',jedno?1:0,.15);
 X.zaduma=R.poz('zaduma',prog(oczy,.7,.9)*(jedno?0:1)*(1-X.smiech)*cisza,1.1);
 X.mruzy=R.poz('mruzy',prog(oczy+sq*.5,.36,.55)*(po.zam?0:1)*(jedno?0:1)*(1-X.wdol)*(1-u)*(1-X.zlosc)*(1-X.zasluchana)*cisza,.3);
 X.grzywka=R.poz('grzywka',prog(-c.pi,12,18),.35);

 // nałożenie: rysunek miny miesza się z tym, co widać; otwieranie ust przy mówieniu zostaje Twoje
 const naloz=(k,w=1,bez='')=>{const l=X[k]*w;if(l<=0)return;const q=Z_KAMERY[k].p;for(const n in q)if(n!='lan'&&n!='lt'&&!bez.includes(n))c[n]=lerp(c[n],q[n],l)},lus=A>0;
 // powieki zawsze zostają Twoje, mina ich nie nadpisuje (poza śmiechem i zamkniętymi oczami)
 const OCZ='oL oR ';naloz('mruzy',.6,OCZ+'dlL dlR');naloz('skupienie',.8,OCZ+'dlL dlR');naloz('wdol',.8,OCZ+'gy');naloz('milczy',.9,OCZ);naloz('brwi',.8,OCZ);
 if(X.brew>0){const l=X.brew*.8,q=Z_KAMERY.brew.p,t=dby>0;for(const n in q)if(n[0]!='o'){const d=t&&/[LR]$/.test(n)?n.slice(0,-1)+(n.endsWith('L')?'R':'L'):n;c[d]=lerp(c[d],q[n],l)}}
 naloz('smutek',.95,OCZ+'gy');naloz('dziobek',.95,OCZ);naloz('zlosc',.9,OCZ+'dlL dlR '+(mowa>.3?'mcL mcR mp':''));naloz('zdziwienie',.85,OCZ+'mo');if(X.zdziwienie>.2)for(const s of'LR')if(c['o'+s]>.4)c['o'+s]=Math.max(c['o'+s],lerp(c['o'+s],1.1,X.zdziwienie*.7));
 naloz('cien',.9,OCZ+'mcL mcR gy'); if(X.cien>0){const l=X.cien,k=A>.12?.1:A<-.12?-.1:-.05;c.mcL=Math.max(0,c.mcL+k*l);c.mcR=Math.max(0,c.mcR-k*l);c.gy=Math.min(.9,c.gy+.08*l)}
 const kac=k=>{const e=Math.max(uL,uR);return cl(e*1.15,0,1)*k};
 naloz('zyczliwy',.95,'mcL mcR oL oR mo');if(X.zyczliwy>0){const l=X.zyczliwy,e=kac(.95);for(const s of'LR'){c['mc'+s]=lerp(c['mc'+s],e,l*.7);if(c['o'+s]>.4)c['o'+s]=c['o'+s]*lerp(1,.96,l);c['dl'+s]=Math.max(c['dl'+s],.4*l)}}
 naloz('wstyd',.9,'mcL mcR oL oR gy mo');
 for(const k of['krzywy','chochlik'])if(X[k]>0){const l=X[k]*.95,q=Z_KAMERY[k].p,strona=(n)=>/[LR]$/.test(n)&&lus?n.slice(0,-1)+(n.endsWith('L')?'R':'L'):n;for(const n in q){if(n=='mo'||n=='lan'||n=='lt')continue;const d=strona(n);if(d[0]=='o')continue;c[d]=lerp(c[d],n=='ux'&&lus?-q[n]:q[n],l)}c.zy*=1-l}
 if(X.oczko>.02){const l=X.oczko*(jedno?1:.6),q=jedno<0?'L':'R',r=jedno<0?'R':'L';if(jedno){c['by'+r]=Math.max(c['by'+r],.3*l);if(cisza>.5&&!X.krzywy){c['mc'+q]=Math.max(c['mc'+q],.75*l);c['mc'+r]=Math.max(c['mc'+r],.35*l);c.zy=Math.max(c.zy,.6*l)}}}
 naloz('ucieka',.85,OCZ+'lookL lookR mcL mcR');naloz('szuka',.85,OCZ+'lookL lookR gy mo');naloz('blogo',.85,OCZ+'mcL mcR');naloz('zasluchana',.85,OCZ+'mo');naloz('przechyl',.7,OCZ+'rol mcL mcR'+(u>.4?' ru':''));if(X.przechyl>0&&u<.3){const l=X.przechyl*.5,k=c.rol>0;c['mc'+(k?'R':'L')]=Math.max(c['mc'+(k?'R':'L')],.22*l);c.zy=1}
 naloz('ukos',.8,OCZ+'lookL lookR');naloz('gora',.7,'gy oL oR');naloz('zaduma',.9,OCZ);naloz('grzywka',1,'oL oR');
 if(X.smiech>.5){c.wes=1;c.oL=c.oR=0;c.mcL=c.mcR=Math.max(c.mcL,.95);c.zy=.8;c.ru=.6;c.zr=1}
 // uśmiechy z zębami: rysunki z Gemini ułożone w ciągi (usmiechy.webp). A: zamknięty, życzliwy, radosny, śmiech; B: chochlik z kłami; C: nieśmiały; D: krzywy.
 // lt to miejsce w ciągu i zależy od tego, jak bardzo rozchylasz usta, więc działa też przy mówieniu
 const zeby=prog(otw,.008,.045);
 if(X.smiech>.5){c.lan='A';c.lt=otw>.012?1.5+prog(otw,.06,.17)*1.5:0}
 else if(X.chochlik>.35){c.lan='B';c.lt=Math.min(1,X.chochlik*1.15)*Math.max(zeby,prog(gorna+dolna,.1,.3))}
 else if(X.krzywy>.35){c.lan='D';c.lt=X.krzywy*zeby*lerp(.75,1,moc);c.lr=lus}
 else if(X.wstyd>.35&&otw<.12){c.lan='C';c.lt=X.wstyd*zeby}
 else if(X.zyczliwy<.3){c.lan='C';c.lt=X.cien*zeby*(1-prog(otw,.09,.14))*lerp(1,.6,mowa)}
 else{c.lan='A';c.lt=prog(X.zyczliwy,.3,.6)*(zeby+prog(otw,.04,.09)*prog(moc,.5,.9)+prog(otw,.1,.2)*prog(p.jawOpen-z.jawOpen,.08,.25))}
 c.usm=Math.max(X.cien,X.zyczliwy,X.smiech,X.wstyd);c.moc=moc;c.mowa=mowa;
 // co świeci się na liście min
 R.X=X;R.widac=Object.keys(X).filter(k=>X[k]>.45&&(k!='zyczliwy'||(X.smiech<.45&&X.wstyd<.45)));return c}

const TEMPO={oL:32,oR:32,mo:34,sz:28,fw:28,mp:24,zb:20,mcL:11,mcR:11,zy:9,kl:14,byL:11,byR:11,biL:11,biR:11,lookL:22,lookR:22,gy:20,wes:60,ru:4,lza:5,pot:6,dz:18,gr:6,hy:9,jez:18};
const NEUTRAL={ct:0,pi:0,rol:0,oL:.72,oR:.72,dlL:0,dlR:0,byL:0,byR:0,biL:0,biR:0,lookL:0,lookR:0,gy:0,mcL:0,mcR:0,mo:0,mp:0,ug:0,dz:0,ux:0,zb:0,nos:0,wes:0,ru:0,zr:1,lza:0,pot:0,jez:0,gr:0,hy:0,sz:0,zy:0,kl:0,fw:0};
Twarz.prototype.zKamery=function(dt){this.T+=dt;const c=this.kam.c,q=this.q;this.ciag(c,dt);if(this.mr<0){this.mr-=dt;if(this.mr<-.13)this.mr=1.5+Math.random()*3}else if(this.kam.sama)this.mr-=dt;else this.mr=1;for(const n in q)q[n]+=(c[n]-q[n])*(1-Math.exp(-dt*(NAK.v&&n!='mo'&&n!='gr'?Math.max(NAK.v,n[0]=='o'?13:n[0]=='l'||n=='gy'?18:4):TEMPO[n]||14)))};

// Miny z przycisku nakładają się na to, co widzi kamera; mówienie i ruch głowy zostają Twoje.
// Dawne miny Kai (MINY z twarz.js) to krótkie scenki: grają raz i same się kończą. Nowe (MINY_K) trwają, aż je wyłączysz.
// ciągi uśmiechów: do innego ciągu przechodzi się przez zamknięte usta
Twarz.prototype.ciag=function(c,dt){const g=c.jez>.05?0:c.lt||0;this.lt??=0;if(c.lan&&c.lan!=this.lan||(c.lan=='D'&&!!c.lr!=!!this.lr)){this.lt+=(0-this.lt)*(1-Math.exp(-dt*20));if(this.lt<.08){this.lan=c.lan;this.lr=!!c.lr;this.lt=0}}else this.lt+=(g-this.lt)*(1-Math.exp(-dt*(g<this.lt?22:16)));if(g==0&&this.lt<.01)this.lt=0};
const NAK={nies:false,mina:null,t:0,dod:new Set()};
function scenka(n,t){const S=MINY[n].s;let i=0;while(i<S.length&&t>S[i][0]){t-=S[i][0];i++}if(i>=S.length)return null;
 const p={...SPOK,...S[i][1]},kat=SC[n][i]??0,st=Math.sign(kat)||1,wz=st*cl((p.gx+1)/2)*.85,takt=MINY[n].takt?Math.sin(NAK.t*8.4)*.05:0;
 return{c:{oL:p.o,oR:p.o,biL:p.bi,biR:p.bi,byL:p.by,byR:p.by,lookL:wz,lookR:wz,gy:p.gy,mcL:p.mc,mcR:p.mc,mp:p.mp,mo:p.mo,ug:p.ug,gr:p.gr,hy:p.hy,zr:p.zr,ru:p.ru},ct:kat*.55,pi:-p.hr*75,rol:takt,v:S[i][2]||5}}
function naloz(c,dt){NAK.t+=dt;NAK.v=0;const r={...c},dodaj=p=>{for(const n in p)r[n]=n=='mo'?Math.max(p[n],c.mo):p[n]},koniec=()=>{NAK.mina=null;NAK.zmiana?.()};
 if(NAK.mina){const m=NAK.mina;r.zb=r.nos=r.ux=r.dz=r.ug=r.mp=r.wes=r.dlL=r.dlR=r.zy=r.kl=r.gr=r.hy=r.ru=0;r.zr=1;r.lan='';r.lt=0;if(m.stara){const q=scenka(m.stara,NAK.t);if(q){dodaj(q.c);r.ct+=q.ct;r.pi+=q.pi;r.rol+=q.rol;NAK.v=q.v}else koniec()}else{dodaj(m.ruch?m.ruch(NAK.t):m.p);if(r.lan=='A')r.lt=Math.max(r.lt,Math.min(3,c.mo*2.6));if(m.gest)dodajGest(r,m.gest,NAK.t,m.s);if(m.czas&&NAK.t>m.czas)koniec()}}
 else if(NAK.nies&&c.usm!=null)NIES.krok(r,c,dt);
 for(const m of NAK.dod)dodaj(m.p);return r}

// włącza i wyłącza sterowanie; c=null oddaje Kaję jej własnemu życiu. sama: bez kamery, więc mruga sama
function steruj(PT,c,sama=false){const t=PT.tw;if(!c){if(t.kam){t.kam=null;t.k=null;t.mr=1;PT.w=Math.abs(PT.th)<16?0:3;PT.zn=Math.sign(PT.th)||1;PT.th=cl(PT.th,-31,31);PT.sk=null;PT.sam=true;PT.prz=.8;PT.v=5;PT.id=''}return}
 if(!t.kam){t.kam={};t.q={...NEUTRAL};t.k=null;t.pi=t.rol=0;PT.id='';PT.sam=false;PT.prof=PT.wprof=false;PT.stro=null}
 t.kam.c=c;t.kam.sama=sama}

// Dłonie i ramiona Kai idą za Twoimi. 24 rysunki dłoni (dlonie.webp) to punkt wyjścia: Kaja bierze ten najbliższy Twojemu układowi palców
// i wygina go tak, żeby każdy staw trafił tam, gdzie jest Twój.
// Jednostki jak w portrecie; x jak w lustrze (Twoja prawa dłoń jest po prawej stronie ekranu). Strona S: 1 prawa, -1 lewa.
const DLON={wl:true,rece:false,r:{},tw:null,ra:{L:0,P:0,kat:0,baza:null,b:0},kadr:0,rekaw:null,
 get widac(){return Object.values(this.r).some(h=>h.jest)},
 // twarz na obrazie jest miarą: z niej wiadomo, gdzie dłoń jest względem głowy i jak jest duża
 twarz(l,w,h){const a=l[10],b=l[152];this.tw={x:(1-(a.x+b.x)/2)*w,y:(a.y+b.y)/2*h,H:Math.hypot((a.x-b.x)*w,(a.y-b.y)*h,(a.z-b.z)*w),sx:(1-b.x-(b.x-a.x)*-.25)*w,sy:(b.y+(b.y-a.y)*.25)*h}},
 wsp(x,y){const T=this.tw,u=(x-T.x)/T.H,v=(y-T.y)/T.H;return[u*140,(v>.62?.62+(v-.62)*.52:v)*140]},
 dlonie(w,W,H){const T=this.tw;if(!T)return;const zn=[];(w.landmarks||[]).forEach((l,i)=>{const e=w.handedness?.[i]?.[0];if(!e)return;const p=l.map(q=>[(1-q.x)*W,q.y*H,q.z*W]);zn.push({p,s:e.categoryName=='Right'?1:-1,c:e.score})});
  // dłoń, którą Kaja już śledzi, zostaje tą samą dłonią, nawet gdy program na chwilę pomyli prawą z lewą
  for(const z of zn){const m=this.wsp(z.p[9][0],z.p[9][1]);for(const s of[1,-1]){const h=this.r[s];if(h?.jest&&h.v>.5&&Math.hypot(h.m[0]-m[0],h.m[1]-m[1])<55){z.s=s;z.c+=1}}}
  zn.sort((a,b)=>b.c-a.c);const zaj={};
  for(const z of zn){if(zaj[z.s])z.s=-z.s;if(zaj[z.s])continue;zaj[z.s]=1;const h=this.r[z.s]??={v:0,jest:false,p:null},m=z.p.reduce((a,q)=>[a[0]+q[0]/21,a[1]+q[1]/21],[0,0]),M=this.wsp(...m),
    // bliższa kamerze dłoń jest na obrazie dużo większa; u Kai tylko trochę
    roz=Math.hypot(z.p[9][0]-z.p[0][0],z.p[9][1]-z.p[0][1],z.p[9][2]-z.p[0][2])/T.H,k=140/T.H*.9*Math.pow(.5/Math.max(.25,roz),.45);
   h.c=z.p.map(q=>[M[0]+(q[0]-m[0])*k,M[1]+(q[1]-m[1])*k,q[2]*k]);h.m=this.wsp(z.p[9][0],z.p[9][1]);if(!h.p||h.v<.05)h.p=h.c.map(q=>[...q]);h.jest=true;h.od=0;h.trz=0;
   // dłoń wychodząca za brzeg kadru chowa się od razu, a zgubiona w środku czeka
   h.brzeg=m[0]<W*.07||m[0]>W*.93||m[1]>H*.93||m[1]<H*.05}},
 // barki z sylwetki: wzruszenie, uniesienie jednego i przechył, liczone od Twojej zwykłej pozycji
 barki(w,W,H){const l=w.landmarks?.[0],T=this.tw,R=this.ra;if(l&&T)this.nadgarstki(l,W,H);if(!l||!T||Math.min(l[11].visibility??1,l[12].visibility??1)<.6){R.ok=false;return}
  const a=l[11],b=l[12],L=(a.y*H-T.sy)/T.H,P=(b.y*H-T.sy)/T.H;if(!R.baza)R.baza=[L,P];
  // zwykła pozycja powoli się dostraja, a w dół szybciej, bo barki same opadają
  R.baza=R.baza.map((v,i)=>{const n=i?P:L;return v+(n-v)*(n>v?.06:.006)});R.cL=cl((R.baza[0]-L-.02)*140,-3,26);R.cP=cl((R.baza[1]-P-.02)*140,-3,26);R.ok=true},
 // Gdy program zgubi dłoń (szybki ruch, dłoń przy twarzy), sylwetka zwykle dalej widzi nadgarstek. Dłoń zachowuje wtedy ostatni układ palców i jedzie za nadgarstkiem.
 nadgarstki(l,W,H){for(const[s,i]of[[-1,15],[1,16]]){const h=this.r[s],q=l[i];if(!h)continue;const ok=(q.visibility??1)>.5&&q.x>.02&&q.x<.98&&q.y>.02&&q.y<.97,n=ok?this.wsp((1-q.x)*W,q.y*H):null;
   if(h.jest&&h.od>.1&&n&&h.nd&&h.c){const d=[n[0]-h.nd[0],n[1]-h.nd[1]];if(Math.hypot(...d)<160){for(const c of h.c){c[0]+=d[0];c[1]+=d[1]}h.m=[h.m[0]+d[0],h.m[1]+d[1]];h.trz=.45}}h.nd=n}},
 krok(dt){const R=this.ra,on=this.wl?1:0;let n=0;for(const s of[1,-1]){const h=this.r[s];if(!h)continue;h.od=(h.od??0)+dt;h.trz=Math.max(0,(h.trz||0)-dt);if(!on||!this.rece||h.od>3||(h.od>(h.brzeg?.2:.75)&&!h.trz))h.jest=false;h.v=cl(h.v+(h.jest?dt*4.5:-dt*4));if(h.jest)n=1;
   if(h.p)for(let i=0;i<21;i++)for(let j=0;j<3;j++){const d=h.c[i][j]-h.p[i][j];h.p[i][j]+=d*(1-Math.exp(-dt*(9+Math.min(26,Math.abs(d)*1.1))))}}
  // gdy pokazujesz dłonie, kadr trochę się odsuwa, żeby się zmieściły
  this.kadr+=((on?n:0)-this.kadr)*(1-Math.exp(-dt*(n?3:1.4)));
  const unos=s=>{const h=this.r[s];return h?h.v*7:0};for(const[k,c,s]of[['L','cL',-1],['P','cP',1]]){const o=R['s'+k]??={x:0,v:0},cel=on*(R.ok?R[c]||0:unos(s));sprez(o,cel,110,14,dt);R[k]=o.x}},
 // --- rysunek ---
 // stawy na rysunkach, zaznaczone ręcznie: pole 400 x 550, sześć w rzędzie. Rzędy: wnętrze, wierzch, wnętrze, wierzch dłoni. Każda dłoń jest w układzie strony 1, druga to odbicie.
 RY:null,STAWY:"214,464 148,416 108,360 82,300 54,252 168,276 158,190 152,140 150,96 218,268 220,176 222,118 226,70 268,280 272,196 280,146 286,100 304,300 318,248 330,212 344,172;186,464 138,420 128,356 176,296 222,276 142,276 136,182 130,132 124,90 194,268 216,174 230,122 244,76 236,284 254,234 230,300 210,332 274,320 280,284 254,324 236,346;190,464 144,420 126,356 160,290 200,266 152,276 150,178 150,128 152,84 198,276 202,216 192,290 186,324 242,284 244,240 226,300 214,342 278,310 282,276 258,316 242,342;206,416 156,366 126,300 140,230 184,212 160,234 160,172 164,230 166,266 204,230 206,178 198,240 194,282 248,242 248,196 230,254 222,296 286,262 282,226 264,266 252,292;202,418 148,366 118,300 108,226 102,174 166,240 174,154 170,114 162,82 212,240 242,146 222,126 198,138 258,250 278,174 256,174 228,200 294,274 306,226 278,226 248,252;198,426 130,374 88,330 64,278 70,230 168,240 152,178 114,182 90,210 212,246 206,158 200,100 202,54 262,256 260,170 268,120 276,74 298,280 308,216 324,184 342,148;179,464 249,424 293,370 321,300 343,254 245,280 243,190 249,138 251,96 183,272 179,178 177,116 173,70 133,286 125,200 119,144 115,100 93,310 77,248 65,210 55,174;210,464 258,416 284,356 266,310 220,300 250,280 260,188 268,132 272,90 202,276 180,180 164,120 152,78 154,296 142,236 160,290 174,320 120,330 116,280 138,320 154,344;208,464 254,416 284,356 264,310 218,296 246,280 248,184 248,128 246,84 194,280 192,218 200,280 208,316 156,296 154,244 168,296 178,336 120,320 120,280 138,320 152,344;194,416 248,360 286,300 286,240 256,220 240,240 240,176 236,234 234,270 194,240 198,182 202,244 206,286 152,250 154,200 170,256 178,298 114,270 118,230 136,270 148,296;203,418 253,362 287,300 293,230 297,174 237,246 227,148 219,106 215,86 185,246 173,150 179,126 191,140 139,260 131,180 139,170 155,190 107,280 99,226 113,218 123,234;191,426 247,374 283,320 289,254 295,202 221,250 225,166 219,114 215,70 177,244 183,154 181,94 181,50 135,254 143,170 147,116 151,76 103,280 111,204 117,166 117,130;192,464 146,424 130,356 182,296 230,282 146,276 136,190 130,140 128,96 196,268 198,176 200,118 204,70 246,280 250,196 258,146 264,100 278,310 282,264 258,300 244,320;160,464 112,424 96,356 150,296 196,280 116,276 106,188 100,138 94,94 170,268 180,176 186,120 192,72 220,280 234,202 246,152 256,106 256,306 278,252 294,218 312,182;200,464 136,416 96,360 64,296 34,252 168,304 178,224 174,280 176,320 210,292 220,236 210,296 202,340 256,300 262,256 242,310 230,348 300,310 326,262 346,230 366,194;192,416 142,366 112,300 126,230 170,212 138,226 134,152 132,102 128,58 190,230 192,178 184,240 180,282 234,242 234,196 216,254 208,296 276,250 290,200 302,164 316,124;280,366 244,300 200,234 166,170 150,100 126,234 50,240 100,260 144,274 130,286 44,304 100,310 148,310 136,334 54,350 106,346 150,342 140,380 74,390 110,386 140,372;198,430 154,374 148,306 154,260 154,214 208,270 204,190 200,130 196,74 218,260 214,174 206,110 202,54 218,270 184,180 178,120 180,74 218,280 170,220 166,170 166,134;189,464 259,424 293,360 297,296 279,244 255,290 239,212 251,270 255,310 193,280 191,184 189,120 189,74 145,296 153,220 147,276 145,316 105,324 117,260 115,300 119,336;190,464 260,424 292,356 282,310 240,304 258,284 262,192 268,138 272,98 196,280 196,182 194,118 192,72 150,296 138,208 128,152 122,108 110,324 120,260 120,300 130,340;206,464 274,424 314,356 298,310 256,310 274,280 282,192 290,136 294,96 216,276 216,178 214,116 210,70 170,292 160,204 152,148 146,104 130,320 112,250 98,214 86,176;186,416 260,370 304,314 330,250 354,206 244,240 224,170 236,230 240,266 186,246 182,182 186,240 188,274 136,254 144,194 142,246 146,280 100,280 72,220 56,182 40,148;206,418 276,374 310,314 298,266 256,260 274,246 276,158 282,102 286,62 214,246 216,178 218,240 218,274 166,260 178,190 174,246 178,280 130,280 112,202 100,162 92,126;134,426 204,380 250,330 294,282 338,260 194,250 192,158 192,104 190,62 142,258 144,190 148,250 150,286 98,266 106,206 104,258 108,290 62,286 72,234 74,274 80,306",
 async obrazy(){const w=async n=>{const i=new Image();i.src=n;await i.decode();return i};const[d,r]=await Promise.all([w('dlonie.webp'),w('rekaw.webp')]);
  this.RY=this.STAWY.split(';').map((q,nr)=>{const p=q.split(' ').map(v=>v.split(',').map(Number)),Z=Math.hypot(p[9][0]-p[0][0],p[9][1]-p[0][1]),os=nr==16?[.99,.12]:nr==17?[.18,.98]:[0,1];
   // kości: [początek, koniec, palec]; ostatnia to przedramię
   const K=[];for(const j of[1,5,9,13,17])K.push([0,j]);for(const j of[1,5,9,13,17])for(let i=0;i<3;i++)K.push([j+i,j+i+1]);
   return{nr,p,Z:nr==17?190:nr==16?188:Z,os,K,kr:this.krzyz(p),
    // palec zgięty na rysunku: koniec bliżej nasady niż środek, kciuk na wnętrzu dłoni
    zg:[1,5,9,13,17].map(j=>j==1?(p[4][0]-p[5][0])*(p[17][0]-p[5][0])+(p[4][1]-p[5][1])*(p[17][1]-p[5][1])>-300&&nr!=16:Math.hypot(p[j+3][0]-p[j][0],p[j+3][1]-p[j][1])<Math.hypot(p[j+1][0]-p[j][0],p[j+1][1]-p[j][1])*1.15),w:null}});this.im=[d,r]},
 krzyz(p){return Math.sign((p[5][0]-p[0][0])*(p[17][1]-p[0][1])-(p[5][1]-p[0][1])*(p[17][0]-p[0][0]))},
 WAGI:[1,.5,.6,.8,1.2,.9,1,.9,1.6,.9,1,.9,1.6,.9,1,.9,1.6,.9,1,.9,1.6],
 // obrót i przesunięcie, które najlepiej kładą rysunek na Twojej dłoni (bez odbijania), oraz to, jak bardzo się różnią
 dopasuj(R,u,k){const W=this.WAGI;let sw=0,ax=0,ay=0,bx=0,by=0;for(let i=0;i<21;i++){const w=W[i];sw+=w;ax+=R.p[i][0]*w;ay+=R.p[i][1]*w;bx+=u[i][0]*w;by+=u[i][1]*w}ax/=sw;ay/=sw;bx/=sw;by/=sw;let c=0,s=0;
  for(let i=0;i<21;i++){const x=(R.p[i][0]-ax)*k,y=(R.p[i][1]-ay)*k,X=u[i][0]-bx,Y=u[i][1]-by,w=W[i];c+=w*(x*X+y*Y);s+=w*(x*Y-y*X)}const f=Math.atan2(s,c),C=Math.cos(f)*k,S=Math.sin(f)*k,na=q=>[(q[0]-ax)*C-(q[1]-ay)*S+bx,(q[0]-ax)*S+(q[1]-ay)*C+by];let e=0;
  for(let i=0;i<21;i++){const q=na(R.p[i]);e+=W[i]*((q[0]-u[i][0])**2+(q[1]-u[i][1])**2)}return{f,na,e:Math.sqrt(e/sw)/(R.Z*k)}},
 // wybór rysunku z przewagą dla bieżącego, żeby dłoń nie migała między dwoma podobnymi
 wybierz(h,u,Z,dt){const kr=(u[5][0]-u[0][0])*(u[17][1]-u[0][1])-(u[5][1]-u[0][1])*(u[17][0]-u[0][0]),b=Math.max(-1,Math.min(1,kr/(Z*Z*.35)));let n=-1,m=9;const E=[];for(const R of this.RY){let e=this.dopasuj(R,u,Z/R.Z).e;if(R.nr!=17&&R.nr!=16)e+=.3*Math.max(0,-b*R.kr)+(Math.abs(b)<.3?(.3-Math.abs(b))*.35:0);E.push(e);if(e<m){m=e;n=R.nr}}
  h.ry??=n;h.tz=(h.tz||0)+dt;if(n!=h.ry&&m<E[h.ry]*.86-.004){h.cz=(h.cz||0)+dt;if(h.cz>.05&&h.tz>.14){h.st=h.ry;h.ry=n;h.tz=0;h.cz=0}}else h.cz=0;h.bl=E[h.ry]},
 // gdzie mają trafić stawy rysunku: dłoń prawie tam, gdzie Twoja, a palce kość po kości obracają się za Twoimi, w granicach, w których rysunek jeszcze wygląda naturalnie
 cele(R,u,k){const{f,na}=this.dopasuj(R,u,k),P=R.p.map(na),o=P.map(q=>[...q]),kat=v=>Math.atan2(Math.sin(v),Math.cos(v));for(const i of[0,1,5,9,13,17])for(const j of[0,1]){const d=(u[i][j]-P[i][j])*.6,g=R.Z*k*.16;o[i][j]+=g*Math.tanh(d/g)}
  [1,5,9,13,17].forEach((j,n)=>{for(let i=0;i<3;i++){const a=P[j+i],b=P[j+i+1],A=u[j+i],B=u[j+i+1],ld=Math.hypot(b[0]-a[0],b[1]-a[1])||1,lu=Math.hypot(B[0]-A[0],B[1]-A[1]),ka=Math.atan2(b[1]-a[1],b[0]-a[0]),r=kat(Math.atan2(B[1]-A[1],B[0]-A[0])-ka),pew=cl(lu/(R.Z*k*.16)-.2)*cl(ld/(R.Z*k*.14)-.2)*(R.zg[n]?(n?.3:.15):.92),d=.75*Math.tanh(r*pew/.75)*(Math.abs(r)>2?.3:1),L=ld*(1+(cl(lu/ld,.72,1.18)-1)*(R.zg[n]?.4:.8));
    o[j+i+1]=[o[j+i][0]+Math.cos(ka+d)*L,o[j+i][1]+Math.sin(ka+d)*L]}});return o},
 NX:20,NY:28,
 // siatka rysunku: każdy węzeł trzyma się najbliższych kości
 wagi(R){const n=(this.NX+1)*(this.NY+1),K=R.K.length+1,w=new Float32Array(n*K),W=R.p[0],os=[W,[W[0]+R.os[0]*70,W[1]+R.os[1]*70]];R.ko=[...R.K.map(([a,b])=>[R.p[a],R.p[b]]),os].map(([a,b])=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return{a,l,x:(b[0]-a[0])/l,y:(b[1]-a[1])/l}});
  for(let i=0;i<n;i++){const x=i%(this.NX+1)*400/this.NX,y=(i/(this.NX+1)|0)*550/this.NY;let s=0;for(let j=0;j<K;j++){const b=R.ko[j],u=(x-b.a[0])*b.x+(y-b.a[1])*b.y,t=Math.max(0,Math.min(j==K-1?400:b.l,u)),d=(x-b.a[0]-b.x*t)**2+(y-b.a[1]-b.y*t)**2;s+=w[i*K+j]=1/(d+160)**2}for(let j=0;j<K;j++)w[i*K+j]/=s}R.w=w},
 // wierzchołki: x, y w jednostkach portretu, potem miejsce na arkuszu
 siatka(R,o,k,pr){if(!R.w)this.wagi(R);const K=R.ko.length,N=this.NX+1,M=this.NY+1,v=this.v1??=new Float32Array(N*M*4),T=R.ko.map((b,j)=>{const[a,c]=j<K-1?[o[R.K[j][0]],o[R.K[j][1]]]:[o[0],[o[0][0]+pr[0]*70*k,o[0][1]+pr[1]*70*k]],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1,x=(c[0]-a[0])/l,y=(c[1]-a[1])/l,L=b.l*k<4?k:l/b.l;
    // wzdłuż kości długość Twoja, w poprzek grubość z rysunku
    return[x*L*b.x+y*k*b.y,x*L*b.y-y*k*b.x,y*L*b.x-x*k*b.y,y*L*b.y+x*k*b.x,a[0],a[1],b.a[0],b.a[1]]});
  for(let i=0;i<N*M;i++){const X=i%N*400/this.NX,Y=(i/N|0)*550/this.NY;let x=0,y=0;for(let j=0;j<K;j++){const w=R.w[i*K+j];if(w<.002)continue;const t=T[j],dx=X-t[6],dy=Y-t[7];x+=w*(t[4]+dx*t[0]+dy*t[1]);y+=w*(t[5]+dx*t[2]+dy*t[3])}v[i*4]=x;v[i*4+1]=y;v[i*4+2]=(R.nr%6*400+Math.max(1,Math.min(399,X)))/2400;v[i*4+3]=((R.nr/6|0)*550+Math.max(1,Math.min(549,Y)))/2200}return v},
 // rękaw: pas od mankietu do łokcia pod kadrem, zgięty łagodnie jak ramię
 pas(h,W,k,pr,E,ci){const N=7,M=17,v=this.v2??=new Float32Array(N*M*4),A=[W[0]+pr[0]*34*k,W[1]+pr[1]*34*k],D=Math.hypot(E[0]-A[0],E[1]-A[1]),B=[A[0]+pr[0]*D*.4,A[1]+pr[1]*D*.4],q=.9*k,sy=Math.max(.8,D/(700*q));
  for(let i=0;i<M;i++){const a=i/(M-1),yt=40+a*780,s=(yt-88)*q*(yt>150?sy:1)+(yt>150?(1-sy)*62*q:0),t=s/D,T=Math.max(0,t),x=(1-T)**2*A[0]+2*T*(1-T)*B[0]+T*T*E[0],y=(1-T)**2*A[1]+2*T*(1-T)*B[1]+T*T*E[1];let dx=2*(1-T)*(B[0]-A[0])+2*T*(E[0]-B[0]),dy=2*(1-T)*(B[1]-A[1])+2*T*(E[1]-B[1]);const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const c=t<0?s:0,ga=1-prog(yt,90,330);
   for(let j=0;j<N;j++){const xt=20+j/(N-1)*440,p=(xt-247)*q,sk=(h.sk-.2)*p*ga,n=(i*N+j)*4;v[n]=x+dx*(c+sk)+dy*p+(ci?-4:0);v[n+1]=y+dy*(c+sk)-dx*p+(ci?7:0);v[n]=x+dx*(c+sk)+dy*p;v[n+2]=(xt+(ci?480:0))/960;v[n+3]=yt/820}}return v},
 gl(P){if(this.G)return this.G;const g=P.g,s=(t,x)=>{const o=g.createShader(t);g.shaderSource(o,x);g.compileShader(o);return o},p=g.createProgram();g.attachShader(p,s(g.VERTEX_SHADER,`#version 300 es
  in vec4 d;uniform vec4 M;out vec2 v;void main(){v=d.zw;gl_Position=vec4(d.x*M.x+M.z,d.y*M.y+M.w,0.,1.);}`));g.attachShader(p,s(g.FRAGMENT_SHADER,`#version 300 es
  precision highp float;in vec2 v;out vec4 o;uniform sampler2D t;uniform float al;void main(){vec4 c=texture(t,v);o=vec4(c.rgb*vec3(.94,.95,.98),c.a)*al;}`));g.linkProgram(p);
  const obr=(N,M)=>{const I=[];for(let y=0;y<M-1;y++)for(let x=0;x<N-1;x++){const a=y*N+x;I.push(a,a+1,a+N,a+1,a+N+1,a+N)}const va=g.createVertexArray(),vb=g.createBuffer(),ib=g.createBuffer();g.bindVertexArray(va);g.bindBuffer(g.ARRAY_BUFFER,vb);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ib);g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),g.STATIC_DRAW);const l=g.getAttribLocation(p,'d');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,4,g.FLOAT,false,0,0);g.bindVertexArray(null);return{va,vb,n:I.length}};
  return this.G={p,M:g.getUniformLocation(p,'M'),al:g.getUniformLocation(p,'al'),d:obr(this.NX+1,this.NY+1),r:obr(7,17),td:P.wgraj(this.im[0],1),tr:P.wgraj(this.im[1],1)}},
 rysuj(P,nx,ny){if(!this.im)return;const L=[-1,1].filter(s=>this.r[s]?.v>.01);if(!L.length)return;const g=P.g,G=this.gl(P),W=P.cv.width,H=P.cv.height,s=P.s;g.useProgram(G.p);
  const maluj=(o,t,v,al)=>{g.bindTexture(g.TEXTURE_2D,t);g.uniform1f(G.al,al);g.bindVertexArray(o.va);g.bindBuffer(g.ARRAY_BUFFER,o.vb);g.bufferData(g.ARRAY_BUFFER,v,g.DYNAMIC_DRAW);g.drawElements(g.TRIANGLES,o.n,g.UNSIGNED_SHORT,0)};
  for(const S of L){const h=this.r[S],dt=Math.min(.1,P.T-(h.T??P.T));h.T=P.T;
   // dłoń strony -1 liczy się w odbiciu, więc wystarczy jeden zestaw rysunków
   const u=h.p.map(q=>[q[0]*S,q[1]]),d3=(a,b)=>Math.hypot(h.p[a][0]-h.p[b][0],h.p[a][1]-h.p[b][1],h.p[a][2]-h.p[b][2]),Z=Math.max(34,d3(0,9),d3(0,5));this.wybierz(h,u,Z,dt);
   const R=this.RY[h.ry],k=Z/R.Z,c=this.cele(R,u,k),w=c[0],y0=ny-174+(1-h.v)**2*230;
   // przedramię: łokieć pod kadrem; nadgarstek zgina się, ale nie łamie
   const os=Math.atan2(c[0][1]-(c[5][1]+c[9][1]+c[13][1])/3,c[0][0]-(c[5][0]+c[9][0]+c[13][0])/3);let E=[lerp(165-nx*S*.5,w[0],.35),Math.max(205,w[1]+150)];const ke=Math.atan2(E[1]-w[1],E[0]-w[0]);let d=Math.atan2(Math.sin(os-ke),Math.cos(os-ke));const pr0=ke+cl(d,-.62,.62)*.8;h.pr=h.pr==null?pr0:h.pr+Math.atan2(Math.sin(pr0-h.pr),Math.cos(pr0-h.pr))*(1-Math.exp(-dt*16));const pr=[Math.cos(h.pr),Math.sin(h.pr)];
   // pochylenie mankietu na rysunku
   const sk=(R.nr>6&&R.nr<12)||R.nr==17?-.2:.2;h.sk=h.sk==null?sk:h.sk+(sk-h.sk)*(1-Math.exp(-dt*18));
   g.uniform4f(G.M,2*s*S/W,-2*s/H,(nx*s+P.X)/W*2-1,1-(y0*s+P.Y)/H*2);
   const al=cl(h.v*4),pas=this.pas(h,w,k,pr,E,1);maluj(G.r,G.tr,pas,.32*al);
   const t=h.st!=null?h.tz/.12:1;if(t<1){const Q=this.RY[h.st],q=Z/Q.Z;maluj(G.d,G.td,this.siatka(Q,this.cele(Q,u,q),q,pr),cl(2-2*t)*al)}else h.st=null;
   maluj(G.d,G.td,this.siatka(R,c,k,pr),(t<1?cl(2*t):1)*al);maluj(G.r,G.tr,this.pas(h,w,k,pr,E,0),al)}
  g.bindVertexArray(null);g.useProgram(P.p)}};

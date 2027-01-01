// Dłonie i ramiona Kai idą za Twoimi. Nie ma listy gestów: dłoń rysuje się z 21 punktów Twojej dłoni, więc pokaże każdy układ palców.
// Jednostki jak w portrecie; x jak w lustrze (Twoja prawa dłoń jest po prawej stronie ekranu). Strona S: 1 prawa, -1 lewa.
const PALCE=[[1,2,3,4],[5,6,7,8],[9,10,11,12],[13,14,15,16],[17,18,19,20]];
const DLON={wl:true,r:{},tw:null,ra:{L:0,P:0,kat:0,baza:null,b:0},kadr:0,rekaw:null,
 get widac(){return Object.values(this.r).some(h=>h.jest)},
 // twarz na obrazie jest miarą: z niej wiadomo, gdzie dłoń jest względem głowy i jak jest duża
 twarz(l,w,h){const a=l[10],b=l[152];this.tw={x:(1-(a.x+b.x)/2)*w,y:(a.y+b.y)/2*h,H:Math.hypot((a.x-b.x)*w,(a.y-b.y)*h,(a.z-b.z)*w),sx:(1-b.x-(b.x-a.x)*-.25)*w,sy:(b.y+(b.y-a.y)*.25)*h}},
 wsp(x,y){const T=this.tw,u=(x-T.x)/T.H,v=(y-T.y)/T.H;return[u*140,(v>.62?.62+(v-.62)*.52:v)*140]},
 dlonie(w,W,H){const T=this.tw;if(!T)return;const zn=[];(w.landmarks||[]).forEach((l,i)=>{const e=w.handedness?.[i]?.[0];if(!e||e.score<.6)return;const p=l.map(q=>[(1-q.x)*W,q.y*H,q.z*W]);zn.push({p,s:e.categoryName=='Right'?1:-1,c:e.score})});
  // dłoń, którą Kaja już śledzi, zostaje tą samą dłonią, nawet gdy program na chwilę pomyli prawą z lewą
  for(const z of zn){const m=this.wsp(z.p[9][0],z.p[9][1]);for(const s of[1,-1]){const h=this.r[s];if(h?.jest&&h.v>.5&&Math.hypot(h.m[0]-m[0],h.m[1]-m[1])<55){z.s=s;z.c+=1}}}
  zn.sort((a,b)=>b.c-a.c);const zaj={};
  for(const z of zn){if(zaj[z.s])z.s=-z.s;if(zaj[z.s])continue;zaj[z.s]=1;const h=this.r[z.s]??={v:0,jest:false,p:null},m=z.p.reduce((a,q)=>[a[0]+q[0]/21,a[1]+q[1]/21],[0,0]),M=this.wsp(...m),
    // bliższa kamerze dłoń jest na obrazie dużo większa; u Kai tylko trochę
    roz=Math.hypot(z.p[9][0]-z.p[0][0],z.p[9][1]-z.p[0][1],z.p[9][2]-z.p[0][2])/T.H,k=140/T.H*.9*Math.pow(.5/Math.max(.25,roz),.45);
   h.c=z.p.map(q=>[M[0]+(q[0]-m[0])*k,M[1]+(q[1]-m[1])*k,q[2]*k]);h.m=this.wsp(z.p[9][0],z.p[9][1]);if(!h.p||h.v<.05)h.p=h.c.map(q=>[...q]);h.jest=true;h.od=0}},
 // barki z sylwetki: wzruszenie, uniesienie jednego i przechył, liczone od Twojej zwykłej pozycji
 barki(w,W,H){const l=w.landmarks?.[0],T=this.tw,R=this.ra;if(!l||!T||Math.min(l[11].visibility??1,l[12].visibility??1)<.6){R.ok=false;return}
  const a=l[11],b=l[12],L=(a.y*H-T.sy)/T.H,P=(b.y*H-T.sy)/T.H;if(!R.baza)R.baza=[L,P];
  // zwykła pozycja powoli się dostraja, a w dół szybciej, bo barki same opadają
  R.baza=R.baza.map((v,i)=>{const n=i?P:L;return v+(n-v)*(n>v?.06:.006)});R.cL=cl((R.baza[0]-L-.02)*140,-3,26);R.cP=cl((R.baza[1]-P-.02)*140,-3,26);R.ok=true},
 krok(dt){const R=this.ra,on=this.wl?1:0;let n=0;for(const s of[1,-1]){const h=this.r[s];if(!h)continue;h.od=(h.od??0)+dt;if(h.od>.3||!on)h.jest=false;h.v=cl(h.v+(h.jest?dt*4.5:-dt*4));if(h.jest)n=1;
   if(h.p)for(let i=0;i<21;i++)for(let j=0;j<3;j++){const d=h.c[i][j]-h.p[i][j];h.p[i][j]+=d*(1-Math.exp(-dt*(9+Math.min(26,Math.abs(d)*1.1))))}}
  // gdy pokazujesz dłonie, kadr trochę się odsuwa, żeby się zmieściły
  this.kadr+=((on?n:0)-this.kadr)*(1-Math.exp(-dt*(n?3:1.4)));
  const unos=s=>{const h=this.r[s];return h?h.v*7:0};for(const[k,c,s]of[['L','cL',-1],['P','cP',1]]){const o=R['s'+k]??={x:0,v:0},cel=on*(R.ok?R[c]||0:unos(s));sprez(o,cel,110,14,dt);R[k]=o.x}},
 // --- rysunek ---
 rysuj(g,nx,ny){let jest=false;for(const s of[-1,1]){const h=this.r[s];if(!h||h.v<=.01)continue;jest=true;const o=(1-h.v)**2*230;this.jedna(g,h.p.map(q=>[nx+q[0],ny-174+q[1]+o,q[2]]),s)}return jest},
 jedna(g,p,S){const T='#0b0a0c',SK='#f8d4c0',CI='#dda994',od=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),mi=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)],
   d3=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),Z=Math.max(26,d3(p[0],p[9]),d3(p[0],p[5])),L=2.5;g.lineCap=g.lineJoin='round';
  // wnętrze czy wierzch dłoni
  const w=(p[5][0]-p[0][0])*(p[17][1]-p[0][1])-(p[5][1]-p[0][1])*(p[17][0]-p[0][0]),wnetrze=w*S>0;
  this.ramie(g,p,S,Z,mi);
  const gr=Z*.088,pz=(p[0][2]+p[5][2]+p[17][2])/3,F=PALCE.map((I,i)=>{const q=I.map(j=>p[j]),z=(q[1][2]+q[2][2]+q[3][2])/3-pz,sk=(q[3][0]-q[1][0])*(q[1][0]-q[0][0])+(q[3][1]-q[1][1])*(q[1][1]-q[0][1]);return{q,i,z,r:gr*[1.12,1,1.04,.98,.85][i],zg:sk<0&&i>0,start:sk<0&&i?.02:i?.38:.45}});
  const linia=(q,t0)=>{const a=mi(q[0],q[1],t0);g.beginPath();g.moveTo(a[0],a[1]);for(let k=1;k<3;k++){const b=q[k],n=q[k+1],c=k<2?mi(b,n,.5):n;if(k<2){const e=mi(q[0],q[1],lerp(t0,1,.72)),f=mi(b,n,.28);g.lineTo(e[0],e[1]);g.quadraticCurveTo(b[0],b[1],f[0],f[1])}else{const e=mi(q[1],b,.72),f=mi(b,n,.28);g.lineTo(e[0],e[1]);g.quadraticCurveTo(b[0],b[1],f[0],f[1]);g.lineTo(n[0],n[1])}}};
  // palec zwęża się ku końcowi: kilka kół i trapezów w jednym kształcie
  const ksz=(q,r,t0)=>{const a=mi(q[0],q[1],t0),P=[a,q[1],q[2],q[3]],R=[1,.98,.9,.8].map(v=>v*r);g.beginPath();for(let k=0;k<3;k++){const A=P[k],B=P[k+1],u=Math.atan2(B[1]-A[1],B[0]-A[0]),D=od(A,B),b=D>1?Math.acos(cl((R[k]-R[k+1])/D,-1,1)):Math.PI/2;
     g.moveTo(A[0]+Math.cos(u+b)*R[k],A[1]+Math.sin(u+b)*R[k]);g.arc(A[0],A[1],R[k],u+b,u-b+2*Math.PI);g.arc(B[0],B[1],R[k+1],u-b,u+b);g.closePath()}};
  const palec=f=>{const{q,r}=f;
    // obrys bez kreski u nasady: palec wyrasta z dłoni
    g.fillStyle=T;ksz(q,r+L,f.start);g.fill();
    g.fillStyle=CI;ksz(q,r,f.start);g.fill();g.save();ksz(q,r,f.start);g.clip();g.fillStyle=SK;const d=r*.3;ksz(q.map(v=>[v[0]-d,v[1]-d*.7,v[2]]),r*.98,f.start);g.fill();g.restore();if(!f.zg)nasada(f);
    // zgięcia i paznokieć
    const n=k=>{const a=q[k-1],b=q[Math.min(3,k+1)],e=od(a,b)||1;return[(b[1]-a[1])/e,-(b[0]-a[0])/e]};g.strokeStyle='rgba(112,58,48,.6)';g.lineWidth=1.1;
    for(const k of f.i?[1,2]:[2]){const[x,y]=n(k),c=q[k],m=r*.5,u=Math.atan2(y,x);if(od(q[k-1],q[k])<r*.8)continue;g.beginPath();g.moveTo(c[0]-x*m,c[1]-y*m);g.quadraticCurveTo(c[0]+Math.cos(u+1.57)*r*.16,c[1]+Math.sin(u+1.57)*r*.16,c[0]+x*m*.55,c[1]+y*m*.55);g.stroke()}
    if(f.i?wnetrze==f.zg:!wnetrze){const a=q[2],b=q[3],D=od(a,b);if(D>r*.55){const u=Math.atan2(b[1]-a[1],b[0]-a[0]),c=mi(a,b,1.02);g.save();g.translate(c[0],c[1]);g.rotate(u);g.fillStyle='#fbdccf';g.strokeStyle='rgba(112,58,48,.6)';g.lineWidth=1.1;g.beginPath();g.ellipse(0,0,r*.5*Math.min(1,D/(r*1.6)),r*.44,0,0,7);g.fill();g.stroke();g.restore()}}};
  // skóra przy nasadzie przykrywa kreskę dłoni
  const nasada=f=>{const a=mi(f.q[0],f.q[1],-.12),b=mi(f.q[0],f.q[1],f.start+.16);g.strokeStyle=SK;g.lineWidth=f.r*1.7;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineCap='round';g.stroke()};
  // dłoń: zaokrąglona bryła rozpięta na nadgarstku i nasadach palców
  const sz=Z*.135,ox=p[9][0]-p[0][0],oy=p[9][1]-p[0][1],ol=Math.hypot(ox,oy)||1,px=-oy/ol*sz,py=ox/ol*sz,PK=[[p[0][0]+px,p[0][1]+py],[p[0][0]-px,p[0][1]-py],mi(p[1],p[2],.2),mi(p[2],p[5],.25),p[5],p[9],p[13],p[17],...[1,2,3,4].map(i=>mi(F[i].q[0],F[i].q[1],.22))],
   ot=(a=>{a=a.map(v=>[v[0],v[1]]).sort((u,v)=>u[0]-v[0]||u[1]-v[1]);const x=(o,u,v)=>(u[0]-o[0])*(v[1]-o[1])-(u[1]-o[1])*(v[0]-o[0]),pol=b=>{const r=[];for(const q of b){while(r.length>1&&x(r[r.length-2],r[r.length-1],q)<=0)r.pop();r.push(q)}r.pop();return r};return[...pol(a),...pol([...a].reverse())]})(PK),
   // rogi są zaokrąglone, każdy odcinek kończy się krótko przed wierzchołkiem
   bryla=(d=0,e=0)=>{g.beginPath();const n=ot.length,t=.3;for(let i=0;i<n;i++){const a=ot[(i+n-1)%n],v=ot[i],b=ot[(i+1)%n],x=lerp(v[0],a[0],t)+d,y=lerp(v[1],a[1],t)+e;i?g.lineTo(x,y):g.moveTo(x,y);g.quadraticCurveTo(v[0]+d,v[1]+e,lerp(v[0],b[0],t)+d,lerp(v[1],b[1],t)+e)}g.closePath()},br=gr*.9;
  const dal=F.filter(f=>f.z>gr*.9||(!wnetrze&&f.zg)).sort((a,b)=>b.z-a.z),bl=F.filter(f=>!dal.includes(f)).sort((a,b)=>b.z-a.z);
  for(const f of dal)palec(f);
  g.fillStyle=g.strokeStyle=T;g.lineWidth=2*(br+L);bryla();g.fill();g.stroke();g.fillStyle=g.strokeStyle=CI;g.lineWidth=2*br;bryla();g.fill();g.stroke();
  g.save();g.beginPath();g.lineWidth=2*br;g.fillStyle=g.strokeStyle=SK;g.lineWidth=2*br*.72;bryla(-br*.25,-br*.2);g.fill();g.stroke();g.restore();
  for(const f of F)if(!f.zg)nasada(f);
  // dłoń przechodzi w nadgarstek bez kreski
  {const k=ox/ol,m=oy/ol;g.lineCap='butt';g.strokeStyle=SK;g.lineWidth=Z*.44;g.beginPath();g.moveTo(p[0][0]-k*Z*.13,p[0][1]-m*Z*.13);g.lineTo(p[0][0]-k*Z*.02,p[0][1]-m*Z*.02);g.stroke();g.strokeStyle=SK;g.lineWidth=Z*.42;g.beginPath();g.moveTo(p[0][0]-k*Z*.03,p[0][1]-m*Z*.03);g.lineTo(p[0][0]+k*Z*.1,p[0][1]+m*Z*.1);g.stroke();g.lineCap='round'}
  if(wnetrze){// linie wnętrza dłoni
   g.strokeStyle='rgba(112,58,48,.5)';g.lineWidth=1.3;const A=mi(p[5],p[0],.22),B=mi(p[17],p[0],.25),C=mi(p[9],p[0],.42),D=mi(p[1],p[0],.1),E=mi(p[5],p[0],.3),G=mi(p[9],p[0],.62);g.beginPath();g.moveTo(B[0],B[1]);g.quadraticCurveTo(C[0],C[1],A[0],A[1]);g.moveTo(E[0],E[1]);g.quadraticCurveTo(G[0],G[1],lerp(D[0],p[9][0],.18),lerp(D[1],p[9][1],.18));g.stroke()}
  else{g.strokeStyle='rgba(112,58,48,.45)';g.lineWidth=1.2;for(const i of[1,2,3,4]){const a=mi(F[i].q[0],p[0],.02),u=Math.atan2(oy,ox);g.beginPath();g.arc(a[0],a[1],gr*.55,u-1,u+1);g.stroke()}}
  for(const f of bl)palec(f)},
 // przedramię w rękawie: prawdziwy rysunek rękawa z płaszcza, naciągnięty od łokcia pod kadrem do nadgarstka
 ramie(g,p,S,Z,mi){const T='#0b0a0c',SK='#f8d4c0',W=p[0],kx=W[0]-p[9][0],ky=W[1]-p[9][1],kl=Math.hypot(kx,ky)||1;
  let ex=lerp(S*165,W[0],.35),ey=Math.max(120,W[1]+150);{const a=Math.atan2(ey-W[1],ex-W[0]);/* nadgarstek zgina się, ale nie łamie */let d=Math.atan2(ky,kx)-a;d=Math.atan2(Math.sin(d),Math.cos(d));const b=a+cl(d,-.5,.5)*.45,D=Math.hypot(ex-W[0],ey-W[1]);ex=W[0]+Math.cos(b)*D;ey=W[1]+Math.sin(b)*D}
  const u=Math.atan2(ey-W[1],ex-W[0]),c=Math.cos(u),s=Math.sin(u),od=Z*.3,A=[W[0]+c*od,W[1]+s*od],D=Math.hypot(ex-A[0],ey-A[1]),w0=Z*.4,w1=Z*.62;
  // skóra nadgarstka
  g.strokeStyle=T;g.lineCap='butt';g.lineWidth=Z*.44+4.2;const N=()=>{g.beginPath();g.moveTo(W[0]-kx/kl*-Z*.02,W[1]-ky/kl*-Z*.02);g.quadraticCurveTo(W[0]+kx/kl*Z*.14,W[1]+ky/kl*Z*.14,A[0]+c*Z*.12,A[1]+s*Z*.12);g.stroke()};N();g.strokeStyle=SK;g.lineWidth=Z*.44;N();g.lineCap='round';
  g.save();g.translate(A[0],A[1]);g.rotate(u-Math.PI/2);if(S<0)g.scale(-1,1);// oś rękawa w dół
  const brzeg=()=>{g.beginPath();g.moveTo(-w0,0);g.bezierCurveTo(-w0*1.12,D*.2,-w1*.96,D*.35,-w1,D);g.lineTo(w1,D);g.bezierCurveTo(w1*1.05,D*.5,w0*1.3,D*.25,w0,0);g.closePath()};
  brzeg();g.fillStyle='#5c5e50';g.fill();g.save();brzeg();g.clip();
  // wycinek rękawa na rysunku: oś od (826,352) do (900,880), szerokość 92 do 190
  {const im=DT.d_przod,k=im.width/1060,ax=Math.atan2(528,74)-Math.PI/2,sx=w1*2/178,sy=D/533;g.scale(Math.max(sx,w0*2/88),sy);g.rotate(-ax);g.drawImage(im,700*k,340*k,360*k,540*k,700-826,340-352,360,540)}
  g.restore();
  g.fillStyle='rgba(11,10,12,.28)';g.save();brzeg();g.clip();g.beginPath();g.moveTo(w0*.5,0);g.quadraticCurveTo(w0*.85,D*.4,w1*.55,D);g.lineTo(w1*1.3,D);g.lineTo(w0*1.5,0);g.fill();g.restore();
  g.strokeStyle=T;g.lineWidth=3;brzeg();g.stroke();
  // mankiet
  const h=Z*.2;g.fillStyle='#6a6c5c';g.beginPath();g.moveTo(-w0*1.06,0);g.quadraticCurveTo(0,Z*.11,w0*1.06,0);g.lineTo(w0*1.12,h);g.quadraticCurveTo(0,h+Z*.12,-w0*1.12,h);g.closePath();g.fill();g.stroke();g.strokeStyle='rgba(11,10,12,.5)';g.lineWidth=1.3;g.beginPath();g.moveTo(-w0*1.08,h*.72);g.quadraticCurveTo(0,h*.72+Z*.115,w0*1.08,h*.72);g.stroke();
  g.restore()}};

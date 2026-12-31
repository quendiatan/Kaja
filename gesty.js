// Nieśmiałe gesty: krótkie ruchy, które Kaja dokłada od siebie, gdy Ty się uśmiechasz albo mówisz. Wzrok ucieka, głowa się chowa, a potem wraca.
// Klatki: [czas, {co dodać}]. ct obrót, pi góra (minus: dół), rol przechył, look i gy spojrzenie, o ile powieki się przymykają (0..1), mc kąciki ust, mp zaciśnięte usta, ru rumieniec, by i bi brwi. s: strona, losowana za każdym razem.
// Oczy ruszają pierwsze, głowa za nimi, i tak samo wracają.
const GESTY={
 siebie:{n:'Uśmiech w dół',k:s=>[[0,{}],[.22,{gy:.6,o:.35,look:s*.12}],[.55,{gy:.75,o:.45,look:s*.15,pi:-11,rol:s*.06,mc:.16,ru:.45,ct:s*3}],[1.35,{gy:.7,o:.4,look:s*.2,pi:-12,rol:s*.07,mc:.18,ru:.55,ct:s*4}],[1.7,{gy:0,o:.1,look:-s*.1,pi:-8,rol:s*.05,mc:.12,ru:.5,ct:s*3}],[2.3,{ru:.25}],[2.9,{}]]},
 ucieka:{n:'Wzrok ucieka w górę',k:s=>[[0,{}],[.2,{look:s*.55,gy:-.45}],[.5,{look:s*.75,gy:-.6,ct:s*7,pi:4,by:.12}],[1.1,{look:s*.65,gy:-.5,ct:s*8,pi:4,by:.1,mc:.05}],[1.35,{look:s*.1,gy:0,ct:s*6,pi:2}],[1.9,{}]]},
 przechyl:{n:'Przechyla głowę',k:s=>[[0,{}],[.5,{rol:s*.11,ct:-s*4,pi:-3,mc:.1,mp:.25,o:.12,ru:.2}],[1.8,{rol:s*.125,ct:-s*5,pi:-3,mc:.12,mp:.3,o:.15,ru:.3}],[2.5,{}]]},
 zamyka:{n:'Zamyka oczy w uśmiechu',k:s=>[[0,{}],[.14,{o:1,pi:-3}],[.45,{o:1,pi:-7,rol:s*.05,mc:.12,by:.12,ru:.3}],[.95,{o:1,pi:-6,rol:s*.06,mc:.12,by:.12,ru:.35}],[1.15,{o:.2,pi:-4,rol:s*.04,gy:.25,mc:.08,ru:.3}],[1.8,{}]]},
 zagryza:{n:'Chowa uśmiech',k:s=>[[0,{}],[.25,{mp:.8,look:-s*.3,gy:.2,o:.1}],[.5,{mp:.95,look:-s*.45,gy:.3,o:.2,pi:-4,ct:-s*3,mc:.1,bi:-.2,ru:.3}],[1.2,{mp:.9,look:-s*.4,gy:.25,o:.2,pi:-4,ct:-s*3,mc:.14,bi:-.2,ru:.35}],[1.5,{mp:.3,mc:.1,ru:.3}],[2.1,{}]]},
 zerka:{n:'Zerka spod grzywki',k:s=>[[0,{}],[.2,{look:s*.45,gy:.55,o:.3}],[.5,{look:s*.5,gy:.6,o:.35,pi:-10,rol:s*.05,ct:s*6,ru:.3}],[.95,{look:s*.45,gy:.6,o:.35,pi:-11,rol:s*.06,ct:s*7,ru:.4}],[1.15,{look:-s*.25,gy:-.5,o:0,pi:-11,rol:s*.06,ct:s*6,ru:.45,bi:-.2,mc:.08}],[1.9,{look:-s*.22,gy:-.45,o:0,pi:-10,rol:s*.05,ct:s*5,ru:.45,bi:-.2,mc:.1}],[2.6,{}]]}};
for(const g of Object.values(GESTY))g.czas=g.k(1).at(-1)[0];
const gladko=x=>x*x*(3-2*x);
function gest(k,t,s){const K=GESTY[k].k(s);let i=0;while(i<K.length-2&&t>=K[i+1][0])i++;const[a,A]=K[i],[b,B]=K[i+1],u=gladko(cl((t-a)/(b-a))),r={};for(const n of new Set([...Object.keys(A),...Object.keys(B)]))r[n]=lerp(A[n]||0,B[n]||0,u);return r}
// dokłada gest do miny; m to siła
function dodajGest(r,k,t,s,m=1){const G=gest(k,t,s);for(const n in G){const v=G[n]*m;
 if(n=='o')for(const e of'LR')r['o'+e]*=1-Math.min(1,G.o>.95?1:v);
 else if(n=='look')for(const e of'LR')r['look'+e]=cl(r['look'+e]+v,-1.1,1.1);
 else if(n=='mc'||n=='by'||n=='bi')for(const e of'LR')r[n+e]=n=='mc'?Math.min(Math.max(1,r.mcL,r.mcR),r[n+e]+v):r[n+e]+v;
 else if(n=='mp'){r.mp=Math.max(r.mp,v);r.lt=(r.lt||0)*(1-v);r.mo*=1-v}
 else r[n]=(r[n]||0)+v}
 r.gy=cl(r.gy,-1.7,.9)}
// Sam wybiera chwilę i gest. Nigdy dwa razy z rzędu ten sam, za każdym razem inna strona, siła i tempo.
const los=(a,b)=>a+Math.random()*(b-a);
class Niesmialosc{constructor(){this.g=null;this.ost='';this.cz=1;this.byl=false;this.plan=0;this.w={k:0,ru:0}}
 krok(r,c,dt){const u=c.usm||0,on=u>(this.byl?.25:.45),mowa=c.mowa||0;this.cz-=dt;
  // każdy uśmiech wychodzi trochę inaczej: raz wyżej jeden kącik, raz drugi, raz mocniejszy rumieniec
  if(on&&!this.byl){this.w={k:los(-.09,.09),ru:los(-.1,.25)};if(this.cz<.6)this.cz=Math.random()<.75?los(.15,.7):los(2.5,4)}
  if(!on&&this.byl&&Math.random()<.35)this.cz=Math.min(this.cz,.1);
  this.byl=on;const W=Math.min(1,u);if(!(r.lt>.05)){r.mcL+=this.w.k*W;r.mcR-=this.w.k*W}r.ru=Math.max(0,r.ru+this.w.ru*W);
  // gdy odwracasz się, uciekasz wzrokiem albo zamykasz oczy, Kaja nic nie dokłada
  const zajete=Math.abs(c.lookL)>.5||c.gy>.45||c.gy<-.8||Math.abs(c.pi)>11||Math.abs(c.ct)>32||c.oL<.2||c.oR<.2;
  if(!this.g&&this.cz<=0){if(zajete)this.cz=.6;else if(on||mowa>.4){const L=(!on?['ucieka','ucieka','przechyl']:mowa>.4?['ucieka','siebie','zerka','przechyl']:c.moc>.5?['siebie','zamyka','zerka','ucieka']:['przechyl','zagryza','zerka','siebie','ucieka']).filter(k=>k!=this.ost),k=L[Math.random()*L.length|0];
    this.ost=k;this.g={k,t:0,s:Math.random()<.5?-1:1,m:los(.7,1.1),v:los(.85,1.2)}}}
  if(this.g){const g=this.g;g.t+=dt*g.v;if(g.t>=GESTY[g.k].czas){this.g=null;this.cz=on?los(4,8):los(8,15)}else dodajGest(r,g.k,g.t,g.s,g.m)}}}
const NIES=new Niesmialosc();

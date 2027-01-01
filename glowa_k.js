// Głowa w trybie kamery. Rysunki co 2,5 stopnia (k00..k36), a dla uniesionej głowy (Gemini) 9 wysokości co 5 stopni.
// Między sąsiednimi rysunkami nie ma przeskoku: przejscia.txt mówi, o ile przesuwa się każdy fragment głowy, więc oba rysunki
// są dociągane do tego samego miejsca i dopiero wtedy jeden przechodzi w drugi. Do gry i do „próby ruchu” to nie należy.
// Rysunki uniesionej głowy leżą razem w glowa_gora.txt i czekają w pamięci spakowane; rozpakowane są tylko te, które są akurat blisko.
const GP={},GO=new Map(),GU=[0,1/6,1/3,.5,2/3,5/6,1,4/3,5/3,2],PF={};
const nazG=(i,j,lew)=>'u'+j+(lew&&i<2?'m':'k')+String(i*5).padStart(2,'0'),nazK=(i,lew)=>lew&&i<4?'m'+i:'k'+String(i).padStart(2,'0'),nazP=(i,j,lew)=>'p'+j+(lew&&i<2?'m':'k')+String(i*5).padStart(2,'0');
function dajG(n){let o=GO.get(n);if(o){GO.delete(n);GO.set(n,o);return o.b}if(!GP[n])return null;o={b:null};GO.set(n,o);createImageBitmap(GP[n],{premultiplyAlpha:'premultiply'}).then(b=>{o.b=b;if(GO.get(n)!==o)b.close()});if(GO.size>110){const[a,x]=GO.entries().next().value;GO.delete(a);x.b&&x.b.close()}return null}
async function wczytajPrzejscia(){const[n,d]=(await(await fetch('przejscia.txt')).text()).split('\n'),z=Uint8Array.from(atob(d),c=>c.charCodeAt(0)),r=new Int8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()),w=75,h=69,m=w*h;
 n.split(' ').forEach((k,q)=>{const f=new Int8Array(m*2);for(let c=0;c<2;c++)for(let y=0;y<h;y++){let v=0;for(let x=0;x<w;x++){v=(v+r[(q*2+c)*m+y*w+x])<<24>>24;f[(y*w+x)*2+c]=v}}PF[k]=f})}
// składa głowę dla dowolnego obrotu a i uniesienia u
const PLY={ost:null,gw:0,gt:0,sr:0,sk:1,
 start(){const c=this.c=document.createElement('canvas'),g=this.g=c.getContext('webgl2',{premultipliedAlpha:true,alpha:true,antialias:false});if(!g)return false;c.addEventListener('webglcontextlost',()=>{this.c=null});this.t=new Map();
  const s=(t,x)=>{const o=g.createShader(t);g.shaderSource(o,x);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));return o},p=g.createProgram();
  g.attachShader(p,s(g.VERTEX_SHADER,`#version 300 es
  in vec2 q;out vec2 v;void main(){v=vec2(q.x,1.-q.y);gl_Position=vec4(q*2.-1.,0.,1.);}`));
  g.attachShader(p,s(g.FRAGMENT_SHADER,`#version 300 es
  precision highp float;in vec2 v;out vec4 o;uniform sampler2D A,B,C,D,FA,FC,P,Q;uniform vec4 t;uniform float dol,gw;
  vec2 f(sampler2D s,vec2 p){return texture(s,p).xy*31.75/vec2(600.,552.);}
  float w(float x){return smoothstep(.3,.7,x);}
  vec2 k(vec2 p){return dol>.5?vec2(p.x,(24.+p.y*552.)/672.):p;}
  void main(){vec4 a=vec4(0.),b=a;vec2 h=mix(f(P,v),f(Q,v),t.w);float W=dol>.5?gw:w(t.y);
   if(W<1.){vec2 p=v-t.y*h,F=f(FA,p);a=mix(texture(A,k(p-t.x*F)),texture(B,k(p+(1.-t.x)*F)),w(t.x));}
   if(W>0.){vec2 p=v+(1.-t.y)*h,F=f(FC,p);b=mix(texture(C,p-t.z*F),texture(D,p+(1.-t.z)*F),w(t.z));}
   o=mix(a,b,W);}`));
  g.linkProgram(p);g.useProgram(p);this.u=n=>g.getUniformLocation(p,n);['A','B','C','D','FA','FC','P','Q'].forEach((n,i)=>g.uniform1i(this.u(n),i));this.ut=this.u('t');this.ud=this.u('dol');this.ug=this.u('gw');
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),g.STATIC_DRAW);const l=g.getAttribLocation(p,'q');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);g.pixelStorei(g.UNPACK_ALIGNMENT,1);return true},
 // obraz albo pole przejścia jako tekstura; w pamięci karty zostaje 90 ostatnich
 tex(i,n,im){const g=this.g;g.activeTexture(g.TEXTURE0+i);let x=this.t.get(n);if(x){this.t.delete(n);this.t.set(n,x);g.bindTexture(g.TEXTURE_2D,x);return}x=g.createTexture();this.t.set(n,x);g.bindTexture(g.TEXTURE_2D,x);const f=im instanceof Int8Array;
  if(f)g.texImage2D(g.TEXTURE_2D,0,g.RG8_SNORM,75,69,0,g.RG,g.BYTE,im);else{g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!(im instanceof ImageBitmap));g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,im);g.generateMipmap(g.TEXTURE_2D)}
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,f?g.LINEAR:g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
  if(this.t.size>90){const[a,y]=this.t.entries().next().value;this.t.delete(a);g.deleteTexture(y)}},
 // które rysunki są potrzebne; null, gdy któryś się jeszcze rozpakowuje
 plan(a,u,lew){const i5=Math.min(17,Math.floor(a/5)),t5=a/5-i5;let j=0;while(j<8&&GU[j+1]<=u)j++;const s=u>0?cl((u-GU[j])/(GU[j+1]-GU[j])):0,R={lew,s,t5,j},G=[];
  if(!j){const i=Math.min(35,Math.floor(a/2.5));R.ta=a/2.5-i;R.lo=[nazK(i,lew),nazK(i+1,lew),nazK(i,lew)];R.dol=1}else{R.ta=t5;R.lo=[nazG(i5,j,lew),nazG(i5+1,j,lew),nazG(i5,j,lew)];G.push(...R.lo.slice(0,2))}
  // z góry rozpakowuje też sąsiadów, dopiero potem sprawdza, czy to, co potrzebne, już jest
  const hi=[nazG(i5,j+1,lew),nazG(i5+1,j+1,lew),nazG(i5,j+1,lew)];R.hi=hi;R.p=[nazP(i5,j,lew),nazP(i5+1,j,lew)];R.g=s>0||(!j&&this.gw>0);if(R.g)G.push(hi[0],hi[1]);
  // cały słupek wysokości dla obecnego obrotu czeka gotowy, także gdy głowa jest w dole: nagłe uniesienie nie może czekać na rozpakowanie
  {let n=0;for(const x of[0,1,-1,2])for(let y=1;y<10;y++)if(i5+x>=0&&i5+x<19){const m=nazG(i5+x,y,lew);if(GO.has(m)){if(x>=0&&x<2)dajG(m)}else if(n<3){n++;dajG(m)}}}
  if(u>0||this.blisko)for(const[x,y]of[[-1,0],[2,0],[0,1],[1,1],[0,2],[1,2],[0,-1],[1,-1]])if(j+y>0&&j+y<10&&i5+x>=0&&i5+x<19)dajG(nazG(i5+x,j+y,lew));
  // druga strona głowy przy patrzeniu na wprost i druga strona przeskoku na profil też czekają gotowe
  if(u>0||this.blisko)for(const y of[0,1])if(j+y)for(const i of a<8?[0,1]:a>32&&a<45?[14,15]:a>=70&&a<76?[8,9]:[])dajG(nazG(i,j+y,a<8?!lew:lew));
  let ok=true;for(const n of G)if(!dajG(n))ok=false;if(!ok&&!j){R.g=false;this.gw=0;ok=true}return ok?R:null},
 // zwraca {c,a,u,w}: płótno 600 x 552, kąt i uniesienie, które naprawdę widać, i ile w nim rysunku uniesionej głowy
 rysuj(a,u,lew,w,h){if(!this.c&&!this.start())return null;// po chwili bez gotowego rysunku głowa dogania cel szybko, ale bez skoku
  if(this.spoz&&this.ost&&lew==this.ost.lew){const d=u-this.ost.u;if(Math.abs(d)>.3)u=this.ost.u+Math.sign(d)*.3;else this.spoz=false}
  let R=this.plan(a,u,lew),z={a,u,lew};
  // gdy brakuje rysunku, pokazuje najbliższą gotową wysokość, zamiast stać w miejscu
  if(!R&&this.ost&&lew==this.ost.lew)for(let i=5;i>=0&&!R;i--){const v=lerp(this.ost.u,u,i/6);R=this.plan(a,v,lew);if(R){z={a,u:v,lew};this.spoz=true}}
  if(!R&&this.ost){this.spoz=true;z=this.ost;R=this.plan(z.a,z.u,z.lew)}if(!R){z={a,u:0,lew};R=this.plan(a,0,lew)}this.ost=z;
  const g=this.g,c=this.c;if(c.width!=w||c.height!=h){c.width=w;c.height=h}g.viewport(0,0,w,h);const ob=(i,n)=>this.tex(i,n,KL[n]||dajG(n)),po=(i,n)=>this.tex(i,'~'+n,PF[n]||PF0);
  // jeden rysunek na klatkę trafia na kartę graficzną z wyprzedzeniem
  {const i=Math.min(17,Math.floor(z.a/5));for(const y of[1,2,3,4,5,6,7,8,9]){let n=nazG(i,y,lew);if(this.t.has(n))n=nazG(i+1,y,lew);if(!this.t.has(n)&&GO.get(n)?.b){this.tex(7,n,GO.get(n).b);break}}}
  ob(0,R.lo[0]);ob(1,R.lo[1]);po(4,R.lo[2]);if(R.g){ob(2,R.hi[0]);ob(3,R.hi[1]);po(5,R.hi[2])}else for(const i of[2,3,5])po(i,R.lo[2]);po(6,R.p[0]);po(7,R.p[1]);
  g.uniform4f(this.ut,R.ta,R.s,R.t5,R.t5);g.uniform1f(this.ud,R.j?0:1);const gw=R.g?this.gw:0;g.uniform1f(this.ug,gw);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.drawArrays(g.TRIANGLE_STRIP,0,4);return{c,a:z.a,u:z.u,lew:z.lew,w:R.j?1:gw}},
 // Pierwszy rysunek uniesionej głowy ma własny nos. Zamiana jest krótka i ma zapas, żeby przy głowie prawie prosto nie było widać dwóch nosów naraz.
 krok(u,dt){if(u>.115)this.gt=1;else if(u<.05)this.gt=0;this.gw=cl(this.gw+(this.gt?dt:-dt)/.09)}},PF0=new Int8Array(75*69*2);
// Położenie rysów na uniesionej głowie, zmierzone na rysunkach: [bliższe oko x,y zewn.,y wewn.], [dalsze oko x,y,szer.], [usta lewy x, prawy x, środek x, y kącików, y środka]
const GK=[0,7.5,32.5,45,60,90],GB=[[[-58,231,236],[-33,222,233],[40,220,232],[62,221,235],[94,223,241],[115,244,262]],[[-61,209,210],[-48,198,200],[27,194,199],[48,198,209],[70,198,209],[75,203,209]]],
GD=[[[58,231,68],[79,232,62],[133,238,34],[153,246,27]],[[61,209,68],[68,203,64],[122,202,28],[143,212,24]]],GM=[[[-38,38,0,340,330],[-15,58,25,335,325],[65,128,100,335,325],[83,141,113,340,332],[109,163,139,341,332],[130,170,160,362,357]],[[-39,39,0,304,291],[-30,47,12,288,274],[72,133,109,288,275],[84,142,121,306,295],[107,161,139,302,293],[122,162,152,306,291]]];
const gk=(T,a)=>{let j=0;while(j<T.length-2&&GK[j+1]<a)j++;const t=cl((a-GK[j])/(GK[j+1]-GK[j]));return T[j].map((v,q)=>lerp(v,T[j+1][q],t))},gl2=(z,A,B,u)=>u<=1?z.map((v,i)=>lerp(v,A[i],u)):A.map((v,i)=>lerp(v,B[i],u-1));
// przesunięcia względem głowy na wprost
function rysyG(U,a,u){const o=gl2([(U.bl[0]+U.bl[1])/2,291.5,300.5],gk(GB[0],a),gk(GB[1],a),u),d=gl2([(U.da[0]+U.da[1])/2,296,U.da[0]-U.da[1]],gk(GD[0],Math.min(45,a)),gk(GD[1],Math.min(45,a)),u),m=gl2([U.us[0],U.us[1],U.us[2],409.5,407.5],gk(GM[0],a),gk(GM[1],a),u);return{o,d,m,u,bdy:Math.max(0,u-1)*6,bdi:-14*Math.min(u,1)+Math.max(0,u-1)*5}}
const KL={},wczytajKlatki=()=>Promise.all([...Array(37)].map((_,k)=>{const n='k'+String(k).padStart(2,'0');return[n,n]}).concat([0,1,2,3].map(j=>['m'+j,'m'+j])).map(async([n,p])=>{const i=new Image();i.src=p+'.webp';await i.decode();KL[n]=i}).concat((async()=>{const i=new Image();i.src='grzywki.webp';await i.decode();// jeden arkusz: 8 w rzędzie, k0..k36 i m0..m3
 for(let j=0;j<41;j++){const c=document.createElement('canvas');c.width=300;c.height=160;c.getContext('2d').drawImage(i,j%8*300,(j/8|0)*160,300,160,0,0,300,160);KL['g'+(j<37?'k'+j:'m'+(j-37))]=c}})(),(async()=>{const i=new Image();i.src='usmiechy.webp';await i.decode();KL.us=i})(),(async()=>{const i=new Image();i.src='miny.webp';await i.decode();KL.mi=i})()).concat(wczytajPrzejscia(),(async()=>{for(const w of(await(await fetch('glowa_gora.txt')).text()).split('\n')){const[n,d]=w.split(' '),b=atob(d),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);GP[n]=new Blob([u],{type:'image/webp'})}})()));
// arkusz uśmiechów: 5 kątów (0..25 stopni) po 34 obrazki 320 x 188, w dwóch rzędach po 17
// dalej ciągi z miny.webp (16 w rzędzie, każdy zaczyna się od spokojnych ust, obrazek 0): E powstrzymuje uśmiech, F krzywy kącik, G rozchylone, H grymas, S cień uśmiechu i dalej zamknięty uśmiech,
// J kwaśne, K smutne, M „uuu”, N zacięte w kreskę, O wydęte, P „och”, T przygryziona warga, V nieufne, W skrzywione z zębami
const CIAG={A:[0,15],B:[16,5],C:[22,5],D:[28,5],E:[1,5,1],F:[6,5,1],G:[11,5,1],H:[16,5,1],S:[21,10,1],J:[31,5,1],K:[36,5,1],M:[41,5,1],N:[46,5,1],O:[51,5,1],P:[56,5,1],T:[61,5,1],V:[66,5,1],W:[71,5,1]},US_H={E:70,F:54,H:64,S:44,V:44,W:44,T:54,N:52};
const tab=(t,f)=>{const i=Math.min(t.length-2,Math.floor(f));return lerp(t[i],t[i+1],f-i)},pas=(f,a,b)=>cl((f-a)/(b-a));
function ujF(f){const a=f*Math.PI/18,C=Math.cos(a),S=Math.sin(a),x=(X,Z)=>(X*C+Z*S)*2.1,K=tab(KO,f),b=x(-12,78),w=lerp(61,59,f/9),far=x(41,62),fin=x(12,78),r=K-2,sk=x(-11,71);
 return{f,K,m:RM*S,bl:[b-w,b],da:[Math.min(far,K+22),fin],sp:cl((far-fin)/60,.4,1),n0:lerp(x(0,80),sk+19.5,pas(f,.3,1.5)),R:NOP.map(([y,z])=>[z*S*2.1,297+(y-130)*2.1]),sk,us:[x(-15.2,63),Math.min(x(15.2,63),r),f?lerp(x(0,82),x(0,61),.45):0]}}
// Usta w trybie kamery: ciemne wnętrze, język na dole, równy pasek zębów bez kresek i język wystawiony na zewnątrz (jez).
// sz: szerokość z mówienia (minus: usta zebrane jak przy „u”, plus: rozciągnięte jak przy „i”), zy: miękki, życzliwy uśmiech, kl: kiełki chochlika, fw: dolna warga pod zębami jak przy „f”
const mieszaj=(a,b,t)=>'rgb('+[0,1,2].map(i=>Math.round(lerp(a[i],b[i],t))).join()+')';
Twarz.prototype.ustaK=function(g,M,p){const s=M.s,pu=cl(p.pu||0),ml=p.mcl,mr=p.mcr,sm=cl((Math.max(0,ml)+Math.max(0,mr))/2),zy=cl(p.zy||0)*cl(sm*2.5),hk=v=>-v*(v>0?lerp(15,9.5,zy):11)*s,cx=M.cx+p.ux*9*s,cy=M.cy,wl=M.cx-M.l[0],wr=M.r[0]-M.cx,j=p.jez||0,zc=p.zb*cl((.24-p.mo)/.12),sz=cl(p.sz||0,-1,1),fw=cl(p.fw||0),mo=Math.max(p.mo*(19+9*sm*(1-zy*.45)),j*9,zc*(11+p.kl*3),fw*7.5)*s,pr=p.mp,ug=p.ug,kr=Math.max(p.dz,-sz),ss=1+pu*.1-kr*.38-pr*.05-Math.min(1,p.mo)*.1*(1-sm)+zc*.12+Math.max(0,sz)*.17,
 lx=cx-wl*(ss+Math.max(0,ml)*lerp(.2,.15,zy)),rx=cx+wr*(ss+Math.max(0,mr)*lerp(.2,.15,zy)),pelne=1+cl(kr)*.28,up=M.up*(1-Math.max(pr*.6,pu*.5)-sm*lerp(.3,.5,zy)-zy*cl(p.mo*3)*.16)*pelne,dn=M.dn*(1-Math.max(pr*.5,pu*.38)-ug*.35-fw*.55-sm*lerp(.3,.36,zy)-cl(mo/(30*s))*.2)*pelne,c=cy+pr*1.5*s+sm*lerp(4,5.5,zy)*s-cl(mo/(26*s))*2.5*(1-sm)*s,ld=c+mo,okr=cl((kr-.25)/.45)*cl(mo/(4*s))*(1-sm),ly=lerp(M.l[1]+hk(ml)-zy*1.5*s-pu*6.5*s,c+mo*.42,okr),ry=lerp(M.r[1]+hk(mr)*.95*Math.min(1,.05+1.25*wr/wl)-zy*1.5*s-pu*6.5*s*Math.min(1,.2+wr/wl),c+mo*.42,okr),T='#241013',luk=2.5*(1-zy)*(1-okr);
 // okr: usta zaokrąglone, kąciki schodzą na środek i całość robi się owalna
 const linia=()=>{const h=lerp(lerp(lerp(.4,.3,zy),.04,okr),.1,pu),v=lerp(lerp(lerp(.85,.8,zy),.75,okr),1.05,pu),w=lerp(lerp(.75,.62,zy),.5,okr);g.moveTo(lx,ly);g.bezierCurveTo(lerp(lx,cx,h),lerp(ly,c,v),lerp(lx,cx,w),c-luk*s,cx,c+ug*2*s);g.bezierCurveTo(lerp(rx,cx,w),c-luk*s,lerp(rx,cx,h),lerp(ry,c,v),rx,ry)};
 const k=lerp(.14,.05,sm)*(1-okr),a=[lerp(lx,cx,k),lerp(ly,c,k*1.6)],b=[lerp(rx,cx,k),lerp(ry,c,k*1.6)],otw=mo>1*s;
 // dolny brzeg otwartych ust: przy uśmiechu szeroki łuk, przy „o” okrągły
 const bo=lerp(lerp(.12,.2,zy),.03,okr),dol=(d=0)=>g.bezierCurveTo(lerp(b[0],cx,bo),lerp(b[1],ld,.75)+d,lerp(b[0],cx,.5),ld+d+1.5*s,cx,ld+d+1.5*s),dol2=(d=0)=>g.bezierCurveTo(lerp(a[0],cx,.5),ld+d+1.5*s,lerp(a[0],cx,bo),lerp(a[1],ld,.75)+d,...a);
 // dolna warga
 g.fillStyle='#dda394';g.beginPath();g.moveTo(...a);g.lineTo(...b);const bw=lerp(.18,-.12,okr),bs=lerp(.6,.42,okr);g.bezierCurveTo(lerp(b[0],cx,bw),lerp(b[1],ld,.8)+dn*.7,lerp(rx,cx,bs),ld+dn*1.12,cx,ld+dn*1.1);g.bezierCurveTo(lerp(lx,cx,bs),ld+dn*1.12,lerp(a[0],cx,bw),lerp(a[1],ld,.8)+dn*.7,...a);g.fill();
 if(otw){g.save();g.beginPath();linia();g.lineTo(...b);dol();dol2();g.closePath();g.fillStyle='#4a171c';g.fill();g.clip();
  const W=(b[0]-a[0])*.34;if(mo>5*s&&zc<.9){const u=g.globalAlpha,q=cl((mo/s-5)/3)*(1-zc);g.globalAlpha=u*q;g.fillStyle='#cf766f';g.beginPath();g.ellipse(cx,ld+3*s,W,mo*.46,0,0,7);g.fill();g.fillStyle='rgba(240,170,160,.55)';g.beginPath();g.ellipse(cx-W*.35,ld-mo*.2,W*.3,mo*.09,-.15,0,7);g.fill();if(!zy){g.strokeStyle='rgba(120,44,44,.5)';g.lineWidth=1.4*s;g.beginPath();g.moveTo(cx,ld-mo*.3);g.lineTo(cx,ld+2*s);g.stroke()}g.globalAlpha=u}
  // zęby: przy zaciśniętych wypełniają usta, przy otwartych są paskiem u góry
  const zb=Math.max(p.zb,fw);if(zb>.12){const h=Math.min(mo*lerp(lerp(.36,.46,zy),1.4,zc),lerp(lerp(8.5,11,zy),60,zc)*s)*cl((zb-.12)*2.2);
   g.fillStyle='#f7f1ea';g.beginPath();g.moveTo(lx,Math.min(ly,ry)-12*s);g.lineTo(rx,Math.min(ly,ry)-12*s);g.lineTo(b[0],b[1]);g.bezierCurveTo(lerp(b[0],cx,.3),lerp(b[1],c+h,.8),lerp(b[0],cx,.6),c+h,cx,c+h);g.bezierCurveTo(lerp(a[0],cx,.6),c+h,lerp(a[0],cx,.3),lerp(a[1],c+h,.8),...a);g.closePath();if(zc>.5){g.rect(lx,c-20*s,rx-lx,mo+40*s)}g.fill();
   g.fillStyle='rgba(74,23,28,.2)';g.beginPath();linia();g.lineTo(rx,ry+3.2*s);g.bezierCurveTo(lerp(rx,cx,.4),lerp(ry,c,.85)+3.2*s,lerp(rx,cx,.75),c+1*s,cx,c+3.2*s);g.bezierCurveTo(lerp(lx,cx,.75),c+1*s,lerp(lx,cx,.4),lerp(ly,c,.85)+3.2*s,lx,ly+3.2*s);g.fill();
   if(zc>.2){const y=c+mo*.56,za=lerp(a[1],y,.55),zd=lerp(b[1],y,.55);g.strokeStyle=`rgba(90,50,46,${.6*zc})`;g.lineWidth=1.4*s;g.beginPath();g.moveTo(a[0],za);g.quadraticCurveTo(cx,y+3*s,b[0],zd);g.stroke()}}
  g.restore();g.strokeStyle='#241013';g.lineWidth=1.8*s;g.beginPath();g.moveTo(...b);dol();dol2();g.stroke();
  // dwa małe kiełki
  if(p.kl>.1){const L=(6+5*p.kl)*s,w=4.2*s;for(const[d,u]of[[-1,.47],[1,.47]]){const e=d<0?lx:rx,ey=d<0?ly:ry,x=lerp(cx,e,u),y=lerp(c,ey,u*u*1.25)-.5*s;g.fillStyle='#fbf7f1';g.strokeStyle='#241013';g.lineWidth=1.5*s;g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(x-w*.45,y+L*.7,x+d*.6*s,y+L);g.quadraticCurveTo(x+w*.55,y+L*.6,x+w,y);g.fill();g.stroke()}}}
 // język na zewnątrz
 if(j>.05){const w=Math.min(17*s,(rx-lx)*.23),x=cx+(ml-mr)*-2*s,y0=c-1*s,L=ld+(4+24*j)*s;g.fillStyle='#d8837b';g.strokeStyle='#241013';g.lineWidth=2.6*s;g.beginPath();g.moveTo(x-w*.92,y0);g.bezierCurveTo(x-w*1.02,lerp(y0,L,.45),x-w*1.12,L,x,L);g.bezierCurveTo(x+w*1.12,L,x+w*1.02,lerp(y0,L,.45),x+w*.92,y0);g.closePath();g.fill();g.stroke();g.fillStyle='rgba(74,23,28,.35)';g.beginPath();g.moveTo(x-w*.9,y0);g.lineTo(x+w*.9,y0);g.lineTo(x+w*.93,y0+6*s);g.quadraticCurveTo(x,y0+9*s,x-w*.93,y0+6*s);g.fill();g.strokeStyle='rgba(130,48,48,.65)';g.lineWidth=1.8*s;g.beginPath();g.moveTo(x,y0+6*s);g.quadraticCurveTo(x+.8*s,lerp(y0,L,.5),x,lerp(y0,L,.72));g.stroke();g.fillStyle='rgba(250,200,190,.75)';g.beginPath();g.ellipse(x-w*.48,lerp(y0,L,.7),w*.15,(L-y0)*.13,.12,0,7);g.fill()}
 // górna warga i linia ust
 g.fillStyle=mieszaj([182,127,114],[203,142,128],zy);g.beginPath();linia();g.bezierCurveTo(lerp(rx,cx,.45),lerp(ry,c-up,.75),lerp(rx,cx,.68),c-up*1.12,lerp(rx,cx,.8),c-up);g.quadraticCurveTo(cx,c-up*.76,lerp(lx,cx,.8),c-up);g.bezierCurveTo(lerp(lx,cx,.68),c-up*1.12,lerp(lx,cx,.45),lerp(ly,c-up,.75),lx,ly);g.fill();
 if(ug>.15&&!otw){g.fillStyle=`rgba(243,236,228,${Math.min(1,ug*1.2)})`;const a=lerp(lx,cx,.62),b=lerp(rx,cx,.42);g.beginPath();g.moveTo(a,c-.5*s);g.quadraticCurveTo(cx,c+2*s,b,c-.5*s);g.bezierCurveTo(b-2*s,c+6.5*s*ug,a+3*s,c+7.5*s*ug,a,c-.5*s);g.fill()}
 g.strokeStyle='#241013';g.lineWidth=(otw?2.8:3.4)*s;g.beginPath();linia();g.stroke();
 if(j<.3){g.lineWidth=1.9*s;g.strokeStyle='rgba(80,38,34,.7)';g.beginPath();g.moveTo(lerp(lx,cx,.55),ld+dn*1.16);g.quadraticCurveTo(cx,ld+dn*1.36,lerp(rx,cx,.55),ld+dn*1.16);g.stroke()}
 // powstrzymywany uśmiech: dołki przy kącikach i napięta broda
 if(pu>.05||pr>.55){const a=Math.max(pu,(pr-.55)*1.1),w=Math.min(1,.3+wr/wl);for(const[x,y,d,q]of[[lx,ly,-1,1],[rx,ry,1,w]]){g.strokeStyle=`rgba(70,34,30,${.72*a})`;g.lineWidth=2*s;g.beginPath();g.moveTo(x+d*3*s*q,y-4.5*s);g.quadraticCurveTo(x+d*6.5*s*q,y-.5*s,x+d*3*s*q,y+4.5*s);g.stroke()}
  g.strokeStyle=`rgba(80,38,34,${.55*a})`;g.lineWidth=2*s;g.beginPath();g.moveTo(cx-11*s,c+dn+13*s);g.quadraticCurveTo(cx,c+dn+(9-2*pu)*s,cx+11*s,c+dn+13*s);g.stroke()}
 for(const[v,x,y,d]of[[ml,lx,ly,-1],[mr,rx,ry,1]])if(v>.45&&pu<.4){const n=lerp(7,3.6,zy);g.strokeStyle=`rgba(60,28,26,${cl((v-.45)*1.6)*lerp(.85,.5,zy)})`;g.lineWidth=2.2*s;g.beginPath();g.moveTo(x+d*lerp(5,3,zy)*s,y-n*s);g.quadraticCurveTo(x+d*lerp(10,6,zy)*s,y,x+d*lerp(6,3,zy)*s,y+n*s);g.stroke()}};
// „hehe”: sam koniec języka wysuwa się z boku ust. b: ile i w którą stronę
Twarz.prototype.jezyczek=function(g,U,Z,dU,b){const[a,d,c]=Z?Z.m:U.us,s=Math.sign(b),j=cl(Math.abs(b)),r=s>0?d:a,x=lerp(c,r,.62),sz=Math.min(1,.35+Math.abs(r-c)/50),y=(Z?Z.m[4]:407.5)-.5-2.5*Math.min(1,Math.abs(this.lt));
 g.save();g.translate(x,y);g.rotate(-s*.34);g.scale(s*sz,1);const w=10.5,L=3+17*j;g.beginPath();g.moveTo(-w,-1);g.bezierCurveTo(-w*1.08,L*.55,-w*.85,L,0,L);g.bezierCurveTo(w*.95,L,w*1.15,L*.5,w,-2);g.quadraticCurveTo(0,2.5,-w,-1);g.closePath();g.fillStyle='#dd8a82';g.fill();g.save();g.clip();g.fillStyle='rgba(74,23,28,.3)';g.fillRect(-w*1.3,-4,w*2.6,7.5);g.fillStyle='rgba(252,206,196,.8)';g.beginPath();g.ellipse(-w*.38,L*.66,w*.16,L*.13,.2,0,7);g.fill();g.restore();
 g.strokeStyle='#241013';g.lineWidth=2.5;g.beginPath();g.moveTo(-w,-1);g.bezierCurveTo(-w*1.08,L*.55,-w*.85,L,0,L);g.bezierCurveTo(w*.95,L,w*1.15,L*.5,w,-2);g.stroke();g.lineWidth=3;g.beginPath();g.moveTo(-w-1.5,-1);g.quadraticCurveTo(0,2.5,w+1.5,-2);g.stroke();if(j>.5){g.strokeStyle='rgba(130,48,48,.5)';g.lineWidth=1.5;g.beginPath();g.moveTo(0,3.5);g.lineTo(.6,L*.62);g.stroke()}g.restore()};
const LW=document.createElement('canvas');
// rysuje fn z przezroczystością a (całość naraz, bez prześwitów między kreskami)
function warstwa(g,a,fn){if(a<=.01)return;if(a>=.99){fn(g);return}const c=g.canvas,q=LW.getContext('2d');if(LW.width!=c.width||LW.height!=c.height){LW.width=c.width;LW.height=c.height}q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,c.width,c.height);q.setTransform(g.getTransform());q.lineCap=q.lineJoin='round';fn(q);g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=a;g.drawImage(LW,0,0);g.restore()}

// uśmiech z arkusza; pos: miejsce w ciągu (1 to jeden rysunek z Gemini, pomiędzy są klatki pośrednie)
const US25=ujF(2.5).us,US0=ujF(0).us;
Twarz.prototype.usmiech=function(g,k,U,lew,S=this){if(CIAG[S.lan][2]){const[o,n]=CIAG[S.lan],t=Math.min(n,S.lt*5),t0=Math.floor(t+.02),od=KRZYWE.includes(S.lan)&&!!S.lr!=lew,sx=(U.us[1]-U.us[0])/64,sz=lerp(32,US_H[S.lan]||34,cl(t/5)),sf=k>5?Math.min(sx,(U.us[1]+7-U.us[2])/sz):sx,
 // dalsza połowa ust jest ściśnięta mocniej, żeby nie wyszła za policzek
 ob=(g,j)=>{const nr=j?o+j-1:0;for(const d of[-1,1]){const p=d>0!=od;g.save();g.scale((d>0?sf:sx)*(od?-1:1),1);g.drawImage(KL.mi,nr%16*320+(p?159:0),(nr/16|0)*188,161,188,p?-.5:-80,356,80.5,94);g.restore()}};
 g.save();g.translate(U.us[2],0);g.imageSmoothingQuality='high';if(t-t0>.05&&t0<n)miks(g,t-t0,g=>ob(g,t0),g=>ob(g,t0+1));else ob(g,Math.min(n,t0));g.restore();return}
 const[o,n]=CIAG[S.lan],t=Math.min(n,S.lt*5),t0=Math.floor(t+.02),w=Math.min(1,k/10),od=S.lan=='D'&&!!S.lr!=lew,a4=od?0:w*4,a=Math.min(3,Math.floor(a4)),aw=cl((a4-a-.35)/.3),sx=k>10||od?(U.us[1]-U.us[0])/(od?US0[1]-US0[0]:US25[1]-US25[0]):1,x=U.us[2]+lerp(-US0[2],57.5-US25[2],w)*(k>10?sx:1),ob1=(g,nr,a)=>g.drawImage(KL.us,nr%17*320,(a*2+(nr/17|0))*188,320,188,-80,356,160,94),ob=(g,j)=>aw>0&&aw<1?miks(g,aw,g=>ob1(g,o+j,a),g=>ob1(g,o+j,a+1)):ob1(g,o+j,a+(aw>=1?1:0));
 g.save();g.translate(x,0);g.scale(od?-sx:sx,1);g.imageSmoothingQuality='high';if(t-t0>.05&&t0<n)miks(g,t-t0,g=>ob(g,t0),g=>ob(g,t0+1));else ob(g,t0);g.restore()};
// przenikanie dwóch rysunków bez prześwitu: a znika dokładnie o tyle, o ile pojawia się b
const MX=[0,1,2].map(()=>document.createElement('canvas'));let mxN=0;
function miks(g,u,a,b){const m=MX[mxN];if(!m||u>=1||u<=0){(u>=.5?b:a)(g);return}mxN++;const c=g.canvas,q=m.getContext('2d');if(m.width!=c.width||m.height!=c.height){m.width=c.width;m.height=c.height}q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.globalCompositeOperation='source-over';q.clearRect(0,0,c.width,c.height);
 const T=g.getTransform();q.imageSmoothingQuality='high';q.setTransform(T);a(q);q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='destination-in';q.fillStyle=`rgba(0,0,0,${1-u})`;q.fillRect(0,0,c.width,c.height);
 const p=(miks.p||(miks.p=[0,1,2].map(()=>document.createElement('canvas'))))[mxN-1],r=p.getContext('2d');if(p.width!=c.width||p.height!=c.height){p.width=c.width;p.height=c.height}r.setTransform(1,0,0,1,0,0);r.globalCompositeOperation='source-over';r.clearRect(0,0,c.width,c.height);r.imageSmoothingQuality='high';r.setTransform(T);b(r);r.setTransform(1,0,0,1,0,0);r.globalCompositeOperation='destination-in';r.fillStyle=`rgba(0,0,0,${u})`;r.fillRect(0,0,c.width,c.height);
 q.globalCompositeOperation='lighter';q.drawImage(p,0,0);q.globalCompositeOperation='source-over';g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(m,0,0);g.restore();mxN--}

// f: obrót (10 stopni to 1), lew: odbicie, W: głowa z PLY.rysuj. Zwraca płótno 600 x 672 (razy sc), środek głowy w x=270
Twarz.prototype.glowaK=function(f,lew,sc,W){const c=this.cK||(this.cK=document.createElement('canvas')),w=Math.ceil(600*sc),h=Math.ceil(672*sc);if(c.width!=w||c.height!=h){c.width=w;c.height=h}
 const g=c.getContext('2d'),q=this.q,k=Math.round(f*4),U=ujF(f),T='#0b0a0c',SK='#f8d4c0',sr=p=>`rgba(168,104,90,${p})`;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.setTransform(sc,0,0,sc,270*sc,0);g.imageSmoothingQuality='high';const Z=W.u>0?rysyG(U,W.a,W.u):null,nk=1-W.w,dY=Z?(Z.o[1]+Z.o[2])/2-296:0,dU=Z?(Z.m[3]+Z.m[4])/2-408.5:0;g.drawImage(W.c,-270,24,600,552);g.lineCap=g.lineJoin='round';
 const kr=(g,L,m=1)=>{if(m)g.moveTo(...L[0]);for(let j=1;j<L.length-1;j++){const a=L[j],n=L[j+1];g.quadraticCurveTo(a[0],a[1],(a[0]+n[0])/2,(a[1]+n[1])/2)}g.lineTo(...L[L.length-1])};
 // strona bliższa na płótnie to lewa strona ekranu, a w odbiciu prawa
 const s1=lew?'R':'L',s2=lew?'L':'R',znak=lew?-1:1,oczy=s=>({...SPOK,o:q['o'+s]>.75?q['o'+s]:q['o'+s]*.93,dl:q['dl'+s],by:q['by'+s],bi:q['bi'+s],gy:q.gy,mc:Math.max(0,(q.mcL+q.mcR)/2),mp:q.lza>.4?1:0,wes:q.wes,zr:q.zr,...(q.lza>.4&&{bi:Math.min(q['bi'+s],-.62)})}),
 pu={...SPOK,mc:(q.mcL+q.mcR)/2,mcl:q['mc'+s1],mcr:q['mc'+s2],mp:q.mp,mo:q.mo,ug:q.ug,dz:q.dz,ux:q.ux*znak,zb:q.zb,jez:q.jez,sz:q.sz,zy:q.zy,kl:q.kl,fw:q.fw,pu:q.pu};
 const bliz=f<5.4?1:0,dal=f<4.6?1:0;
 // rumieniec
 g.save();if(Z)g.translate(Z.o[0]*.5-(U.bl[0]+U.bl[1])*.25,(dY+dU)/2);if(q.ru>.03)for(const[x,r,a]of[[U.bl[0]*.45+U.bl[1]*.55-pas(f,1,0)*6,36,1],[lerp(58,U.da[0]-14,pas(f,0,2)),lerp(36,20,pas(f,0,4)),dal]]){if(a<=0)continue;const y=350,z=g.createRadialGradient(x,y,1,x,y,r);z.addColorStop(0,`rgba(214,84,76,${Math.min(.6,.34*q.ru)*a})`);z.addColorStop(1,'rgba(214,84,76,0)');g.fillStyle=z;g.fillRect(x-r,y-r,r*2,r*2);if(q.ru>1){g.strokeStyle=`rgba(170,60,56,${(q.ru-1)*a})`;g.lineWidth=2.2;for(const d of[-9,0,9]){g.beginPath();g.moveTo(x+d*r/36+3,y-7);g.lineTo(x+d*r/36-3,y+6);g.stroke()}}}g.restore();
 // oczy
 const E=(g,ox,ix,sp,bl,s)=>{let oy=291.5,iy=300.5,by=0,bi=0;if(Z){const[x,a,b,w]=bl?[Z.o[0],Z.o[1],Z.o[2],Math.abs(ix-ox)]:[Z.d[0],Z.d[1]-2.5,Z.d[1]+2.5,Z.d[2]],e=Math.sign(ix-ox)*w/2,c=(a+b)/2;g.translate(0,c-296);oy+=a-c+4.5;iy+=b-c-4.5;ox=x-e;ix=x+e;by=Z.bdy;bi=Z.bdi}const d=Math.sign(ix-ox),W=Math.abs(ix-ox),j=W/64;this.oko(g,{ox,oy,ix,iy,top:277,bot:318,s:.95,cx:(ox+ix)/2+d*1.5,cy:297.5,rx:W*.25,r:13.2,sp,b:[ox-d*1*j,263+by,ox+d*W*.45,250+by,ix+d*(bl?lerp(3,11,pas(f,0,1)):3)*j,270+by+bi,8.6]},cl(q['look'+s]*znak*1.1,-1.2,1.2),oczy(s),T)};
 warstwa(g,bliz,g=>{g.save();E(g,...U.bl,1,1,s1);g.restore()});if(U.da[0]-U.da[1]>13)warstwa(g,dal,g=>{g.save();E(g,...U.da,U.sp,0,s2);g.restore()});
 warstwa(g,1-bliz,g=>{g.save();if(Z){const e=(U.bl[0]+U.bl[1])/2;g.translate(Z.o[0],296+dY);g.rotate(-.21*Math.max(0,Z.u-1));g.translate(-e,-296)}g.translate(U.bl[1]+4-194*2.1,300-130.5*2.1);g.scale(2.1,2.1);this.okoP(g,{...oczy(s1),gx:cl(.5+q['look'+s1]*znak,-1,1)},T);g.restore()});
 // nos: przy patrzeniu w górę i w dół wysuwa się trochę bardziej niż reszta twarzy
 g.save();if(Z)g.translate(0,dY);else g.translate(0,-Math.sin(Math.min(0,this.pi||0)*Math.PI/180)*22-(this.lt>.05?this.lan=='A'?3*Math.min(1,this.lt)+10*cl(this.lt-2):CIAG[this.lan]?.[2]?0:3*this.lt:0));
 warstwa(g,f<1.4?nk:0,g=>{const n=U.n0;g.fillStyle=sr(.42);g.beginPath();g.moveTo(n-18,366);g.quadraticCurveTo(n-9,361,n,363);g.quadraticCurveTo(n+9,361,n+18,366);g.quadraticCurveTo(n+10,376,n,381);g.quadraticCurveTo(n-10,376,n-18,366);g.fill();for(const s of[1]){g.strokeStyle=T;g.lineWidth=2.6;g.beginPath();kr(g,[[n+s*17,357],[n+s*20.5,364],[n+s*16,371],[n+s*13,371]]);g.stroke();g.lineWidth=3.6;g.beginPath();kr(g,[[n+s*13.5,371],[n+s*10.5,367],[n+s*5,369]]);g.stroke()}});
 warstwa(g,nk*Math.min(f<1.4?0:1,pas(f,6.7,6.2)),g=>{const R=U.R,w=U.sk,k=R[R.length-1],o=f>=5.5;g.fillStyle=SK;g.beginPath();kr(g,R);g.lineTo(k[0]-14,k[1]+1);g.lineTo(w+4,372);g.lineTo(w+2,352);g.lineTo(R[2][0]-13,R[2][1]+14);g.lineTo(R[1][0]-7,R[1][1]);g.closePath();g.fill();
  const t=R.reduce((a,b)=>b[0]>a[0]?b:a),kd=R.length-(o?3:1);g.fillStyle=sr(.42);g.beginPath();g.moveTo(w+1,367);g.quadraticCurveTo(lerp(w,t[0],.5),358,t[0]-5,362);g.quadraticCurveTo(t[0]-8,370,R[kd][0]-2,R[kd][1]);g.quadraticCurveTo(lerp(w,R[kd][0],.5),377,w+1,367);g.fill();
  const n=28,gw=tab([0,.3,.85,1,1,1,1,1],f),st=tab([.7,.62,.34,.12,.12,.12,.05,.05],f),l=[],r=[],pt=u=>{const z=u*(R.length-1),j=Math.min(R.length-2,Math.floor(z)),F=z-j,A=R[Math.max(0,j-1)],B=R[j],D=R[j+1],H=R[Math.min(R.length-1,j+2)],h=k=>.5*(2*B[k]+(D[k]-A[k])*F+(2*A[k]-5*B[k]+4*D[k]-H[k])*F*F+(3*B[k]-A[k]-3*D[k]+H[k])*F*F*F);return[h(0),h(1)]};
  for(let j=0;j<=n;j++){const u=lerp(st,1,j/n),a=pt(u),b=pt(Math.min(1,u+.01)),e=pt(Math.max(0,u-.01)),d=Math.hypot(b[0]-e[0],b[1]-e[1])||1,W=4.8*gw*Math.pow(Math.sin(Math.min(1,.12+j/n)*2.85),.7)/2;l.push([a[0]-(b[1]-e[1])/d*W,a[1]+(b[0]-e[0])/d*W]);r.unshift([a[0]+(b[1]-e[1])/d*W,a[1]-(b[0]-e[0])/d*W])}g.fillStyle=T;g.beginPath();kr(g,l);g.lineTo(...r[0]);kr(g,r,0);g.closePath();g.fill();
  });
 // bliższe skrzydełko nosa jest zawsze to samo, więc przy obrocie nos się nie dwoi
 warstwa(g,nk*pas(f,6.7,6.2),g=>{const w=f<1.5?U.n0-19.5:U.sk,v=lerp(8.5,17,pas(f,1,2));g.strokeStyle=T;g.lineWidth=2.8;g.beginPath();kr(g,[[w+3,356],[w-1,363],[w+3,371],[w+9,372]]);g.stroke();g.lineWidth=3.8;g.beginPath();kr(g,[[w+7,371.5],[w+9+v*.4,366.7],[w+9+v,369]]);g.stroke()});
 warstwa(g,nk*pas(f,6.2,6.8),g=>{const w=U.sk,t=U.K+24;g.fillStyle=sr(.36);g.beginPath();g.moveTo(w+1,367);g.quadraticCurveTo(lerp(w,t,.5),359,t-6,363);g.quadraticCurveTo(t-12,372,U.K+3,375);g.quadraticCurveTo(lerp(w,t,.35),378,w+1,367);g.fill();g.strokeStyle=T;g.lineWidth=2.8;g.beginPath();kr(g,[[w+3,356],[w-1,363],[w+3,371],[w+9,372]]);g.stroke();g.lineWidth=3.8;g.beginPath();kr(g,[[w+9,372],[w+19,366.5],[w+29,369.5]]);g.stroke()});
 // zmarszczony nos
 if(q.nos>.12&&f<6.5){const n=lerp(U.bl[1],Math.max(U.da[1],U.bl[1]+16),.5)-(f>1.4?10:0);g.strokeStyle=`rgba(60,28,26,${cl(q.nos)*.85})`;g.lineWidth=2.2;for(const[y,r]of[[318,9],[326,11]]){g.beginPath();g.moveTo(n-r,y-3);g.quadraticCurveTo(n,y+3,n+r,y-3);g.stroke()}for(const s of[-1,1]){const x=lerp(U.bl[1],U.sk,.6)+(s>0?Math.max(18,U.sk+44-U.bl[1]):0);g.beginPath();g.moveTo(x,346);g.quadraticCurveTo(x+s*6,352,x+s*9,364);g.stroke()}}
 g.restore();
 // zmarszczka między ściągniętymi brwiami
 {const v=prog((q.biL+q.biR)/2,.4,.95)*(1-pas(f,2,3.4));if(v>.03){const x=(U.bl[1]+U.da[1])/2+(Z?(Z.o[0]+Z.d[0])/2-(U.bl[0]+U.bl[1]+U.da[0]+U.da[1])/4:0),y=258+dY+(Z?Z.bdi*.6:0);g.strokeStyle=`rgba(60,28,26,${.8*v})`;g.lineWidth=2.4;for(const[d,h]of[[-1,13],[1,10]]){g.beginPath();g.moveTo(x+d*8,y);g.quadraticCurveTo(x+d*3.5,y+h*.5,x+d*5.5,y+h);g.stroke()}}}
 // usta
 const fp=pas(f,6.3,6.8);const la=this.lt>.02&&CIAG[this.lan]?k>16?1:cl(this.lt/.16):0;warstwa(g,1-fp,g=>{const[a,b,x]=Z?Z.m:U.us;if(la<1)this.ustaK(g,Z?{l:[a,Z.m[3]+.5],r:[b,Z.m[3]-.5],cx:x,cy:Z.m[4],up:10.5+1.5*Z.u,dn:15-1.5*Z.u,s:.88}:{l:[a,410],r:[b,409],cx:x,cy:407.5,up:10.5,dn:15,s:.88},pu);if(la>0){g.save();if(Z){g.translate(Z.m[2]-U.us[2],dU)}g.globalAlpha*=la;if((this.zm??1)<1&&this.st&&CIAG[this.st.lan])miks(g,this.zm,g=>this.usmiech(g,f*4,U,lew,this.st),g=>this.usmiech(g,f*4,U,lew));else this.usmiech(g,f*4,U,lew);g.restore()}});
 if(Math.abs(q.jb)>.04&&fp<.5)this.jezyczek(g,U,Z,dU,q.jb*znak);
 warstwa(g,fp,g=>{if(Z){const x0=U.K+1;g.translate(Z.m[1]+4,(Z.m[3]+Z.m[4])/2);g.rotate(-.12*Math.min(1,Z.u)-.2*Math.max(0,Z.u-1));g.translate(-x0,-407)}const x=U.K+1,mo=pu.mo*8;if(mo>1||pu.ug>.2||pu.mp>.3){g.fillStyle=SK;g.beginPath();g.moveTo(x-26,388);g.lineTo(x-5,388);g.lineTo(x-5,404);g.lineTo(x-13,417);g.lineTo(x-22,428);g.lineTo(x-34,428);g.fill()}g.save();g.beginPath();g.rect(-270,0,x+270-1,700);g.clip();g.translate(x-199*2.1,407-184.2*2.1);g.scale(2.1,2.1);this.ustaP(g,{...pu,mc:cl(pu.mc,-1,1)});g.restore();if(q.jez>.05){const j=q.jez,y=409;g.fillStyle='#d8837b';g.strokeStyle=T;g.lineWidth=2.4;g.beginPath();g.moveTo(x-24,y-1);g.quadraticCurveTo(x-6,y-4,x+3+9*j,y+3);g.bezierCurveTo(x+7+12*j,y+9*j+3,x+4+10*j,y+20*j+3,x-3+4*j,y+17*j+3);g.quadraticCurveTo(x-10,y+7,x-24,y+4);g.closePath();g.fill();g.stroke()}});
 // grzywka zsuwa się na oczy
 const gr=q.gr*prog(-(this.pi||0),0,7);if(gr>.03){const z=gr,s=1+.74*z,G0=tab(GZ.map(a=>a[0]),f),G1=tab(GZ.map(a=>a[1]),f),sw=Math.sin(this.T*1.6)*1.5*z;g.save();g.translate(G0+(Z?Z.o[0]-(U.bl[0]+U.bl[1])/2:0),170+dY);g.transform(1,0,sw/(100*s),s,0,0);g.drawImage(KL['g'+(lew&&k<4?'m':'k')+k],-24,0,G1+48,115);g.restore()}
 // dodatki komiksowe: łzy i kropla potu
 const kropla=(x,y,r,a)=>{g.save();g.globalAlpha=a;g.fillStyle='#cfe4ee';g.strokeStyle=T;g.lineWidth=2;g.beginPath();g.moveTo(x,y-r*1.9);g.bezierCurveTo(x+r*.5,y-r,x+r,y-r*.3,x+r,y+r*.2);g.arc(x,y+r*.2,r,0,Math.PI);g.bezierCurveTo(x-r,y-r*.3,x-r*.5,y-r,x,y-r*1.9);g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.ellipse(x-r*.35,y+r*.1,r*.2,r*.38,.3,0,7);g.fill();g.restore()};
 g.save();if(Z)g.translate(Z.o[0]-(U.bl[0]+U.bl[1])/2,dY);if(q.lza>.4){const a=cl((q.lza-.4)*3);for(const[x,v,p]of[[lerp(...U.bl,.35),1,0],[lerp(...U.da,.35),dal,.45]]){if(v<.5)continue;const t=(this.T*.42+p)%1;kropla(x-6*(1-t),324+t*t*74,5.2*Math.min(1,t*5),a*cl((1-t)*4))}}
 if(q.pot>.05)kropla(U.bl[0]-2,lerp(214,238,cl(q.pot)),13,cl(q.pot));g.restore();
 return c};

// --- portret w trybie kamery ---
// Ciało i włosy. Ramiona idą za głową z opóźnieniem i lekko ją przeważają, końcówki włosów doganiają ją na sprężynie.
// RUCH.cialo=false przywraca nieruchome ramiona.
const RUCH={cialo:true},sprez=(o,cel,k,c,dt)=>{for(let i=0;i<2;i++){o.v+=((cel-o.x)*k-o.v*c)*dt/2;o.x+=o.v*dt/2}return o.x};
Portret.prototype.cialo=function(c,dt){const t=this.tw,q=t.q,B=this.B??={k:{x:0,v:0},o:{x:0,v:0},hx:{x:0,v:0},hy:{x:0,v:0},sz:{x:0,v:0},ct:0,L:0,P:0},w=RUCH.cialo?1:0;
 B.ct+=(cl(c.ct,-80,80)-B.ct)*(1-Math.exp(-dt*9));
 // k: przechył tułowia, o: obrót klatki piersiowej
 sprez(B.k,w*(q.cx*.55/263+t.rol*.3+(w&&DLON.wl?(DLON.ra.L-DLON.ra.P)*.0035:0)),70,10.5,dt);sprez(B.o,w*cl(B.ct/80,-1,1)*.85,46,10,dt);
 B.dx=w*q.cx*.45;B.dy=w*(q.cy*-1-Math.min(0,t.pi)*.22);
 const gx=B.dx+263*B.k.x+27*B.o.x+B.ct*1.5+t.rol*110,gy=B.dy-t.pi*1.6;if(!w||!B.jest){B.hx.x=gx;B.hy.x=gy;B.hx.v=B.hy.v=0;B.jest=true}
 sprez(B.hx,gx,95,6.5,dt);sprez(B.hy,gy,120,8,dt);B.lx=w*(.03*Math.tanh((B.hx.x-gx)*.0016/.03)-.05*t.rol);B.ly=w*.014*Math.tanh((B.hy.x-gy)*.0012/.014);B.zm=(w?q.zm:1)*(1-.2*DLON.kadr);
 // barki z Twojej sylwetki, a sznurki i dół płaszcza kołyszą się za tułowiem
 B.L=w*DLON.ra.L;B.P=w*DLON.ra.P;const bx=B.dx+263*B.k.x+20*B.o.x-(B.L-B.P)*.3;if(!B.js){B.sz.x=bx;B.js=1}sprez(B.sz,bx,60,4.2,dt);B.sw=w*.02*Math.tanh((B.sz.x-bx)*.0024/.02);B.dol=w*.016*Math.tanh((B.sz.x-bx)*.0011/.016)};
Portret.prototype.krokK=function(dt){this.T+=dt;const t=this.tw,c=t.kam.c;t.zKamery(dt);DLON.krok(dt);
 // mały ruch idzie miękko, duży szybko dogania głowę; nigdy nie przeskakuje
 const goni=(x,cel,s)=>x+(cel-x)*(1-Math.exp(-dt*(7+Math.abs(cel-x)*s)));this.obrot(c.ct,goni);t.pi=goni(t.pi||0,cl(c.pi,-24,24),.7);PLY.krok(wysG(t.pi),dt);t.rol=goni((t.rol||0)*57.3,c.rol*57.3,.6)/57.3;this.cialo(c,dt)};
// Między 42 a 70 stopni nie ma ładnego rysunku: drugie oko już zniknęło, a policzek po tamtej stronie jeszcze widać. Kaja ma więc
// dwoje oczu do 42 stopni i od razu przeskakuje na widok z jednym. Przeskok w jedną stronę jest przy 50 stopniach Twojej głowy, a z powrotem przy 42, żeby na granicy nic nie skakało.
Portret.prototype.obrot=function(ct,goni){const a=Math.abs(ct),z=Math.sign(ct)||1,t=Math.abs(this.th),zt=Math.sign(this.th)||1;this.bk=this.bk?a>42:a>50;
 const cel=this.bk?70+cl((a-42)/46)*18:a<28?a:28+Math.min(1,(a-28)/22)*14;
 if(t>=70){if(this.bk&&z==zt)this.th=zt*Math.max(70,goni(t,cel,.45));else{const n=goni(t,60,.6);this.th=zt*(n<72?42:n)}}
 else{const n=goni(this.th,z*(this.bk?48:cel),.45);this.th=this.bk&&n*z>40?z*70:cl(n,-42,42)}};
// uniesienie głowy: 0 na wprost, 1 lekko, 2 mocno
const wysG=p=>p<=0?0:p<11?p/11:1+(p-11)/13;
Portret.prototype.rysujK=function(){const g=this.g,W=this.cv.width,H=this.cv.height,t=this.tw,od=Math.sin(this.T*1.5)*1.3,z=.476,si=Math.sin(Math.min(0,t.pi)*Math.PI/180);g.viewport(0,0,W,H);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);this.s=H/336;this.Y=H*1.015;this.sm=0;this.X=W*(.5-.03*Math.sin(this.th*Math.PI/180));PLY.blisko=t.pi>-4;
 const s0=this.s,B=this.B||{k:{x:0},o:{x:0},dx:0,dy:0,lx:0,ly:0,zm:1,L:0,P:0,sw:0,dol:0};this.s*=B.zm;this.Y+=150*(this.s-s0);
 const sc=cl(s0*.476,.5,1.6),t0=performance.now(),G=PLY.rysuj(Math.abs(this.th),wysG(t.pi),this.th<0,Math.ceil(600*sc*PLY.sk),Math.ceil(552*sc*PLY.sk)),a=G.a,u=a/10,lew=G.lew,f=lew?-1:1;
 const c=t.glowaK(u,lew,sc,G),ax=(270-44*pas(a,25,75))*z,kx=B.k.x,nx=B.dx+263*Math.sin(kx)+27*B.o.x,ny=B.dy+263*(1-Math.cos(kx)),y0=ny-104-482*z-Math.min(0,si)*5+t.q.hy*20+od*.6,x=nx+(lew?-(600*z-ax):-ax),J=lew?[1,0,-1,1]:null,rot=t.rol+Math.sin(this.T*.8)*.005,op={A:J,kul:[0,si*150/672,1,lew?.55:.45]};
 {const P=[[0,.27,.64],[15,.28,.66],[30,.31,.7],[42,.4,.71],[80,.48,.97],[95,.48,.97]],i=Math.max(0,P.findIndex(r=>r[0]>a)-1),k=(a-P[i][0])/(P[i+1][0]-P[i][0]),l=lerp(P[i][1],P[i+1][1],k),r=lerp(P[i][2],P[i+1][2],k);op.wl=[B.lx,B.ly,lew?1-r:l,lew?1-l:r]}
 const tul=n=>this.quad(n,-276.6+B.dx,-165.8+B.dy+od-t.q.hy*6,547,454,kx,B.dx,160+B.dy,{wa:[B.o.x,0],he:[.5,.28,.5,.45],ra:n=='d_przod'?[B.L/454,B.P/454,B.sw,B.dol]:null});
 this.wgraj(c,0,this.tx.zywa);const gl=()=>this.quad('zywa',x,y0,600*z,672*z,rot,nx,ny-103,op);
 tul('d_tyl');gl();tul('d_przod');
 // broda przed kołnierzem
 const U=ujF(u),e=c.width/600,g2=c.getContext('2d'),bok=pas(u,0,1),pr=pas(u,4,5.5);g2.save();g2.setTransform(e,0,0,e,270*e,0);g2.globalCompositeOperation='destination-in';g2.fillStyle='#000';g2.beginPath();[[-270,0],[330,0],[330,440],[lerp(82,U.K-8,bok),422],[lerp(40,U.m*.62+38,bok),459],[U.m*.62+8*bok,474],[lerp(lerp(-40,U.m*.62-22,bok),62,pr),lerp(460,457,pr)],[lerp(lerp(-82,U.bl[0]-4,bok),42,pr),lerp(425,441,pr)],[lerp(lerp(-90,U.bl[0]-40,bok),20,pr),lerp(440,426,pr)],[-270,440]].forEach(([x,y])=>g2.lineTo(x,G.u&&x>-90&&x<200&&y>423?Math.max(423,y-50*G.u):y));g2.fill();g2.restore();this.wgraj(c,0,this.tx.zywa);gl();
 // dłonie leżą przed wszystkim
 {const C=this.cD||(this.cD=document.createElement('canvas'));if(DLON.wl&&Object.values(DLON.r).some(h=>h.v>.01)){if(C.width!=W||C.height!=H){C.width=W;C.height=H}const q=C.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,W,H);q.setTransform(this.s,0,0,this.s,this.X,this.Y);DLON.rysuj(q,nx,ny);this.tx.dl=this.wgraj(C,0,this.tx.dl);this.quad('dl',-this.X/this.s,-this.Y/this.s,W/this.s,H/this.s,0,0,0,{})}}
 // na słabym komputerze głowa składa się w mniejszym rozmiarze, żeby ruch dalej był płynny
 PLY.sr+=(performance.now()-t0-PLY.sr)*.05;if(PLY.sr>15&&PLY.sk>.6){PLY.sk-=.1;PLY.sr=8}};

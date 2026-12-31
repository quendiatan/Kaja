// Głowa w trybie kamery. Klatki co 2,5 stopnia (k00..k36), a pomiędzy nimi obrót domyka siatka w shaderze.
// Rysy twarzy liczone są z tego samego manekina co w glowa.js, tylko dla dowolnego kąta. Do gry i do „próby ruchu” to nie należy.
const KL={},wczytajKlatki=()=>Promise.all([...Array(37)].map((_,k)=>['k'+k,'k'+String(k).padStart(2,'0')]).concat([0,1,2,3].map(j=>['m'+j,'m'+j])).map(async([n,p])=>{const i=new Image();i.src=p+'.webp';await i.decode();KL[n]=i}).concat((async()=>{const i=new Image();i.src='grzywki.webp';await i.decode();// jeden arkusz: 8 w rzędzie, k0..k36 i m0..m3
 for(let j=0;j<41;j++){const c=document.createElement('canvas');c.width=300;c.height=160;c.getContext('2d').drawImage(i,j%8*300,(j/8|0)*160,300,160,0,0,300,160);KL['g'+(j<37?'k'+j:'m'+(j-37))]=c}})(),(async()=>{const i=new Image();i.src='usmiechy.webp';await i.decode();KL.us=i})()));
// arkusz uśmiechów: 5 kątów (0..25 stopni) po 34 obrazki 320 x 188, w dwóch rzędach po 17
const CIAG={A:[0,15],B:[16,5],C:[22,5],D:[28,5]};
const tab=(t,f)=>{const i=Math.min(t.length-2,Math.floor(f));return lerp(t[i],t[i+1],f-i)},pas=(f,a,b)=>cl((f-a)/(b-a));
function ujF(f){const a=f*Math.PI/18,C=Math.cos(a),S=Math.sin(a),x=(X,Z)=>(X*C+Z*S)*2.1,K=tab(KO,f),b=x(-12,78),w=lerp(61,59,f/9),far=x(41,62),fin=x(12,78),r=K-2,sk=x(-11,71);
 return{f,K,m:RM*S,bl:[b-w,b],da:[Math.min(far,K+22),fin],sp:cl((far-fin)/60,.4,1),n0:lerp(x(0,80),sk+19.5,pas(f,.3,1.5)),R:NOP.map(([y,z])=>[z*S*2.1,297+(y-130)*2.1]),sk,us:[x(-15.2,63),Math.min(x(15.2,63),r),f?lerp(x(0,82),x(0,61),.45):0]}}
// Usta w trybie kamery: ciemne wnętrze, język na dole, równy pasek zębów bez kresek i język wystawiony na zewnątrz (jez).
// sz: szerokość z mówienia (minus: usta zebrane jak przy „u”, plus: rozciągnięte jak przy „i”), zy: miękki, życzliwy uśmiech, kl: kiełki chochlika, fw: dolna warga pod zębami jak przy „f”
const mieszaj=(a,b,t)=>'rgb('+[0,1,2].map(i=>Math.round(lerp(a[i],b[i],t))).join()+')';
Twarz.prototype.ustaK=function(g,M,p){const s=M.s,ml=p.mcl,mr=p.mcr,sm=cl((Math.max(0,ml)+Math.max(0,mr))/2),zy=cl(p.zy||0)*cl(sm*2.5),hk=v=>-v*(v>0?lerp(15,9.5,zy):11)*s,cx=M.cx+p.ux*9*s,cy=M.cy,wl=M.cx-M.l[0],wr=M.r[0]-M.cx,j=p.jez||0,zc=p.zb*cl((.24-p.mo)/.12),sz=cl(p.sz||0,-1,1),fw=cl(p.fw||0),mo=Math.max(p.mo*(19+9*sm*(1-zy*.45)),j*9,zc*(11+p.kl*3),fw*7.5)*s,pr=p.mp,ug=p.ug,kr=Math.max(p.dz,-sz),ss=1-kr*.38-pr*.05-Math.min(1,p.mo)*.1*(1-sm)+zc*.12+Math.max(0,sz)*.17,
 lx=cx-wl*(ss+Math.max(0,ml)*lerp(.2,.15,zy)),rx=cx+wr*(ss+Math.max(0,mr)*lerp(.2,.15,zy)),pelne=1+cl(kr)*.28,up=M.up*(1-pr*.6-sm*lerp(.3,.5,zy)-zy*cl(p.mo*3)*.16)*pelne,dn=M.dn*(1-pr*.5-ug*.35-fw*.55-sm*lerp(.3,.36,zy)-cl(mo/(30*s))*.2)*pelne,c=cy+pr*1.5*s+sm*lerp(4,5.5,zy)*s-cl(mo/(26*s))*2.5*(1-sm)*s,ld=c+mo,okr=cl((kr-.25)/.45)*cl(mo/(4*s))*(1-sm),ly=lerp(M.l[1]+hk(ml)-zy*1.5*s,c+mo*.42,okr),ry=lerp(M.r[1]+hk(mr)*.95*Math.min(1,.05+1.25*wr/wl)-zy*1.5*s,c+mo*.42,okr),T='#241013',luk=2.5*(1-zy)*(1-okr);
 // okr: usta zaokrąglone, kąciki schodzą na środek i całość robi się owalna
 const linia=()=>{const h=lerp(lerp(.4,.3,zy),.04,okr),v=lerp(lerp(.85,.8,zy),.75,okr),w=lerp(lerp(.75,.62,zy),.5,okr);g.moveTo(lx,ly);g.bezierCurveTo(lerp(lx,cx,h),lerp(ly,c,v),lerp(lx,cx,w),c-luk*s,cx,c+ug*2*s);g.bezierCurveTo(lerp(rx,cx,w),c-luk*s,lerp(rx,cx,h),lerp(ry,c,v),rx,ry)};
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
 for(const[v,x,y,d]of[[ml,lx,ly,-1],[mr,rx,ry,1]])if(v>.45){const n=lerp(7,3.6,zy);g.strokeStyle=`rgba(60,28,26,${cl((v-.45)*1.6)*lerp(.85,.5,zy)})`;g.lineWidth=2.2*s;g.beginPath();g.moveTo(x+d*lerp(5,3,zy)*s,y-n*s);g.quadraticCurveTo(x+d*lerp(10,6,zy)*s,y,x+d*lerp(6,3,zy)*s,y+n*s);g.stroke()}};
const LW=document.createElement('canvas');
// rysuje fn z przezroczystością a (całość naraz, bez prześwitów między kreskami)
function warstwa(g,a,fn){if(a<=.01)return;if(a>=.99){fn(g);return}const c=g.canvas,q=LW.getContext('2d');if(LW.width!=c.width||LW.height!=c.height){LW.width=c.width;LW.height=c.height}q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,c.width,c.height);q.setTransform(g.getTransform());q.lineCap=q.lineJoin='round';fn(q);g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=a;g.drawImage(LW,0,0);g.restore()}

// uśmiech z arkusza; pos: miejsce w ciągu (1 to jeden rysunek z Gemini, pomiędzy są klatki pośrednie)
const US25=ujF(2.5).us,US0=ujF(0).us;
Twarz.prototype.usmiech=function(g,k,U,lew,S=this){const[o,n]=CIAG[S.lan],t=Math.min(n,S.lt*5),t0=Math.floor(t+.02),w=Math.min(1,k/10),od=S.lan=='D'&&!!S.lr!=lew,a=od?0:Math.round(w*4),sx=k>10||od?(U.us[1]-U.us[0])/(od?US0[1]-US0[0]:US25[1]-US25[0]):1,x=U.us[2]+lerp(-US0[2],57.5-US25[2],w)*(k>10?sx:1),ob=(g,j)=>{const nr=o+j;g.drawImage(KL.us,nr%17*320,(a*2+(nr/17|0))*188,320,188,-80,356,160,94)};
 g.save();g.translate(x,0);g.scale(od?-sx:sx,1);g.imageSmoothingQuality='high';if(t-t0>.05&&t0<n)miks(g,t-t0,g=>ob(g,t0),g=>ob(g,t0+1));else ob(g,t0);g.restore()};
// przenikanie dwóch rysunków bez prześwitu: a znika dokładnie o tyle, o ile pojawia się b
const MX=[0,1].map(()=>document.createElement('canvas'));let mxN=0;
function miks(g,u,a,b){const m=MX[mxN];if(!m||u>=1||u<=0){(u>=.5?b:a)(g);return}mxN++;const c=g.canvas,q=m.getContext('2d');if(m.width!=c.width||m.height!=c.height){m.width=c.width;m.height=c.height}q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.globalCompositeOperation='source-over';q.clearRect(0,0,c.width,c.height);
 const T=g.getTransform();q.imageSmoothingQuality='high';q.setTransform(T);a(q);q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='destination-in';q.fillStyle=`rgba(0,0,0,${1-u})`;q.fillRect(0,0,c.width,c.height);
 const p=(miks.p||(miks.p=[0,1].map(()=>document.createElement('canvas'))))[mxN-1],r=p.getContext('2d');if(p.width!=c.width||p.height!=c.height){p.width=c.width;p.height=c.height}r.setTransform(1,0,0,1,0,0);r.globalCompositeOperation='source-over';r.clearRect(0,0,c.width,c.height);r.imageSmoothingQuality='high';r.setTransform(T);b(r);r.setTransform(1,0,0,1,0,0);r.globalCompositeOperation='destination-in';r.fillStyle=`rgba(0,0,0,${u})`;r.fillRect(0,0,c.width,c.height);
 q.globalCompositeOperation='lighter';q.drawImage(p,0,0);q.globalCompositeOperation='source-over';g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(m,0,0);g.restore();mxN--}

// k: numer klatki 0..36, lew: odbicie. Zwraca płótno 600 x 672 (razy sc), środek głowy w x=270
Twarz.prototype.glowaK=function(k,lew,sc){const c=this.cK||(this.cK=document.createElement('canvas')),w=Math.ceil(600*sc),h=Math.ceil(672*sc);if(c.width!=w||c.height!=h){c.width=w;c.height=h}
 const g=c.getContext('2d'),q=this.q,f=k/4,U=ujF(f),T='#0b0a0c',SK='#f8d4c0',sr=p=>`rgba(168,104,90,${p})`;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.setTransform(sc,0,0,sc,270*sc,0);g.imageSmoothingQuality='high';g.drawImage(KL[(lew&&k<4?'m':'k')+k],-270,0,600,672);g.lineCap=g.lineJoin='round';
 const kr=(g,L,m=1)=>{if(m)g.moveTo(...L[0]);for(let j=1;j<L.length-1;j++){const a=L[j],n=L[j+1];g.quadraticCurveTo(a[0],a[1],(a[0]+n[0])/2,(a[1]+n[1])/2)}g.lineTo(...L[L.length-1])};
 // strona bliższa na płótnie to lewa strona ekranu, a w odbiciu prawa
 const s1=lew?'R':'L',s2=lew?'L':'R',znak=lew?-1:1,oczy=s=>({...SPOK,o:q['o'+s]>.75?q['o'+s]:q['o'+s]*.93,dl:q['dl'+s],by:q['by'+s],bi:q['bi'+s],gy:q.gy,mc:Math.max(0,(q.mcL+q.mcR)/2),mp:q.lza>.4?1:0,wes:q.wes,zr:q.zr,...(q.lza>.4&&{bi:Math.min(q['bi'+s],-.62)})}),
 pu={...SPOK,mc:(q.mcL+q.mcR)/2,mcl:q['mc'+s1],mcr:q['mc'+s2],mp:q.mp,mo:q.mo,ug:q.ug,dz:q.dz,ux:q.ux*znak,zb:q.zb,jez:q.jez,sz:q.sz,zy:q.zy,kl:q.kl,fw:q.fw};
 const bliz=f<5.4?1:0,dal=f<4.6?1:0;
 // rumieniec
 if(q.ru>.03)for(const[x,r,a]of[[U.bl[0]*.45+U.bl[1]*.55-pas(f,1,0)*6,36,1],[lerp(58,U.da[0]-14,pas(f,0,2)),lerp(36,20,pas(f,0,4)),dal]]){if(a<=0)continue;const y=350,z=g.createRadialGradient(x,y,1,x,y,r);z.addColorStop(0,`rgba(214,84,76,${Math.min(.6,.34*q.ru)*a})`);z.addColorStop(1,'rgba(214,84,76,0)');g.fillStyle=z;g.fillRect(x-r,y-r,r*2,r*2);if(q.ru>1){g.strokeStyle=`rgba(170,60,56,${(q.ru-1)*a})`;g.lineWidth=2.2;for(const d of[-9,0,9]){g.beginPath();g.moveTo(x+d*r/36+3,y-7);g.lineTo(x+d*r/36-3,y+6);g.stroke()}}}
 // oczy
 const E=(g,ox,ix,sp,bl,s)=>{const d=Math.sign(ix-ox),W=Math.abs(ix-ox),j=W/64;this.oko(g,{ox,oy:291.5,ix,iy:300.5,top:277,bot:318,s:.95,cx:(ox+ix)/2+d*1.5,cy:297.5,rx:W*.25,r:13.2,sp,b:[ox-d*1*j,263,ox+d*W*.45,250,ix+d*(bl?lerp(3,11,pas(f,0,1)):3)*j,270,8.6]},cl(q['look'+s]*znak*1.1,-1.2,1.2),oczy(s),T)};
 warstwa(g,bliz,g=>E(g,...U.bl,1,1,s1));if(U.da[0]-U.da[1]>13)warstwa(g,dal,g=>E(g,...U.da,U.sp,0,s2));
 warstwa(g,1-bliz,g=>{g.save();g.translate(U.bl[1]+4-194*2.1,300-130.5*2.1);g.scale(2.1,2.1);this.okoP(g,{...oczy(s1),gx:cl(.5+q['look'+s1]*znak,-1,1)},T);g.restore()});
 // nos: przy patrzeniu w górę i w dół wysuwa się trochę bardziej niż reszta twarzy
 g.save();g.translate(0,-Math.sin(this.pi*Math.PI/180)*22-(this.lt>.05?this.lan=='A'?3*Math.min(1,this.lt)+10*cl(this.lt-2):3*this.lt:0));
 warstwa(g,f<1.4?1:0,g=>{const n=U.n0;g.fillStyle=sr(.42);g.beginPath();g.moveTo(n-18,366);g.quadraticCurveTo(n-9,361,n,363);g.quadraticCurveTo(n+9,361,n+18,366);g.quadraticCurveTo(n+10,376,n,381);g.quadraticCurveTo(n-10,376,n-18,366);g.fill();for(const s of[1]){g.strokeStyle=T;g.lineWidth=2.6;g.beginPath();kr(g,[[n+s*17,357],[n+s*20.5,364],[n+s*16,371],[n+s*13,371]]);g.stroke();g.lineWidth=3.6;g.beginPath();kr(g,[[n+s*13.5,371],[n+s*10.5,367],[n+s*5,369]]);g.stroke()}});
 warstwa(g,Math.min(f<1.4?0:1,pas(f,6.7,6.2)),g=>{const R=U.R,w=U.sk,k=R[R.length-1],o=f>=5.5;g.fillStyle=SK;g.beginPath();kr(g,R);g.lineTo(k[0]-14,k[1]+1);g.lineTo(w+4,372);g.lineTo(w+2,352);g.lineTo(R[2][0]-13,R[2][1]+14);g.lineTo(R[1][0]-7,R[1][1]);g.closePath();g.fill();
  const t=R.reduce((a,b)=>b[0]>a[0]?b:a),kd=R.length-(o?3:1);g.fillStyle=sr(.42);g.beginPath();g.moveTo(w+1,367);g.quadraticCurveTo(lerp(w,t[0],.5),358,t[0]-5,362);g.quadraticCurveTo(t[0]-8,370,R[kd][0]-2,R[kd][1]);g.quadraticCurveTo(lerp(w,R[kd][0],.5),377,w+1,367);g.fill();
  const n=28,gw=tab([0,.3,.85,1,1,1,1,1],f),st=tab([.7,.62,.34,.12,.12,.12,.05,.05],f),l=[],r=[],pt=u=>{const z=u*(R.length-1),j=Math.min(R.length-2,Math.floor(z)),F=z-j,A=R[Math.max(0,j-1)],B=R[j],D=R[j+1],H=R[Math.min(R.length-1,j+2)],h=k=>.5*(2*B[k]+(D[k]-A[k])*F+(2*A[k]-5*B[k]+4*D[k]-H[k])*F*F+(3*B[k]-A[k]-3*D[k]+H[k])*F*F*F);return[h(0),h(1)]};
  for(let j=0;j<=n;j++){const u=lerp(st,1,j/n),a=pt(u),b=pt(Math.min(1,u+.01)),e=pt(Math.max(0,u-.01)),d=Math.hypot(b[0]-e[0],b[1]-e[1])||1,W=4.8*gw*Math.pow(Math.sin(Math.min(1,.12+j/n)*2.85),.7)/2;l.push([a[0]-(b[1]-e[1])/d*W,a[1]+(b[0]-e[0])/d*W]);r.unshift([a[0]+(b[1]-e[1])/d*W,a[1]-(b[0]-e[0])/d*W])}g.fillStyle=T;g.beginPath();kr(g,l);g.lineTo(...r[0]);kr(g,r,0);g.closePath();g.fill();
  });
 // bliższe skrzydełko nosa jest zawsze to samo, więc przy obrocie nos się nie dwoi
 warstwa(g,pas(f,6.7,6.2),g=>{const w=f<1.5?U.n0-19.5:U.sk,v=lerp(8.5,17,pas(f,1,2));g.strokeStyle=T;g.lineWidth=2.8;g.beginPath();kr(g,[[w+3,356],[w-1,363],[w+3,371],[w+9,372]]);g.stroke();g.lineWidth=3.8;g.beginPath();kr(g,[[w+7,371.5],[w+9+v*.4,366.7],[w+9+v,369]]);g.stroke()});
 warstwa(g,pas(f,6.2,6.8),g=>{const w=U.sk,t=U.K+24;g.fillStyle=sr(.36);g.beginPath();g.moveTo(w+1,367);g.quadraticCurveTo(lerp(w,t,.5),359,t-6,363);g.quadraticCurveTo(t-12,372,U.K+3,375);g.quadraticCurveTo(lerp(w,t,.35),378,w+1,367);g.fill();g.strokeStyle=T;g.lineWidth=2.8;g.beginPath();kr(g,[[w+3,356],[w-1,363],[w+3,371],[w+9,372]]);g.stroke();g.lineWidth=3.8;g.beginPath();kr(g,[[w+9,372],[w+19,366.5],[w+29,369.5]]);g.stroke()});
 // zmarszczony nos
 if(q.nos>.12&&f<6.5){const n=lerp(U.bl[1],Math.max(U.da[1],U.bl[1]+16),.5)-(f>1.4?10:0);g.strokeStyle=`rgba(60,28,26,${cl(q.nos)*.85})`;g.lineWidth=2.2;for(const[y,r]of[[318,9],[326,11]]){g.beginPath();g.moveTo(n-r,y-3);g.quadraticCurveTo(n,y+3,n+r,y-3);g.stroke()}for(const s of[-1,1]){const x=lerp(U.bl[1],U.sk,.6)+(s>0?Math.max(18,U.sk+44-U.bl[1]):0);g.beginPath();g.moveTo(x,346);g.quadraticCurveTo(x+s*6,352,x+s*9,364);g.stroke()}}
 g.restore();
 // usta
 const fp=pas(f,6.3,6.8);const la=this.lt>.02&&CIAG[this.lan]?k>16?1:cl(this.lt/.16):0;warstwa(g,1-fp,g=>{const[a,b,x]=U.us;if(la<1)this.ustaK(g,{l:[a,410],r:[b,409],cx:x,cy:407.5,up:10.5,dn:15,s:.88},pu);if(la>0){g.save();g.globalAlpha*=la;if((this.zm??1)<1&&this.st&&CIAG[this.st.lan])miks(g,this.zm,g=>this.usmiech(g,k,U,lew,this.st),g=>this.usmiech(g,k,U,lew));else this.usmiech(g,k,U,lew);g.restore()}});
 warstwa(g,fp,g=>{const x=U.K+1,mo=pu.mo*8;if(mo>1||pu.ug>.2||pu.mp>.3){g.fillStyle=SK;g.beginPath();g.moveTo(x-26,388);g.lineTo(x-5,388);g.lineTo(x-5,404);g.lineTo(x-13,417);g.lineTo(x-22,428);g.lineTo(x-34,428);g.fill()}g.save();g.beginPath();g.rect(-270,0,x+270-1,700);g.clip();g.translate(x-199*2.1,407-184.2*2.1);g.scale(2.1,2.1);this.ustaP(g,{...pu,mc:cl(pu.mc,-1,1)});g.restore();if(q.jez>.05){const j=q.jez,y=409;g.fillStyle='#d8837b';g.strokeStyle=T;g.lineWidth=2.4;g.beginPath();g.moveTo(x-24,y-1);g.quadraticCurveTo(x-6,y-4,x+3+9*j,y+3);g.bezierCurveTo(x+7+12*j,y+9*j+3,x+4+10*j,y+20*j+3,x-3+4*j,y+17*j+3);g.quadraticCurveTo(x-10,y+7,x-24,y+4);g.closePath();g.fill();g.stroke()}});
 // grzywka zsuwa się na oczy
 if(q.gr>.03){const z=q.gr,s=1+.74*z,G0=tab(GZ.map(a=>a[0]),f),G1=tab(GZ.map(a=>a[1]),f),sw=Math.sin(this.T*1.6)*1.5*z;g.save();g.translate(G0,170);g.transform(1,0,sw/(100*s),s,0,0);g.drawImage(KL['g'+(lew&&k<4?'m':'k')+k],-24,0,G1+48,115);g.restore()}
 // dodatki komiksowe: łzy i kropla potu
 const kropla=(x,y,r,a)=>{g.save();g.globalAlpha=a;g.fillStyle='#cfe4ee';g.strokeStyle=T;g.lineWidth=2;g.beginPath();g.moveTo(x,y-r*1.9);g.bezierCurveTo(x+r*.5,y-r,x+r,y-r*.3,x+r,y+r*.2);g.arc(x,y+r*.2,r,0,Math.PI);g.bezierCurveTo(x-r,y-r*.3,x-r*.5,y-r,x,y-r*1.9);g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.ellipse(x-r*.35,y+r*.1,r*.2,r*.38,.3,0,7);g.fill();g.restore()};
 if(q.lza>.4){const a=cl((q.lza-.4)*3);for(const[x,v,p]of[[lerp(...U.bl,.35),1,0],[lerp(...U.da,.35),dal,.45]]){if(v<.5)continue;const t=(this.T*.42+p)%1;kropla(x-6*(1-t),324+t*t*74,5.2*Math.min(1,t*5),a*cl((1-t)*4))}}
 if(q.pot>.05)kropla(U.bl[0]-2,lerp(214,238,cl(q.pot)),13,cl(q.pot));
 return c};

// --- portret w trybie kamery ---
Portret.prototype.krokK=function(dt){this.T+=dt;const t=this.tw,c=t.kam.c;t.zKamery(dt);
 // mały ruch idzie miękko, duży szybko dogania głowę; nigdy nie przeskakuje
 const goni=(x,cel,s)=>x+(cel-x)*(1-Math.exp(-dt*(7+Math.abs(cel-x)*s)));this.th=goni(this.th,cl(c.ct,-88,88),.45);t.pi=goni(t.pi||0,cl(c.pi,-24,24),.7);t.rol=goni((t.rol||0)*57.3,c.rol*57.3,.6)/57.3};
Portret.prototype.rysujK=function(){const g=this.g,W=this.cv.width,H=this.cv.height,t=this.tw,od=Math.sin(this.T*1.5)*1.3,a=Math.abs(this.th),lew=this.th<0,f=lew?-1:1,k=Math.min(36,Math.round(a/2.5)),dr=(a-k*2.5)*Math.PI/180,z=.476,si=Math.sin(t.pi*Math.PI/180);g.viewport(0,0,W,H);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);this.s=H/336;this.Y=H*1.015;this.sm=0;this.X=W*(.5-.03*Math.sin(this.th*Math.PI/180));
 const c=t.glowaK(k,lew,cl(this.s*.476,.5,1.6)),ax=(270-44*pas(a,25,75))*z,y0=-104-482*z-si*5+t.q.hy*20+od*.6,x=lew?-(600*z-ax):-ax,J=lew?[1,0,-1,1]:null,rot=t.rol+Math.sin(this.T*.8)*.005,op={A:J,kul:[-dr*RM/600*Math.cos(a*Math.PI/180)*1.15*f,si*150/672,1,lew?.55:.45]};
 this.wgraj(c,0,this.tx.zywa);const gl=()=>this.quad('zywa',x,y0,600*z,672*z,rot,0,-103,op);
 this.quad('d_tyl',-276.6,-165.8+od-t.q.hy*6,547,454,0,0,0);gl();this.quad('d_przod',-276.6,-165.8+od-t.q.hy*6,547,454,0,0,0);
 // broda przed kołnierzem
 const u=k/4,U=ujF(u),e=c.width/600,g2=c.getContext('2d'),bok=pas(u,0,1),pr=pas(u,4,5.5);g2.save();g2.setTransform(e,0,0,e,270*e,0);g2.globalCompositeOperation='destination-in';g2.fillStyle='#000';g2.beginPath();[[-270,0],[330,0],[330,440],[lerp(82,U.K-8,bok),422],[lerp(40,U.m*.62+38,bok),459],[U.m*.62+8*bok,474],[lerp(lerp(-40,U.m*.62-22,bok),62,pr),lerp(460,457,pr)],[lerp(lerp(-82,U.bl[0]-4,bok),42,pr),lerp(425,441,pr)],[lerp(lerp(-90,U.bl[0]-40,bok),20,pr),lerp(440,426,pr)],[-270,440]].forEach(p=>g2.lineTo(...p));g2.fill();g2.restore();this.wgraj(c,0,this.tx.zywa);gl()};

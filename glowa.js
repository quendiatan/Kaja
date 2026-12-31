// Głowa co 10 stopni od przodu do profilu (lewa strona to odbicie). Włosy i skóra to rysunek zrobiony na manekinie 3D; oczy, brwi, nos i usta rysuje kod.
// Położenie rysów nie jest mierzone z obrazka, tylko liczone z tego samego manekina: punkt (w bok, w dół, do przodu) obrócony o kąt ujęcia.
const RM=171,GZ=[[-110,223],[-98,224],[-79,217],[-60,207],[-44,200],[-43,209],[-18,188],[14,158],[47,131],[80,100]],KO=[84,96,110,122,134,143,151,162,167,169];
const NOP=[[121,91],[128,89],[134,87.6],[142,88.4],[150,91],[157,93.6],[162,94.6],[165.5,92],[168.5,87],[171.5,82]];
const UJ=GZ.map((gz,i)=>{const a=i*Math.PI/18,C=Math.cos(a),S=Math.sin(a),x=(X,Z)=>(X*C+Z*S)*2.1,b=x(-12,78),w=lerp(61,59,i/9),far=x(41,62),fin=x(12,78),r=KO[i]-2;return{i,m:RM*S,ax:0,gz,bl:[b-w,b],da:i<5?[Math.min(far,KO[i]+22),fin]:null,sp:cl((far-fin)/60,.4,1),n0:i==1?x(0,80):0,gr:i&&i<7?NOP.map(([y,z])=>[z*S*2.1,297+(y-130)*2.1]):null,sk:[x(-11,71)],us:[x(-15.2,63),Math.min(x(15.2,63),r),i?lerp(x(0,82),x(0,61),.45):0],kr:r+2,bok:i>4,prof:i>6}});
// ujęcie dla danego m, z zapasem, żeby nie migotało na progu
const ujecie=(m,w=-1)=>{let b=0,d=1e9;UJ.forEach((u,i)=>{const e=Math.abs(m-u.m)-(i==w?4:0);if(e<d){d=e;b=i}});return b};
Twarz.prototype.glowa=function(i,sc,bok=1){const cs=this.cg||(this.cg={}),c=cs[i]||(cs[i]=document.createElement('canvas')),w=Math.ceil(600*sc),h=Math.ceil(672*sc);if(c.width!=w||c.height!=h){c.width=w;c.height=h}const g=c.getContext('2d'),p=this.p,U=UJ[i],T='#0b0a0c',SK='#f8d4c0';g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);g.setTransform(sc,0,0,sc,270*sc,0);g.imageSmoothingQuality='high';g.drawImage(DT['h'+i],-270,0,600,672);g.lineCap=g.lineJoin='round';
 const kr=(L,m=1)=>{if(m)g.moveTo(...L[0]);for(let j=1;j<L.length-1;j++){const q=L[j],n=L[j+1];g.quadraticCurveTo(q[0],q[1],(q[0]+n[0])/2,(q[1]+n[1])/2)}g.lineTo(...L[L.length-1])};
 if(p.ru>.03)for(const[x,q]of i?[[U.bl[0]*.45+U.bl[1]*.55,34],...(U.da?[[U.da[0]-14,20]]:[])]:[[-58,36],[58,36]]){const z=g.createRadialGradient(x,350,1,x,350,q);z.addColorStop(0,`rgba(206,96,84,${.3*p.ru})`);z.addColorStop(1,'rgba(206,96,84,0)');g.fillStyle=z;g.fillRect(x-q,350-q,q*2,q*2)}
 // spojrzenie: -1 na widza, 1 od niego
 const s0=U.m/RM,gx=i?lerp(-s0*1.25,.85,(p.gx+1)/2):bok*(p.gx+1)*.45,gk=this.kam?this.kam.look*this.lustro*1.1:gx;
 const pe={...p,o:p.o>.75?p.o:p.o*.93};const E=(ox,ix,sp,bl)=>{const d=Math.sign(ix-ox),W=Math.abs(ix-ox),q=W/64;this.oko(g,{ox,oy:291.5,ix,iy:300.5,top:277,bot:318,s:.95,cx:(ox+ix)/2+d*1.5,cy:297.5,rx:W*.23,r:13.2,sp,b:[ox-d*1*q,263,ox+d*W*.45,250,ix+d*(i&&bl?11:3)*q,270,8.6]},cl(gk,-1.15,1.15),pe,T)};
 if(i>5){// od 60 stopni: to samo oko i brew co w pierwszym profilu
  g.save();g.translate(U.bl[1]+4-194*2.1,300-130.5*2.1);g.scale(2.1,2.1);this.okoP(g,p,T);g.restore()}
 else{E(...U.bl,1,1);if(U.da&&U.da[0]-U.da[1]>15)E(...U.da,U.sp,0)}
 // nos
 const sr=p=>`rgba(168,104,90,${p})`;
 if(i<2){const n=U.n0;g.fillStyle=sr(.42);g.beginPath();g.moveTo(n-18,366);g.quadraticCurveTo(n-9,361,n,363);g.quadraticCurveTo(n+9,361,n+18,366);g.quadraticCurveTo(n+10,376,n,381);g.quadraticCurveTo(n-10,376,n-18,366);g.fill();for(const s of[-1,1]){g.strokeStyle=T;g.lineWidth=2.6;g.beginPath();kr([[n+s*17,357],[n+s*20.5,364],[n+s*16,371],[n+s*13,371]]);g.stroke();g.lineWidth=3.6;g.beginPath();kr([[n+s*13.5,371],[n+s*10.5,367],[n+s*5,369]]);g.stroke()}}
 else if(U.prof){// profil nosa jest w rysunku, dochodzi skrzydełko i dziurka
  const w=U.sk[0],t=KO[i]+24;g.fillStyle=sr(.36);g.beginPath();g.moveTo(w+1,367);g.quadraticCurveTo(lerp(w,t,.5),359,t-6,363);g.quadraticCurveTo(t-12,372,KO[i]+3,375);g.quadraticCurveTo(lerp(w,t,.35),378,w+1,367);g.fill();g.strokeStyle=T;g.lineWidth=2.8;g.beginPath();kr([[w+3,356],[w-1,363],[w+3,371],[w+9,372]]);g.stroke();g.lineWidth=3.8;g.beginPath();kr([[w+9,372],[w+19,366.5],[w+29,369.5]]);g.stroke()}
 else{const R=U.gr,w=U.sk[0],k=R[R.length-1],o=i==6;g.fillStyle=SK;g.beginPath();kr(R);g.lineTo(k[0]-14,k[1]+1);g.lineTo(w+4,372);g.lineTo(w+2,352);g.lineTo(R[2][0]-13,R[2][1]+14);g.lineTo(R[1][0]-7,R[1][1]);g.closePath();g.fill();
  const t=R.reduce((a,b)=>b[0]>a[0]?b:a),kd=R.length-(o?3:1);g.fillStyle=sr(.42);g.beginPath();g.moveTo(w+1,367);g.quadraticCurveTo(lerp(w,t[0],.5),358,t[0]-5,362);g.quadraticCurveTo(t[0]-8,370,R[kd][0]-2,R[kd][1]);g.quadraticCurveTo(lerp(w,R[kd][0],.5),377,w+1,367);g.fill();
  // grzbiet nosa: zwęża się ku brwiom
  const n=28,gw=i==1?.6:i==2?.85:1,l=[],q=[],pt=u=>{const z=u*(R.length-1),j=Math.min(R.length-2,Math.floor(z)),f=z-j,A=R[Math.max(0,j-1)],B=R[j],D=R[j+1],F=R[Math.min(R.length-1,j+2)],h=k=>.5*(2*B[k]+(D[k]-A[k])*f+(2*A[k]-5*B[k]+4*D[k]-F[k])*f*f+(3*B[k]-A[k]-3*D[k]+F[k])*f*f*f);return[h(0),h(1)]};for(let j=0;j<=n;j++){const u=lerp(o?.05:i==1?.62:i==2?.34:.12,1,j/n),a=pt(u),b=pt(Math.min(1,u+.01)),e=pt(Math.max(0,u-.01)),d=Math.hypot(b[0]-e[0],b[1]-e[1])||1,W=(o?4.4:4.8*gw*Math.pow(Math.sin(Math.min(1,.12+j/n)*2.85),.7))/2;l.push([a[0]-(b[1]-e[1])/d*W,a[1]+(b[0]-e[0])/d*W]);q.unshift([a[0]+(b[1]-e[1])/d*W,a[1]-(b[0]-e[0])/d*W])}g.fillStyle=T;g.beginPath();kr(l);g.lineTo(...q[0]);kr(q,0);g.closePath();g.fill();
  g.strokeStyle=T;g.lineWidth=2.8;g.beginPath();kr([[w+3,356],[w-1,363],[w+3,371],[w+9,372]]);g.stroke();g.lineWidth=3.8;const v=U.prof?24:17;g.beginPath();kr([[w+9,372],[w+9+v*.5,366.5],[w+9+v,369]]);g.stroke()}
 // usta
 if(U.prof){const q=KO[i]+1,mo=p.mo*8;if(mo>1||p.ug>.2||p.mp>.3){g.fillStyle=SK;g.beginPath();g.moveTo(q-26,388);g.lineTo(q-5,388);g.lineTo(q-5,404);g.lineTo(q-13,417);g.lineTo(q-22,428);g.lineTo(q-34,428);g.fill()}g.save();g.beginPath();g.rect(-270,0,q+270+(i==9?1:-2),700);g.clip();g.translate(q-199*2.1,407-184.2*2.1);g.scale(2.1,2.1);this.ustaP(g,p);g.restore()}
 else{const[a,b,c]=U.us;this.usta(g,{l:[a,410],r:[b,i?408:410],cx:c,cy:407.5,up:10.5,dn:15,s:.88},p)}
 // grzywka
 const z=p.gr;if(z>.03){const H=100,s=1+.74*z,sw=(this.gs*.35+Math.sin(this.T*1.6)*.9)*z*1.7;g.save();g.translate(U.gz[0],170);g.transform(1,0,sw/(H*s),s,0,0);g.drawImage(DT['g'+i],0,0,U.gz[1],115);g.restore()}
 return c};

// na małej postaci: ta sama głowa, kąt w stopniach
const mZ=th=>RM*Math.sin(cl(th,-90,90)*Math.PI/180);

// Używane ujęcia: przy twarzy na wprost co 10 stopni do 30, a dalej od razu profil. Pośrednich nie pokazujemy, bo w ruchu i tak ich nie widać.
const strefa=a=>Math.abs(a)>58?90*Math.sign(a):cl(a,-31,31);

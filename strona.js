const $=i=>document.getElementById(i),vi=$('vi'),go=$('go'),ze=$('ze'),spokoj=matchMedia('(prefers-reduced-motion:reduce)').matches;
const pisz=t=>{if($('st').textContent!=t)$('st').textContent=t};
let PT,BG,D=1,LM=null,strum=null,zero=new Zero(),czyt=new Czytnik(),ostT=0,cel=null,ostV=-1,brak=0,zielone=false;

// --- portret ---
const obraz=n=>new Promise((ok,zle)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=zle;i.src=n});
function uloz(){const r=$('po').getBoundingClientRect();D=Math.min(devicePixelRatio||1,2);for(const n of['pb','pc','pd']){$(n).width=r.width*D;$(n).height=r.height*D}
 const c=$('pb'),g=c.getContext('2d');if(zielone){g.fillStyle='#00b140';g.fillRect(0,0,c.width,c.height);return}const s=Math.max(c.width/BG.width*1.5,c.height/BG.height*1.5);g.filter=`blur(${7*D}px) brightness(.62)`;g.drawImage(BG,c.width/2-BG.width*s*.5,-BG.height*s*.12,BG.width*s,BG.height*s)}
function deszcz(T){const c=$('pd'),g=c.getContext('2d'),w=c.width,h=c.height;g.clearRect(0,0,w,h);if(zielone)return;g.strokeStyle='rgba(205,216,228,.2)';g.lineWidth=1.3*D;g.beginPath();for(let i=0;i<60;i++){const s=Math.sin(i*91.7)*43758.5,u=s-Math.floor(s),x=(i*73.3+u*400)*D%w,y=((u*999+T*(900+u*500))*D%(h+80*D))-40*D;g.moveTo(x,y);g.lineTo(x-4*D,y+(30+u*24)*D)}g.stroke()}
let ost=0,ryt=0;
function klatka(ms){requestAnimationFrame(klatka);const dt=Math.min(.05,(ms-ost)/1000);ost=ms;if(strum)czytaj(ms,dt);const na=NAK.mina||NAK.dod.size;
 // gdy twarz zniknie z kadru, Kaja nie zastyga: oddycha, mruga i lekko się kołysze
 if(strum&&cel&&(brak<=.7||DLON.widac&&brak<6))steruj(PT,naloz(cel,dt));else if(na||(PT.tw.kam&&strum)){const T=ms/1000;steruj(PT,naloz(spokoj?NEUTRAL:{...NEUTRAL,ct:Math.sin(T*.6)*11,pi:Math.sin(T*.43)*4,rol:Math.sin(T*.37)*.04},dt),true)}else steruj(PT,null);
 if(!spokoj||strum||na)PT.krok(dt);ryt+=dt;if(ryt<1/45)return;ryt=0;PT.rysuj();NAG.klatka(ms);deszcz(spokoj?0:ms/1000)}

// --- kamera ---
function czytaj(ms,dt){if(vi.readyState<2)return;if(vi.currentTime!==ostV){ostV=vi.currentTime;let w;try{w=LM.detectForVideo(vi,ms)}catch(e){console.error(e);wylacz('Rozpoznawanie twarzy przerwało pracę. Odśwież stronę i spróbuj jeszcze raz.');return}
  const m=w.facialTransformationMatrixes?.[0]?.data,b=w.faceBlendshapes?.[0]?.categories;
  if(m&&b){brak=0;DLON.twarz(w.faceLandmarks[0],vi.videoWidth,vi.videoHeight);const p=pomiar(m,Object.fromEntries(b.map(q=>[q.categoryName,q.score])),punkty(w.faceLandmarks[0],vi.videoWidth,vi.videoHeight),lata(vi,w.faceLandmarks[0],vi.videoWidth,vi.videoHeight)),krok=cl((ms-ostT)/1000,.005,.2);ostT=ms;if(zero.dodaj(p,krok)){cel=cele(p,zero.z,czyt,krok);NAG.pomiar(p,b,w.faceLandmarks[0],cel,czyt);swiec(czyt.X);pisz('Kaja powtarza Twoje ruchy. Jeśli patrzy krzywo, usiądź prosto i kliknij „Ustaw na wprost”.')}else{cel=NEUTRAL;pisz('Popatrz przez chwilę prosto w ekran, ze spokojną twarzą.')}}
  else brak+=.001;
  rece(ms)}
 if(brak>0){brak+=dt;if(brak>.7){cel=NEUTRAL;swiec({});pisz('Nie widzę Twojej twarzy. Usiądź przodem do kamery, w lepszym świetle.')}}}
// dłonie i barki: osobne modele, liczone na zmianę i rzadziej niż twarz, żeby mimika została płynna
let RK=null,SY=null,nrK=0,kosztR=0;
function rece(ms){if(!DLON.wl||!vi.videoWidth)return;nrK++;const co=kosztR>28?3:2,t=performance.now(),W=vi.videoWidth,H=vi.videoHeight;
 try{if(RK&&DLON.rece&&nrK%co==0)DLON.dlonie(RK.detectForVideo(vi,ms),W,H);else if(SY&&(nrK%(co*2)==1||nrK%co==1&&Object.values(DLON.r).some(h=>h.jest&&h.od>.08)))DLON.barki(SY.detectForVideo(vi,ms),W,H);else return;kosztR+=(performance.now()-t-kosztR)*.1}catch(e){console.warn('dłonie',e);RK=SY=null}}
// informacja o prywatności: wyraźna przed włączeniem kamery, drobna w trakcie
function ekran(w){document.body.classList.toggle('kam',w);uloz()}
function wylacz(t){NAG.koniec();$('na').hidden=true;strum?.getTracks().forEach(q=>q.stop());strum=null;vi.srcObject=null;cel=null;swiec({});ekran(false);go.textContent='Włącz kamerę';go.setAttribute('aria-pressed',false);ze.hidden=true;pisz(t||'Kamera wyłączona. Kaja znowu żyje sama.')}
go.onclick=async()=>{if(strum){wylacz();return}go.disabled=true;pisz('Zgódź się na użycie kamery, jeśli przeglądarka zapyta.');
 try{const s=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:480},facingMode:'user'}});vi.srcObject=s;await vi.play();strum=s;ekran(true);s.getVideoTracks()[0].onended=()=>wylacz('Kamera się rozłączyła.');zero.od();DLON.ra.baza=null;czyt=new Czytnik();brak=0;ostV=-1;go.textContent='Wyłącz kamerę';go.setAttribute('aria-pressed',true);ze.hidden=$('na').hidden=false}
 catch(e){pisz(e.name=='NotFoundError'?'Nie znalazłem kamery w tym komputerze.':e.name=='NotReadableError'?'Kamera jest zajęta przez inny program. Zamknij go i spróbuj jeszcze raz.':'Kamera jest zablokowana. Jeśli zgoda już jest, kliknij jeszcze raz. Jeśli to nie pomaga, otwórz tę stronę w Chrome.')}
 go.disabled=false};
// --- sam obraz Kai, bez przycisków: to okno przechwytuje program do rozmów wideo albo nagrywania ---
let mysz=0;const ruszyl=()=>{const b=document.body.classList;b.add('rusza');clearTimeout(mysz);mysz=setTimeout(()=>b.remove('rusza'),2500)};
function sama(w){document.body.classList.toggle('sama',w);if(!w&&zielone)tlo(false);uloz();if(w)ruszyl();$(w?'wr':'sk').focus({preventScroll:true});if(w)$('wr').blur()}
function tlo(z){zielone=z;$('zi').setAttribute('aria-pressed',z);$('zi').textContent=z?'Ulica w tle':'Zielone tło';uloz()}
$('sk').onclick=()=>{NAG.koniec();sama(true)};$('wr').onclick=()=>sama(false);$('zi').onclick=()=>{tlo(!zielone);$('zi').blur()};
addEventListener('pointermove',()=>{if(document.body.classList.contains('sama'))ruszyl()});addEventListener('pointerdown',()=>{if(document.body.classList.contains('sama'))ruszyl()});
addEventListener('keydown',e=>{if(e.key=='Escape'&&document.body.classList.contains('sama'))sama(false)});
$('na').onclick=()=>NAG.zapytaj();
ze.onclick=()=>{zero.od();DLON.ra.baza=null;czyt=new Czytnik()};

// --- jeden zestaw min: kliknięcie włącza, drugie wyłącza; zaczepki także klawiszami 1-9, Esc zdejmuje wszystko ---
const mi=$('mi'),guz=new Map(),skroty=GRUPY.find(g=>g.n=='Zaczepki').m.slice(0,9),zywe={};
// pokazuje, ile którego odcienia Kaja ma teraz na twarzy; zwykle widać kilka naraz
const sila={};function swiec(X){for(const k in zywe){const v=Math.round((X[k]||0)*20)/20;if(v!=sila[k]){sila[k]=v;zywe[k].style.setProperty('--s',v*100+'%');zywe[k].classList.toggle('teraz',v>.45)}}}
const odswiez=()=>guz.forEach((b,m)=>b.setAttribute('aria-pressed',m.przel?NAK.nies:m.d?NAK.dod.has(m):NAK.mina==m));NAK.zmiana=odswiez;
function przelacz(m){if(m.przel){NAK.nies=!NAK.nies;odswiez();return}m.s=Math.random()<.5?-1:1;if(m.d){NAK.dod.has(m)?NAK.dod.delete(m):NAK.dod.add(m)}else{NAK.mina=NAK.mina==m?null:m;NAK.t=0}odswiez()}
for(const gr of GRUPY){const d=document.createElement('div'),h=document.createElement('h2');h.textContent=gr.n;d.append(h);if(gr.zywe)d.className='zywe';for(const m of gr.m){const b=document.createElement('button'),k=skroty.indexOf(m);b.textContent=(k<0?'':k+1+'. ')+m.n;if(m.jak){const o=document.createElement('small');o.textContent=m.jak;b.append(o);zywe[m.k]=b}b.disabled=true;b.setAttribute('aria-pressed',false);b.onclick=()=>przelacz(m);guz.set(m,b);d.append(b)}mi.append(d)}
// ramiona, włosy i odległość: można wyłączyć i porównać
{const d=document.createElement('div'),h=document.createElement('h2'),b=document.createElement('button');h.textContent='Ruch';b.textContent='Ciało i włosy idą za głową';b.setAttribute('aria-pressed',true);b.onclick=()=>b.setAttribute('aria-pressed',RUCH.cialo=!RUCH.cialo);const r=document.createElement('button');r.textContent='Barki z kamery';r.setAttribute('aria-pressed',true);r.onclick=()=>r.setAttribute('aria-pressed',DLON.wl=!DLON.wl);d.append(h,b,r);mi.prepend(d)}
odswiez();
const gotowe=()=>!guz.get(skroty[0]).disabled;
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||!gotowe())return;if(e.key=='Escape'){NAK.mina=null;NAK.dod.clear();odswiez()}else if(!e.repeat&&e.key>='1'&&e.key<='9')przelacz(skroty[e.key-1])});

// --- rozpoznawanie twarzy: biblioteka i model leżą obok strony ---
async function pobierz(n,krok){const r=await fetch(n);if(!r.ok)throw Error(n+' '+r.status);const c=r.body.getReader(),l=[];let s=0;for(;;){const{done,value}=await c.read();if(done)break;l.push(value);s+=value.length;krok(value.length)}const b=new Uint8Array(s);let o=0;for(const q of l){b.set(q,o);o+=q.length}return b}
const zPliku=async(n,krok)=>Uint8Array.from(atob(new TextDecoder().decode(await pobierz(n,krok))),c=>c.charCodeAt(0));
async function rozpoznawanie(){let s=0;const krok=n=>{s+=n;pisz(`Wczytuję rozpoznawanie twarzy: ${Math.min(99,Math.round(s/14585496*100))}%`)};
 const[{FaceLandmarker},wasm,tekst]=await Promise.all([import('./vision_bundle.js'),pobierz('vision_wasm_internal.wasm',krok),pobierz('model.txt',krok)]);
 // model jest zapisany jako tekst (base64), bo serwis nie podaje stronom plików binarnych tego rodzaju
 const model=Uint8Array.from(atob(new TextDecoder().decode(tekst)),c=>c.charCodeAt(0));
 const url=URL.createObjectURL(new Blob([wasm],{type:'application/wasm'})),zrob=delegate=>FaceLandmarker.createFromOptions({wasmLoaderPath:new URL('vision_wasm_internal.js',document.baseURI).href,wasmBinaryPath:url},{baseOptions:{modelAssetBuffer:model.slice(),delegate},runningMode:'VIDEO',numFaces:1,outputFaceBlendshapes:true,outputFacialTransformationMatrixes:true});
 try{LM=await zrob('GPU')}catch(e){console.warn('bez karty graficznej',e);LM=await zrob('CPU')}DLON.plik=url}
// dłonie i barki dochodzą w tle, gdy twarz już działa; bez nich Kaja rusza się jak dotąd
async function rozpoznawanieRak(){if(DLON.rece)await DLON.obrazy();const{HandLandmarker,PoseLandmarker}=await import('./vision_bundle.js'),f={wasmLoaderPath:new URL('vision_wasm_internal.js',document.baseURI).href,wasmBinaryPath:DLON.plik},z=async(K,n,o)=>{const m=await zPliku(n,()=>0),d=g=>K.createFromOptions(f,{baseOptions:{modelAssetBuffer:m.slice(),delegate:g},runningMode:'VIDEO',...o});try{return await d('GPU')}catch(e){return d('CPU')}};
 if(DLON.rece)RK=await z(HandLandmarker,'model_dlonie.txt',{numHands:2,minHandDetectionConfidence:.4,minHandPresenceConfidence:.4,minTrackingConfidence:.35});SY=await z(PoseLandmarker,'model_sylwetka.txt',{})}

try{[BG]=await Promise.all([obraz('tlo.jpg'),wczytajTwarz()]);PT=new Portret($('pc'),new Twarz(false));PT.th=PT.ct=0;PT.w=0;uloz();let z;addEventListener('resize',()=>{clearTimeout(z);z=setTimeout(uloz,150)});requestAnimationFrame(klatka);await wczytajKlatki();for(const b of guz.values())b.disabled=false;$('sk').disabled=false;window.PR={get PT(){return PT},get cel(){return cel},zero};
 try{await rozpoznawanie();go.disabled=false;pisz('Gotowe. Włącz kamerę, a Kaja powtórzy Twoje ruchy.');rozpoznawanieRak().catch(e=>console.warn('bez dłoni',e))}catch(e){console.error(e);pisz('Nie udało się wczytać rozpoznawania twarzy. Kaja porusza się na razie sama.')}}
catch(e){console.error(e);pisz('Nie udało się wczytać portretu. Odśwież stronę.')}

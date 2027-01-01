const $=i=>document.getElementById(i),vi=$('vi'),go=$('go'),ze=$('ze'),spokoj=matchMedia('(prefers-reduced-motion:reduce)').matches;
const pisz=t=>{if($('st').textContent!=t)$('st').textContent=t};
let PT,BG,D=1,LM=null,strum=null,zero=new Zero(),czyt=new Czytnik(),ostT=0,cel=null,ostV=-1,brak=0;

// --- portret ---
const obraz=n=>new Promise((ok,zle)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=zle;i.src=n});
function uloz(){D=Math.min(devicePixelRatio||1,2);for(const n of['pb','pc','pd']){const r=$(n).getBoundingClientRect();$(n).width=r.width*D;$(n).height=r.height*D}
 const c=$('pb'),g=c.getContext('2d');const s=Math.max(c.width/BG.width*1.5,c.height/BG.height*1.5);g.filter=`blur(${7*D}px) brightness(.62)`;g.drawImage(BG,c.width/2-BG.width*s*.5,-BG.height*s*.12,BG.width*s,BG.height*s)}
function deszcz(T){const c=$('pd'),g=c.getContext('2d'),w=c.width,h=c.height;g.clearRect(0,0,w,h);g.strokeStyle='rgba(205,216,228,.2)';g.lineWidth=1.3*D;g.beginPath();for(let i=0;i<60;i++){const s=Math.sin(i*91.7)*43758.5,u=s-Math.floor(s),x=(i*73.3+u*400)*D%w,y=((u*999+T*(900+u*500))*D%(h+80*D))-40*D;g.moveTo(x,y);g.lineTo(x-4*D,y+(30+u*24)*D)}g.stroke()}
let ost=0,ryt=0;
function klatka(ms){requestAnimationFrame(klatka);const dt=Math.min(.05,(ms-ost)/1000);ost=ms;if(strum)czytaj(ms,dt);
 // gdy twarz zniknie z kadru, Kaja nie zastyga: oddycha, mruga i lekko się kołysze
 if(strum&&cel&&(brak<=.7||DLON.widac&&brak<6))steruj(PT,cel);else if(PT.tw.kam&&strum){const T=ms/1000;steruj(PT,spokoj?NEUTRAL:{...NEUTRAL,ct:Math.sin(T*.6)*11,pi:Math.sin(T*.43)*4,rol:Math.sin(T*.37)*.04},true)}else steruj(PT,null);
 if(!spokoj||strum)PT.krok(dt);ryt+=dt;if(ryt<1/45)return;ryt=0;PT.rysuj();deszcz(spokoj?0:ms/1000)}

// --- kamera ---
function czytaj(ms,dt){if(vi.readyState<2)return;if(vi.currentTime!==ostV){ostV=vi.currentTime;let w;try{w=LM.detectForVideo(vi,ms)}catch(e){console.error(e);wylacz('Face tracking stopped. Reload the page and try again.');return}
  const m=w.facialTransformationMatrixes?.[0]?.data,b=w.faceBlendshapes?.[0]?.categories;
  if(m&&b){brak=0;DLON.twarz(w.faceLandmarks[0],vi.videoWidth,vi.videoHeight);const p=pomiar(m,Object.fromEntries(b.map(q=>[q.categoryName,q.score])),punkty(w.faceLandmarks[0],vi.videoWidth,vi.videoHeight),lata(vi,w.faceLandmarks[0],vi.videoWidth,vi.videoHeight)),krok=cl((ms-ostT)/1000,.005,.2);ostT=ms;if(zero.dodaj(p,krok)){cel=cele(p,zero.z,czyt,krok);pisz('Kaja follows your face. If she looks off to the side, sit straight and press Recenter.')}else{cel=NEUTRAL;pisz('Look straight at the screen for a moment with a relaxed face.')}}
  else brak+=.001;
  rece(ms)}
 if(brak>0){brak+=dt;if(brak>.7){cel=NEUTRAL;pisz('Your face is not visible. Face the camera in better light.')}}}
// dłonie i barki: osobne modele, liczone na zmianę i rzadziej niż twarz, żeby mimika została płynna
let RK=null,SY=null,nrK=0,kosztR=0;
function rece(ms){if(!DLON.wl||!vi.videoWidth)return;nrK++;const co=kosztR>28?3:2,t=performance.now(),W=vi.videoWidth,H=vi.videoHeight;
 try{if(RK&&DLON.rece&&nrK%co==0)DLON.dlonie(RK.detectForVideo(vi,ms),W,H);else if(SY&&(nrK%(co*2)==1||nrK%co==1&&Object.values(DLON.r).some(h=>h.jest&&h.od>.08)))DLON.barki(SY.detectForVideo(vi,ms),W,H);else return;kosztR+=(performance.now()-t-kosztR)*.1}catch(e){console.warn('dłonie',e);RK=SY=null}}
// informacja o prywatności: wyraźna przed włączeniem kamery, drobna w trakcie
function ekran(w){document.body.classList.toggle('kam',w);uloz()}
function wylacz(t){strum?.getTracks().forEach(q=>q.stop());strum=null;vi.srcObject=null;cel=null;ekran(false);go.textContent='Turn on camera';go.setAttribute('aria-pressed',false);ze.hidden=true;pisz(t||'Camera is off. Kaja moves on her own.')}
go.onclick=async()=>{if(strum){wylacz();return}go.disabled=true;pisz('Allow the camera if the browser asks.');
 try{const s=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:480},facingMode:'user'}});vi.srcObject=s;await vi.play();strum=s;ekran(true);s.getVideoTracks()[0].onended=()=>wylacz('The camera was disconnected.');zero.od();DLON.ra.baza=null;czyt=new Czytnik();brak=0;ostV=-1;go.textContent='Turn off camera';go.setAttribute('aria-pressed',true);ze.hidden=false;go.blur();ruszyl(6000)}
 catch(e){pisz(e.name=='NotFoundError'?'No camera was found on this device.':e.name=='NotReadableError'?'Another program is using the camera. Close it and try again.':'The camera is blocked. Allow it in the browser settings for this page, then press the button again.')}
 go.disabled=false};
// with the camera on only Kaja is visible; the bar hides when nobody touches the page
let mysz=0;const ruszyl=(t=2500)=>{document.body.classList.add('awake');clearTimeout(mysz);mysz=setTimeout(()=>document.body.classList.remove('awake'),t)};
for(const n of['pointermove','pointerdown','keydown'])addEventListener(n,()=>ruszyl());
ze.onclick=()=>{zero.od();DLON.ra.baza=null;czyt=new Czytnik()};

// --- rozpoznawanie twarzy: biblioteka i model leżą obok strony ---
async function pobierz(n,krok){const r=await fetch(n);if(!r.ok)throw Error(n+' '+r.status);const c=r.body.getReader(),l=[];let s=0;for(;;){const{done,value}=await c.read();if(done)break;l.push(value);s+=value.length;krok(value.length)}const b=new Uint8Array(s);let o=0;for(const q of l){b.set(q,o);o+=q.length}return b}
const zPliku=async(n,krok)=>Uint8Array.from(atob(new TextDecoder().decode(await pobierz(n,krok))),c=>c.charCodeAt(0));
async function rozpoznawanie(){let s=0;const krok=n=>{s+=n;pisz(`Loading face tracking: ${Math.min(99,Math.round(s/14585496*100))}%`)};
 const[{FaceLandmarker},wasm,tekst]=await Promise.all([import('./vision_bundle.js'),pobierz('vision_wasm_internal.wasm',krok),pobierz('model.txt',krok)]);
 // model jest zapisany jako tekst (base64), bo serwis nie podaje stronom plików binarnych tego rodzaju
 const model=Uint8Array.from(atob(new TextDecoder().decode(tekst)),c=>c.charCodeAt(0));
 const url=URL.createObjectURL(new Blob([wasm],{type:'application/wasm'})),zrob=delegate=>FaceLandmarker.createFromOptions({wasmLoaderPath:new URL('vision_wasm_internal.js',document.baseURI).href,wasmBinaryPath:url},{baseOptions:{modelAssetBuffer:model.slice(),delegate},runningMode:'VIDEO',numFaces:1,outputFaceBlendshapes:true,outputFacialTransformationMatrixes:true});
 try{LM=await zrob('GPU')}catch(e){console.warn('bez karty graficznej',e);LM=await zrob('CPU')}DLON.plik=url}
// dłonie i barki dochodzą w tle, gdy twarz już działa; bez nich Kaja rusza się jak dotąd
async function rozpoznawanieRak(){if(DLON.rece)await DLON.obrazy();const{HandLandmarker,PoseLandmarker}=await import('./vision_bundle.js'),f={wasmLoaderPath:new URL('vision_wasm_internal.js',document.baseURI).href,wasmBinaryPath:DLON.plik},z=async(K,n,o)=>{const m=await zPliku(n,()=>0),d=g=>K.createFromOptions(f,{baseOptions:{modelAssetBuffer:m.slice(),delegate:g},runningMode:'VIDEO',...o});try{return await d('GPU')}catch(e){return d('CPU')}};
 if(DLON.rece)RK=await z(HandLandmarker,'model_dlonie.txt',{numHands:2,minHandDetectionConfidence:.4,minHandPresenceConfidence:.4,minTrackingConfidence:.35});SY=await z(PoseLandmarker,'model_sylwetka.txt',{})}

try{[BG]=await Promise.all([obraz('tlo.jpg'),wczytajTwarz()]);PT=new Portret($('pc'),new Twarz(false));PT.th=PT.ct=0;PT.w=0;uloz();let z;addEventListener('resize',()=>{clearTimeout(z);z=setTimeout(uloz,150)});requestAnimationFrame(klatka);await wczytajKlatki();window.PR={get PT(){return PT},get cel(){return cel},zero};
 try{await rozpoznawanie();go.disabled=false;pisz('Ready. Turn on the camera and Kaja will follow your face.');rozpoznawanieRak().catch(e=>console.warn('bez dłoni',e))}catch(e){console.error(e);pisz('Face tracking could not load. Kaja moves on her own. Reload the page to try again.')}}
catch(e){console.error(e);pisz('Kaja could not load. Reload the page.')}

// „Nagraj próbę”: jeden film, po lewej obraz z kamery (jak w lustrze), po prawej Kaja, na dole podpowiedź i to, co strona rozpoznała.
// Film powstaje w pamięci przeglądarki. Nic go nie wysyła; na dysk trafia dopiero po kliknięciu „Zapisz plik”.
// Na końcu filmu dopisane są pomiary twarzy z każdej chwili (blok, który odtwarzacze pomijają), żeby można było porównać je z tym, co zrobiła Kaja.
const KROKI=[['spokojna','Spokojna twarz','Popatrz prosto w ekran',4],['mowa','Mówienie','Policz na głos od jednego do dziesięciu',7],['lekki','Lekki uśmiech','',4],['szeroki','Szeroki uśmiech z zębami','',4],['smiech','Śmiech','Roześmiej się',5],['chochlik','Chochlik','Tak, jak wychodzi Ci sam',4],
 ['krzywyL','Krzywy uśmieszek w lewo','Unieś kącik ust po lewej stronie ekranu',4],['krzywyP','Krzywy uśmieszek w prawo','Unieś kącik ust po prawej stronie ekranu',4],['krzywi','Krzywienie się','Skrzyw rozchylone usta w bok',4],['uuu','Długie „uuu”','',4],['warga','Przygryziona warga','Wciągnij dolną wargę pod zęby',4],['jezyk','Język','Wystaw język',4],['smutek','Smutek','Zrób podkówkę',4],['zlosc','Złość','Zmarszcz brwi',4],
 ['obrot','Powolny obrót głowy','Najpierw w lewo, potem w prawo',9],['gora','Głowa w górę i w dół','Powoli',7]],PRZ=.9;
// punkty twarzy w pomiarach: usta (wargi z zewnątrz i od środka), nos, broda, policzki, oczy
const PKT=[...new Set([61,185,40,39,37,0,267,269,270,409,291,375,321,405,314,17,84,181,91,146,78,191,80,81,82,13,312,311,310,415,308,324,318,402,317,14,87,178,88,95,1,2,4,152,10,234,454,50,280,...PUNKTY])];
NAG={stan:'',
 el(t,x,k){const e=document.createElement(t);if(x!=null)e.textContent=x;if(k)e.className=k;return e},
 pokaz(k,...d){const n=this.np=document.getElementById('np');n.className=k||'';n.replaceChildren(...d);n.hidden=!d.length},
 guz(t,f,k){const b=this.el('button',t,k);b.onclick=f;return b},
 zapytaj(){if(this.stan=='leci'||this.stan=='start')return;this.czysc();if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){this.pokaz('',this.el('p','Ta przeglądarka nie umie nagrywać. Otwórz stronę w Chrome na komputerze.'),this.guz('Zamknij',()=>this.pokaz()));return}
  const s=Math.round(KROKI.reduce((a,k)=>a+k[3]+PRZ,0)/5)*5,p=this.el('p');p.append(this.el('b','Nagranie zostaje na Twoim urządzeniu.')," Będzie na nim Twoja twarz i Kaja obok siebie, bez dźwięku. Na dysk trafi dopiero, gdy klikniesz „Zapisz plik”. Strona nigdzie go nie wysyła.");
  this.pokaz('',this.el('h2','Nagraj próbę'),this.el('p',`Trwa około ${s} sekund. Po kolei pojawią się nazwy min, a Ty je robisz. Jeśli któraś nie wychodzi, zrób ją tak, jak umiesz.`),p,this.guz('Zacznij',()=>this.start(),'gl'),this.guz('Anuluj',()=>this.pokaz()))},
 czysc(){if(this.url)URL.revokeObjectURL(this.url);this.url=this.plik=null},
 start(){if(!vi.srcObject){this.pokaz();return}this.czysc();const c=this.c=document.createElement('canvas');c.width=1120;c.height=576;this.g=c.getContext('2d',{alpha:false});
  const T=KROKI.reduce((a,k)=>a+k[3]+PRZ,3),typ=['video/mp4;codecs=avc1.42E01F','video/mp4;codecs=avc1.4D401F','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));
  // plik ma się zmieścić w 30 MB
  this.st=c.captureStream(30);this.mr=new MediaRecorder(this.st,{mimeType:typ,videoBitsPerSecond:Math.min(2e6,22e6*8/T)});this.mp4=typ.startsWith('video/mp4');this.cz=[];this.D={wersja:1,kroki:[],pkt:PKT,zero:null,b:null,p:null,k:[],r:[]};
  this.mr.ondataavailable=e=>e.data.size&&this.cz.push(e.data);this.mr.onstop=()=>this.gotowe();this.mr.onerror=()=>this.koniec();
  this.i=-1;this.t0=performance.now();this.tk=this.t0;this.stan='start';this.pas=this.el('div',null,'pa');this.h=this.el('h2','Zaraz zaczynamy');this.o=this.el('small','3');this.pokaz('nagr',this.h,this.o,this.guz('Przerwij',()=>this.koniec()),this.pas);this.rysuj(this.t0);this.mr.start(1000)},
 krok(ms){const t=(ms-this.tk)/1000;if(this.stan=='start'){this.o.textContent=String(Math.max(1,3-Math.floor(t)));if(t<3)return;this.stan='leci'}else if(t<KROKI[this.i][3]+PRZ)return this.pasek(t);
  this.i++;this.tk=ms;if(this.i>=KROKI.length){this.koniec();return}const[k,n,o]=KROKI[this.i];this.D.kroki.push([k,Math.round(ms-this.t0)]);this.h.textContent=n;this.o.textContent=(o?o+'. ':'')+`${this.i+1} z ${KROKI.length}`},
 // pierwsze 0,9 s każdej miny to czas na przeczytanie
 pasek(t){this.pas.style.width=cl((t-PRZ)/KROKI[this.i][3])*100+'%'},
 // wołane zaraz po narysowaniu Kai, bo potem jej płótno jest już puste
 klatka(ms){if(this.stan!='leci'&&this.stan!='start')return;this.krok(ms);if(this.stan=='leci'||this.stan=='start'){this.D.r.push(Math.round(ms-this.t0));this.rysuj(ms)}},
 rysuj(ms){const g=this.g,v=vi,PT=PR.PT,w=v.videoWidth,h=v.videoHeight,S=PT.cv;g.fillStyle='#14181b';g.fillRect(0,0,1120,576);
  if(w){const s=Math.min(640/w,480/h);g.save();g.translate(320+w*s/2,240-h*s/2);g.scale(-s,s);g.drawImage(v,0,0);g.restore()}
  g.fillStyle='#4a4540';g.fillRect(640,0,480,480);const q=Math.min(S.width,S.height);g.drawImage(S,S.width/2-q/2,S.height-q,q,q,640,0,480,480);
  const k=this.i>=0?KROKI[Math.min(this.i,KROKI.length-1)]:null,X=this.X||{},t=(ms-this.tk)/1000;g.fillStyle='#e9ebe7';g.textBaseline='middle';g.font='800 25px Alegreya,Georgia,serif';g.fillText(k?`${this.i+1}. ${k[1]}`:'Start',14,503);g.font='500 19px Alegreya,Georgia,serif';g.fillStyle='#c5cbcb';g.fillText(((ms-this.t0)/1000).toFixed(1)+' s'+(k?t<PRZ?'  przygotowanie':'  teraz':''),14,534);
  g.fillText('Kaja: '+(Object.entries(X).filter(x=>x[1]>.2).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([n,v])=>n+' '+v.toFixed(1)).join(', ')||'spokojna')+(this.L?`   usta ${this.L}`:''),330,503,776);
  g.fillText(`obrót ${Math.round(PT.th)}, góra ${Math.round(PT.tw.pi||0)}`,330,534);if(k){g.fillStyle='#c4552f';g.fillRect(0,570,1120*cl((t-PRZ)/k[3]),6)}},
 // liczby z rozpoznawania twarzy: b to wyrazy z biblioteki, p to nasze pomiary, l to punkty twarzy, x to odcienie Kai
 pomiar(p,b,l,c,R){if(this.stan!='leci'&&this.stan!='start')return;const D=this.D,z=(v,n)=>Math.round(v*n)/n;D.zero??=PR.zero.z;D.b??=b.map(q=>q.categoryName);D.p??=Object.keys(p);D.wym??=[vi.videoWidth,vi.videoHeight];this.X={...R.X};this.L=c.lan?c.lan+(c.lt||0).toFixed(1):'';
  D.k.push({t:Math.round(performance.now()-this.t0),b:b.map(q=>z(q.score,1e3)),p:D.p.map(k=>z(p[k],1e4)),l:PKT.flatMap(i=>[z(l[i].x,1e4),z(l[i].y,1e4),z(l[i].z,1e4)]),x:Object.fromEntries(Object.entries(R.X).filter(q=>q[1]>.03).map(([k,v])=>[k,z(v,100)])),u:[c.lan||'',z(c.lt||0,100),z(c.mo,100),z(c.ux,100),z(c.sz,100),z(R.mowa,100)]})},
 koniec(){if(this.stan!='leci'&&this.stan!='start')return;this.stan='pisze';this.pokaz('',this.el('p','Składam plik.'));if(this.mr.state!='inactive')this.mr.stop();else this.gotowe()},
 async gotowe(){if(this.stan!='pisze')return;this.st.getTracks().forEach(t=>t.stop());let ogon=new Uint8Array(0);
  try{const z=new Uint8Array(await new Response(new Blob([JSON.stringify(this.D)]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()),m=new TextEncoder().encode('KAJA1'),n=m.length+z.length;
   // mp4: blok „free”, webm: element Void; jedno i drugie jest w formacie przewidziane na dane do pominięcia
   const gl=this.mp4?new Uint8Array(8):new Uint8Array(9),d=new DataView(gl.buffer);if(this.mp4){d.setUint32(0,n+8);gl.set([102,114,101,101],4)}else{gl[0]=0xEC;gl[1]=1;d.setUint32(5,n)}
   ogon=new Uint8Array(gl.length+n);ogon.set(gl);ogon.set(m,gl.length);ogon.set(z,gl.length+m.length)}catch(e){console.warn('bez pomiarów',e)}
  this.plik=new Blob([...this.cz,ogon],{type:this.mp4?'video/mp4':'video/webm'});this.cz=[];this.c=this.g=this.D=null;this.stan='jest';this.url=URL.createObjectURL(this.plik);this.wynik()},
 wynik(t){const v=this.el('video');v.src=this.url+'#t=4';v.controls=v.muted=v.playsInline=true;const s=this.el('p',t||`Nagranie gotowe (${Math.max(1,Math.round(this.plik.size/1e6))} MB). Obejrzyj je i zapisz, jeśli jest w porządku.`);s.setAttribute('role','status');
  this.pokaz('',s,v,this.guz('Zapisz plik',()=>this.zapisz(),'gl'),this.guz('Nagraj od nowa',()=>this.zapytaj()),this.guz('Usuń nagranie',()=>{this.czysc();this.stan='';this.pokaz()}))},
 async zapisz(){const d=new Date(),p=n=>String(n).padStart(2,'0'),filename=`kaja-proba-${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.${this.mp4?'mp4':'webm'}`;
  // na claude.ai plik zapisuje okienko Claude, na zwykłej stronie robi to przeglądarka
  if(!window.claude?.use){const a=this.el('a');a.href=this.url;a.download=filename;a.click();this.wynik('Plik zapisany w folderze Pobrane: '+filename);return}
  try{const z=await this.zap;if(!z)throw{code:'unavailable'};await z.save({filename,data:this.plik});this.wynik('Plik zapisany: '+filename)}
  catch(e){this.wynik(e.code=='declined'?'Plik nie został zapisany. Kliknij „Zapisz plik” jeszcze raz, jeśli chcesz go zachować.':e.code=='rate_limited'?'Odczekaj chwilę i kliknij „Zapisz plik” jeszcze raz.':'Tutaj nie da się zapisać pliku. Otwórz stronę w Chrome na komputerze i nagraj jeszcze raz.')}}};
NAG.zap=window.claude?.use?window.claude.use('downloads'):null;
// ukryta karta zatrzymuje rysowanie, więc nagranie kończy się na tym, co już jest
document.addEventListener('visibilitychange',()=>{if(document.hidden)NAG.koniec()});

// Jeden zestaw min na stronie z kamerą. Pierwsza grupa (Z_KAMERY z kamera.js) włącza się sama, przyciskiem można ją podejrzeć. Dalej: dawne miny Kai (stara: nazwa scenki z twarz.js) razem z dorobionymi.
// Nowe są tylko tutaj, nie w grze i nie w „Próbie ruchu”. L i R to lewa i prawa strona ekranu (jak w lustrze).
// o powieka górna, dl dolna, by brew w górę, bi brew w dół (minus: żal), look i gy spojrzenie, mc kącik ust, ux usta w bok, zb zęby, sz szerokość ust, zy miękki uśmiech, lan i lt narysowany uśmiech z zębami (ciąg i miejsce w nim), jez język, nos zmarszczony, wes śmiejące się zamknięte oczy, ru rumieniec, gr grzywka na oczy, hy schowanie w kołnierz.
const oba=(n,v)=>({[n+'L']:v,[n+'R']:v}),stare=b=>Object.keys(MINY).filter(n=>!!MINY[n].b==b).map(n=>({n:MINY[n].n,stara:n}));
const GRUPY=[
 {n:'Odcienie, które czyta z Twojej twarzy',zywe:1,m:Object.entries(Z_KAMERY).map(([k,m])=>({...m,k}))},
 {n:'Wzorce z nagrań',zywe:1,m:WZORCE},
 {n:'Nieśmiałe gesty',m:[{n:'Dokłada je sama',przel:1},...Object.entries(GESTY).map(([k,g])=>({n:g.n,gest:k,czas:g.czas,s:1,p:{...Z_KAMERY.cien.p,...(k=='zamyka'||k=='siebie'?{lan:'C',lt:.8,...oba('mc',.5)}:{})}}))]},
 {n:'Od środka',m:[...stare(false),
  {n:'Uśmiech do siebie',p:{mcL:.42,mcR:.52,...oba('o',.42),gy:.7,...oba('by',.1),...oba('bi',-.35),ru:.5,zy:1,gr:.25}},
  {n:'Uśmiech w kołnierz',p:{lan:'C',lt:.6,...oba('mc',.5),...oba('o',.7),...oba('by',.2),...oba('bi',-.6),gy:.15,ru:.9,zy:1,hy:.8,zr:1.2}},
  {n:'Nieobecna',p:{...oba('o',.5),...oba('look',.35),gy:.15,...oba('by',.05),...oba('bi',-.15),mp:.1,zr:1.25}},
  {n:'Nic nie powie',p:{...oba('o',.56),...oba('dl',.12),mp:.6,mcL:-.06,mcR:-.12,...oba('by',-.05)}},
  {n:'Zmęczone powieki',p:{oL:.34,oR:.4,...oba('bi',-.3),...oba('by',.12),...oba('mc',-.12),zr:1.1}},
  {n:'Smutne oczy',p:{...oba('o',.85),...oba('bi',-.95),...oba('by',.35),...oba('mc',-.5),gy:-.2,zr:1.4}}]},
 {n:'Reakcje na świat',m:[...stare(true),
  {n:'Osłupienie',p:{...oba('o',1.25),...oba('by',1),mo:.75,dz:.3,zr:.55}},
  {n:'Obrzydzenie',p:{nos:1,mcL:-.6,mcR:.1,ux:-.25,...oba('o',.42),...oba('dl',.45),...oba('bi',.75),...oba('by',-.2)}},
  {n:'Foch',p:{...oba('mc',-.45),dz:.45,...oba('o',.45),...oba('bi',.5),lookL:.85,lookR:.85,gy:-.25,ru:.35}}]},
 {n:'Zaczepki',m:[
  {n:'Język',p:{jez:1,...oba('mc',.55),oR:0,oL:.72,byL:.3}},
  {n:'Hehe',p:Z_KAMERY.hehe.p},
  {n:'Język, złośliwie',p:{jez:1,...oba('mc',-.1),...oba('o',.5),...oba('dl',.35),...oba('bi',.55),nos:.6}},
  {n:'Śmieją się oczy',p:{...oba('mc',.85),...oba('o',0),wes:1,...oba('by',.25),ru:.5,zy:1}},
  {n:'Szeroki uśmiech',p:{...Z_KAMERY.zyczliwy.p,lt:2,...oba('mc',1),mo:.5,...oba('o',.76),...oba('dl',.42),ru:.75}},
  {n:'Uniesiona brew',p:{byR:1.25,byL:-.35,biL:.45,oL:.5,oR:.8,mcL:-.1,mcR:.12}},
  {n:'Zez',p:{lookL:1.05,lookR:-1.05,...oba('o',.85),gy:.15,dz:.3}}]},
 {n:'Dodatki do każdej miny',m:[{n:'Grzywka na oczy',d:1,p:{gr:.85}},{n:'Schowana w kołnierz',d:1,p:{hy:.9}},{n:'Rumieniec',d:1,p:{ru:1.6}},{n:'Łzy',d:1,p:{lza:1}},{n:'Kropla potu',d:1,p:{pot:1}}]}];
const MINY_K=GRUPY.flatMap(g=>g.m);

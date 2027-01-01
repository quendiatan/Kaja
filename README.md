# Kaja: ruch z kamery

Komiksowa Kaja powtarza ruchy Twojej twarzy: obrót i przechył głowy, spojrzenie, mruganie, brwi i usta, także kształt ust przy mówieniu. Każda część twarzy idzie za Twoją osobno i w swoim natężeniu, a rozpoznany nastrój (na przykład cień uśmiechu, chochlik, powątpiewanie, smutek) lekko dociąga całość; kilka nastrojów może nakładać się naraz. Dodatkowe miny włącza się przyciskami.

Kaja powtarza też gesty: narysowane dłonie (24 układy) wyginają się za Twoimi palcami, a ramiona idą za Twoimi barkami. Jeśli komputer zwalnia, przycisk „Dłonie i barki z kamery” na górze panelu to wyłącza.

## Prywatność

Obraz z kamery zostaje na Twoim urządzeniu. Strona nigdzie go nie wysyła. Zapisuje go tylko wtedy, gdy klikniesz „Nagraj próbę”: powstaje film z Twoją twarzą i Kają obok siebie (bez dźwięku) razem z pomiarami twarzy, a plik trafia na Twój dysk dopiero po kliknięciu „Zapisz plik”.

- Twarz rozpoznaje program działający w Twojej przeglądarce. Po wczytaniu strony działa on także bez internetu.
- Strona ma wpisaną blokadę połączeń z innymi adresami niż jej własny (Content-Security-Policy w `index.html`).
- Strona nie używa ciasteczek ani statystyk.
- Serwer, na którym leży strona, widzi samo jej otwarcie, jak przy każdej stronie w internecie.

## Kaja zamiast kamery w rozmowie

Przycisk „Tylko Kaja” zostawia w oknie sam obraz postaci. Program OBS Studio może przechwycić to okno (Przechwytywanie okna) i podać je dalej jako „OBS Virtual Camera”, którą wybiera się w rozmowie wideo zamiast zwykłej kamery. Rozmówca widzi wtedy Kaję, a nie Twoją twarz.

- Okna z Kają nie minimalizuj i nie zasłaniaj w całości, bo przeglądarka zatrzyma wtedy ruch. Wystarczy, że widać jego kawałek.
- Po ruszeniu myszą pojawia się pasek z przyciskami, w tym „Zielone tło” do wycinania postaci. Wyjście także klawiszem Esc.

## Uruchomienie

Strona działa pod adresem https://quendiatan.github.io/Kaja/ po włączeniu GitHub Pages: Settings, Pages, Branch: main, Save. Otwarcie pliku `index.html` prosto z dysku nie zadziała.

## Cudze części

- Rozpoznawanie twarzy: MediaPipe Tasks Vision 0.10.21, Google, licencja Apache 2.0 (`licencje/`).
- Czcionka Alegreya, licencja SIL OFL 1.1 (`licencje/`).

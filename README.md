# Autofixer: ekran główny aplikacji dla kierowców

Demo zadania praktycznego: ekran główny w React Native + Expo + TypeScript, bez backendu, z danymi w lokalnych plikach JSON. Po otwarciu aplikacja odpowiada na jedno pytanie kierowcy: **„Czy moje auto jest OK i co dalej?”**

## Jak uruchomić w emulatorze

Potrzebne: Node.js 20 lub nowszy oraz emulator Androida (Android Studio → Device Manager) albo, na macOS, symulator iOS (Xcode).

```bash
git clone https://github.com/Radixos/autofixer-home.git
cd autofixer-home
npm install
npx expo start
```

W terminalu Expo naciśnij `a` (Android) albo `i` (iOS). Expo sam zainstaluje Expo Go w emulatorze i otworzy aplikację. Na telefonie: zainstaluj Expo Go i zeskanuj kod QR z terminala (telefon i komputer w tej samej sieci).

Sprawdzanie kodu:

```bash
npm test            # testy logiki i danych (Jest)
npm run typecheck   # TypeScript strict
npm run lint        # ESLint (konfiguracja Expo)
```

Sprawdzone na: Expo SDK 58, React Native 0.88, emulator Pixel 8 z Androidem 16, Node 24.

## Co zobaczysz (ok. minuta)

1. **Škoda Octavia**: stan „Możesz jechać”. Pierścień pokazuje, ile zostało do wymiany klocków, a lista „Najbliższe” jest posortowana według pilności.
2. **„Zmień ▾”**: menu rozwija się spod przycisku. **Toyota Yaris** ma klocki po limicie, więc stan to „Nie jedź” (ryzyko dla bezpieczeństwa).
3. **„Co mogę zrobić?”** albo dotknięcie wiersza otwiera drawer od dołu. Za każdym razem jest w nim **inna losowa wskazówka**, **wykres** (ile zostało z okresu serwisowego) i **zdjęcie części**. Dalej masz do wyboru: „Napraw sam”, „Kup części”, „Zapytaj mechanika” i „Już zrobione”.
4. **„Napraw sam”**: trudność, czas, narzędzia, losowa wskazówka do naprawy, zdjęcie i wykres kosztów (serwis marki, warsztat, Ty). **„Wybierz części”** pokazuje 3 oferty, zestaw drobnych części (pomija to, co już kupiłeś) i czy dostawa zdąży przed limitem.
5. **„Już zrobione”**: drawer się zamyka, a wiersz płynnie przesuwa się do sekcji „Zrobione”. Stan auta się przelicza. „Cofnij” przywraca poprzedni termin.
6. **„Zapytaj mechanika”**: odpowiedź pisze się słowo po słowie, z poziomem pewności i źródłami z danych auta.

Drawer zamykasz gestem w dół, dotknięciem tła, przyciskiem „×” albo przyciskiem Wstecz.

## Notatka decyzyjna

Kierowca nie potrzebuje tabeli danych, tylko decyzji w dwie sekundy, dlatego ekran zaczyna się od jednego zdania i statusu liczonego z danych (przebieg, daty, ryzyko: bezpieczeństwo, prawo, komfort). Drawer to ścieżka „co z tym zrobić”, która prowadzi do tego, co Autofixer sprzedaje: części dopasowanych po VIN, zestawu do całej naprawy i oszczędności względem warsztatu. Mechanik AI jest celowo atrapą: pokazuje, gdzie taka funkcja siedzi i jakie ma zasady (odpowiada z danych auta, podaje źródła i pewność, nie zgaduje). Drawer jest własny (Reanimated + Gesture Handler), żeby sprężyna, opór przy ciągnięciu w górę i haptyka przy progu zamknięcia były dokładnie takie, jak chciałem. Pełna lista decyzji z uzasadnieniami: [DECISIONS.md](DECISIONS.md).

## Ruch i haptyka

- Drawer otwiera się sprężyną i podąża za palcem. Zamyka się po przekroczeniu 25% wysokości albo po szybkim ruchu i zachowuje prędkość palca. Treść wchodzi kolejno, a słupki wykresu rosną z opóźnieniem.
- Cały ruch działa w wątku UI (worklety), więc szybkie ponowne otwieranie nie skacze. Przy włączonym „ograniczeniu ruchu” animacje zamieniają się w krótkie przejścia.
- Przy dużej czcionce systemowej treść drawera się przewija, a za pasek u góry nadal można go przeciągnąć.
- Haptyka (Android: `performAndroidHapticsAsync`, iOS: `impactAsync`) działa przy otwarciu, zamknięciu, przekroczeniu progu zamknięcia, zmianie auta, „zrobione”, cofnięciu i wyborze oferty. Mapa zdarzeń jest w `src/theme/index.ts`. Emulator nie wibruje, więc w trybie deweloperskim każde zdarzenie trafia do logu jako `[haptic] nazwa`.

## Struktura kodu

```
src/
  data/       pliki JSON (auta, instrukcje, wskazówki) i typy; jedyne rzutowanie JSON na typy
  domain/     czysta logika bez Reacta: stan auta, teksty po polsku, zestaw części, losowanie wskazówki
  features/
    home/     ekran główny: nagłówek z menu aut, karta stanu, lista, karta mechanika
    sheet/    treści drawera i ich routing (useSheet, SheetRouter)
  ui/         wspólne klocki: Sheet (drawer), Button, Text, pierścień, haptyka
  theme/      kolory, typografia, odstępy, ruch, haptyka w jednym miejscu
```

Jak rozbudować w 30 minut:
- **Nowa pozycja serwisowa**: wpis w `cars.json` i 2+ wskazówki w `tips.json`. Testy danych pilnują reszty.
- **Nowa instrukcja**: wpis w `fixes.json` i `fixId` w pozycji.
- **Nowy widok w drawerze**: tryb w `useSheet.ts` i gałąź w `SheetRouter.tsx`.

Testy (66) sprawdzają tylko prawdziwą logikę: reguły stanu, polską odmianę i daty, zestaw i dostawę, losowanie bez powtórki, spójność danych oraz kontrast kolorów (WCAG).

## Porównanie z konkurencją

Porównanie z Autodoc, Autodoc Club, Yanosik, Fuelio, Drivvo i Carly na podstawie opisów w sklepach i recenzji. Ocena dotyczy tego demo, nie gotowego produktu.

**Gdzie to demo jest lepsze**

| Obszar | To demo | Konkurencja |
|---|---|---|
| Pierwszy ekran daje decyzję | Jedno zdanie i status z danych auta. | Autodoc otwiera wyszukiwarkę części, Fuelio i Drivvo dziennik wpisów, Yanosik kafelki usług. |
| Pewność przy samodzielnej naprawie | Trudność, czas, narzędzia, wskazówka i koszt: serwis marki, warsztat, Ty. | Autodoc ma poradniki, ale osobno od zakupu. |
| Część, która pasuje | Oferty dopasowane po VIN, zestaw drobnych części do całej naprawy. | Autodoc sprawdza dopasowanie bez diagnozy; Carly diagnozuje bez sprzedaży części. |
| Historia zamówień | Zestaw pomija to, co kierowca już kupił, i prosi o potwierdzenie. | Nie znalazłem tego u konkurencji. |
| Dostawa a pilność | „Zdążysz: zostało ok. 26 dni jazdy”. | Sklepy podają tylko datę dostawy. |
| Polskie terminy z ryzykiem | OC i przegląd jako wymóg prawny, opony zimowe jako ostrzeżenie. | Yanosik ma usługi, ale bez reguł ryzyka i części. |
| Mechanik AI z dowodami | Pewność i źródła; przy braku danych mówi to wprost. | Brak odpowiednika. |
| Zaufanie | Bez reklam i subskrypcji. | Częste skargi: reklamy (Drivvo, Yanosik), subskrypcje (Carly). |

**Gdzie ustępuje**

| Obszar | Brak w demo | Kto to ma |
|---|---|---|
| Dane wejściowe | Brak wpisywania przebiegu, OBD i importu. | Fuelio, Drivvo, Carly. |
| Diagnostyka | Brak odczytu błędów. | Carly. |
| Koszty eksploatacji | Brak dziennika paliwa i wydatków. | Fuelio, Drivvo. |
| Poradniki | Jedna instrukcja (klocki przód). | Autodoc Club (ok. 2 500). |
| Zakup | Koszyk bez płatności i śledzenia. | Autodoc. |
| Usługi w drodze | Brak nawigacji i wyszukiwarki warsztatów. | Yanosik. |
| Konto | Brak logowania, synchronizacji, powiadomień. | Drivvo, Fuelio. |
| AI | Odpowiedzi przygotowane wcześniej. | Nikt w badanej grupie. |

## Treści przykładowe (do podmiany)

- Auta, przebiegi, terminy i zamówienia w `src/data/cars.json`; „dzisiaj” jest stałe (`asOf: 2026-12-13`), żeby demo zawsze pokazywało te same stany.
- Ceny, oferty i nazwy magazynów („Magazyn Warszawa” itd.) zamiast prawdziwych dystrybutorów; koszty w serwisie i warsztacie są szacunkowe.
- „Pasuje do VIN” to założenie danych, nie prawdziwe sprawdzenie.
- Odpowiedzi mechanika AI to szablony wypełniane danymi auta, nie model językowy.
- Wskazówki i instrukcja to teksty przykładowe, nie poradnik serwisowy.
- Zdjęcie: „Brake pads fitted with spring anchor.jpg”, autor A7N8X, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Brake_pads_fitted_with_spring_anchor.jpg), licencja [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), bez zmian.

## Jak pracowałem z AI

Na co dzień pracuję w .NET/C#; React Native i Expo poznawałem przy tym zadaniu, więc całość zbudowałem z Claude Code (Claude Opus) w jednej sesji. Eksport sesji: [docs/ai-session.md](docs/ai-session.md) (do czytania) i [docs/ai-session-raw.zip](docs/ai-session-raw.zip) (pełne pliki sesji i podagentów). Usunąłem z nich tylko mój e-mail, treść prywatnego zestawu reguł agenta, prompt systemowy aplikacji i ścieżki do ~/.claude; każde takie miejsce jest oznaczone. Eksport powstał o 18:09, przed publikacją nagrania i szkicem odpowiedzi na maila.

Używam własnego, prywatnego zestawu reguł i umiejętności dla agenta. Wymusza on kolejność pracy: pytania o decyzje projektowe przed kodem (z numerowaną listą decyzji), logowanie pomysłów poza zakresem zamiast ich wdrażania, testy tylko dla prawdziwej logiki, a na koniec przegląd przez świeżych agentów, którzy nie pisali kodu. Do researchu (konkurencja, zdjęcie z wolną licencją) i przeglądów agent uruchamiał osobnych podagentów. Ich wnioski trafiały na czat, a ja decydowałem, co przyjąć.

Na końcu trzech świeżych recenzentów (standardy kodu, zgodność z mailem, UX) znalazło między innymi: brak przewijania drawera przy dużej czcionce, za słaby kontrast białego tekstu na pomarańczowym przycisku i to, że pierwszy drawer nie miał zdjęcia ani wykresu. Wszystko zostało poprawione i jest opisane w [DECISIONS.md](DECISIONS.md) i [IDEAS.md](IDEAS.md).

### Moje poprawki i decyzje w trakcie

- Przełączanie aut stukaniem nie skaluje się przy wielu autach, więc zamieniłem je na menu, które rozwija się spod przycisku, a nie od dołu ekranu.
- „Zrobione” przestawiało listę i rozpraszało. Pozycja teraz płynnie zjeżdża do osobnej sekcji, dopiero po zamknięciu drawera.
- Zamiast przycisku „Zrobione” w wierszu jest jeden drawer ze wszystkimi sposobami rozwiązania problemu.
- Zestaw części ma uwzględniać historię zamówień (śruby kupione wcześniej), oferty dystrybutorów i to, czy dostawa zdąży.
- Mechanik AI ma być demonstracją miejsca i działania funkcji, nie prawdziwym modelem.
- Wybrałem zdjęcie spośród kandydatów i zrezygnowałem z wejścia do sklepu w tym demo (jest w pomysłach).
- Zdefiniowałem regułę „Nie jedź”: tylko ryzyko dla bezpieczeństwa albo konsekwencje prawne.

## Czas

Ok. 1 h 40 min do wersji finalnej kodu (13.12.2026, 16:08–17:49). Przeglądy, poprawki po nich, README, test czystego klonu, nagranie i eksport zajęły kolejne ok. 30 min (do 18:18). Rzeczywiste godziny bez zaokrąglania są w [TIMELOG.md](TIMELOG.md).

## Co zrobiłbym dalej

1. Zapisywanie stanu (zrobione, koszyk) lokalnie, a potem w backendzie .NET.
2. Prawdziwy mechanik AI: model z narzędziami do danych auta i katalogu części, z tymi samymi zasadami (źródła, pewność, bez zgadywania).
3. Koszyk z płatnością, śledzeniem zamówienia i statusem „Klocki w drodze” na ekranie głównym.
4. Wpisywanie przebiegu i historii serwisowej, uzupełnianej z zamówień.
5. Więcej instrukcji (olej, opony) i pomoc przy terminach (oferty OC, rezerwacja przeglądu).

Pełna lista z priorytetami: [IDEAS.md](IDEAS.md).

## Nagranie

[docs/demo.mp4](docs/demo.mp4): 45 s z emulatora Pixel 8, nagrane z czystego klonu repozytorium. Kolejno: ekran główny, zmiana auta na stan „Nie jedź”, drawer, zamknięcie gestem, ponowne otwarcie z inną wskazówką, „Napraw sam” i „Już zrobione” z przesunięciem pozycji do „Zrobione”. Punkty dotyku są włączone, żeby było widać gesty. Emulator nie wibruje; haptykę widać w logu.

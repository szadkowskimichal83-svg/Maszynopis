# DESIGN.md — System projektowy „Brudnopis” (anty-AI-slop)

## 1. Teza estetyczna
**Polski druk redakcyjny spotyka ciszę iA Writera.**
Interfejs ma przypominać dobrze złożony magazyn literacki (*Pismo*, *Dwutygodnik*), kartkę z notatnika i biurko redaktora z czerwonym ołówkiem — nigdy generyczny szablon startupu SaaS.

Typografia *jest* interfejsem. Jeśli element nie pomaga pisać, myśleć albo redagować — znika.

---

## 2. Lista twardych zakazów (Zero AI Slop)
Przed wygenerowaniem jakiegokolwiek komponentu obowiązują następujące zakazy:

- **ZAKAZ fontów domyślnych AI:** `Inter`, `Roboto`, `Space Grotesk`, `Poppins`.
- **ZAKAZ fioletowych/indygo gradientów**, tekstów z gradientem (`bg-clip-text`), poświat (`blur` blobs) i szklanych kart (`glassmorphism`).
- **ZAKAZ generycznego układu SaaS:** wyśrodkowany hero + 2 pigułkowe przyciski + rząd 3 identycznych kart z ikonkami w zaokrąglonych kwadratach.
- **ZAKAZ kafelków w kafelkach i dużych zaokrągleń:** brak `rounded-2xl` / `rounded-3xl` oraz ciężkich cieni (`shadow-lg`, `shadow-xl`). Maksymalny promień krawędzi: `2px`–`4px`.
- **ZAKAZ fałszywego social proofu i sztucznego copywritingu:** żadnych wymyślonych liczb („10 000 zadowolonych autorów”), żadnych fałszywych opinii, żadnych emotikonów (`✨`, `🚀`, `🔥`), żadnych haseł typu *„odblokuj potencjał AI”* ani *„wynieś pisanie na wyższy poziom”*.
- **ZAKAZ mieszania ról:** produkt nie wspomina nigdzie o zewnętrznych tytułach prasowych ani stanowisku redaktora naczelnego — warsztat jest komunikowany wyłącznie jako **metodyka redaktora z 20-letnim doświadczeniem**.

---

## 3. Paleta barw i fotografia — Czysta Biel, Pracownia i Zieleń Biblioteczna

Zamiast płaskiej, wypranej szaro-beżowej powierzchni (która sama stała się kliszą AI), projekt łączy **prawdziwą, ciepłą fotografię analogową 35mm** (półki z książkami, dębowe biurko, czerwony ołówek, mosiężna lampa) z **czystą, wysokokontrastową białą kartką (`#FFFFFF`)** i głębokimi kolorami z realnej biblioteki:

- `--bg-paper`: `#FFFFFF` (czysta, wyraźna biała kartka położona na fotograficznym tle pracowni)
- `--bg-subtle`: `#FAF6EF` (delikatna kość słoniowa wyłącznie na wyróżnienia i metryki)
- `--bg-forest`: `#1C3B2E` (głęboka biblioteczna zieleń — przyciski główne, pas prywatności, plan Warsztat)
- `--bg-walnut`: `#1C1510` (ciepły orzech — paski i przyciemnienia nad fotografiami)
- `--ink-primary`: `#141210` (wyraźny, ostry atrament)
- `--ink-secondary`: `#4A423A` (ciepły grafit-orzech, nie zimna szarość)
- `--accent-editor`: `#A82422` (czerwony ołówek korektorski)
- `--accent-brass`: `#C8923B` / `#E5B869` (ciepły mosiądz lampy i słonecznego drewna)

### Cztery otoczenia edytora (`/pisz`)
1. **Pracownia (domyślne):** biała kartka `#FFFFFF` na tle fotografii regałów z książkami i dębowego biurka w porannym świetle (`/images/hero-library.jpg`).
2. **Biblioteka:** biała kartka na tle biblioteki z wysokimi półkami, oknem i mosiężną lampą (`/images/warsaw-shelves.jpg`).
3. **Biel:** czysta, jasna biała strona bez tła fotograficznego.
4. **Noc:** wieczorna, przyciemniona biblioteka z ciepłą kością słoniową tekstu.

---

## 4. Typografia (z pełnym `latin-ext` dla polszczyzny)

1. **Nagłówki i edytor (Szeryf redakcyjny):** `Newsreader` (variable, z pełnym *italic* oraz *optical sizing*). Znakomicie rysuje polskie znaki (*ą, ć, ę, ł, ń, ó, ś, ź, ż*).
2. **Interfejs i teksty użytkowe (Bezszeryf neutralny):** `Source Sans 3` (czysty, czytelny, drukarski partner szeryfu).
3. **Licznik słów, daty, indeksy sekcji, metki korektorskie:** `IBM Plex Mono` z `font-variant-numeric: tabular-nums` (cyfry nie przeskakują podczas pisania).

### Zasady składu edytora
- Szerokość kolumny tekstu: `max-w-[64ch]` (60–70 znaków na wiersz).
- Rozmiar pisma w edytorze: `20px` (mobile `18px`), interlinia `1.82`.
- Kursor w kolorze `--accent-editor`.

---

## 5. Architektura interakcji i cisza wizualna

- **Landing page:** asymetryczny układ kolumnowy oddzielony liniami `1px`, numeracja sekcji (`01`, `02`, `03`, `04`). W pierwszej sekcji — **prawdziwa, żywa kartka do pisania** (można zacząć pisać bez zakładania konta), a nie dekoracyjny obrazek.
- **Edytor Zen (`/pisz`):**
  - po 2 sekundach ciągłego pisania górny pasek przygasa do `opacity: 0.14`, wraca natychmiast po ruchu myszy lub najechaniu,
  - u samej góry biegnie cienka `2px` linia postępu od `0` do `750` słów; po przekroczeniu `750` zmienia kolor z grafitu na zieleń atramentową (`--accent-done`),
  - autozapis lokalny w `localStorage` po każdej zmianie + jedno kliknięcie na eksport `.md` / `.txt`.
- **Tryb „Na biurku redaktora”:**
  - domyślnie **zamknięty i milczący** — nigdy nie przerywa pisania,
  - otwierany świadomie jako prawy margines korektorski (jak notatki czerwonym ołówkiem obok maszynopisu),
  - pokazuje konkretne, nienachalne uwagi warsztatowe: długie zdania (zadyszka rytmu), wata słowna i klisze, powtórzenia słów w sąsiedztwie, siła pierwszego zdania oraz **pytanie redaktora** oparte na dekalogu redaktorskim (z gotowym podpięciem pod API modelu AI).

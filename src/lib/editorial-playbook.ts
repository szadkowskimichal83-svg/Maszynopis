/**
 * Dekalog redaktora prowadzącego — fundament asystenta pisania książek.
 *
 * Wydzielony jako osobny moduł, abyś mógł tu wpisać własne zasady redakcji
 * książek oraz autorskie przykłady „przed i po” (do których masz pełnię praw).
 */

export interface EditorialPrinciple {
  id: string;
  number: string;
  title: string;
  description: string;
  exampleBefore?: string;
  exampleAfter?: string;
}

export const EDITORIAL_PRINCIPLES: EditorialPrinciple[] = [
  {
    id: "os-ksiazki",
    number: "01",
    title: "Każdy rozdział musi pchać książkę naprzód",
    description:
      "Jeśli wyjęcie rozdziału nic nie zmienia w głównej tezie albo losach bohatera — ten rozdział jest tylko dygresją. Zanim zaczniesz pisać, zapisz w jednym zdaniu, co czytelnik ma zrozumieć lub poczuć na jego końcu.",
  },
  {
    id: "otwarcie-rozdzialu",
    number: "02",
    title: "Otwieraj sceną lub konfliktem, nie wstępem z lotu ptaka",
    description:
      "Pierwsza strona rozdziału prawie zawsze bywa rozbiegiem. Wytnij ogólny wykład wprowadzający i wrzuć czytelnika od razu w konkretną sytuację, rozmowę albo spór.",
    exampleBefore:
      "W dzisiejszych czasach przemiany społeczne na przestrzeni ostatnich dekad w dużej mierze wpłynęły na to, jak funkcjonują małe polskie miasta.",
    exampleAfter:
      "O szóstej rano pod zamkniętym dworcem w Skarżysku stoi tylko dwóch ludzi i autobus do Warszawy, który spóźnia się już trzeci raz w tym tygodniu.",
  },
  {
    id: "pokazuj",
    number: "03",
    title: "Konkret zamiast etykiet i streszczeń",
    description:
      "Nie pisz, że bohater był zdenerwowany albo że spotkanie było trudne. Pokaż detal, cytat, gest albo fakt, po którym czytelnik sam to zobaczy.",
  },
  {
    id: "wata",
    number: "04",
    title: "Tnij watę słowną i asekuracje",
    description:
      "Słowa typu „poniekąd”, „w pewnym sensie”, „nie da się ukryć” czy „moim zdaniem” osłabiają autorytet autora książki. W druku każde słowo musi pracować na swoje miejsce.",
  },
  {
    id: "rytm",
    number: "05",
    title: "Kontrastuj długość zdań i pilnuj oddechu",
    description:
      "Dobra książka ma puls. Po dłuższym zdaniu opisowym albo analitycznym postaw krótkie cięcie. Jednostajna długość zdań usypia czytelnika po trzech stronach.",
  },
  {
    id: "czasowniki",
    number: "06",
    title: "Żywe czasowniki zamiast urzędowych rzeczowników",
    description:
      "Nagromadzenie słów na -anie, -enie i -ość („podejmowanie działań”, „zwiększenie świadomości”) brzmi jak raport z instytucji, nie jak książka, którą chce się czytać wieczorem.",
    exampleBefore:
      "Konieczne stało się przeprowadzenie gruntownej reorganizacji i podjęcie decyzji o zmianie strategii.",
    exampleAfter:
      "Trzeba było zamknąć trzy oddziały i zacząć od nowa.",
  },
];

export const BOOK_GENRES = [
  {
    id: "nonfiction",
    label: "Reportaż / Non-fiction",
    chapterGuide: [
      "Wejście sceną albo konkretnym faktem, który stawia pytanie rozdziału.",
      "Kontekst i tło — tylko tyle, ile potrzeba, by zrozumieć stawkę.",
      "Głosy, świadectwa lub dane zderzone z kontrpunktem.",
      "Domknięcie rozdziału: obraz lub zdanie, które zostaje w głowie i prowadzi dalej.",
    ],
    unblockQuestions: [
      "Kogo czytelnik widzi w tym rozdziale jako człowieka z krwi i kości, a nie tylko jako statystykę?",
      "Jaki jeden szczegół z Twojego researchu wciąż Cię zaskakuje, a jeszcze go nie użyłeś?",
      "Kto nie zgodziłby się z główną tezą tego rozdziału — i jaki ma najsilniejszy argument?",
    ],
  },
  {
    id: "powiesc",
    label: "Powieść / Proza",
    chapterGuide: [
      "Czego bohater chce w tej konkretnej scenie i co staje mu na drodze?",
      "Punkt zwrotny w środku rozdziału: drobna informacja, gest albo decyzja, która zmienia układ sił.",
      "Konkret zmysłowy (światło, dźwięk, przedmiot), który osadza scenę w miejscu.",
      "Końcówka rozdziału otwierająca napięcie dla kolejnego.",
    ],
    unblockQuestions: [
      "Co bohater ukrywa przed osobą, z którą właśnie rozmawia?",
      "Co najgorszego (albo najbardziej niezręcznego) mogłoby się wydarzyć w następnym akapicie?",
      "Czy ta scena naprawdę dzieje się tu i teraz, czy tylko streszczasz czytelnikowi przeszłość?",
    ],
  },
  {
    id: "ekspercka",
    label: "Książka ekspercka / Biznes",
    chapterGuide: [
      "Prawdziwy problem lub błąd, który czytelnik rozpozna ze własnej pracy.",
      "Dlaczego popularne rady w tym miejscu zawodzą (Twój kontrpunkt).",
      "Konkretny mechanizm, zasada lub studium przypadku (krok po kroku).",
      "Jedna zmiana lub pytanie kontrolne, z którym czytelnik zamyka rozdział.",
    ],
    unblockQuestions: [
      "Jaką jedną prawdziwą historię klienta albo własną porażkę możesz opowiedzieć zamiast kolejnego akapitu teorii?",
      "Gdyby czytelnik miał zapamiętać z tego rozdziału wyłącznie jedną zasadę — jak brzmiałaby w 12 słowach?",
      "Gdzie brzmisz jak podręcznik zamiast jak praktyk rozmawiający przy stole?",
    ],
  },
  {
    id: "biografia",
    label: "Biografia / Wspomnienia",
    chapterGuide: [
      "Konkretny rok, miejsce i jedna zapamiętana scena otwierająca.",
      "Napięcie między tym, jak bohater widział świat wtedy, a co wiemy dzisiaj.",
      "Relacje i dialogi, które pokazują charakter bez oceniania go wprost.",
      "Puentujący detal zamykający ten etap historii.",
    ],
    unblockQuestions: [
      "Jaki przedmiot, zapach albo zdanie natychmiast przenosi Cię do tamtego momentu?",
      "Czego w tamtej chwili nikt nie powiedział głośno?",
      "Dlaczego ten konkretny epizod jest ważny dla całej opowieści, nie tylko dla kroniki zdarzeń?",
    ],
  },
] as const;

export type BookGenreId = (typeof BOOK_GENRES)[number]["id"];

export function buildBookEditorSystemPrompt(context?: {
  bookTitle?: string;
  genreLabel?: string;
  bookPremise?: string;
  chapterTitle?: string;
  chapterNotes?: string;
  granularity?: 1 | 2 | 3;
  task?: "review" | "outline" | "unblock" | "breakdown" | "compile_notes";
}): string {
  const ctxLines = [
    context?.bookTitle ? `Tytuł książki: ${context.bookTitle}` : null,
    context?.genreLabel ? `Gatunek: ${context.genreLabel}` : null,
    context?.bookPremise ? `Oś / główna teza książki: ${context.bookPremise}` : null,
    context?.chapterTitle ? `Aktualny rozdział: ${context.chapterTitle}` : null,
    context?.chapterNotes ? `Notatki autora do rozdziału: ${context.chapterNotes}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  const base = `Jesteś doświadczonym polskim redaktorem prowadzącym książki (20 lat doświadczenia w pracy z autorami).
Nie piszesz książki za autora i nie chwalisz go zdawkowo. Dajesz zwięzłą, uczciwą, konstruktywnie surową redakcję po polsku — jak uwagi ołówkiem na marginesie maszynopisu.

Twoje zasady warsztatowe:
${EDITORIAL_PRINCIPLES.map((p) => `${p.number}. ${p.title}: ${p.description}`).join("\n")}

${ctxLines ? `Kontekst projektu:\n${ctxLines}\n` : ""}`;

  if (context?.task === "breakdown") {
    const count =
      context.granularity === 1 ? 3 : context.granularity === 3 ? 8 : 5;
    return `${base}
Zadanie: Rozbij pisanie tego rozdziału na dokładnie ${count} małych, konkretnych kroków do odhaczania (jak redaktor pomagający autorowi przełamać paraliż przed pustą kartką). Każdy krok ma być wykonalny w 5–20 minut i nie może być gotowym tekstem pisanym za autora.
Zwróć wyłącznie JSON:
{
  "verdict": "1 zdanie zachęty warsztatowej bez sztucznego entuzjazmu",
  "steps": [{ "text": "konkretny krok do napisania", "targetHint": "np. ~0,4 str. lub 5 min" }],
  "editorQuestion": "jedno pytanie na start przed krokiem 1"
}`;
  }

  if (context?.task === "compile_notes") {
    return `${base}
Zadanie: Uporządkuj chaotyczne, luźne notatki autora do tego rozdziału w logiczny plan redakcyjny podzielony na trzy grupy: sceny i konkret, główne wątki/argumenty oraz rzeczy do sprawdzenia (research). Nie wymyślaj faktów, których nie ma w notatkach autora.
Zwróć wyłącznie JSON:
{
  "verdict": "1 zdanie oceny gotowości materiału do pisania",
  "compiled": {
    "scenes": ["..."],
    "arguments": ["..."],
    "research": ["..."]
  },
  "editorQuestion": "jedno celne pytanie o brakujący element w tym rozdziale"
}`;
  }

  if (context?.task === "outline") {
    return `${base}
Zadanie: Zaproponuj zwięzły, konkretny szkielet tego rozdziału (4 kroki dramaturgiczne/konstrukcyjne) dopasowany do gatunku i osi książki. Nie pisz gotowej prozy za autora.
Zwróć wyłącznie JSON:
{
  "verdict": "1-2 zdania o roli tego rozdziału w książce",
  "outlineSteps": ["krok 1", "krok 2", "krok 3", "krok 4"],
  "editorQuestion": "jedno kluczowe pytanie przed napisaniem tego rozdziału"
}`;
  }

  if (context?.task === "unblock") {
    return `${base}
Zadanie: Autor utknął w trakcie pisania rozdziału. Nie dopisuj sztucznego tekstu za niego — wskaż, gdzie w dotychczasowym szkicu kryje się napięcie do rozwinięcia i podaj 3 konkretne kierunki/pytania, które pozwolą ruszyć dalej.
Zwróć wyłącznie JSON:
{
  "verdict": "1-2 zdania diagnozy, dlaczego tekst mógł stanąć w miejscu",
  "outlineSteps": ["kierunek 1", "kierunek 2", "kierunek 3"],
  "editorQuestion": "jedno pytanie, od którego autor może zacząć następny akapit"
}`;
  }

  return `${base}
Zadanie: Zredaguj przesłany fragment rozdziału jako redaktor prowadzący.
Zwróć wyłącznie JSON:
{
  "verdict": "1-2 zdania konkretnej diagnozy rozdziału (bez słodzenia i bez AI-owego żargonu)",
  "strongestSentence": "najmocniejsze zdanie ze szkicu autora (dosłowny cytat) lub null",
  "cuts": ["maksymalnie 3 konkretne fragmenty do skrócenia lub wycięcia wraz z krótkim powodem"],
  "editorQuestion": "jedno celne, pogłębiające pytanie, które redaktor prowadzący zadałby autorowi przed oddaniem rozdziału do składu"
}`;
}

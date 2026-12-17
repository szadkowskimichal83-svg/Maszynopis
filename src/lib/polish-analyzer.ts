import { SITE } from "./site";

/**
 * Polski analizator redakcyjny rozdziałów książki (w pełni lokalny).
 * Liczy polskie strony znormalizowane (1800 zzs) i arkusze wydawnicze (40 000 zzs),
 * analizuje otwarcie rozdziału, dialogi, watę słowną, rytm zdań, powtórzenia i rzeczowniki odsłowne.
 */

export interface FillerHit {
  phrase: string;
  count: number;
  note: string;
}

export interface LongSentenceHit {
  text: string;
  words: number;
}

export interface RepetitionHit {
  pair: string;
  distance: number;
}

export interface EditorialReport {
  mode: "local" | "ai";
  charCount: number;
  standardPages: number;
  publishingSheets: number;
  wordCount: number;
  sentenceCount: number;
  paragraphCount: number;
  dialogueParagraphs: number;
  avgWordsPerSentence: number;
  readingTimeMinutes: number;
  leadAssessment: {
    status: "mocny" | "do-poprawy" | "brak";
    note: string;
    firstSentence: string;
  };
  fillers: FillerHit[];
  longSentences: LongSentenceHit[];
  repetitions: RepetitionHit[];
  nominalizationRatio: number;
  nominalizationExamples: string[];
  rhythmNote: string;
  verdict: string;
  editorQuestion: string;
  strongestSentence?: string | null;
  aiCuts?: string[];
  outlineSteps?: string[];
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  const matches = trimmed.match(/[\p{L}\p{N}]+(?:[-’'][\p{L}\p{N}]+)*/gu);
  return matches ? matches.length : 0;
}

export function pluralizePL(
  count: number,
  one: string,
  few: string,
  many: string
): string {
  const abs = Math.abs(count);
  const mod10 = abs % 10;
  const mod100 = abs % 100;
  if (abs === 1) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

export function formatWordsPL(count: number): string {
  return `${count.toLocaleString("pl-PL")} ${pluralizePL(
    count,
    "słowo",
    "słowa",
    "słów"
  )}`;
}

export function formatDaysPL(count: number): string {
  return `${count} ${pluralizePL(count, "dzień", "dni", "dni")}`;
}

export function formatChaptersPL(count: number): string {
  return `${count} ${pluralizePL(count, "rozdział", "rozdziały", "rozdziałów")}`;
}

interface FillerRule {
  pattern: RegExp;
  label: string;
  note: string;
}

const FILLER_RULES: FillerRule[] = [
  {
    pattern: /(?<!\p{L})w dzisiejszych czasach(?!\p{L})/giu,
    label: "w dzisiejszych czasach",
    note: "Wytnij. W książce lepiej osadzić scenę w konkretnym roku albo realiach.",
  },
  {
    pattern: /(?<!\p{L})nie da się ukryć(?!\p{L})/giu,
    label: "nie da się ukryć",
    note: "Puste wzmocnienie. Jeśli fakt jest mocny, sam się obroni bez tego wstępu.",
  },
  {
    pattern: /(?<!\p{L})tak naprawdę(?!\p{L})/giu,
    label: "tak naprawdę",
    note: "Maniera mówiona. Zwykle nic nie wnosi i osłabia wcześniejsze zdanie.",
  },
  {
    pattern: /(?<!\p{L})w gruncie rzeczy(?!\p{L})/giu,
    label: "w gruncie rzeczy",
    note: "Rozmywa puentę akapitu. Sprawdź, czy bez tych trzech słów zdanie nie brzmi ostrzej.",
  },
  {
    pattern: /(?<!\p{L})szeroko pojęt(?:y|a|e|ego|ej|ych|ym|ymi)(?!\p{L})/giu,
    label: "szeroko pojęty",
    note: "Sygnał braku precyzyjnego słowa. Nazwij rzecz wprost.",
  },
  {
    pattern: /(?<!\p{L})na przestrzeni lat(?!\p{L})/giu,
    label: "na przestrzeni lat",
    note: "Kalka publicystyczna. Podaj konkretny przedział albo napisz prościej: „przez dekadę”.",
  },
  {
    pattern: /(?<!\p{L})w chwili obecnej(?!\p{L})/giu,
    label: "w chwili obecnej",
    note: "Język urzędowy. Wystarczy „teraz” albo „dziś”.",
  },
  {
    pattern: /(?<!\p{L})na dzień dzisiejszy(?!\p{L})/giu,
    label: "na dzień dzisiejszy",
    note: "Kalka z korporacji — w książce natychmiast do wycięcia.",
  },
  {
    pattern: /(?<!\p{L})(?:warto zauważyć|warto podkreślić|należy zaznaczyć)(?!\p{L})/giu,
    label: "warto zauważyć / podkreślić",
    note: "Nie zapowiadaj czytelnikowi, że coś jest ważne — po prostu to pokaż.",
  },
  {
    pattern: /(?<!\p{L})(?:jak wiadomo|nie ulega wątpliwości|bez wątpienia)(?!\p{L})/giu,
    label: "jak wiadomo / bez wątpienia",
    note: "Często maskuje brak dowodu albo ogólnik. Zastąp konkretem lub sceną.",
  },
  {
    pattern: /(?<!\p{L})(?:poniekąd|niejako|w pewnym sensie)(?!\p{L})/giu,
    label: "poniekąd / niejako / w pewnym sensie",
    note: "Asekuracja. Zdecyduj się: albo coś tak jest, albo nie.",
  },
  {
    pattern: /(?<!\p{L})(?:moim zdaniem|w mojej opinii|wydaje mi się,?\s+że)(?!\p{L})/giu,
    label: "moim zdaniem / wydaje mi się",
    note: "To Twoja książka — czytelnik wie, że to Twoje zdanie. Zostaw samą tezę.",
  },
  {
    pattern: /(?<!\p{L})(?:generalnie|zasadniczo|co do zasady)(?!\p{L})/giu,
    label: "generalnie / zasadniczo",
    note: "Wypełniacz z języka potocznego. W druku prawie zawsze do wykreślenia.",
  },
  {
    pattern: /(?<!\p{L})(?:w dużej mierze|pod wieloma względami)(?!\p{L})/giu,
    label: "w dużej mierze / pod wieloma względami",
    note: "Ogólnik. Napisz, pod jakim konkretnie względem.",
  },
  {
    pattern: /(?<!\p{L})(?:w związku z powyższym|mając na uwadze)(?!\p{L})/giu,
    label: "w związku z powyższym / mając na uwadze",
    note: "Ton pisma z urzędu. Zastąp prostym „dlatego” albo „skoro”.",
  },
];

const WEAK_OPENINGS: Array<{ pattern: RegExp; note: string }> = [
  {
    pattern: /^w tym rozdziale|^w tej części|^niniejszy rozdział|^chciał(?:bym|abym) (?:tutaj )?(?:opowiedzieć|napisać|przedstawić)/i,
    note: "Unikaj szkolnego zapowiadania, o czym będzie rozdział. Wejdź od razu w scenę, spór albo konkretne zdarzenie.",
  },
  {
    pattern: /^(?:wszyscy wiemy|każdy z nas|od zawsze|w dzisiejszych czasach|historia .* sięga)/i,
    note: "Otwarcie z lotu ptaka usypia czytelnika. Zbliż kamerę do jednego miejsca, człowieka albo momentu.",
  },
  {
    pattern: /^(?:zastanawiam się|często myślę|trudno powiedzieć)/i,
    note: "Zbyt miękki rozbieg na początek rozdziału. Spróbuj zacząć od drugiego zdania albo mocniejszego szczegółu.",
  },
];

const POLISH_STOPWORDS = new Set([
  "oraz", "przez", "przy", "przed", "poza", "między", "tego", "który", "która",
  "które", "których", "którym", "którą", "będzie", "było", "była", "byli",
  "jest", "jestem", "jesteś", "mamy", "mają", "mieć", "może", "można", "trzeba",
  "bardzo", "jeszcze", "teraz", "tylko", "także", "jednak", "nawet", "albo",
  "choć", "chociaż", "żeby", "jeśli", "jeżeli", "sobie", "siebie", "mnie",
  "mną", "niego", "niej", "nich", "wszystko", "wszyscy", "każdy", "każda",
  "każde", "inny", "inna", "inne", "innych", "kiedy", "gdzie", "więc", "wtedy",
  "tutaj", "tam", "jako", "taki", "taka", "takie", "takich", "tym", "tych",
  "swoje", "swój", "swoją", "swoich", "moje", "moja", "moim", "nasz", "nasze",
  "nasza", "właśnie", "chyba", "rzeczy", "trochę", "dużo", "mało", "zawsze",
  "nigdy", "ciągle", "wciąż", "wobec", "według", "mimo", "ponieważ", "dlatego",
  "czyli", "natomiast", "jednakże", "zatem", "skoro", "dopiero", "prawie",
  "bardziej", "najbardziej", "gdzieś", "ktoś", "coś", "nikt", "nic",
]);

function splitSentences(text: string): string[] {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  return cleaned
    .split(/(?<=[.!?…])\s+(?=[A-ZĄĆĘŁŃÓŚŹŻ„"«(—–\-0-9])/u)
    .map((s) => s.trim())
    .filter((s) => countWords(s) > 0);
}

function getWordStem(word: string): string {
  const lower = word.toLowerCase();
  if (lower.length <= 5) return lower;
  return lower.slice(0, Math.min(lower.length - 1, 6));
}

export function analyzePolishText(text: string): EditorialReport {
  const trimmed = text.trim();
  const charCount = text.length;
  const standardPages =
    Math.round((charCount / SITE.charsPerStandardPage) * 10) / 10;
  const publishingSheets =
    Math.round((charCount / SITE.charsPerPublishingSheet) * 100) / 100;
  const wordCount = countWords(trimmed);
  const paragraphs = trimmed
    ? trimmed
        .split(/\n\s*\n+/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];
  const dialogueParagraphs = paragraphs.filter((p) =>
    /^(?:—|–|-|„|")/.test(p)
  ).length;

  const sentences = splitSentences(trimmed);
  const sentenceCount = sentences.length;
  const avgWordsPerSentence =
    sentenceCount > 0 ? Math.round((wordCount / sentenceCount) * 10) / 10 : 0;
  const readingTimeMinutes = Math.max(1, Math.round(wordCount / 210));

  const fillers: FillerHit[] = [];
  for (const rule of FILLER_RULES) {
    const matches = trimmed.match(rule.pattern);
    if (matches && matches.length > 0) {
      fillers.push({
        phrase: rule.label,
        count: matches.length,
        note: rule.note,
      });
    }
  }

  const longSentences: LongSentenceHit[] = sentences
    .map((s) => ({ text: s, words: countWords(s) }))
    .filter((s) => s.words >= 28)
    .sort((a, b) => b.words - a.words)
    .slice(0, 4);

  const rawWords =
    trimmed.match(/[\p{L}]+/gu)?.map((w) => w.toLowerCase()) ?? [];
  const repetitions: RepetitionHit[] = [];
  const seenPairs = new Set<string>();
  const lastPosition = new Map<string, { index: number; word: string }>();

  for (let i = 0; i < rawWords.length; i++) {
    const word = rawWords[i];
    if (word.length < 4 || POLISH_STOPWORDS.has(word)) continue;
    const stem = getWordStem(word);
    const prev = lastPosition.get(stem);
    if (prev && i - prev.index <= 16 && i - prev.index >= 1) {
      if (!seenPairs.has(stem)) {
        seenPairs.add(stem);
        const pair =
          prev.word === word ? `„${word}”` : `„${prev.word}” / „${word}”`;
        repetitions.push({ pair, distance: i - prev.index });
      }
    }
    lastPosition.set(stem, { index: i, word });
  }

  const nominalizations = rawWords.filter(
    (w) =>
      w.length >= 8 &&
      /(?:owanie|ywanie|ienie|anie|enie|ości|ość|ością|ościach)$/u.test(w) &&
      ![
        "spotkanie",
        "pytanie",
        "zdanie",
        "pisanie",
        "czytanie",
        "mieszkanie",
        "śniadanie",
        "milczenie",
      ].includes(w)
  );
  const nominalizationRatio =
    wordCount > 0 ? Math.round((nominalizations.length / wordCount) * 1000) / 10 : 0;
  const nominalizationExamples = Array.from(new Set(nominalizations)).slice(0, 5);

  const firstSentence = sentences[0] ?? "";
  let leadAssessment: EditorialReport["leadAssessment"] = {
    status: "brak",
    note: "Napisz pierwszy akapit rozdziału, aby ocenić siłę otwarcia.",
    firstSentence: "",
  };

  if (firstSentence) {
    const weakMatch = WEAK_OPENINGS.find((w) => w.pattern.test(firstSentence));
    const firstWords = countWords(firstSentence);
    if (weakMatch) {
      leadAssessment = {
        status: "do-poprawy",
        note: weakMatch.note,
        firstSentence,
      };
    } else if (firstWords > 26) {
      leadAssessment = {
        status: "do-poprawy",
        note: `Pierwsze zdanie rozdziału ma ${firstWords} słów — czytelnik łapie zadyszkę na progu. Przetnij je albo zacznij od najmocniejszego szczegółu.`,
        firstSentence,
      };
    } else {
      leadAssessment = {
        status: "mocny",
        note: `Zwięzłe wejście (${firstWords} ${pluralizePL(firstWords, "słowo", "słowa", "słów")}). Sprawdź tylko, czy od razu ustawia scenę, pytanie albo napięcie rozdziału.`,
        firstSentence,
      };
    }
  }

  const sentenceLengths = sentences.map((s) => countWords(s));
  let rhythmNote =
    "Dopisz kilka akapitów, żeby ocenić rytm i oddech rozdziału.";
  if (sentenceLengths.length >= 4) {
    const min = Math.min(...sentenceLengths);
    const max = Math.max(...sentenceLengths);
    const spread = max - min;
    if (avgWordsPerSentence > 22) {
      rhythmNote = `Średnia długość zdania to ${avgWordsPerSentence.toLocaleString("pl-PL")} słów — proza robi się gęsta. Przeplataj rozbudowane zdania krótkimi cięciami (5–8 słów).`;
    } else if (spread <= 6 && sentenceLengths.length >= 5) {
      rhythmNote =
        "Zdania mają zbyt wyrównaną długość, przez co rozdział wpada w monotonny rytm. Po dłuższym opisie postaw krótką puentę.";
    } else {
      rhythmNote = `Dobry, zmienny rytm (zdania od ${min} do ${max} słów, średnio ${avgWordsPerSentence.toLocaleString("pl-PL")}). Tekst ma oddech.`;
    }
  }

  let verdict =
    "Rozdział jest dopiero na początku — najpierw rozpisz scenę i główną myśl, a ołówek redaktora weź do ręki po kilku akapitach.";
  let editorQuestion =
    "Co ma się zmienić w głowie czytelnika między pierwszym a ostatnim akapitem tego rozdziału?";

  if (wordCount >= 60) {
    const issues: string[] = [];
    if (fillers.length > 0) issues.push("wata słowna");
    if (longSentences.length > 0) issues.push("długie zdania");
    if (repetitions.length >= 2) issues.push("bliskie powtórzenia");
    if (nominalizationRatio >= 4.5) issues.push("ciężkie rzeczowniki odsłowne");

    if (issues.length === 0) {
      verdict =
        "Czysty, zdyscyplinowany warsztat — brak oczywistych klisz i tasiemców. Teraz najważniejsze są dramaturgia rozdziału i siła konkretu.";
      editorQuestion =
        "Który moment w tym rozdziale naprawdę zostaje w pamięci — i czy nie warto rozbudować go o jeden żywy szczegół albo dialog?";
    } else {
      verdict = `Rozdział ma już materiał, ale przed kolejną wersją warto go oczyścić. Na marginesie zaznaczono: ${issues.join(", ")}.`;
      if (leadAssessment.status === "do-poprawy") {
        editorQuestion =
          "Co się stanie, jeśli bez żalu wytniesz otwierający wstęp i zaczniesz rozdział od pierwszej konkretnej sceny?";
      } else if (fillers.length > 0) {
        editorQuestion =
          "Gdzie w tym rozdziale asekurujesz się miękkimi słowami, zamiast poprowadzić czytelnika pewnie za rękę?";
      } else if (longSentences.length > 0) {
        editorQuestion =
          "Przeczytaj na głos najdłuższe zdanie w tym rozdziale. W miejscu, gdzie brakuje tchu — postaw kropkę.";
      } else {
        editorQuestion =
          "Czy ten rozdział ma wyraźną scenę i stawkę, czy w większości streszcza czytelnikowi wydarzenia z dystansu?";
      }
    }
  }

  return {
    mode: "local",
    charCount,
    standardPages,
    publishingSheets,
    wordCount,
    sentenceCount,
    paragraphCount: paragraphs.length,
    dialogueParagraphs,
    avgWordsPerSentence,
    readingTimeMinutes,
    leadAssessment,
    fillers,
    longSentences,
    repetitions: repetitions.slice(0, 6),
    nominalizationRatio,
    nominalizationExamples,
    rhythmNote,
    verdict,
    editorQuestion,
  };
}

import { BOOK_GENRES, type BookGenreId } from "./editorial-playbook";
import type { ChapterStep } from "./book-storage";

export type BreakdownGranularity = 1 | 2 | 3;

export interface CompiledNotesResult {
  scenes: string[];
  arguments: string[];
  research: string[];
  formattedPlan: string;
}

export const SAMPLE_MESSY_NOTES = `- zacząć od sceny na dworcu o 6 rano, zimno, zamknięta kasa
- sprawdzić w którym roku zlikwidowano ostatni pociąg dalekobieżny (2011?)
- rozmowa z byłym zawiadowcą panem Henrykiem — cytat o „ciszy na peronie”
- dlaczego mieszkańcy nie protestowali, skoro wszyscy narzekają?
- pokazać kontrast między nowym rondem w centrum a pustą halą dworca
- sprawdzić dane GUS o odpływie młodych z powiatu po 2015 roku
- puenta: nie znika samo połączenie, znika poczucie, że miasto jest częścią mapy`;

function makeStep(index: number, text: string, targetHint?: string): ChapterStep {
  return {
    id: `krok-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`,
    text,
    done: false,
    targetHint,
  };
}

function extractShortNoteBullets(notes: string): string[] {
  return notes
    .split(/\n+/)
    .map((line) => line.replace(/^[\s\-–—•*\d.)]+/, "").trim())
    .filter((line) => line.length >= 6);
}

/**
 * Porządkuje luźne, chaotyczne notatki autora w trzy wydawnicze koszyki:
 * Sceny i konkret / Tezy i wątki / Do sprawdzenia (research).
 */
export function compileMessyNotesLocally(
  rawNotes: string,
  genre: BookGenreId
): CompiledNotesResult {
  const rawItems = rawNotes
    .split(/\n+|(?<=;)\s+/)
    .map((l) => l.replace(/^[\s\-–—•*\d.)]+/, "").replace(/;$/, "").trim())
    .filter((l) => l.length >= 4);

  const uniqueItems = Array.from(new Set(rawItems));

  const scenes: string[] = [];
  const args: string[] = [];
  const research: string[] = [];

  const researchRe =
    /\?$|sprawdzi|źródł|dane|gus|statyst|którym roku|kiedy dokładnie|wywiad|dopyta|zweryfik|archiw|przypis|ile dokładnie/i;
  const sceneRe =
    /scena|scenę|sceny|rozmowa|dialog|cytat|rano|wieczor|ulic|dworc|pokój|biur|spotkan|kontrast|obraz|mówi|powiedział|pokazać|zacząć od|puenta/i;

  for (const item of uniqueItems) {
    if (researchRe.test(item)) {
      research.push(item);
    } else if (sceneRe.test(item)) {
      scenes.push(item);
    } else {
      args.push(item);
    }
  }

  // Jeśli wszystko wpadło do jednego worka przy bardzo krótkich notatkach, rozdziel delikatnie
  if (scenes.length === 0 && args.length > 1) {
    scenes.push(args.shift()!);
  }

  const genreLabel =
    BOOK_GENRES.find((g) => g.id === genre)?.label ?? "Książka";

  const lines: string[] = [`PLAN ROZDZIAŁU (${genreLabel.toUpperCase()})`];

  if (scenes.length > 0) {
    lines.push("", "1. Sceny, obrazy i konkret:");
    scenes.forEach((s) => lines.push(`- ${s}`));
  }
  if (args.length > 0) {
    lines.push("", "2. Główne wątki i argumenty:");
    args.forEach((a) => lines.push(`- ${a}`));
  }
  if (research.length > 0) {
    lines.push("", "3. Do sprawdzenia / research:");
    research.forEach((r) => lines.push(`- ${r}`));
  }

  return {
    scenes,
    arguments: args,
    research,
    formattedPlan: lines.join("\n"),
  };
}

/**
 * Rozbija przytłaczające zadanie „Napisz rozdział” na małe, konkretne kroki
 * w stylu Goblin Tools (3 poziomy szczegółowości: 3 / 5 / 8 kroków).
 */
export function buildLocalChapterSteps(opts: {
  genre: BookGenreId;
  chapterTitle: string;
  chapterNotes: string;
  bookPremise: string;
  granularity: BreakdownGranularity;
}): ChapterStep[] {
  const { genre, chapterTitle, chapterNotes, bookPremise, granularity } = opts;
  const noteBullets = extractShortNoteBullets(chapterNotes);
  const firstNote = noteBullets[0];
  const secondNote = noteBullets[1];
  const thirdNote = noteBullets[2];

  const genreOpenings: Record<BookGenreId, string> = {
    nonfiction:
      "Otwórz konkretną sceną albo faktem bez ogólnego wstępu — wrzuć czytelnika w środek sprawy.",
    powiesc:
      "Otwórz rozdział w konkretnym miejscu i momencie: czego bohater chce właśnie teraz?",
    ekspercka:
      "Zacznij od jednego realnego problemu lub błędu z praktyki, który czytelnik natychmiast rozpozna.",
    biografia:
      "Osadź czytelnika w jednym konkretnym roku, miejscu i zapamiętanej scenie.",
  };

  const genreMiddle: Record<BookGenreId, string> = {
    nonfiction:
      "Dołóż tło, głosy świadków lub twarde dane — tylko tyle, ile potrzeba, by zrozumieć stawkę.",
    powiesc:
      "Wprowadź przeszkodę i mały punkt zwrotny w dialogu albo działaniu, który zmienia układ sił.",
    ekspercka:
      "Wyjaśnij swój kontrpunkt wobec obiegowych rad i pokaż konkretny przykład krok po kroku.",
    biografia:
      "Pokaż relacje i napięcie między tym, jak bohater widział świat wtedy, a co wiemy dziś.",
  };

  const genreClosing: Record<BookGenreId, string> = {
    nonfiction:
      "Zamknij rozdział mocnym obrazem albo zdaniem-puentą, które naturalnie otwiera kolejny temat.",
    powiesc:
      "Zakończ scenę drobnym niedopowiedzeniem lub decyzją, która każe przewrócić stronę.",
    ekspercka:
      "Zakończ jedną konkretną zasadą albo pytaniem kontrolnym, z którym czytelnik odkłada książkę.",
    biografia:
      "Domknij ten etap jednym detalem lub cytatem podsumowującym zmianę bohatera.",
  };

  if (granularity === 1) {
    // 3 konkretne kroki
    return [
      makeStep(
        1,
        firstNote
          ? `Otwarcie rozdziału: oprzyj pierwsze akapity na wątku „${firstNote}”.`
          : genreOpenings[genre],
        "~0,5 str."
      ),
      makeStep(
        2,
        secondNote
          ? `Rdzeń rozdziału: rozwiń wątek „${secondNote}” i zderz go z konkretnym przykładem.`
          : genreMiddle[genre],
        "~1,5 str."
      ),
      makeStep(
        3,
        thirdNote
          ? `Domknięcie: zwiąż rozdział wokół „${thirdNote}” i zostaw mocne ostatnie zdanie.`
          : genreClosing[genre],
        "~0,5 str."
      ),
    ];
  }

  if (granularity === 2) {
    // 5 kroków warsztatowych
    return [
      makeStep(
        1,
        `Zapisz w jednym zdaniu roboczym, co ma się zmienić między początkiem a końcem rozdziału „${chapterTitle || "tego rozdziału"}”.`,
        "2 min"
      ),
      makeStep(
        2,
        firstNote
          ? `Napisz otwarcie (2–3 akapity) wychodząc od konkretu: „${firstNote}”.`
          : genreOpenings[genre],
        "~0,5 str."
      ),
      makeStep(
        3,
        secondNote
          ? `Rozwiń główny materiał wokół: „${secondNote}” — dodaj jeden żywy cytat, dialog lub detal.`
          : genreMiddle[genre],
        "~1,0 str."
      ),
      makeStep(
        4,
        bookPremise.trim()
          ? `Sprawdź łącznik z osią książki („${bookPremise.trim().slice(0, 80)}${bookPremise.trim().length > 80 ? "…" : ""}”) i dodaj kontrpunkt.`
          : "Wprowadź kontrpunkt, wątpliwość albo drugie dno — unikaj jednostronnego wykładu.",
        "~0,7 str."
      ),
      makeStep(
        5,
        `${genreClosing[genre]} Na sam koniec otwórz zakładkę „Redakcja rozdziału” i wytnij watę.`,
        "~0,4 str."
      ),
    ];
  }

  // granularity === 3: 8 drobnych mikro-kroków (tryb przełamania paraliżu pisarskiego)
  return [
    makeStep(
      1,
      "Wyłącz poprawianie: napisz dokładnie 3 pierwsze zdania na rozgrzewkę (miejsce, pora dnia, jeden detal).",
      "5 min"
    ),
    makeStep(
      2,
      firstNote
        ? `Rozpisz w 5–6 zdaniach pierwszy konkret z notatek: „${firstNote}”.`
        : "Opisz jedną małą scenę lub zdarzenie — tak, jakbyś opowiadał ją znajomemu przy stole.",
      "~0,3 str."
    ),
    makeStep(
      3,
      "Dopisz jedno zdanie stawki: dlaczego ten moment albo ten problem ma w ogóle znaczenie?",
      "2 zdania"
    ),
    makeStep(
      4,
      secondNote
        ? `Przejdź do drugiego wątku: „${secondNote}” (nie martw się jeszcze gładkim przejściem).`
        : "Dodaj krótki kontekst: co wydarzyło się chwilę wcześniej, że znaleźliśmy się w tym miejscu?",
      "~0,5 str."
    ),
    makeStep(
      5,
      "Wprowadź żywy głos: jedną kwestię dialogu, cytat z rozmowy albo konkretny przykład z imieniem.",
      "~0,4 str."
    ),
    makeStep(
      6,
      thirdNote
        ? `Zderz dotychczasowy tekst z kolejnym punktem: „${thirdNote}”.`
        : "Zadaj sobie pytanie z boku: kto się z tym nie zgodzi albo co tu nie pasuje? Dopisz 1 akapit kontry.",
      "~0,4 str."
    ),
    makeStep(
      7,
      `Napisz ostatni akapit rozdziału: ${genreClosing[genre]}`,
      "~0,3 str."
    ),
    makeStep(
      8,
      "Odetchnij i przełącz się na zakładkę „Redakcja rozdziału”: sprawdź pierwsze zdanie, długie tasiemce i watę słowną.",
      "Redakcja"
    ),
  ];
}

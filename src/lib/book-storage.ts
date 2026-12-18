import { countWords } from "./polish-analyzer";
import type { BookGenreId } from "./editorial-playbook";
import { SITE } from "./site";

export type StudioTheme = "pracownia" | "biblioteka" | "biel" | "noc";
export type ChapterStatus = "plan" | "szkic" | "redakcja" | "gotowy";

export interface ChapterStep {
  id: string;
  text: string;
  done: boolean;
  targetHint?: string;
}

export interface Chapter {
  id: string;
  title: string;
  status: ChapterStatus;
  notes: string;
  checklist?: ChapterStep[];
  content: string;
  wordCount: number;
  charCount: number;
  updatedAt: string;
}

export interface BookProject {
  id: string;
  title: string;
  genre: BookGenreId;
  premise: string;
  targetPages: number; // strony znormalizowane (1800 zzs)
  dailyGoalPages: number; // np. 1, 2, 3 strony znormalizowane
  chapters: Chapter[];
  activeChapterId: string;
  dailyActivity: Record<string, number>; // YYYY-MM-DD -> znaki dopisane tego dnia
  updatedAt: string;
}

export interface StudioPrefs {
  theme: StudioTheme;
}

const BOOK_KEY = "maszynopis_book_v1";
const PREFS_KEY = "maszynopis_prefs_v1";

export const CHAPTER_STATUS_META: Record<
  ChapterStatus,
  { label: string; color: string }
> = {
  plan: { label: "Plan", color: "#786e63" },
  szkic: { label: "W trakcie", color: "#b8843b" },
  redakcja: { label: "W redakcji", color: "#a82422" },
  gotowy: { label: "Gotowy", color: "#1c5a3c" },
};

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatDatePL(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  return new Intl.DateTimeFormat("pl-PL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatShortDatePL(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  return new Intl.DateTimeFormat("pl-PL", {
    day: "2-digit",
    month: "short",
  }).format(date);
}

export function charsToStandardPages(chars: number): number {
  return Math.round((chars / SITE.charsPerStandardPage) * 10) / 10;
}

export function charsToPublishingSheets(chars: number): number {
  return Math.round((chars / SITE.charsPerPublishingSheet) * 100) / 100;
}

export function formatStandardPagesPL(chars: number): string {
  const pages = charsToStandardPages(chars);
  return `${pages.toLocaleString("pl-PL", {
    minimumFractionDigits: pages > 0 && pages < 10 ? 1 : 0,
    maximumFractionDigits: 1,
  })} str.`;
}

export function createDefaultBook(): BookProject {
  const now = new Date().toISOString();
  const ch1Id = "rozdzial-1";
  const ch2Id = "rozdzial-2";
  const ch3Id = "rozdzial-3";

  return {
    id: "projekt-glowny",
    title: "Bez tytułu — mój maszynopis",
    genre: "nonfiction",
    premise: "",
    targetPages: 180,
    dailyGoalPages: 2,
    activeChapterId: ch1Id,
    dailyActivity: {},
    updatedAt: now,
    chapters: [
      {
        id: ch1Id,
        title: "Rozdział 1. Otwarcie",
        status: "szkic",
        notes:
          "Cel rozdziału: wrzucić czytelnika od razu w konkretną scenę i pokazać główną stawkę książki.",
        content: "",
        wordCount: 0,
        charCount: 0,
        updatedAt: now,
      },
      {
        id: ch2Id,
        title: "Rozdział 2. Punkt zwrotny",
        status: "plan",
        notes: "",
        content: "",
        wordCount: 0,
        charCount: 0,
        updatedAt: now,
      },
      {
        id: ch3Id,
        title: "Rozdział 3. Kontrpunkt",
        status: "plan",
        notes: "",
        content: "",
        wordCount: 0,
        charCount: 0,
        updatedAt: now,
      },
    ],
  };
}

export function loadBook(): BookProject {
  if (typeof window === "undefined") return createDefaultBook();
  try {
    const raw = window.localStorage.getItem(BOOK_KEY);
    if (!raw) return createDefaultBook();
    const parsed = JSON.parse(raw) as BookProject;
    if (!parsed.chapters || parsed.chapters.length === 0) {
      return createDefaultBook();
    }
    return parsed;
  } catch {
    return createDefaultBook();
  }
}

export function saveBook(book: BookProject): void {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(BOOK_KEY, JSON.stringify(book));
  }
}

export function loadStudioPrefs(): StudioPrefs {
  const defaults: StudioPrefs = { theme: "pracownia" };
  if (typeof window === "undefined") return defaults;
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<StudioPrefs>;
    const valid: StudioTheme[] = ["pracownia", "biblioteka", "biel", "noc"];
    return {
      theme:
        parsed.theme && valid.includes(parsed.theme)
          ? parsed.theme
          : defaults.theme,
    };
  } catch {
    return defaults;
  }
}

export function saveStudioPrefs(prefs: StudioPrefs): void {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  }
}

export function createNewChapter(index: number): Chapter {
  return {
    id: `rozdzial-${Date.now()}-${index}`,
    title: `Rozdział ${index}`,
    status: "plan",
    notes: "",
    content: "",
    wordCount: 0,
    charCount: 0,
    updatedAt: new Date().toISOString(),
  };
}

export function updateChapterContent(
  book: BookProject,
  chapterId: string,
  newContent: string
): BookProject {
  const today = getTodayISO();
  const prevChapter = book.chapters.find((c) => c.id === chapterId);
  const prevChars = prevChapter?.charCount ?? 0;
  const nextChars = newContent.length;
  const deltaChars = Math.max(0, nextChars - prevChars);
  const nextWords = countWords(newContent);

  const nextChapters = book.chapters.map((ch) => {
    if (ch.id !== chapterId) return ch;
    const nextStatus: ChapterStatus =
      ch.status === "plan" && nextWords > 10 ? "szkic" : ch.status;
    return {
      ...ch,
      content: newContent,
      wordCount: nextWords,
      charCount: nextChars,
      status: nextStatus,
      updatedAt: new Date().toISOString(),
    };
  });

  const nextActivity = { ...book.dailyActivity };
  if (deltaChars > 0) {
    nextActivity[today] = (nextActivity[today] ?? 0) + deltaChars;
  }

  return {
    ...book,
    chapters: nextChapters,
    dailyActivity: nextActivity,
    updatedAt: new Date().toISOString(),
  };
}

export function computeBookTotals(book: BookProject) {
  const totalChars = book.chapters.reduce((s, c) => s + c.charCount, 0);
  const totalWords = book.chapters.reduce((s, c) => s + c.wordCount, 0);
  const totalPages = charsToStandardPages(totalChars);
  const totalSheets = charsToPublishingSheets(totalChars);
  const progressPct = Math.min(
    100,
    Math.round((totalPages / Math.max(1, book.targetPages)) * 100)
  );
  const todayChars = book.dailyActivity[getTodayISO()] ?? 0;
  const todayPages = charsToStandardPages(todayChars);

  return {
    totalChars,
    totalWords,
    totalPages,
    totalSheets,
    progressPct,
    todayChars,
    todayPages,
  };
}

function shiftDateISO(isoDate: string, daysDelta: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(y, m - 1, d + daysDelta);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(date.getDate()).padStart(2, "0")}`;
}

export function getLastNDays(n: number): string[] {
  const today = getTodayISO();
  const days: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    days.push(shiftDateISO(today, -i));
  }
  return days;
}

export function computeWritingStreak(
  dailyActivity: Record<string, number>,
  minCharsPerDay = 900 // min. pół strony znormalizowanej
): number {
  const today = getTodayISO();
  let cursor =
    (dailyActivity[today] ?? 0) >= minCharsPerDay
      ? today
      : shiftDateISO(today, -1);
  let streak = 0;
  while ((dailyActivity[cursor] ?? 0) >= minCharsPerDay) {
    streak++;
    cursor = shiftDateISO(cursor, -1);
  }
  return streak;
}

export function buildBookMarkdownExport(book: BookProject): string {
  const totals = computeBookTotals(book);
  const lines: string[] = [
    `# ${book.title}`,
    "",
    book.premise ? `> ${book.premise}` : "",
    "",
    `Wyeksportowano: ${formatDatePL(getTodayISO())} · ${totals.totalPages.toLocaleString("pl-PL")} str. znormalizowanych (${totals.totalSheets.toLocaleString("pl-PL")} ark. wyd.) · ${totals.totalWords.toLocaleString("pl-PL")} słów`,
    "",
    "---",
    "",
  ];

  for (const ch of book.chapters) {
    lines.push(`## ${ch.title}`);
    lines.push("");
    if (ch.content.trim()) {
      lines.push(ch.content.trim());
    } else if (ch.notes.trim()) {
      lines.push(`*[Notatki do rozdziału: ${ch.notes.trim()}]*`);
    } else {
      lines.push("*[Rozdział w przygotowaniu]*");
    }
    lines.push("");
    lines.push("---");
    lines.push("");
  }

  return lines.filter((l, i, arr) => !(l === "" && arr[i - 1] === "")).join("\n");
}

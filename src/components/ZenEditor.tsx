"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { analyzePolishText, formatWordsPL } from "@/lib/polish-analyzer";
import { BOOK_GENRES, type BookGenreId } from "@/lib/editorial-playbook";
import {
  buildBookMarkdownExport,
  CHAPTER_STATUS_META,
  computeBookTotals,
  createDefaultBook,
  createNewChapter,
  formatStandardPagesPL,
  loadBook,
  loadStudioPrefs,
  saveBook,
  saveStudioPrefs,
  updateChapterContent,
  type BookProject,
  type ChapterStatus,
  type ChapterStep,
  type StudioTheme,
} from "@/lib/book-storage";
import { SITE } from "@/lib/site";
import { EditorDeskPanel, type PanelTab } from "./EditorDeskPanel";

const SAMPLE_BOOK_CHAPTER = `W tym rozdziale chciałbym opowiedzieć o tym, dlaczego w dzisiejszych czasach tak naprawdę małe redakcje lokalne na przestrzeni lat straciły swój dawny wpływ na życie polskich miasteczek, choć jeszcze dwadzieścia lat temu każdy burmistrz zaczynał piątkowy poranek od przejrzenia pierwszej strony powiatowego tygodnika, który leżał na jego biurku zanim sekretarka zdążyła przynieść gorącą kawę.

Nie da się ukryć, że wszystko zaczęło się od zamknięcia starej drukarni przy ulicy Kolejowej. Maszyny wywieziono w październiku, kiedy nikt nie patrzył. Przez pierwsze tygodnie mieszkańcy wcale nie zauważyli zmiany — gazeta wciąż pojawiała się w kioskach, tylko papier był cieńszy, a farba przestała brudzić palce.

— Myślałem, że to chwilowe — mówi Marek, były sekretarz redakcji, odkładając na stół pożółkły numer z 2004 roku. — Że za rok wrócimy do pełnego nakładu.

Moim zdaniem najciekawsze w tej historii nie jest samo zniknięcie papieru, ale cisza, która po nim została. Kiedy z powiatu znika ostatni reporter zadający niewygodne pytania na sesji rady miasta, urzędowe komunikaty o zwiększaniu efektywności oraz podejmowaniu działań zaczynają brzmieć jak jedyna wersja rzeczywistości.`;

const AMBIENCE_META: Record<
  StudioTheme,
  { label: string; bgImage?: string; overlay?: string; darkHeader: boolean }
> = {
  pracownia: {
    label: "Pracownia",
    bgImage: "/images/hero-library.jpg",
    overlay: "rgba(24, 16, 11, 0.44)",
    darkHeader: true,
  },
  biblioteka: {
    label: "Biblioteka",
    bgImage: "/images/warsaw-shelves.jpg",
    overlay: "rgba(24, 16, 11, 0.42)",
    darkHeader: true,
  },
  biel: {
    label: "Biel",
    darkHeader: false,
  },
  noc: {
    label: "Noc",
    bgImage: "/images/warsaw-shelves.jpg",
    overlay: "rgba(14, 10, 7, 0.80)",
    darkHeader: true,
  },
};

const THEME_ORDER: StudioTheme[] = ["pracownia", "biblioteka", "biel", "noc"];
const DAILY_PAGE_GOALS = [1, 2, 3, 5];

export function ZenEditor() {
  const searchParams = useSearchParams();
  const requestedChapterId = searchParams.get("rozdzial");

  const [book, setBook] = useState<BookProject>(() => createDefaultBook());
  const [theme, setTheme] = useState<StudioTheme>("pracownia");
  const [chaptersOpen, setChaptersOpen] = useState(true);
  const [deskOpen, setDeskOpen] = useState(false);
  const [deskTab, setDeskTab] = useState<PanelTab>("redakcja");
  const [isTypingFocus, setIsTypingFocus] = useState(false);
  const [savedLabel, setSavedLabel] = useState("Gotowe");
  const [hydrated, setHydrated] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const focusTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const loaded = loadBook();
    const prefs = loadStudioPrefs();
    const validRequested =
      requestedChapterId &&
      loaded.chapters.some((c) => c.id === requestedChapterId);

    setBook(
      validRequested
        ? { ...loaded, activeChapterId: requestedChapterId }
        : loaded
    );
    setTheme(prefs.theme);
    document.documentElement.setAttribute("data-theme", prefs.theme);
    setHydrated(true);
  }, [requestedChapterId]);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.setAttribute("data-theme", theme);
    saveStudioPrefs({ theme });
  }, [theme, hydrated]);

  // Persist book project with gentle debounce
  useEffect(() => {
    if (!hydrated) return;
    const t = setTimeout(() => {
      saveBook(book);
      const timeStr = new Intl.DateTimeFormat("pl-PL", {
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date());
      setSavedLabel(`Zapisano · ${timeStr}`);
    }, 350);
    return () => clearTimeout(t);
  }, [book, hydrated]);

  const activeChapter = useMemo(
    () =>
      book.chapters.find((c) => c.id === book.activeChapterId) ??
      book.chapters[0],
    [book]
  );

  // Auto-grow textarea like a continuous manuscript page
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.max(el.scrollHeight, 440)}px`;
  }, [activeChapter?.content, activeChapter?.id, deskOpen, chaptersOpen]);

  const totals = useMemo(() => computeBookTotals(book), [book]);
  const localReport = useMemo(
    () => analyzePolishText(activeChapter?.content ?? ""),
    [activeChapter?.content]
  );

  const dailyGoalChars = book.dailyGoalPages * SITE.charsPerStandardPage;
  const dailyProgressPct = Math.min(
    100,
    Math.round((totals.todayChars / Math.max(1, dailyGoalChars)) * 100)
  );
  const dailyGoalReached = totals.todayChars >= dailyGoalChars;

  const ambience = AMBIENCE_META[theme];
  const hasPhotoBackdrop = Boolean(ambience.bgImage);

  function handleContentChange(value: string) {
    if (!activeChapter) return;
    setSavedLabel("Zapisywanie...");
    setBook((prev) => updateChapterContent(prev, activeChapter.id, value));

    if (!deskOpen) {
      if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
      focusTimerRef.current = setTimeout(() => {
        setIsTypingFocus(true);
      }, 2000);
    }
  }

  function handleChapterField<
    K extends "title" | "status" | "notes" | "checklist",
  >(field: K, value: ChapterStatus | string | ChapterStep[]) {
    if (!activeChapter) return;
    setSavedLabel("Zapisywanie...");
    setBook((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      chapters: prev.chapters.map((ch) =>
        ch.id === activeChapter.id ? { ...ch, [field]: value } : ch
      ),
    }));
  }

  function handleAddChapter() {
    const nextIdx = book.chapters.length + 1;
    const ch = createNewChapter(nextIdx);
    setBook((prev) => ({
      ...prev,
      chapters: [...prev.chapters, ch],
      activeChapterId: ch.id,
      updatedAt: new Date().toISOString(),
    }));
  }

  function handleExportBook() {
    const md = buildBookMarkdownExport(book);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const slug =
      book.title
        .toLowerCase()
        .replace(/[^a-ząćęłńóśźż0-9]+/gi, "-")
        .replace(/^-|-$/g, "") || "maszynopis";
    a.href = url;
    a.download = `${slug}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div
      className="relative flex min-h-screen flex-col text-[var(--ink-primary)]"
      style={{
        backgroundColor: hasPhotoBackdrop ? "#18120e" : "var(--bg-page)",
      }}
      onMouseMove={() => {
        if (isTypingFocus) setIsTypingFocus(false);
      }}
    >
      {/* Fotograficzne tło pracowni / biblioteki */}
      {ambience.bgImage && (
        <div className="pointer-events-none fixed inset-0 z-0">
          <img
            src={ambience.bgImage}
            alt=""
            aria-hidden="true"
            className="h-full w-full object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{ backgroundColor: ambience.overlay }}
          />
        </div>
      )}

      {/* Górna linia postępu celu dziennego (3px) */}
      <div className="fixed top-0 right-0 left-0 z-40 h-[3px] bg-black/20">
        <div
          className="h-full transition-all duration-300"
          style={{
            width: `${dailyProgressPct}%`,
            backgroundColor: dailyGoalReached ? "#2f855a" : "#c8923b",
          }}
        />
      </div>

      {/* Górny pasek pracowni */}
      <header
        className="sticky top-[3px] z-30 border-b transition-opacity duration-500"
        style={{
          opacity: isTypingFocus && !deskOpen ? 0.18 : 1,
          backgroundColor: ambience.darkHeader
            ? "rgba(22, 16, 12, 0.92)"
            : "#ffffff",
          borderColor: ambience.darkHeader
            ? "rgba(255, 245, 232, 0.14)"
            : "var(--rule)",
          color: ambience.darkHeader ? "#f5efe6" : "var(--ink-primary)",
        }}
        onMouseEnter={() => setIsTypingFocus(false)}
      >
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setChaptersOpen((v) => !v)}
              className="border border-current/25 px-2.5 py-1 font-mono-tabular text-[11px] transition-opacity hover:opacity-100"
              style={{ opacity: chaptersOpen ? 1 : 0.78 }}
            >
              {chaptersOpen ? "Ukryj spis" : "Rozdziały"} ({book.chapters.length})
            </button>

            <Link
              href="/"
              className="font-editorial text-lg font-medium tracking-[-0.02em] hover:opacity-80"
            >
              {SITE.name}
            </Link>
            <span className="hidden opacity-35 md:inline">/</span>
            <span className="hidden max-w-[220px] truncate font-mono-tabular text-xs opacity-75 md:inline">
              {book.title}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3.5 sm:gap-5">
            {/* Metryki bieżącego rozdziału */}
            <div className="flex items-center gap-2 font-mono-tabular text-xs">
              <span className="font-medium">
                {formatStandardPagesPL(activeChapter?.charCount ?? 0)}
              </span>
              <span className="hidden opacity-60 lg:inline">
                ({(activeChapter?.charCount ?? 0).toLocaleString("pl-PL")} zzs ·{" "}
                {formatWordsPL(activeChapter?.wordCount ?? 0)})
              </span>
            </div>

            {/* Przełącznik otoczenia */}
            <div className="hidden items-center gap-1 border border-current/20 p-0.5 font-mono-tabular text-[11px] sm:flex">
              {THEME_ORDER.map((t) => {
                const active = theme === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTheme(t)}
                    className="px-2 py-0.5 transition-colors"
                    style={{
                      backgroundColor: active
                        ? ambience.darkHeader
                          ? "#faf6ee"
                          : "#1c3b2e"
                        : "transparent",
                      color: active
                        ? ambience.darkHeader
                          ? "#1c1510"
                          : "#faf6ee"
                        : "inherit",
                      opacity: active ? 1 : 0.72,
                    }}
                  >
                    {AMBIENCE_META[t].label}
                  </button>
                );
              })}
            </div>

            <Link
              href="/maszynopis"
              className="font-mono-tabular text-xs opacity-80 hover:opacity-100"
            >
              Cała książka
            </Link>

            <button
              type="button"
              onClick={() => {
                setIsTypingFocus(false);
                setDeskOpen((v) => !v);
              }}
              className="flex items-center gap-2 px-3 py-1.5 font-mono-tabular text-xs transition-colors"
              style={{
                backgroundColor: deskOpen
                  ? "#a82422"
                  : ambience.darkHeader
                    ? "rgba(255, 248, 238, 0.12)"
                    : "#1c3b2e",
                color: "#faf6ee",
                border: deskOpen
                  ? "1px solid #a82422"
                  : ambience.darkHeader
                    ? "1px solid rgba(255, 248, 238, 0.28)"
                    : "1px solid #1c3b2e",
              }}
            >
              <span
                className="inline-block h-1.5 w-1.5 rounded-full"
                style={{
                  backgroundColor: deskOpen ? "#ffffff" : "#e5b869",
                }}
              />
              Redaktor prowadzący
            </button>
          </div>
        </div>
      </header>

      {/* 3-kolumnowa pracownia książki */}
      <div className="relative z-10 flex flex-1">
        {/* Lewy panel: Spis treści i konspekt książki */}
        {chaptersOpen && (
          <aside className="fixed inset-y-0 left-0 z-30 flex w-72 flex-col border-r border-[var(--rule)] bg-[var(--bg-paper)] text-[var(--ink-primary)] shadow-[0_12px_40px_rgba(0,0,0,0.22)] lg:sticky lg:top-[53px] lg:h-[calc(100vh-53px)] lg:w-72 xl:w-80">
            <div className="border-b border-[var(--rule)] bg-[var(--bg-subtle)] p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                  Projekt książki
                </span>
                <button
                  type="button"
                  onClick={() => setChaptersOpen(false)}
                  className="font-mono-tabular text-[11px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] lg:hidden"
                >
                  Zamknij
                </button>
              </div>

              <input
                type="text"
                value={book.title}
                onChange={(e) =>
                  setBook((prev) => ({ ...prev, title: e.target.value }))
                }
                aria-label="Tytuł książki"
                className="font-editorial mt-1.5 w-full bg-transparent text-lg font-medium text-[var(--ink-primary)] focus:outline-none"
              />

              <select
                value={book.genre}
                onChange={(e) =>
                  setBook((prev) => ({
                    ...prev,
                    genre: e.target.value as BookGenreId,
                  }))
                }
                aria-label="Gatunek książki"
                className="mt-2 w-full border border-[var(--rule)] bg-[var(--bg-paper)] px-2 py-1 font-mono-tabular text-[11px] text-[var(--ink-secondary)] focus:border-[var(--bg-forest)] focus:outline-none"
              >
                {BOOK_GENRES.map((g) => (
                  <option
                    key={g.id}
                    value={g.id}
                    className="bg-white text-[#141210]"
                  >
                    {g.label}
                  </option>
                ))}
              </select>

              <textarea
                value={book.premise}
                onChange={(e) =>
                  setBook((prev) => ({ ...prev, premise: e.target.value }))
                }
                rows={2}
                placeholder="Oś książki (1 zdanie: o czym naprawdę jest ta książka?)"
                className="mt-2 w-full resize-none border border-[var(--rule)] bg-[var(--bg-paper)] p-2 text-xs leading-relaxed text-[var(--ink-secondary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--bg-forest)] focus:outline-none"
              />

              {/* Postęp całej książki */}
              <div className="mt-3 pt-2.5 border-t border-[var(--rule)]">
                <div className="flex items-center justify-between font-mono-tabular text-[10px] text-[var(--ink-secondary)]">
                  <span>
                    {totals.totalPages.toLocaleString("pl-PL")} /{" "}
                    {book.targetPages} str. znorm.
                  </span>
                  <span>
                    {totals.totalSheets.toLocaleString("pl-PL")} ark.
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full bg-[var(--rule)]">
                  <div
                    className="h-full bg-[var(--bg-forest)] transition-all duration-300"
                    style={{ width: `${totals.progressPct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Lista rozdziałów */}
            <div className="flex-1 overflow-y-auto p-3">
              <div className="mb-2 flex items-center justify-between px-1">
                <span className="font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                  Spis rozdziałów
                </span>
                <button
                  type="button"
                  onClick={handleAddChapter}
                  className="font-mono-tabular text-[11px] font-medium text-[var(--bg-forest)] underline underline-offset-4 hover:opacity-80"
                >
                  + Nowy rozdział
                </button>
              </div>

              <ul className="space-y-1">
                {book.chapters.map((ch) => {
                  const isActive = ch.id === activeChapter?.id;
                  const statusMeta = CHAPTER_STATUS_META[ch.status];
                  return (
                    <li key={ch.id}>
                      <button
                        type="button"
                        onClick={() =>
                          setBook((prev) => ({
                            ...prev,
                            activeChapterId: ch.id,
                          }))
                        }
                        className="w-full border px-3 py-2.5 text-left transition-colors"
                        style={{
                          borderColor: isActive
                            ? "var(--bg-forest)"
                            : "transparent",
                          backgroundColor: isActive
                            ? "var(--bg-subtle)"
                            : "transparent",
                        }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-medium text-[var(--ink-primary)]">
                            {ch.title || "Rozdział bez tytułu"}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center justify-between font-mono-tabular text-[10px] text-[var(--ink-muted)]">
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              className="inline-block h-1.5 w-1.5 rounded-full"
                              style={{ backgroundColor: statusMeta.color }}
                            />
                            {statusMeta.label}
                          </span>
                          <span>{formatStandardPagesPL(ch.charCount)}</span>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>
        )}

        {/* Środek: Biała kartka maszynopisu */}
        <main className="flex-1 px-4 py-7 sm:px-8 sm:py-10">
          <div
            className="mx-auto max-w-[780px]"
            style={{
              backgroundColor: "var(--bg-paper)",
              boxShadow: hasPhotoBackdrop
                ? "0 24px 70px rgba(10, 6, 4, 0.45)"
                : "none",
              border: hasPhotoBackdrop
                ? "1px solid rgba(255, 255, 255, 0.14)"
                : "none",
            }}
          >
            <div className="px-6 py-10 sm:px-14 sm:py-14">
              {/* Nagłówek rozdziału na kartce */}
              {activeChapter && (
                <div className="mb-8 border-b border-[var(--rule)] pb-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                      Maszynopis · 1 strona = 1800 znaków ze spacjami
                    </span>
                    <select
                      value={activeChapter.status}
                      onChange={(e) =>
                        handleChapterField(
                          "status",
                          e.target.value as ChapterStatus
                        )
                      }
                      aria-label="Status rozdziału"
                      className="border border-[var(--rule)] bg-[var(--bg-subtle)] px-2.5 py-1 font-mono-tabular text-[11px] text-[var(--ink-primary)] focus:outline-none"
                    >
                      {(
                        Object.keys(CHAPTER_STATUS_META) as ChapterStatus[]
                      ).map((key) => (
                        <option
                          key={key}
                          value={key}
                          className="bg-white text-[#141210]"
                        >
                          Status: {CHAPTER_STATUS_META[key].label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <input
                    type="text"
                    value={activeChapter.title}
                    onChange={(e) =>
                      handleChapterField("title", e.target.value)
                    }
                    placeholder="Tytuł rozdziału..."
                    className="font-editorial mt-3 w-full bg-transparent text-3xl font-normal tracking-[-0.02em] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
                  />

                  {activeChapter.notes.trim() && (
                    <p className="mt-2.5 border-l-2 border-[var(--accent-brass)] pl-3 text-xs leading-relaxed text-[var(--ink-secondary)]">
                      {activeChapter.notes}
                    </p>
                  )}
                </div>
              )}

              {/* Czysta kartka rozdziału */}
              <textarea
                ref={textareaRef}
                value={activeChapter?.content ?? ""}
                onChange={(e) => handleContentChange(e.target.value)}
                placeholder="Zacznij pisać ten rozdział. Nie poprawiaj pierwszego zdania dziesięć razy — najpierw połóż scenę na papierze, potem otwórz panel Redaktora prowadzącego..."
                aria-label="Treść rozdziału książki"
                spellCheck={false}
                className="editorial-textarea w-full resize-none overflow-hidden bg-transparent text-[19px] leading-[1.85] text-[var(--ink-primary)] sm:text-[20px]"
              />

              {/* Informacja o celu dziennym */}
              {dailyGoalReached && (
                <div className="mt-10 border-t-2 border-[var(--accent-done)] bg-[var(--bg-subtle)] p-4">
                  <p className="font-mono-tabular text-xs font-medium uppercase tracking-[0.12em] text-[var(--accent-done)]">
                    Dzienny cel strony osiągnięty ·{" "}
                    {formatStandardPagesPL(totals.todayChars)} dziś
                  </p>
                  <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">
                    Twoja książka poszła dziś wyraźnie do przodu. Możesz pisać
                    dalej albo{" "}
                    <button
                      type="button"
                      onClick={() => setDeskOpen(true)}
                      className="font-medium text-[var(--accent-editor)] underline underline-offset-4"
                    >
                      oddać rozdział na biurko redaktora prowadzącego
                    </button>
                    .
                  </p>
                </div>
              )}

              {/* Pomocnik przy pustym rozdziale */}
              {!activeChapter?.content.trim() && (
                <div className="mt-12 flex flex-wrap items-center gap-6 border-t border-[var(--rule)] pt-5">
                  <button
                    type="button"
                    onClick={() => {
                      handleContentChange(SAMPLE_BOOK_CHAPTER);
                      setDeskTab("redakcja");
                      setDeskOpen(true);
                    }}
                    className="font-mono-tabular text-xs text-[var(--ink-secondary)] underline decoration-[var(--rule-strong)] underline-offset-4 hover:text-[var(--ink-primary)]"
                  >
                    Wstaw przykładowy rozdział, żeby przetestować redaktora →
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDeskTab("asystent");
                      setDeskOpen(true);
                    }}
                    className="font-mono-tabular text-xs text-[var(--accent-editor)] underline decoration-[var(--accent-editor)]/40 underline-offset-4 hover:opacity-80"
                  >
                    Rozbij ten rozdział na małe kroki (otwórz asystenta)
                  </button>
                </div>
              )}
            </div>
          </div>
        </main>

        {/* Prawy panel: Redaktor prowadzący + Asystent */}
        {deskOpen && activeChapter && (
          <div className="fixed inset-y-0 right-0 z-30 w-full max-w-md lg:sticky lg:top-[53px] lg:h-[calc(100vh-53px)] lg:w-[395px] xl:w-[420px]">
            <EditorDeskPanel
              bookTitle={book.title}
              genre={book.genre}
              bookPremise={book.premise}
              chapterTitle={activeChapter.title}
              chapterNotes={activeChapter.notes}
              chapterChecklist={activeChapter.checklist ?? []}
              initialTab={deskTab}
              onChangeChapterNotes={(val) => handleChapterField("notes", val)}
              onChangeChapterChecklist={(steps) =>
                handleChapterField("checklist", steps)
              }
              text={activeChapter.content}
              localReport={localReport}
              onClose={() => setDeskOpen(false)}
            />
          </div>
        )}
      </div>

      {/* Dolny pasek statusu książki */}
      <footer
        className="relative z-20 border-t transition-opacity duration-500"
        style={{
          opacity: isTypingFocus && !deskOpen ? 0.18 : 1,
          backgroundColor: ambience.darkHeader
            ? "rgba(22, 16, 12, 0.92)"
            : "#ffffff",
          borderColor: ambience.darkHeader
            ? "rgba(255, 245, 232, 0.14)"
            : "var(--rule)",
          color: ambience.darkHeader ? "#d4c8b8" : "var(--ink-secondary)",
        }}
        onMouseEnter={() => setIsTypingFocus(false)}
      >
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3 font-mono-tabular text-[11px] sm:px-6">
          <div className="flex flex-wrap items-center gap-4">
            <span>{savedLabel}</span>
            <span className="opacity-40">·</span>
            <span>
              Dziś: {formatStandardPagesPL(totals.todayChars)} /{" "}
              {book.dailyGoalPages} str.
            </span>
            <span className="opacity-40">·</span>
            <label className="inline-flex items-center gap-1.5">
              <span>Cel dzienny:</span>
              <select
                value={book.dailyGoalPages}
                onChange={(e) =>
                  setBook((prev) => ({
                    ...prev,
                    dailyGoalPages: Number(e.target.value),
                  }))
                }
                className="font-mono-tabular bg-transparent text-[11px] font-medium focus:outline-none"
                style={{
                  color: ambience.darkHeader ? "#faf6ee" : "var(--ink-primary)",
                }}
              >
                {DAILY_PAGE_GOALS.map((g) => (
                  <option
                    key={g}
                    value={g}
                    className="bg-white text-[#141210]"
                  >
                    {g} {g === 1 ? "strona" : g < 5 ? "strony" : "stron"} (
                    {(g * SITE.charsPerStandardPage).toLocaleString("pl-PL")}{" "}
                    zzs)
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden opacity-75 sm:inline">
              Cała książka: {totals.totalPages.toLocaleString("pl-PL")} str. (
              {totals.totalSheets.toLocaleString("pl-PL")} ark.)
            </span>
            <button
              type="button"
              onClick={handleExportBook}
              className="underline underline-offset-4 hover:opacity-100"
            >
              Eksportuj książkę (.md)
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

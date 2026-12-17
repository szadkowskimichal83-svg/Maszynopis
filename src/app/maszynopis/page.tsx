"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  buildBookMarkdownExport,
  CHAPTER_STATUS_META,
  computeBookTotals,
  computeWritingStreak,
  createDefaultBook,
  formatShortDatePL,
  formatStandardPagesPL,
  getLastNDays,
  loadBook,
  saveBook,
  type BookProject,
} from "@/lib/book-storage";
import {
  formatChaptersPL,
  formatDaysPL,
  formatWordsPL,
} from "@/lib/polish-analyzer";
import { BOOK_GENRES } from "@/lib/editorial-playbook";
import { SITE } from "@/lib/site";

const TARGET_BOOK_PAGES = [120, 180, 250, 350];

export default function MaszynopisPage() {
  const [book, setBook] = useState<BookProject>(() => createDefaultBook());

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", "biel");
    setBook(loadBook());
  }, []);

  const totals = useMemo(() => computeBookTotals(book), [book]);
  const streak = useMemo(
    () => computeWritingStreak(book.dailyActivity),
    [book.dailyActivity]
  );
  const last30Days = useMemo(() => getLastNDays(30), []);
  const genreLabel =
    BOOK_GENRES.find((g) => g.id === book.genre)?.label ?? "Książka";

  function handleTargetPagesChange(targetPages: number) {
    const next = { ...book, targetPages };
    setBook(next);
    saveBook(next);
  }

  function downloadFile(filename: string, content: string, mime: string) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  const slug =
    book.title
      .toLowerCase()
      .replace(/[^a-ząćęłńóśźż0-9]+/gi, "-")
      .replace(/^-|-$/g, "") || "maszynopis";

  return (
    <div className="min-h-screen bg-white text-[#141210]">
      {/* Header */}
      <header className="border-b border-[#e6dfd4] bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4 sm:px-10">
          <div className="flex items-baseline gap-3">
            <Link
              href="/"
              className="font-editorial text-2xl font-medium tracking-[-0.02em]"
            >
              {SITE.name}
            </Link>
            <span className="font-mono-tabular text-xs text-[#786e63]">
              / Cały maszynopis
            </span>
          </div>

          <Link
            href="/pisz"
            className="bg-[#1c3b2e] px-4 py-2 font-mono-tabular text-xs uppercase tracking-[0.08em] text-[#faf6ee] transition-colors hover:bg-[#142c22]"
          >
            Wróć do pracowni →
          </Link>
        </div>
      </header>

      {/* Fotograficzny nagłówek biblioteki */}
      <section className="relative overflow-hidden bg-[#1c1510]">
        <img
          src="/images/warsaw-shelves.jpg"
          alt="Biblioteka z półkami książek"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(22, 15, 10, 0.86) 0%, rgba(22, 15, 10, 0.56) 100%)",
          }}
        />
        <div className="relative mx-auto max-w-5xl px-6 py-12 sm:px-10">
          <p className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-[#e5b869]">
            {genreLabel} · {formatChaptersPL(book.chapters.length)}
          </p>
          <h1 className="font-editorial mt-2 text-3xl font-normal text-[#fdfbf7] sm:text-4xl">
            {book.title}
          </h1>
          {book.premise && (
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#e6dccd]">
              {book.premise}
            </p>
          )}
        </div>
      </section>

      <main className="mx-auto max-w-5xl px-6 py-12 sm:px-10">
        {/* Metryki wydawnicze książki */}
        <section className="grid grid-cols-2 border border-[#e6dfd4] bg-[#fcfaf7] sm:grid-cols-4">
          <div className="border-r border-b border-[#e6dfd4] p-5 sm:border-b-0">
            <p className="font-mono-tabular text-[11px] uppercase tracking-[0.12em] text-[#786e63]">
              Strony (1800 zzs)
            </p>
            <p className="font-editorial mt-2 text-3xl font-normal text-[#141210]">
              {totals.totalPages.toLocaleString("pl-PL")}
            </p>
            <p className="mt-1 font-mono-tabular text-[11px] text-[#786e63]">
              cel: {book.targetPages} str. ({totals.progressPct}%)
            </p>
          </div>

          <div className="border-b border-[#e6dfd4] p-5 sm:border-r sm:border-b-0">
            <p className="font-mono-tabular text-[11px] uppercase tracking-[0.12em] text-[#786e63]">
              Arkusze wyd.
            </p>
            <p className="font-editorial mt-2 text-3xl font-normal text-[#1c5a3c]">
              {totals.totalSheets.toLocaleString("pl-PL")}
            </p>
            <p className="mt-1 font-mono-tabular text-[11px] text-[#786e63]">
              1 arkusz = 40 000 zzs
            </p>
          </div>

          <div className="border-r border-[#e6dfd4] p-5">
            <p className="font-mono-tabular text-[11px] uppercase tracking-[0.12em] text-[#786e63]">
              Słowa / Znaki
            </p>
            <p className="font-editorial mt-2 text-3xl font-normal text-[#141210]">
              {totals.totalWords.toLocaleString("pl-PL")}
            </p>
            <p className="mt-1 font-mono-tabular text-[11px] text-[#786e63]">
              {totals.totalChars.toLocaleString("pl-PL")} zzs
            </p>
          </div>

          <div className="p-5">
            <p className="font-mono-tabular text-[11px] uppercase tracking-[0.12em] text-[#786e63]">
              Ciągłość pracy
            </p>
            <p className="font-editorial mt-2 text-3xl font-normal text-[#141210]">
              {formatDaysPL(streak)}
            </p>
            <p className="mt-1 font-mono-tabular text-[11px] text-[#786e63]">
              dni z rzędu nad książką
            </p>
          </div>
        </section>

        {/* Docelowa objętość książki + Eksport */}
        <section className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#e6dfd4] pb-8">
          <div className="flex flex-wrap items-center gap-3 font-mono-tabular text-xs">
            <span className="text-[#4a423a]">Docelowa objętość książki:</span>
            {TARGET_BOOK_PAGES.map((pages) => (
              <button
                key={pages}
                type="button"
                onClick={() => handleTargetPagesChange(pages)}
                className="border px-2.5 py-1 transition-colors"
                style={{
                  borderColor:
                    book.targetPages === pages ? "#1c3b2e" : "#d6cdc0",
                  backgroundColor:
                    book.targetPages === pages ? "#1c3b2e" : "#ffffff",
                  color: book.targetPages === pages ? "#faf6ee" : "#4a423a",
                }}
              >
                {pages} str.
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 font-mono-tabular text-xs">
            <button
              type="button"
              onClick={() =>
                downloadFile(
                  `${slug}.md`,
                  buildBookMarkdownExport(book),
                  "text/markdown;charset=utf-8"
                )
              }
              className="bg-[#1c3b2e] px-3.5 py-2 text-[#faf6ee] transition-colors hover:bg-[#142c22]"
            >
              Eksportuj całą książkę (.md)
            </button>
            <button
              type="button"
              onClick={() =>
                downloadFile(
                  `${slug}.json`,
                  JSON.stringify(book, null, 2),
                  "application/json;charset=utf-8"
                )
              }
              className="border border-[#141210] px-3 py-2 text-[#141210] hover:bg-[#141210] hover:text-white"
            >
              Kopia JSON
            </button>
          </div>
        </section>

        {/* Aktywność pisarska z ostatnich 30 dni */}
        <section className="mt-8 border-b border-[#e6dfd4] pb-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-mono-tabular text-xs uppercase tracking-[0.14em] text-[#4a423a]">
              Rytm pisania (ostatnie 30 dni)
            </h2>
            <span className="font-mono-tabular text-[11px] text-[#786e63]">
              Cel dzienny: {book.dailyGoalPages}{" "}
              {book.dailyGoalPages === 1 ? "strona" : "strony"} znormalizowane
            </span>
          </div>

          <div className="grid grid-cols-10 gap-2 sm:grid-cols-15">
            {last30Days.map((day) => {
              const chars = book.dailyActivity[day] ?? 0;
              const goalChars = book.dailyGoalPages * SITE.charsPerStandardPage;
              const done = chars >= goalChars;
              const partial = chars > 0 && !done;

              return (
                <div
                  key={day}
                  title={`${formatShortDatePL(day)} — ${formatStandardPagesPL(chars)}`}
                  className="flex aspect-square items-center justify-center border font-mono-tabular text-[10px] font-medium"
                  style={{
                    borderColor: done
                      ? "#1c3b2e"
                      : partial
                        ? "#c8923b"
                        : "#e6dfd4",
                    backgroundColor: done
                      ? "#1c3b2e"
                      : partial
                        ? "#f8ebd2"
                        : "#ffffff",
                    color: done ? "#faf6ee" : "#4a423a",
                  }}
                >
                  {day.slice(8)}
                </div>
              );
            })}
          </div>
        </section>

        {/* Pełny spis rozdziałów */}
        <section className="mt-10">
          <h2 className="font-mono-tabular mb-4 text-xs uppercase tracking-[0.14em] text-[#4a423a]">
            Spis treści maszynopisu
          </h2>

          <ul className="divide-y divide-[#e6dfd4] border-t border-b border-[#e6dfd4]">
            {book.chapters.map((ch) => {
              const statusMeta = CHAPTER_STATUS_META[ch.status];
              return (
                <li key={ch.id} className="py-5">
                  <Link
                    href={`/pisz?rozdzial=${ch.id}`}
                    className="group block"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className="inline-block h-2 w-2 rounded-full"
                          style={{ backgroundColor: statusMeta.color }}
                        />
                        <h3 className="font-editorial text-xl font-normal text-[#141210] group-hover:underline">
                          {ch.title}
                        </h3>
                      </div>

                      <div className="flex items-center gap-4 font-mono-tabular text-xs text-[#4a423a]">
                        <span>{statusMeta.label}</span>
                        <span>·</span>
                        <span className="font-medium text-[#1c3b2e]">
                          {formatStandardPagesPL(ch.charCount)}
                        </span>
                        <span className="hidden text-[#786e63] sm:inline">
                          ({formatWordsPL(ch.wordCount)})
                        </span>
                      </div>
                    </div>

                    {ch.content.trim() ? (
                      <p className="font-editorial mt-2 line-clamp-2 text-base leading-relaxed text-[#4a423a]">
                        {ch.content}
                      </p>
                    ) : ch.notes.trim() ? (
                      <p className="mt-2 text-xs italic text-[#786e63]">
                        Konspekt: {ch.notes}
                      </p>
                    ) : (
                      <p className="mt-2 font-mono-tabular text-xs text-[#786e63]">
                        Rozdział pusty — kliknij, żeby zacząć pisać
                      </p>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </main>
    </div>
  );
}

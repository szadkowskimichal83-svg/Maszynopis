"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { analyzePolishText } from "@/lib/polish-analyzer";
import {
  formatStandardPagesPL,
  loadBook,
  saveBook,
  updateChapterContent,
} from "@/lib/book-storage";

const SAMPLE_CHAPTER_EXCERPT = `W tym rozdziale chciałbym opowiedzieć o tym, dlaczego w dzisiejszych czasach tak naprawdę małe redakcje lokalne na przestrzeni lat straciły dawny wpływ na życie swoich miast, choć jeszcze dwadzieścia lat temu każdy burmistrz zaczynał piątek od przejrzenia pierwszej strony lokalnego tygodnika, który leżał na jego biurku zanim zdążył zaparzyć poranną kawę.

Nie da się ukryć, że wszystko zaczęło się od zamknięcia drukarni przy ulicy Kolejowej. Moim zdaniem mieszkańcy w pierwszej chwili wcale nie zauważyli tej zmiany — gazeta zniknęła po cichu, między jednym remontem rynku a drugim.`;

export function LandingDemo() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [showMarginNote, setShowMarginNote] = useState(false);

  const report = useMemo(() => analyzePolishText(text), [text]);
  const charCount = text.length;
  const pageProgress = Math.min(100, Math.round((charCount / 1800) * 100));

  function handleContinueInStudio() {
    if (text.trim()) {
      const book = loadBook();
      const firstChapter = book.chapters[0];
      if (firstChapter) {
        const merged = firstChapter.content.trim()
          ? `${firstChapter.content.trim()}\n\n${text.trim()}`
          : text.trim();
        const updated = updateChapterContent(book, firstChapter.id, merged);
        saveBook({ ...updated, activeChapterId: firstChapter.id });
      }
    }
    router.push("/pisz");
  }

  return (
    <div className="bg-white text-[#141210] shadow-[0_24px_60px_rgba(12,8,5,0.45)]">
      {/* Pasek postępu 1 strony znormalizowanej (1800 zzs) */}
      <div className="h-[3px] w-full bg-[#ece6dc]">
        <div
          className="h-full transition-all duration-300"
          style={{
            width: `${pageProgress}%`,
            backgroundColor: charCount >= 1800 ? "#1c5a3c" : "#a82422",
          }}
        />
      </div>

      {/* Nagłówek próbnego rozdziału */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e6dfd4] px-6 py-3.5 text-xs">
        <span className="font-mono-tabular uppercase tracking-wider text-[#5a5045]">
          Rozdział 1 · Szkic próbny
        </span>
        <span className="font-mono-tabular font-medium text-[#1c3b2e]">
          {formatStandardPagesPL(charCount)} ({charCount.toLocaleString("pl-PL")}{" "}
          zzs)
        </span>
      </div>

      {/* Pole pisania */}
      <div className="px-6 py-5 sm:px-7 sm:py-6">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={7}
          placeholder="Wpisz lub wklej fragment swojego rozdziału — sprawdzimy tempo, siłę otwarcia, watę słowną i metrykę wydawniczą..."
          aria-label="Próbny fragment rozdziału książki"
          className="editorial-textarea w-full resize-none bg-transparent text-[18px] leading-[1.78] text-[#141210] placeholder:text-[#8c8073]"
        />
      </div>

      {/* Podgląd uwag redaktora */}
      {showMarginNote && text.trim() && (
        <div className="border-t border-[#e6dfd4] bg-[#faf6ef] px-6 py-4 sm:px-7">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[#a82422]">
              Uwagi redaktora prowadzącego (podgląd)
            </span>
            <button
              type="button"
              onClick={() => setShowMarginNote(false)}
              className="font-mono-tabular text-[11px] text-[#5a5045] underline underline-offset-4 hover:text-[#141210]"
            >
              Schowaj
            </button>
          </div>

          <p className="text-sm leading-relaxed text-[#141210]">
            {report.verdict}
          </p>

          {report.fillers.length > 0 && (
            <div className="mt-3 space-y-1.5 border-l-2 border-[#a82422] pl-3 text-xs text-[#4a423a]">
              {report.fillers.slice(0, 3).map((hit) => (
                <p key={hit.phrase}>
                  <span className="font-mono-tabular font-medium text-[#a82422]">
                    „{hit.phrase}”
                  </span>{" "}
                  — {hit.note}
                </p>
              ))}
            </div>
          )}

          <p className="font-editorial mt-3 text-[15px] italic text-[#141210]">
            Pytanie redaktora: „{report.editorQuestion}”
          </p>
        </div>
      )}

      {/* Stopka kartki */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e6dfd4] bg-[#fcfaf7] px-6 py-3.5 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          {!text.trim() ? (
            <button
              type="button"
              onClick={() => {
                setText(SAMPLE_CHAPTER_EXCERPT);
                setShowMarginNote(true);
              }}
              className="font-mono-tabular text-[#4a423a] underline decoration-[#c8beae] underline-offset-4 transition-colors hover:text-[#141210]"
            >
              Wklej przykładowy rozdział
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowMarginNote((v) => !v)}
              className="font-mono-tabular text-[#a82422] underline decoration-[#a82422]/40 underline-offset-4 transition-colors hover:opacity-80"
            >
              {showMarginNote
                ? "Ukryj uwagi redaktora"
                : "Sprawdź okiem redaktora"}
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={handleContinueInStudio}
          className="bg-[#1c3b2e] px-4 py-2 font-mono-tabular text-xs text-[#faf6ee] transition-colors hover:bg-[#142c22]"
        >
          {text.trim()
            ? "Przenieś do pracowni książki →"
            : "Otwórz pracownię książki →"}
        </button>
      </div>
    </div>
  );
}

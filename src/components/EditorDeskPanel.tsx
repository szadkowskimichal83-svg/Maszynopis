"use client";

import { useEffect, useState } from "react";
import type { EditorialReport } from "@/lib/polish-analyzer";
import {
  BOOK_GENRES,
  EDITORIAL_PRINCIPLES,
  type BookGenreId,
} from "@/lib/editorial-playbook";
import {
  SAMPLE_MESSY_NOTES,
  type BreakdownGranularity,
  type CompiledNotesResult,
} from "@/lib/chapter-assistant";
import type { ChapterStep } from "@/lib/book-storage";
import { SITE } from "@/lib/site";

export type PanelTab = "redakcja" | "asystent";

interface EditorDeskPanelProps {
  bookTitle: string;
  genre: BookGenreId;
  bookPremise: string;
  chapterTitle: string;
  chapterNotes: string;
  chapterChecklist: ChapterStep[];
  initialTab?: PanelTab;
  onChangeChapterNotes: (notes: string) => void;
  onChangeChapterChecklist: (steps: ChapterStep[]) => void;
  text: string;
  localReport: EditorialReport;
  onClose: () => void;
}

const GRANULARITY_OPTIONS: Array<{
  value: BreakdownGranularity;
  label: string;
}> = [
  { value: 1, label: "3 kroki" },
  { value: 2, label: "5 kroków" },
  { value: 3, label: "8 mikro-kroków" },
];

export function EditorDeskPanel({
  bookTitle,
  genre,
  bookPremise,
  chapterTitle,
  chapterNotes,
  chapterChecklist,
  initialTab = "redakcja",
  onChangeChapterNotes,
  onChangeChapterChecklist,
  text,
  localReport,
  onClose,
}: EditorDeskPanelProps) {
  const [activeTab, setActiveTab] = useState<PanelTab>(initialTab);
  const [granularity, setGranularity] = useState<BreakdownGranularity>(2);
  const [newStepText, setNewStepText] = useState("");
  const [aiReport, setAiReport] = useState<EditorialReport | null>(null);
  const [compiledNotes, setCompiledNotes] =
    useState<CompiledNotesResult | null>(null);
  const [assistantResult, setAssistantResult] = useState<{
    title: string;
    verdict: string;
    steps: string[];
    question: string;
    mode: "local" | "ai";
  } | null>(null);
  const [loadingTask, setLoadingTask] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showPrinciples, setShowPrinciples] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const report = aiReport ?? localReport;
  const genreMeta =
    BOOK_GENRES.find((g) => g.id === genre) ?? BOOK_GENRES[0];

  const completedCount = chapterChecklist.filter((s) => s.done).length;

  async function runAssistantTask(
    task: "review" | "outline" | "unblock" | "breakdown" | "compile_notes"
  ) {
    setLoadingTask(task);
    setNotice(null);
    try {
      const res = await fetch("/api/editor-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          useAI: true,
          task,
          granularity,
          bookTitle,
          genre,
          bookPremise,
          chapterTitle,
          chapterNotes,
        }),
      });
      const data = (await res.json()) as {
        report?: EditorialReport;
        steps?: ChapterStep[];
        compiled?: CompiledNotesResult;
        aiAvailable?: boolean;
        error?: string;
      };
      if (!res.ok || !data.report) {
        setNotice(data.error ?? "Nie udało się uruchomić asystenta.");
        return;
      }

      if (!data.aiAvailable) {
        setNotice(
          "Tryb lokalny (bez zewnętrznego API AI). Gdy dodasz klucz GEMINI_API_KEY lub OPENAI_API_KEY na Vercelu, podpowiedzi automatycznie przejdą na głęboką analizę AI."
        );
      }

      if (task === "review") {
        setAiReport(data.aiAvailable ? data.report : null);
      } else if (task === "breakdown" && data.steps) {
        onChangeChapterChecklist(data.steps);
      } else if (task === "compile_notes" && data.compiled) {
        setCompiledNotes(data.compiled);
      } else {
        setAssistantResult({
          title:
            task === "outline"
              ? `Szkielet rozdziału (${genreMeta.label})`
              : "Jak ruszyć rozdział dalej",
          verdict: data.report.verdict,
          steps: data.report.outlineSteps ?? [],
          question: data.report.editorQuestion,
          mode: data.report.mode,
        });
      }
    } catch {
      setNotice("Błąd połączenia z endpointem redakcyjnym.");
    } finally {
      setLoadingTask(null);
    }
  }

  function handleToggleStep(id: string) {
    onChangeChapterChecklist(
      chapterChecklist.map((s) => (s.id === id ? { ...s, done: !s.done } : s))
    );
  }

  function handleRemoveStep(id: string) {
    onChangeChapterChecklist(chapterChecklist.filter((s) => s.id !== id));
  }

  function handleAddCustomStep() {
    const trimmed = newStepText.trim();
    if (!trimmed) return;
    onChangeChapterChecklist([
      ...chapterChecklist,
      {
        id: `custom-${Date.now()}`,
        text: trimmed,
        done: false,
      },
    ]);
    setNewStepText("");
  }

  function handleConvertCompiledToSteps() {
    if (!compiledNotes) return;
    const allItems = [
      ...compiledNotes.scenes.map((s) => ({ text: s, targetHint: "Scena" })),
      ...compiledNotes.arguments.map((a) => ({
        text: a,
        targetHint: "Wątek",
      })),
      ...compiledNotes.research.map((r) => ({
        text: `Sprawdź: ${r}`,
        targetHint: "Research",
      })),
    ];
    if (allItems.length === 0) return;
    onChangeChapterChecklist(
      allItems.map((item, idx) => ({
        id: `plan-${Date.now()}-${idx}`,
        text: item.text,
        targetHint: item.targetHint,
        done: false,
      }))
    );
  }

  return (
    <aside className="flex h-full flex-col border-l border-[var(--rule)] bg-[var(--bg-paper)] text-[var(--ink-primary)] shadow-[0_12px_40px_rgba(0,0,0,0.22)]">
      {/* Header */}
      <div className="border-t-2 border-b border-t-[var(--accent-editor)] border-b-[var(--rule)] bg-[var(--bg-subtle)] px-5 pt-4 pb-3">
        <div className="flex items-start justify-between">
          <div>
            <p className="font-mono-tabular text-[11px] font-medium uppercase tracking-[0.15em] text-[var(--accent-editor)]">
              Redaktor prowadzący
            </p>
            <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
              Metodyka {SITE.editorCredential}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="font-mono-tabular text-xs text-[var(--ink-secondary)] underline decoration-[var(--rule-strong)] underline-offset-4 hover:text-[var(--ink-primary)]"
          >
            Zamknij
          </button>
        </div>

        {/* Zakładki Redakcja / Asystent */}
        <div className="mt-3.5 grid grid-cols-2 border border-[var(--rule-strong)] font-mono-tabular text-[11px]">
          <button
            type="button"
            onClick={() => setActiveTab("redakcja")}
            className="py-1.5 uppercase tracking-wider transition-colors"
            style={{
              backgroundColor:
                activeTab === "redakcja" ? "var(--bg-forest)" : "transparent",
              color:
                activeTab === "redakcja" ? "#faf6ee" : "var(--ink-secondary)",
            }}
          >
            Redakcja rozdziału
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("asystent")}
            className="border-l border-[var(--rule-strong)] py-1.5 uppercase tracking-wider transition-colors"
            style={{
              backgroundColor:
                activeTab === "asystent" ? "var(--bg-forest)" : "transparent",
              color:
                activeTab === "asystent" ? "#faf6ee" : "var(--ink-secondary)",
            }}
          >
            Asystent i konspekt
          </button>
        </div>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 text-sm">
        {notice && (
          <p className="border border-[var(--rule)] bg-[var(--bg-subtle)] p-3 text-xs leading-relaxed text-[var(--ink-secondary)]">
            {notice}
          </p>
        )}

        {activeTab === "asystent" ? (
          <>
            {/* 1. Rozbij rozdział na małe kroki (antidotum na paraliż) */}
            <section>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-mono-tabular text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--accent-editor)]">
                  Rozbij rozdział na małe kroki
                </h3>
                {chapterChecklist.length > 0 && (
                  <span className="font-mono-tabular text-[11px] text-[var(--accent-done)]">
                    {completedCount} / {chapterChecklist.length} gotowe
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                Gdy cały rozdział przytłacza — podziel go na drobne etapy na
                dzisiaj i odhaczaj w trakcie pisania.
              </p>

              {/* Wybór szczegółowości */}
              <div className="mt-3 grid grid-cols-3 border border-[var(--rule-strong)] font-mono-tabular text-[10px]">
                {GRANULARITY_OPTIONS.map((opt, idx) => {
                  const active = granularity === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setGranularity(opt.value)}
                      className={`py-1.5 transition-colors ${
                        idx > 0 ? "border-l border-[var(--rule-strong)]" : ""
                      }`}
                      style={{
                        backgroundColor: active
                          ? "var(--bg-subtle)"
                          : "transparent",
                        color: active
                          ? "var(--ink-primary)"
                          : "var(--ink-muted)",
                        fontWeight: active ? 600 : 400,
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => runAssistantTask("breakdown")}
                disabled={loadingTask !== null}
                className="mt-2.5 w-full border border-[var(--bg-forest)] bg-[var(--bg-forest)] px-3.5 py-2 text-left font-mono-tabular text-xs text-[#faf6ee] transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {loadingTask === "breakdown"
                  ? "Dzielę rozdział na kroki..."
                  : chapterChecklist.length > 0
                    ? "Wygeneruj nową listę kroków →"
                    : "Rozbij ten rozdział na kroki →"}
              </button>

              {/* Interaktywna checklista kroków */}
              {chapterChecklist.length > 0 && (
                <div className="mt-3.5 space-y-1.5">
                  <ul className="divide-y divide-[var(--rule)] border border-[var(--rule)] bg-[var(--bg-subtle)]">
                    {chapterChecklist.map((step) => (
                      <li
                        key={step.id}
                        className="flex items-start gap-2.5 p-2.5 text-xs"
                      >
                        <input
                          type="checkbox"
                          checked={step.done}
                          onChange={() => handleToggleStep(step.id)}
                          aria-label={step.text}
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#1c3b2e]"
                        />
                        <div className="min-w-0 flex-1">
                          <p
                            className={`leading-relaxed ${
                              step.done
                                ? "text-[var(--ink-muted)] line-through"
                                : "text-[var(--ink-primary)]"
                            }`}
                          >
                            {step.text}
                          </p>
                          {step.targetHint && (
                            <span className="mt-0.5 inline-block font-mono-tabular text-[10px] text-[var(--ink-muted)]">
                              {step.targetHint}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveStep(step.id)}
                          title="Usuń krok"
                          className="font-mono-tabular text-[11px] text-[var(--ink-muted)] hover:text-[var(--accent-editor)]"
                        >
                          ×
                        </button>
                      </li>
                    ))}
                  </ul>

                  {/* Dodaj własny krok */}
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={newStepText}
                      onChange={(e) => setNewStepText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddCustomStep();
                        }
                      }}
                      placeholder="Dodaj własny mały krok..."
                      className="flex-1 border border-[var(--rule)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--bg-forest)] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomStep}
                      className="border border-[var(--rule-strong)] px-2.5 py-1.5 font-mono-tabular text-xs text-[var(--ink-primary)] hover:border-[var(--ink-primary)]"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* 2. Kompilator luźnych notatek -> Plan scen */}
            <section className="border-t border-[var(--rule)] pt-5">
              <div className="flex items-center justify-between gap-2">
                <label className="font-mono-tabular block text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                  Luźne notatki do rozdziału
                </label>
                {chapterNotes.trim().length < 40 && (
                  <button
                    type="button"
                    onClick={() => onChangeChapterNotes(SAMPLE_MESSY_NOTES)}
                    className="font-mono-tabular text-[10px] text-[var(--ink-secondary)] underline underline-offset-4 hover:text-[var(--ink-primary)]"
                  >
                    Wstaw przykładowy chaos
                  </button>
                )}
              </div>

              <textarea
                value={chapterNotes}
                onChange={(e) => onChangeChapterNotes(e.target.value)}
                rows={5}
                placeholder="Wrzuć tu chaos myśli, cytaty, sceny i pytania do sprawdzenia — potem kliknij poniżej, żeby ułożyć z tego plan rozdziału..."
                className="mt-2 w-full resize-y border border-[var(--rule)] bg-[var(--bg-subtle)] p-3 text-xs leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--bg-forest)] focus:outline-none"
              />

              <button
                type="button"
                onClick={() => runAssistantTask("compile_notes")}
                disabled={
                  loadingTask !== null ||
                  (chapterNotes.trim().length < 8 && text.trim().length < 20)
                }
                className="mt-2 w-full border border-[var(--rule-strong)] bg-[var(--bg-subtle)] px-3.5 py-2 text-left font-mono-tabular text-xs text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-primary)] disabled:cursor-not-allowed disabled:opacity-45"
              >
                {loadingTask === "compile_notes"
                  ? "Porządkuję notatki..."
                  : "Uporządkuj notatki w plan scen →"}
              </button>

              {/* Wynik uporządkowanych notatek */}
              {compiledNotes && (
                <div className="mt-3 space-y-3 border border-[var(--rule)] bg-[var(--bg-subtle)] p-3.5 text-xs">
                  <p className="font-mono-tabular text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--bg-forest)]">
                    Uporządkowany plan rozdziału
                  </p>

                  {compiledNotes.scenes.length > 0 && (
                    <div>
                      <p className="font-mono-tabular text-[10px] uppercase text-[var(--ink-muted)]">
                        Sceny i konkret ({compiledNotes.scenes.length})
                      </p>
                      <ul className="mt-1 space-y-1 text-[var(--ink-primary)]">
                        {compiledNotes.scenes.map((item, i) => (
                          <li key={i}>— {item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {compiledNotes.arguments.length > 0 && (
                    <div>
                      <p className="font-mono-tabular text-[10px] uppercase text-[var(--ink-muted)]">
                        Wątki i tezy ({compiledNotes.arguments.length})
                      </p>
                      <ul className="mt-1 space-y-1 text-[var(--ink-primary)]">
                        {compiledNotes.arguments.map((item, i) => (
                          <li key={i}>— {item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {compiledNotes.research.length > 0 && (
                    <div>
                      <p className="font-mono-tabular text-[10px] uppercase text-[var(--accent-editor)]">
                        Do sprawdzenia / research ({compiledNotes.research.length})
                      </p>
                      <ul className="mt-1 space-y-1 text-[var(--ink-secondary)]">
                        {compiledNotes.research.map((item, i) => (
                          <li key={i}>— {item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2 border-t border-[var(--rule)] pt-2.5 font-mono-tabular text-[11px]">
                    <button
                      type="button"
                      onClick={handleConvertCompiledToSteps}
                      className="bg-[var(--bg-forest)] px-2.5 py-1 text-[#faf6ee] hover:opacity-90"
                    >
                      Zamień w kroki ↑
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeChapterNotes(compiledNotes.formattedPlan)
                      }
                      className="border border-[var(--rule-strong)] px-2.5 py-1 text-[var(--ink-primary)] hover:border-[var(--ink-primary)]"
                    >
                      Zapisz w notatkach
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* 3. Pomoc przy blokadzie */}
            <section className="border-t border-[var(--rule)] pt-5">
              <h3 className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                Gdy utkniesz ({genreMeta.label})
              </h3>
              <div className="mt-2.5 grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => runAssistantTask("unblock")}
                  disabled={loadingTask !== null}
                  className="border border-[var(--rule-strong)] bg-[var(--bg-paper)] px-3.5 py-2 text-left font-mono-tabular text-xs text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-primary)] disabled:opacity-50"
                >
                  {loadingTask === "unblock"
                    ? "Szukam punktu zaczepienia..."
                    : "Utknąłem — podaj pytania, które ruszą scenę →"}
                </button>
              </div>

              {assistantResult && (
                <div className="mt-3 border border-[var(--rule)] bg-[var(--bg-subtle)] p-4">
                  <p className="font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[var(--accent-editor)]">
                    {assistantResult.title}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--ink-primary)]">
                    {assistantResult.verdict}
                  </p>
                  {assistantResult.steps.length > 0 && (
                    <ol className="mt-3 space-y-2 border-t border-[var(--rule)] pt-3 text-xs leading-relaxed text-[var(--ink-secondary)]">
                      {assistantResult.steps.map((step, idx) => (
                        <li key={idx}>
                          <span className="font-mono-tabular font-medium text-[var(--accent-editor)]">
                            0{idx + 1}.
                          </span>{" "}
                          {step}
                        </li>
                      ))}
                    </ol>
                  )}
                  <p className="font-editorial mt-3 border-l-2 border-[var(--accent-editor)] pl-3 text-[15px] italic text-[var(--ink-primary)]">
                    „{assistantResult.question}”
                  </p>
                </div>
              )}
            </section>
          </>
        ) : (
          <>
            {/* Status i recenzja AI */}
            <div className="border border-[var(--rule)] bg-[var(--bg-subtle)] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
                  {report.mode === "ai"
                    ? "Tryb: Recenzja AI (opt-in)"
                    : "Analiza lokalna · w przeglądarce"}
                </span>
                <button
                  type="button"
                  onClick={() => runAssistantTask("review")}
                  disabled={loadingTask !== null || report.wordCount < 20}
                  className="bg-[var(--bg-forest)] px-2.5 py-1 font-mono-tabular text-[11px] text-[#faf6ee] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {loadingTask === "review" ? "Czytam..." : "Recenzja AI"}
                </button>
              </div>
            </div>

            {report.wordCount < 15 ? (
              <div className="border-l-2 border-[var(--rule-strong)] pl-4 text-sm leading-relaxed text-[var(--ink-secondary)]">
                Napisz chociaż pierwszy akapit rozdziału po lewej stronie —
                albo przełącz zakładkę na{" "}
                <button
                  type="button"
                  onClick={() => setActiveTab("asystent")}
                  className="font-medium text-[var(--accent-editor)] underline underline-offset-4"
                >
                  Asystent i konspekt
                </button>
                , żeby rozbić rozdział na małe kroki.
              </div>
            ) : (
              <>
                <section>
                  <h3 className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                    Diagnoza rozdziału
                  </h3>
                  <p className="mt-2 leading-[1.65] text-[var(--ink-primary)]">
                    {report.verdict}
                  </p>
                </section>

                <section className="border-l-2 border-[var(--accent-editor)] bg-[var(--bg-subtle)] py-4 pr-4 pl-4">
                  <h3 className="font-mono-tabular text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--accent-editor)]">
                    Pytanie redaktora prowadzącego
                  </h3>
                  <p className="font-editorial mt-2 text-[17px] italic leading-[1.55] text-[var(--ink-primary)]">
                    „{report.editorQuestion}”
                  </p>
                </section>

                {report.strongestSentence && (
                  <section className="border-t border-[var(--rule)] pt-4">
                    <h3 className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--accent-done)]">
                      Najmocniejsze zdanie rozdziału
                    </h3>
                    <p className="font-editorial mt-2 text-[15px] leading-relaxed text-[var(--ink-primary)]">
                      „{report.strongestSentence}”
                    </p>
                  </section>
                )}

                {report.aiCuts && report.aiCuts.length > 0 && (
                  <section className="border-t border-[var(--rule)] pt-4">
                    <h3 className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--accent-editor)]">
                      Do wycięcia lub skrócenia
                    </h3>
                    <ul className="mt-2 space-y-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                      {report.aiCuts.map((cut, i) => (
                        <li key={i}>— {cut}</li>
                      ))}
                    </ul>
                  </section>
                )}

                <section className="border-t border-[var(--rule)] pt-4">
                  <h3 className="font-mono-tabular mb-3 text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                    Metryka wydawnicza rozdziału
                  </h3>
                  <dl className="grid grid-cols-2 gap-y-2.5 border border-[var(--rule)] bg-[var(--bg-subtle)] p-3.5 font-mono-tabular text-xs">
                    <div>
                      <dt className="text-[10px] uppercase text-[var(--ink-muted)]">
                        Strony (1800 zzs)
                      </dt>
                      <dd className="mt-0.5 font-medium text-[var(--ink-primary)]">
                        {report.standardPages.toLocaleString("pl-PL")} str.
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] uppercase text-[var(--ink-muted)]">
                        Arkusz wyd.
                      </dt>
                      <dd className="mt-0.5 font-medium text-[var(--ink-primary)]">
                        {report.publishingSheets.toLocaleString("pl-PL")} ark.
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] uppercase text-[var(--ink-muted)]">
                        Śr. długość zdania
                      </dt>
                      <dd className="mt-0.5 font-medium text-[var(--ink-primary)]">
                        {report.avgWordsPerSentence.toLocaleString("pl-PL")} sł.
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] uppercase text-[var(--ink-muted)]">
                        Akapity / dialogi
                      </dt>
                      <dd className="mt-0.5 font-medium text-[var(--ink-primary)]">
                        {report.paragraphCount} / {report.dialogueParagraphs}
                      </dd>
                    </div>
                  </dl>
                </section>

                <section className="border-t border-[var(--rule)] pt-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                      Otwarcie rozdziału
                    </h3>
                    <span
                      className="font-mono-tabular text-[10px] font-medium uppercase tracking-wider"
                      style={{
                        color:
                          report.leadAssessment.status === "do-poprawy"
                            ? "var(--accent-editor)"
                            : "var(--accent-done)",
                      }}
                    >
                      {report.leadAssessment.status === "do-poprawy"
                        ? "Do wyostrzenia"
                        : "Dobre tempo"}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {report.leadAssessment.note}
                  </p>
                </section>

                <section className="border-t border-[var(--rule)] pt-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                      Wata słowna i klisze
                    </h3>
                    <span className="font-mono-tabular text-xs font-medium text-[var(--accent-editor)]">
                      {report.fillers.length}
                    </span>
                  </div>
                  {report.fillers.length === 0 ? (
                    <p className="mt-2 text-xs text-[var(--ink-secondary)]">
                      Czysto — brak oczywistych wypełniaczy i asekuracji.
                    </p>
                  ) : (
                    <ul className="mt-3 space-y-3">
                      {report.fillers.map((hit) => (
                        <li
                          key={hit.phrase}
                          className="border-l-2 border-[var(--accent-editor)] pl-3 text-xs leading-relaxed"
                        >
                          <span className="font-mono-tabular font-medium text-[var(--accent-editor)]">
                            „{hit.phrase}”
                          </span>
                          {hit.count > 1 && (
                            <span className="ml-1.5 font-mono-tabular text-[var(--ink-muted)]">
                              ×{hit.count}
                            </span>
                          )}
                          <p className="mt-0.5 text-[var(--ink-secondary)]">
                            {hit.note}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                <section className="border-t border-[var(--rule)] pt-4">
                  <h3 className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                    Rytm i długie zdania
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {report.rhythmNote}
                  </p>
                  {report.longSentences.length > 0 && (
                    <ul className="mt-3 space-y-2.5">
                      {report.longSentences.map((item, idx) => (
                        <li
                          key={idx}
                          className="border border-[var(--rule)] bg-[var(--bg-subtle)] p-2.5 text-xs"
                        >
                          <span className="font-mono-tabular text-[10px] font-medium uppercase text-[var(--accent-editor)]">
                            {item.words} słów na jednym oddechu
                          </span>
                          <p className="font-editorial mt-1 line-clamp-3 leading-relaxed text-[var(--ink-secondary)]">
                            „{item.text}”
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                <section className="border-t border-[var(--rule)] pt-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                      Bliskie powtórzenia (echa)
                    </h3>
                    <span className="font-mono-tabular text-xs text-[var(--ink-secondary)]">
                      {report.repetitions.length}
                    </span>
                  </div>
                  {report.repetitions.length === 0 ? (
                    <p className="mt-2 text-xs text-[var(--ink-secondary)]">
                      Nie wykryto natrętnych powtórzeń w bliskim sąsiedztwie.
                    </p>
                  ) : (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {report.repetitions.map((rep, idx) => (
                        <span
                          key={idx}
                          className="border border-[var(--rule)] bg-[var(--bg-subtle)] px-2 py-1 font-mono-tabular text-[11px] text-[var(--ink-primary)]"
                        >
                          {rep.pair}
                        </span>
                      ))}
                    </div>
                  )}
                </section>

                {report.nominalizationExamples.length > 0 && (
                  <section className="border-t border-[var(--rule)] pt-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                        Ciężkie rzeczowniki (-anie / -ość)
                      </h3>
                      <span className="font-mono-tabular text-xs text-[var(--ink-secondary)]">
                        {report.nominalizationRatio.toLocaleString("pl-PL")}%
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                      Rozważ zamianę na żywe czasowniki:{" "}
                      <span className="font-mono-tabular text-[var(--ink-primary)]">
                        {report.nominalizationExamples.join(", ")}
                      </span>
                      .
                    </p>
                  </section>
                )}
              </>
            )}

            <section className="border-t border-[var(--rule)] pt-4">
              <button
                type="button"
                onClick={() => setShowPrinciples((v) => !v)}
                className="flex w-full items-center justify-between font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                <span>Ściągawka: 6 zasad redaktora książek</span>
                <span>{showPrinciples ? "−" : "+"}</span>
              </button>
              {showPrinciples && (
                <ol className="mt-3 space-y-2.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {EDITORIAL_PRINCIPLES.map((p) => (
                    <li key={p.id}>
                      <span className="font-mono-tabular text-[var(--accent-editor)]">
                        {p.number}.
                      </span>{" "}
                      <strong className="font-medium text-[var(--ink-primary)]">
                        {p.title}:
                      </strong>{" "}
                      {p.description}
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </>
        )}
      </div>
    </aside>
  );
}

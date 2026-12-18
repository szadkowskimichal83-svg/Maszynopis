import { NextResponse } from "next/server";
import { analyzePolishText } from "@/lib/polish-analyzer";
import {
  BOOK_GENRES,
  buildBookEditorSystemPrompt,
  type BookGenreId,
} from "@/lib/editorial-playbook";
import {
  buildLocalChapterSteps,
  compileMessyNotesLocally,
  type BreakdownGranularity,
  type CompiledNotesResult,
} from "@/lib/chapter-assistant";
import type { ChapterStep } from "@/lib/book-storage";

interface AIReviewPayload {
  verdict?: string;
  strongestSentence?: string | null;
  cuts?: string[];
  outlineSteps?: string[];
  steps?: Array<{ text: string; targetHint?: string }>;
  compiled?: {
    scenes?: string[];
    arguments?: string[];
    research?: string[];
  };
  editorQuestion?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      text?: string;
      useAI?: boolean;
      task?: "review" | "outline" | "unblock" | "breakdown" | "compile_notes";
      granularity?: BreakdownGranularity;
      bookTitle?: string;
      genre?: BookGenreId;
      bookPremise?: string;
      chapterTitle?: string;
      chapterNotes?: string;
    };

    const text = (body.text ?? "").trim();
    const notes = (body.chapterNotes ?? "").trim();
    const task = body.task ?? "review";
    const granularity: BreakdownGranularity = body.granularity ?? 2;
    const genreId: BookGenreId =
      BOOK_GENRES.find((g) => g.id === body.genre)?.id ?? "nonfiction";
    const genreObj =
      BOOK_GENRES.find((g) => g.id === genreId) ?? BOOK_GENRES[0];

    const localReport = analyzePolishText(text);

    const geminiKey = process.env.GEMINI_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;
    const aiAvailable = Boolean(geminiKey || openaiKey);

    if (!body.useAI || !aiAvailable) {
      if (task === "breakdown") {
        const steps = buildLocalChapterSteps({
          genre: genreId,
          chapterTitle: body.chapterTitle ?? "",
          chapterNotes: notes,
          bookPremise: body.bookPremise ?? "",
          granularity,
        });
        return NextResponse.json({
          report: {
            ...localReport,
            verdict: `Rozbito rozdział na ${steps.length} konkretnych kroków roboczych (${genreObj.label}).`,
            editorQuestion:
              "Od którego jednego małego kroku z poniższej listy możesz zacząć w najbliższe 10 minut?",
          },
          steps,
          aiAvailable,
        });
      }

      if (task === "compile_notes") {
        const compiled = compileMessyNotesLocally(notes || text, genreId);
        return NextResponse.json({
          report: {
            ...localReport,
            verdict:
              "Notatki uporządkowane na sceny, główne wątki i listę pytań do sprawdzenia.",
            editorQuestion:
              compiled.research.length > 0
                ? "Który jeden fakt z listy „Do sprawdzenia” możesz zweryfikować dopiero po napisaniu pierwszej wersji, żeby nie blokować pisania?"
                : "Który punkt z notatek ma w sobie najmocniejszą scenę otwierającą?",
          },
          compiled,
          aiAvailable,
        });
      }

      if (task === "outline") {
        return NextResponse.json({
          report: {
            ...localReport,
            verdict: `Proponowana konstrukcja rozdziału dla gatunku „${genreObj.label}”:`,
            outlineSteps: [...genreObj.chapterGuide],
            editorQuestion:
              "Jakie jedno zdanie podsumowuje zmianę, która ma zajść w tym rozdziale?",
          },
          aiAvailable,
        });
      }

      if (task === "unblock") {
        return NextResponse.json({
          report: {
            ...localReport,
            verdict:
              "Zamiast dopisywać sztuczne zdania, odpowiedz na jedno z tych pytań warsztatowych:",
            outlineSteps: [...genreObj.unblockQuestions],
            editorQuestion: genreObj.unblockQuestions[0],
          },
          aiAvailable,
        });
      }

      return NextResponse.json({ report: localReport, aiAvailable });
    }

    const systemPrompt = buildBookEditorSystemPrompt({
      bookTitle: body.bookTitle,
      genreLabel: genreObj.label,
      bookPremise: body.bookPremise,
      chapterTitle: body.chapterTitle,
      chapterNotes: notes,
      granularity,
      task,
    });

    const userPrompt =
      task === "compile_notes"
        ? `Luźne notatki autora do uporządkowania:\n\n${notes || text}`
        : text
          ? `Fragment rozdziału do analizy:\n\n${text}`
          : `Rozdział jest jeszcze pusty. Pomóż autorowi na podstawie tytułu, osi książki i notatek.`;

    let aiData: AIReviewPayload | null = null;

    if (geminiKey) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: "user", parts: [{ text: userPrompt }] }],
            generationConfig: {
              responseMimeType: "application/json",
              temperature: 0.45,
            },
          }),
        }
      );

      if (res.ok) {
        const json = (await res.json()) as {
          candidates?: Array<{
            content?: { parts?: Array<{ text?: string }> };
          }>;
        };
        const raw = json.candidates?.[0]?.content?.parts?.[0]?.text;
        if (raw) aiData = JSON.parse(raw) as AIReviewPayload;
      }
    } else if (openaiKey) {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          response_format: { type: "json_object" },
          temperature: 0.45,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
        }),
      });

      if (res.ok) {
        const json = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const raw = json.choices?.[0]?.message?.content;
        if (raw) aiData = JSON.parse(raw) as AIReviewPayload;
      }
    }

    if (aiData) {
      if (task === "breakdown" && Array.isArray(aiData.steps)) {
        const steps: ChapterStep[] = aiData.steps.map((s, idx) => ({
          id: `ai-krok-${Date.now()}-${idx}`,
          text: s.text,
          targetHint: s.targetHint,
          done: false,
        }));
        return NextResponse.json({
          report: {
            ...localReport,
            mode: "ai" as const,
            verdict: aiData.verdict || localReport.verdict,
            editorQuestion: aiData.editorQuestion || localReport.editorQuestion,
          },
          steps,
          aiAvailable: true,
        });
      }

      if (task === "compile_notes" && aiData.compiled) {
        const scenes = aiData.compiled.scenes ?? [];
        const args = aiData.compiled.arguments ?? [];
        const research = aiData.compiled.research ?? [];
        const lines: string[] = [
          `PLAN ROZDZIAŁU (${genreObj.label.toUpperCase()})`,
        ];
        if (scenes.length) {
          lines.push("", "1. Sceny, obrazy i konkret:");
          scenes.forEach((s) => lines.push(`- ${s}`));
        }
        if (args.length) {
          lines.push("", "2. Główne wątki i argumenty:");
          args.forEach((a) => lines.push(`- ${a}`));
        }
        if (research.length) {
          lines.push("", "3. Do sprawdzenia / research:");
          research.forEach((r) => lines.push(`- ${r}`));
        }
        const compiled: CompiledNotesResult = {
          scenes,
          arguments: args,
          research,
          formattedPlan: lines.join("\n"),
        };
        return NextResponse.json({
          report: {
            ...localReport,
            mode: "ai" as const,
            verdict: aiData.verdict || localReport.verdict,
            editorQuestion: aiData.editorQuestion || localReport.editorQuestion,
          },
          compiled,
          aiAvailable: true,
        });
      }

      return NextResponse.json({
        report: {
          ...localReport,
          mode: "ai" as const,
          verdict: aiData.verdict || localReport.verdict,
          editorQuestion: aiData.editorQuestion || localReport.editorQuestion,
          strongestSentence: aiData.strongestSentence ?? null,
          aiCuts: Array.isArray(aiData.cuts) ? aiData.cuts.slice(0, 3) : [],
          outlineSteps: Array.isArray(aiData.outlineSteps)
            ? aiData.outlineSteps.slice(0, 5)
            : undefined,
        },
        aiAvailable: true,
      });
    }

    return NextResponse.json({ report: localReport, aiAvailable: true });
  } catch {
    return NextResponse.json(
      { error: "Nie udało się przeanalizować rozdziału." },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { analyzePolishText } from "@/lib/polish-analyzer";
import {
  BOOK_GENRES,
  buildBookEditorSystemPrompt,
  type BookGenreId,
} from "@/lib/editorial-playbook";

interface AIReviewPayload {
  verdict?: string;
  strongestSentence?: string | null;
  cuts?: string[];
  outlineSteps?: string[];
  editorQuestion?: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      text?: string;
      useAI?: boolean;
      task?: "review" | "outline" | "unblock";
      bookTitle?: string;
      genre?: BookGenreId;
      bookPremise?: string;
      chapterTitle?: string;
      chapterNotes?: string;
    };

    const text = (body.text ?? "").trim();
    const task = body.task ?? "review";
    const genreObj =
      BOOK_GENRES.find((g) => g.id === body.genre) ?? BOOK_GENRES[0];

    const localReport = analyzePolishText(text);

    const geminiKey = process.env.GEMINI_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;

    if (!body.useAI || (!geminiKey && !openaiKey)) {
      if (task === "outline") {
        return NextResponse.json({
          report: {
            ...localReport,
            verdict: `Proponowana konstrukcja rozdziału dla gatunku „${genreObj.label}”:`,
            outlineSteps: [...genreObj.chapterGuide],
            editorQuestion:
              "Jakie jedno zdanie podsumowuje zmianę, która ma zajść w tym rozdziale?",
          },
          aiAvailable: Boolean(geminiKey || openaiKey),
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
          aiAvailable: Boolean(geminiKey || openaiKey),
        });
      }

      return NextResponse.json({
        report: localReport,
        aiAvailable: Boolean(geminiKey || openaiKey),
      });
    }

    const systemPrompt = buildBookEditorSystemPrompt({
      bookTitle: body.bookTitle,
      genreLabel: genreObj.label,
      bookPremise: body.bookPremise,
      chapterTitle: body.chapterTitle,
      chapterNotes: body.chapterNotes,
      task,
    });

    const userPrompt = text
      ? `Fragment rozdziału do analizy:\n\n${text}`
      : `Rozdział jest jeszcze pusty. Pomóż autorowi zaplanować go na podstawie kontekstu książki i notatek.`;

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

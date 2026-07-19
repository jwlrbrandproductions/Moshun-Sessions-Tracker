import "server-only";
import type { CaptionTone, CaptionLength, GenerationContext, InstagramDraftFields, YoutubeDraftFields } from "./types";
import { generateInstagramCaption, generateYoutubeMetadata } from "./templates";

export interface GenerationLogEntry {
  attempt: number;
  provider: string;
  ok: boolean;
  error?: string;
  at: string;
}

export interface GenerationResult<T> {
  fields: T;
  generatedBy: "template" | "ai";
  aiProvider: string | null;
  aiModel: string | null;
  tokensUsed: number | null;
  log: GenerationLogEntry[];
}

type ConfiguredProvider = "none" | "anthropic" | "openai";

function getConfiguredProvider(): ConfiguredProvider {
  const provider = (process.env.AI_PROVIDER || "none").toLowerCase();
  if (provider === "anthropic" && process.env.ANTHROPIC_API_KEY) return "anthropic";
  if (provider === "openai" && process.env.OPENAI_API_KEY) return "openai";
  return "none";
}

/**
 * Minimal structured-JSON completion call. Retries once on failure, then lets
 * the caller fall back to the template-based generator. No provider is
 * required for the app to work -- this is Phase 4 wiring per the build plan.
 */
async function callAIProvider(
  provider: Exclude<ConfiguredProvider, "none">,
  systemPrompt: string,
  userPrompt: string
): Promise<{ text: string; tokensUsed: number | null; model: string }> {
  const model = process.env.AI_MODEL || (provider === "anthropic" ? "claude-sonnet-5" : "gpt-4o-mini");

  if (provider === "anthropic") {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY!,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model,
        max_tokens: 1024,
        system: systemPrompt,
        messages: [{ role: "user", content: userPrompt }],
      }),
    });
    if (!res.ok) throw new Error(`Anthropic API error ${res.status}: ${await res.text()}`);
    const data = await res.json();
    return {
      text: data.content?.[0]?.text ?? "",
      tokensUsed: (data.usage?.input_tokens ?? 0) + (data.usage?.output_tokens ?? 0),
      model,
    };
  }

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
  });
  if (!res.ok) throw new Error(`OpenAI API error ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return {
    text: data.choices?.[0]?.message?.content ?? "",
    tokensUsed: data.usage?.total_tokens ?? null,
    model,
  };
}

async function withAIFallback<T>(
  templateFn: () => T,
  buildPrompt: () => { system: string; user: string }
): Promise<GenerationResult<T>> {
  const provider = getConfiguredProvider();
  const log: GenerationLogEntry[] = [];

  if (provider === "none") {
    return { fields: templateFn(), generatedBy: "template", aiProvider: null, aiModel: null, tokensUsed: null, log };
  }

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const { system, user } = buildPrompt();
      const { text, tokensUsed, model } = await callAIProvider(provider, system, user);
      log.push({ attempt, provider, ok: true, at: new Date().toISOString() });
      const parsed = JSON.parse(text) as T;
      return { fields: parsed, generatedBy: "ai", aiProvider: provider, aiModel: model, tokensUsed, log };
    } catch (err) {
      log.push({ attempt, provider, ok: false, error: err instanceof Error ? err.message : String(err), at: new Date().toISOString() });
    }
  }

  // Manual fallback: AI unavailable or failed twice -- use the deterministic template.
  return { fields: templateFn(), generatedBy: "template", aiProvider: null, aiModel: null, tokensUsed: null, log };
}

export async function generateInstagramDraft(
  ctx: GenerationContext,
  itemKey: "cinematic_intro" | "performance" | "conversation" | "bts" | "story" | "teaser" | "announcement",
  tone: CaptionTone = "cinematic",
  length: CaptionLength = "medium"
): Promise<GenerationResult<InstagramDraftFields>> {
  return withAIFallback(
    () => generateInstagramCaption(ctx, itemKey, tone, length),
    () => ({
      system:
        "You write Instagram captions for Moshun Sessions, a cinematic music discovery platform. " +
        "Respond with ONLY valid JSON matching this shape: {hook, mainCaption, artistIntroduction, songInformation, storyContext, artistQuote, callToAction, artistTags: string[], collaboratorAccounts: string[], credits, sponsorMentions, venueMentions, hashtags: string[]}. " +
        "Never invent facts, achievements, links, or credits that were not supplied.",
      user: `Generate a ${tone} ${length} Instagram caption for the "${itemKey}" post.\n\nArtist data:\n${JSON.stringify(ctx, null, 2)}`,
    })
  );
}

export async function generateYoutubeDraft(
  ctx: GenerationContext,
  titleFormat?: string
): Promise<GenerationResult<YoutubeDraftFields>> {
  return withAIFallback(
    () => generateYoutubeMetadata(ctx, titleFormat),
    () => ({
      system:
        "You write YouTube titles and descriptions for Moshun Sessions, a cinematic music discovery platform. " +
        "Respond with ONLY valid JSON matching this shape: {title, performanceOnlyTitle, interviewCinematicTitle, shortsTitles: string[], description, performanceOnlyDescription, interviewDescription, pinnedComment, tags: string[], chapters: {label, timestamp}[], thumbnailText}. " +
        "Never invent facts, achievements, links, or credits that were not supplied.",
      user: `Generate YouTube metadata for this Moshun Sessions episode.\n\nArtist data:\n${JSON.stringify(ctx, null, 2)}\n\nTitle format template: ${titleFormat ?? "{{artist_name}} – {{song_title}} | Moshun Sessions"}`,
    })
  );
}

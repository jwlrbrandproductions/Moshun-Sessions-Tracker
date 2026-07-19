import type { CaptionTone, CaptionLength, GenerationContext, InstagramDraftFields, YoutubeDraftFields } from "./types";
import { INCOMPLETE } from "./types";

const HOOK_TEMPLATES: Record<CaptionTone, (ctx: GenerationContext) => string> = {
  cinematic: (ctx) => `Some songs do not ask permission to move you — this is "${ctx.songTitle}."`,
  editorial: (ctx) => `${ctx.artistName} on "${ctx.songTitle}": a closer look at the story behind the sound.`,
  energetic: (ctx) => `${ctx.artistName} just brought "${ctx.songTitle}" to Moshun Sessions — and it moves.`,
  emotional: (ctx) => `"${ctx.songTitle}" was never just a song for ${ctx.artistName}. It's a moment.`,
  documentary: (ctx) => `Inside the session: ${ctx.artistName} performs "${ctx.songTitle}" for Moshun Sessions.`,
  minimal: (ctx) => `${ctx.artistName} — "${ctx.songTitle}."`,
  promotional: (ctx) => `New Moshun Sessions episode: ${ctx.artistName} performs "${ctx.songTitle}." Watch now.`,
};

function trimToLength(text: string, length: CaptionLength) {
  const limits: Record<CaptionLength, number> = { short: 140, medium: 320, long: 900 };
  const limit = limits[length];
  if (text.length <= limit) return text;
  return text.slice(0, limit - 1).trimEnd() + "…";
}

function buildMainCaption(ctx: GenerationContext, tone: CaptionTone): string {
  const parts: string[] = [];
  parts.push(`${ctx.artistName} brings "${ctx.songTitle}" to Moshun Sessions.`);

  if (ctx.songSummary) {
    parts.push(ctx.songSummary);
  } else if (ctx.songMeaning) {
    parts.push(ctx.songMeaning);
  } else {
    parts.push(INCOMPLETE("song summary"));
  }

  if (tone === "emotional" && ctx.selectionReason) {
    parts.push(ctx.selectionReason);
  }

  return parts.join(" ");
}

function buildArtistIntroduction(ctx: GenerationContext): string {
  if (ctx.shortBiography) return ctx.shortBiography;
  if (ctx.biography) return ctx.biography;
  const locality = ctx.city ? ` out of ${ctx.city}${ctx.state ? `, ${ctx.state}` : ""}` : "";
  const genre = ctx.genre ? ` making ${ctx.genre}` : "";
  return `${ctx.artistName} is an artist${locality}${genre}.`;
}

function buildArtistQuote(ctx: GenerationContext): string {
  return ctx.selectionReason || ctx.songMeaning || ctx.motionAnswer || INCOMPLETE("artist quote");
}

function buildCallToAction(ctx: GenerationContext): string {
  if (ctx.callToAction) return ctx.callToAction;
  if (ctx.streamingLink || ctx.presaveLink) return `Stream "${ctx.songTitle}" — link in bio.`;
  return `Follow ${ctx.artistName} for more.`;
}

function buildCredits(ctx: GenerationContext): string {
  const bits: string[] = [];
  if (ctx.producerCredit || ctx.producerName) bits.push(`Produced by ${ctx.producerCredit || ctx.producerName}`);
  if (ctx.directorCredit) bits.push(`Directed by ${ctx.directorCredit}`);
  if (ctx.requiredCredits) bits.push(ctx.requiredCredits);
  return bits.length > 0 ? bits.join(" · ") : INCOMPLETE("credits");
}

export function generateInstagramCaption(
  ctx: GenerationContext,
  itemKey: "cinematic_intro" | "performance" | "conversation" | "bts" | "story" | "teaser" | "announcement",
  tone: CaptionTone = "cinematic",
  length: CaptionLength = "medium"
): InstagramDraftFields {
  const hook = HOOK_TEMPLATES[tone](ctx);
  const mainCaption = trimToLength(buildMainCaption(ctx, tone), length);

  const hashtags = ctx.hashtags && ctx.hashtags.length > 0
    ? ctx.hashtags
    : ["#MoshunSessions", `#${ctx.artistName.replace(/\s+/g, "")}`, ctx.genre ? `#${ctx.genre.replace(/\s+/g, "")}` : undefined].filter(Boolean) as string[];

  const artistTags = ctx.instagramHandle ? [ctx.instagramHandle] : [INCOMPLETE("artist Instagram handle")];

  const itemLabel: Record<typeof itemKey, string> = {
    cinematic_intro: "cinematic introduction",
    performance: "performance",
    conversation: "Moshun Conversation",
    bts: "behind-the-scenes moment",
    story: "release-day story",
    teaser: "teaser",
    announcement: "announcement",
  } as const;

  return {
    hook,
    mainCaption: `${mainCaption} This is the ${itemLabel[itemKey]} from their Moshun Sessions episode.`,
    artistIntroduction: buildArtistIntroduction(ctx),
    songInformation: `"${ctx.songTitle}"${ctx.genre ? ` · ${ctx.genre}` : ""}`,
    storyContext: ctx.songMeaning || ctx.songSummary || INCOMPLETE("story or context"),
    artistQuote: buildArtistQuote(ctx),
    callToAction: buildCallToAction(ctx),
    artistTags,
    collaboratorAccounts: ctx.collaboratorAccounts && ctx.collaboratorAccounts.length > 0 ? ctx.collaboratorAccounts : [],
    credits: buildCredits(ctx),
    sponsorMentions: ctx.sponsorName ?? "",
    venueMentions: ctx.venueName ?? "",
    hashtags,
  };
}

export function generateYoutubeMetadata(ctx: GenerationContext, titleFormat?: string): YoutubeDraftFields {
  const title = titleFormat
    ? titleFormat.replace("{{artist_name}}", ctx.artistName).replace("{{song_title}}", ctx.songTitle)
    : `${ctx.artistName} – ${ctx.songTitle} | Moshun Sessions`;

  const descriptionParts: string[] = [];
  descriptionParts.push(`${ctx.artistName} performs "${ctx.songTitle}" live for Moshun Sessions.`);
  descriptionParts.push("");
  descriptionParts.push(buildArtistIntroduction(ctx));
  descriptionParts.push("");
  descriptionParts.push(ctx.songSummary || ctx.songMeaning || INCOMPLETE("song summary"));
  if (ctx.songMeaning) {
    descriptionParts.push("");
    descriptionParts.push(ctx.songMeaning);
  }
  if (ctx.selectionReason) {
    descriptionParts.push("");
    descriptionParts.push(`"${ctx.selectionReason}" — ${ctx.artistName}`);
  }
  descriptionParts.push("");
  descriptionParts.push(`Follow & stream ${ctx.artistName}:`);
  descriptionParts.push(ctx.spotifyLink || INCOMPLETE("Spotify link"));
  descriptionParts.push(ctx.instagramHandle || INCOMPLETE("Instagram handle"));
  descriptionParts.push("");
  descriptionParts.push(`Credits: ${buildCredits(ctx)}`);
  if (ctx.venueName || ctx.sponsorName) {
    descriptionParts.push("");
    descriptionParts.push([ctx.venueName && `Venue: ${ctx.venueName}`, ctx.sponsorName && `Presented with ${ctx.sponsorName}`].filter(Boolean).join(" · "));
  }
  descriptionParts.push("");
  descriptionParts.push("Subscribe to Moshun Sessions for new episodes.");
  descriptionParts.push((ctx.hashtags ?? ["#MoshunSessions"]).join(" "));

  return {
    title,
    performanceOnlyTitle: `${ctx.artistName} – ${ctx.songTitle} (Performance) | Moshun Sessions`,
    interviewCinematicTitle: `${ctx.artistName}: The Moshun Conversation | Moshun Sessions`,
    shortsTitles: [
      `${ctx.artistName} - "${ctx.songTitle}" #shorts`,
      `${ctx.artistName} on Moshun Sessions #shorts`,
    ],
    description: descriptionParts.join("\n"),
    performanceOnlyDescription: `${ctx.artistName} performs "${ctx.songTitle}" in full for Moshun Sessions.`,
    interviewDescription: `${ctx.artistName} sits down for the Moshun Conversation.`,
    pinnedComment: `Thank you for watching ${ctx.artistName}'s Moshun Sessions episode! Stream "${ctx.songTitle}" now — link above.`,
    tags: [ctx.artistName, ctx.songTitle, "Moshun Sessions", ctx.genre].filter(Boolean) as string[],
    chapters: [
      { label: "Cinematic Introduction", timestamp: "00:00" },
      { label: "Performance", timestamp: "01:00" },
      { label: "Moshun Conversation", timestamp: "04:00" },
    ],
    thumbnailText: `${ctx.artistName.toUpperCase()} · "${ctx.songTitle.toUpperCase()}"`,
  };
}

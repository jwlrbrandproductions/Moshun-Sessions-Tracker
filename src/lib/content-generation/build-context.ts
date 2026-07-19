import type { GenerationContext } from "./types";

export function buildGenerationContext(sections: {
  artistInfo: Record<string, string>;
  socialLinks: Record<string, string>;
  song: Record<string, unknown>;
  promo: Record<string, string>;
  conversationAnswers?: Record<string, string>;
}): GenerationContext {
  const { artistInfo, socialLinks, song, promo, conversationAnswers = {} } = sections;

  const motionAnswer = Object.entries(conversationAnswers).find(([q]) => q.toLowerCase().includes("keeps you in motion"))?.[1];
  const storyAnswer = Object.entries(conversationAnswers).find(([q]) => q.toLowerCase().includes("one sentence"))?.[1];

  return {
    artistName: artistInfo.artist_name || "This artist",
    legalName: artistInfo.legal_name,
    city: artistInfo.city,
    state: artistInfo.state,
    genre: artistInfo.genre,
    biography: artistInfo.biography,
    shortBiography: artistInfo.short_biography,
    careerHighlights: artistInfo.career_highlights,
    influences: artistInfo.primary_influences,
    upcomingRelease: artistInfo.upcoming_releases,
    upcomingShow: artistInfo.upcoming_performances,
    songTitle: (song.title as string) || "Untitled",
    songMeaning: song.meaning as string,
    songSummary: song.song_summary as string,
    selectionReason: song.selection_reason as string,
    producerName: song.producer_name as string,
    motionAnswer,
    storyOneSentence: storyAnswer,
    instagramHandle: socialLinks.instagram,
    youtubeLink: socialLinks.youtube,
    spotifyLink: socialLinks.spotify,
    streamingLink: promo.streaming_link,
    presaveLink: promo.presave_link,
    callToAction: promo.call_to_action,
    hashtags: promo.common_hashtags ? promo.common_hashtags.split(/[\s,]+/).filter(Boolean) : undefined,
    handlesToTag: promo.handles_to_tag ? promo.handles_to_tag.split(/[\s,]+/).filter(Boolean) : undefined,
    collaboratorAccounts: promo.collaborator_accounts ? promo.collaborator_accounts.split(/[\s,]+/).filter(Boolean) : undefined,
    requiredCredits: promo.required_credits,
  };
}

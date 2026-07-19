export type CaptionTone = "cinematic" | "editorial" | "energetic" | "emotional" | "documentary" | "minimal" | "promotional";
export type CaptionLength = "short" | "medium" | "long";

export interface GenerationContext {
  artistName: string;
  legalName?: string;
  city?: string;
  state?: string;
  genre?: string;
  biography?: string;
  shortBiography?: string;
  careerHighlights?: string;
  influences?: string;
  upcomingRelease?: string;
  upcomingShow?: string;

  songTitle: string;
  songMeaning?: string;
  songSummary?: string;
  selectionReason?: string;
  producerName?: string;

  motionAnswer?: string;
  storyOneSentence?: string;

  instagramHandle?: string;
  youtubeLink?: string;
  spotifyLink?: string;
  streamingLink?: string;
  presaveLink?: string;
  callToAction?: string;
  hashtags?: string[];
  handlesToTag?: string[];
  collaboratorAccounts?: string[];
  requiredCredits?: string;
  sponsorName?: string;
  venueName?: string;
  producerCredit?: string;
  directorCredit?: string;
  episodeUrl?: string;
}

export interface InstagramDraftFields {
  hook: string;
  mainCaption: string;
  artistIntroduction: string;
  songInformation: string;
  storyContext: string;
  artistQuote: string;
  callToAction: string;
  artistTags: string[];
  collaboratorAccounts: string[];
  credits: string;
  sponsorMentions: string;
  venueMentions: string;
  hashtags: string[];
}

export interface YoutubeDraftFields {
  title: string;
  performanceOnlyTitle: string;
  interviewCinematicTitle: string;
  shortsTitles: string[];
  description: string;
  performanceOnlyDescription: string;
  interviewDescription: string;
  pinnedComment: string;
  tags: string[];
  chapters: { label: string; timestamp: string }[];
  thumbnailText: string;
}

export const INCOMPLETE = (field: string) => `[INCOMPLETE: ${field} not yet provided]`;

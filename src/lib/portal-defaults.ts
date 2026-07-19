import type { PortalFormValues } from "@/lib/validations/portal";
import type { Artist, SubmissionSection, InterviewQuestion } from "@/lib/types/database";

function section<T>(sections: SubmissionSection[], key: string): Partial<T> {
  return (sections.find((s) => s.section_key === key)?.data ?? {}) as Partial<T>;
}

export function buildDefaultValues(
  artist: Artist | null,
  sections: SubmissionSection[],
  questions: InterviewQuestion[]
): PortalFormValues {
  const savedArtistInfo = section<PortalFormValues["artist_info"]>(sections, "artist_info");
  const savedSocial = section<PortalFormValues["social_links"]>(sections, "social_links");
  const savedConversation = section<PortalFormValues["conversation"]>(sections, "conversation");

  const defaultAnswers: Record<string, string> = {};
  for (const q of questions) {
    defaultAnswers[q.question_text] = savedConversation.answers?.[q.question_text] ?? "";
  }

  return {
    welcome: { reviewed_process: false, ...section(sections, "welcome") },
    terms: {
      acknowledgments: {},
      full_legal_name: artist?.legal_name ?? "",
      signature_text: "",
      consent_given: false,
      ...section(sections, "terms"),
    },
    artist_info: {
      artist_name: savedArtistInfo.artist_name ?? artist?.artist_name ?? "",
      legal_name: savedArtistInfo.legal_name ?? artist?.legal_name ?? "",
      pronouns: savedArtistInfo.pronouns ?? artist?.pronouns ?? "",
      email: savedArtistInfo.email ?? artist?.email ?? "",
      phone: savedArtistInfo.phone ?? artist?.phone ?? "",
      city: savedArtistInfo.city ?? artist?.city ?? "",
      state: savedArtistInfo.state ?? artist?.state ?? "",
      country: savedArtistInfo.country ?? artist?.country ?? "",
      genre: savedArtistInfo.genre ?? artist?.genre ?? "",
      subgenre: savedArtistInfo.subgenre ?? artist?.subgenre ?? "",
      short_biography: savedArtistInfo.short_biography ?? artist?.short_biography ?? "",
      biography: savedArtistInfo.biography ?? artist?.biography ?? "",
      sound_description: savedArtistInfo.sound_description ?? "",
      primary_influences: savedArtistInfo.primary_influences ?? "",
      career_highlights: savedArtistInfo.career_highlights ?? "",
      current_goals: savedArtistInfo.current_goals ?? "",
      upcoming_releases: savedArtistInfo.upcoming_releases ?? "",
      upcoming_performances: savedArtistInfo.upcoming_performances ?? "",
      management_status: savedArtistInfo.management_status ?? "",
      manager_name: savedArtistInfo.manager_name ?? artist?.management_contact ?? "",
      manager_email: savedArtistInfo.manager_email ?? "",
      booking_contact: savedArtistInfo.booking_contact ?? artist?.booking_contact ?? "",
      publicist_contact: savedArtistInfo.publicist_contact ?? artist?.publicist_contact ?? "",
      preferred_contact_method: savedArtistInfo.preferred_contact_method ?? "",
    },
    social_links: {
      instagram: savedSocial.instagram ?? artist?.instagram ?? "",
      tiktok: savedSocial.tiktok ?? artist?.tiktok ?? "",
      youtube: savedSocial.youtube ?? artist?.youtube ?? "",
      spotify: savedSocial.spotify ?? artist?.spotify ?? "",
      apple_music: savedSocial.apple_music ?? artist?.apple_music ?? "",
      soundcloud: savedSocial.soundcloud ?? artist?.soundcloud ?? "",
      website: savedSocial.website ?? artist?.website ?? "",
      other_links: savedSocial.other_links ?? "",
    },
    song: {
      title: "",
      version_label: "",
      release_status: "",
      release_date: "",
      public_link: "",
      producer_name: "",
      featured_artists: "",
      songwriters: "",
      explicit: false,
      genre: "",
      mood: "",
      energy_level: "",
      song_summary: "",
      meaning: "",
      selection_reason: "",
      important_lyrics: "",
      performance_notes: "",
      clean_version_instructions: "",
      has_backing_vocals: false,
      mic_preference: "handheld",
      needs_playback: false,
      live_vocals_over_track: false,
      special_technical_requirements: "",
      ...section(sections, "song"),
    },
    uploads: {
      performance_track_file_id: "",
      profile_image_file_id: "",
      additional_press_photos: [],
      ...section(sections, "uploads"),
    },
    cinematic: {
      open_to_creative_direction: true,
      ...section(sections, "cinematic"),
    },
    conversation: {
      answers: defaultAnswers,
      topics_to_avoid: savedConversation.topics_to_avoid ?? "",
      topics_to_cover: savedConversation.topics_to_cover ?? "",
    },
    logistics: {
      preferred_dates: [],
      preferred_days_of_week: [],
      unavailable_dates: [],
      makeup_artist_attending: false,
      manager_attending: false,
      photographer_attending: false,
      ...section(sections, "logistics"),
    },
    promo: { ...section(sections, "promo") },
    deliverables: { acknowledged: false, ...section(sections, "deliverables") },
    review: {
      confirmed_name_spelling: false,
      confirmed_song_title: false,
      confirmed_socials: false,
      confirmed_credits: false,
      ...section(sections, "review"),
    },
  };
}

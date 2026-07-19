import type { SectionKey } from "@/lib/validations/portal";

export interface WizardStep {
  id: string;
  label: string;
  shortLabel: string;
  sections: SectionKey[];
}

export const WIZARD_STEPS: WizardStep[] = [
  { id: "welcome", label: "Welcome to Moshun Sessions", shortLabel: "Welcome", sections: ["welcome"] },
  { id: "terms", label: "Terms & Expectations", shortLabel: "Terms", sections: ["terms"] },
  { id: "artist-info", label: "Artist Information", shortLabel: "About You", sections: ["artist_info", "social_links"] },
  { id: "song", label: "Performance Song & Uploads", shortLabel: "Your Song", sections: ["song", "uploads"] },
  { id: "cinematic", label: "Cinematic Introduction", shortLabel: "Cinematic", sections: ["cinematic"] },
  { id: "conversation", label: "The Moshun Conversation", shortLabel: "Conversation", sections: ["conversation"] },
  { id: "logistics", label: "Logistics & Availability", shortLabel: "Logistics", sections: ["logistics"] },
  { id: "promo", label: "Promotional Information", shortLabel: "Promotion", sections: ["promo"] },
  { id: "deliverables", label: "Deliverables & Responsibilities", shortLabel: "Deliverables", sections: ["deliverables"] },
  { id: "review", label: "Final Review & Submission", shortLabel: "Review", sections: ["review"] },
];

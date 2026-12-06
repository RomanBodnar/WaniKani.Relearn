export type WordbookSourceType = "manual" | "bonpom";

export interface WordbookEntry {
  id: string;
  term: string;
  termLanguageTag: string;
  reading?: string;
  translation: string;
  translationLanguageTag: string;
  notes?: string;
  sourceType: WordbookSourceType;
  sourceReference?: string;
  createdAt: string;
  updatedAt: string;
  archivedAt?: string | null;
}

export interface WordbookLanguageOption {
  tag: string;
  name: string;
  shortCode: string;
  sampleTerm?: string;
  sampleTranslation?: string;
}

export interface CreateWordbookEntryInput {
  term: string;
  termLanguageTag: string;
  reading?: string;
  translation: string;
  translationLanguageTag: string;
  notes?: string;
  sourceType?: WordbookSourceType;
  sourceReference?: string;
}

export interface UpdateWordbookEntryInput {
  term?: string;
  termLanguageTag?: string;
  reading?: string;
  translation?: string;
  translationLanguageTag?: string;
  notes?: string;
}

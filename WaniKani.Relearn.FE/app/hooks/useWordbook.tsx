import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Subject } from "./Subject";
import type {
  CreateWordbookEntryInput,
  UpdateWordbookEntryInput,
  WordbookEntry,
  WordbookLanguageOption,
} from "~/types/wordbook";

const STORAGE_KEY = "bonpom-vocabon-wordbook";
const LEGACY_STORAGE_KEY = "bonpom-custom-vocabulary";
const LEGACY_MIGRATED_KEY = "bonpom-vocabon-legacy-migrated";
const LANG_PAIR_KEY = "bonpom-vocabon-lang-pair";

const DEFAULT_LANGUAGE_PAIR = {
  termLanguageTag: "ja",
  translationLanguageTag: "en",
};

const BCP47_PATTERN = /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/i;

export const WORDBOOK_LANGUAGES: WordbookLanguageOption[] = [
  { tag: "ja", name: "Japanese", shortCode: "JA", sampleTerm: "e.g. 木漏れ日", sampleTranslation: "e.g. sunlight through trees" },
  { tag: "en", name: "English", shortCode: "EN", sampleTerm: "e.g. serendipity", sampleTranslation: "e.g. English meaning" },
  { tag: "fr", name: "French", shortCode: "FR", sampleTerm: "e.g. bonjour", sampleTranslation: "e.g. hello" },
  { tag: "es", name: "Spanish", shortCode: "ES", sampleTerm: "e.g. madrugada", sampleTranslation: "e.g. early morning" },
  { tag: "pl", name: "Polish", shortCode: "PL", sampleTerm: "e.g. cześć", sampleTranslation: "e.g. hi" },
  { tag: "de", name: "German", shortCode: "DE", sampleTerm: "e.g. Fernweh", sampleTranslation: "e.g. wanderlust" },
  { tag: "ko", name: "Korean", shortCode: "KO", sampleTerm: "e.g. 여명", sampleTranslation: "e.g. dawn" },
  { tag: "zh", name: "Chinese", shortCode: "ZH", sampleTerm: "e.g. 晨曦", sampleTranslation: "e.g. morning sunlight" },
  { tag: "it", name: "Italian", shortCode: "IT", sampleTerm: "e.g. meriggiare", sampleTranslation: "e.g. rest at noon" },
  { tag: "pt", name: "Portuguese", shortCode: "PT", sampleTerm: "e.g. saudade", sampleTranslation: "e.g. longing" },
  { tag: "uk", name: "Ukrainian", shortCode: "UK", sampleTerm: "e.g. світанок", sampleTranslation: "e.g. sunrise" },
];

export function normalizeLanguageTag(tag: string): string {
  const parts = tag.trim().split("-").filter(Boolean);
  if (parts.length === 0) return "";
  return parts
    .map((part, idx) => (idx === 0 ? part.toLowerCase() : part.length === 2 ? part.toUpperCase() : part))
    .join("-");
}

export function isValidBcp47Tag(tag: string): boolean {
  const trimmed = tag.trim();
  return trimmed.length > 0 && trimmed.length <= 35 && BCP47_PATTERN.test(trimmed);
}

export function getLanguageLabel(tag: string): string {
  const normalized = normalizeLanguageTag(tag);
  const base = normalized.split("-")[0]?.toLowerCase();
  const match = WORDBOOK_LANGUAGES.find((l) => l.tag === normalized.toLowerCase() || l.tag === base);
  return match ? match.name : normalized.toUpperCase();
}

export function getLanguageShortCode(tag: string): string {
  const normalized = normalizeLanguageTag(tag);
  return normalized.toUpperCase();
}

export function getTermPlaceholder(termLanguageTag: string): string {
  const match = WORDBOOK_LANGUAGES.find((l) => l.tag === termLanguageTag.toLowerCase());
  return match?.sampleTerm || "Enter word or phrase";
}

export function getTranslationPlaceholder(translationLanguageTag: string): string {
  if (translationLanguageTag.toLowerCase() === "en") {
    return "e.g. sunlight through trees";
  }
  const label = getLanguageLabel(translationLanguageTag);
  return `Translation in ${label}`;
}

interface LegacyCustomVocabulary {
  id?: string;
  word?: string;
  meaning?: string;
  createdAt?: string;
}

function generateId(): string {
  if (typeof window !== "undefined" && window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }
  return `wb-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function safeParseArray<T>(raw: string | null): T[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadAndMigrateEntries(): WordbookEntry[] {
  if (typeof window === "undefined") return [];

  const existing = safeParseArray<WordbookEntry>(window.localStorage.getItem(STORAGE_KEY));
  const alreadyMigrated = window.localStorage.getItem(LEGACY_MIGRATED_KEY) === "1";

  if (alreadyMigrated) {
    return existing;
  }

  const legacyItems = safeParseArray<LegacyCustomVocabulary>(window.localStorage.getItem(LEGACY_STORAGE_KEY));
  if (legacyItems.length === 0) {
    window.localStorage.setItem(LEGACY_MIGRATED_KEY, "1");
    return existing;
  }

  const existingIds = new Set(existing.map((e) => e.id));
  const migrated: WordbookEntry[] = [];

  for (const item of legacyItems) {
    const term = item.word?.trim();
    const translation = item.meaning?.trim();
    if (!term || !translation) continue;
    const id = item.id || generateId();
    if (existingIds.has(id)) continue;

    const timestamp = item.createdAt || new Date().toISOString();
    migrated.push({
      id,
      term: term.slice(0, 256),
      termLanguageTag: "ja",
      translation: translation.slice(0, 512),
      translationLanguageTag: "en",
      sourceType: "manual",
      createdAt: timestamp,
      updatedAt: timestamp,
      archivedAt: null,
    });
    existingIds.add(id);
  }

  const merged = [...existing, ...migrated].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    window.localStorage.setItem(LEGACY_MIGRATED_KEY, "1");
  } catch {
    // Ignore storage quota issues
  }

  return merged;
}

function persistEntries(entries: WordbookEntry[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota issues
  }
}

function loadSavedLanguagePair(): { termLanguageTag: string; translationLanguageTag: string } {
  if (typeof window === "undefined") return DEFAULT_LANGUAGE_PAIR;
  try {
    const raw = window.localStorage.getItem(LANG_PAIR_KEY);
    if (!raw) return DEFAULT_LANGUAGE_PAIR;
    const parsed = JSON.parse(raw);
    const termTag = isValidBcp47Tag(parsed?.termLanguageTag || "")
      ? normalizeLanguageTag(parsed.termLanguageTag)
      : DEFAULT_LANGUAGE_PAIR.termLanguageTag;
    const transTag = isValidBcp47Tag(parsed?.translationLanguageTag || "")
      ? normalizeLanguageTag(parsed.translationLanguageTag)
      : DEFAULT_LANGUAGE_PAIR.translationLanguageTag;
    return { termLanguageTag: termTag, translationLanguageTag: transTag };
  } catch {
    return DEFAULT_LANGUAGE_PAIR;
  }
}

interface WordbookContextValue {
  entries: WordbookEntry[];
  activeEntries: WordbookEntry[];
  archivedEntries: WordbookEntry[];
  isReady: boolean;
  languagePair: { termLanguageTag: string; translationLanguageTag: string };
  setLanguagePair: (termLanguageTag: string, translationLanguageTag: string) => void;
  addEntry: (input: CreateWordbookEntryInput) => WordbookEntry | null;
  updateEntry: (id: string, patch: UpdateWordbookEntryInput) => WordbookEntry | null;
  archiveEntry: (id: string) => WordbookEntry | null;
  restoreEntry: (id: string) => WordbookEntry | null;
  deleteEntry: (id: string) => void;
  isSubjectSaved: (subjectId: number | string) => boolean;
  saveSubjectToWordbook: (subject: Subject) => WordbookEntry | null;
  removeSubjectFromWordbook: (subjectId: number | string) => void;
}

const WordbookContext = createContext<WordbookContextValue | undefined>(undefined);

/**
 * Local-first personal wordbook store supporting multilingual entries, archive/restore,
 * and idempotent capture from BonPom subjects.
 */
export const WordbookProvider = ({ children }: { children: ReactNode }) => {
  const [entries, setEntries] = useState<WordbookEntry[]>([]);
  const [isReady, setIsReady] = useState(false);
  const [languagePair, setLanguagePairState] = useState(DEFAULT_LANGUAGE_PAIR);

  useEffect(() => {
    setEntries(loadAndMigrateEntries());
    setLanguagePairState(loadSavedLanguagePair());
    setIsReady(true);

    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setEntries(safeParseArray<WordbookEntry>(event.newValue));
      } else if (event.key === LANG_PAIR_KEY) {
        setLanguagePairState(loadSavedLanguagePair());
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const setLanguagePair = useCallback((termTag: string, translationTag: string) => {
    const next = {
      termLanguageTag: isValidBcp47Tag(termTag) ? normalizeLanguageTag(termTag) : "ja",
      translationLanguageTag: isValidBcp47Tag(translationTag) ? normalizeLanguageTag(translationTag) : "en",
    };
    setLanguagePairState(next);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(LANG_PAIR_KEY, JSON.stringify(next));
      } catch {
        // noop
      }
    }
  }, []);

  const commitEntries = useCallback((updater: (prev: WordbookEntry[]) => WordbookEntry[]) => {
    setEntries((prev) => {
      const next = updater(prev);
      persistEntries(next);
      return next;
    });
  }, []);

  const addEntry = useCallback(
    (input: CreateWordbookEntryInput): WordbookEntry | null => {
      const term = input.term.trim().slice(0, 256);
      const translation = input.translation.trim().slice(0, 512);
      const reading = input.reading?.trim().slice(0, 256) || undefined;
      const notes = input.notes?.trim().slice(0, 2000) || undefined;
      const termLanguageTag = normalizeLanguageTag(input.termLanguageTag);
      const translationLanguageTag = normalizeLanguageTag(input.translationLanguageTag);

      if (!term || !translation || !isValidBcp47Tag(termLanguageTag) || !isValidBcp47Tag(translationLanguageTag)) {
        return null;
      }

      const sourceType = input.sourceType || "manual";
      const sourceReference = input.sourceReference?.trim() || undefined;
      const now = new Date().toISOString();

      let savedEntry: WordbookEntry | null = null;

      commitEntries((prev) => {
        if (sourceType === "bonpom" && sourceReference) {
          const existingIndex = prev.findIndex(
            (e) => e.sourceType === "bonpom" && e.sourceReference === sourceReference,
          );
          if (existingIndex !== -1) {
            const existing = prev[existingIndex];
            const restored: WordbookEntry = {
              ...existing,
              term,
              reading: existing.reading || reading,
              translation: existing.translation || translation,
              archivedAt: null,
              updatedAt: now,
            };
            savedEntry = restored;
            const copy = [...prev];
            copy[existingIndex] = restored;
            return copy;
          }
        }

        const created: WordbookEntry = {
          id: generateId(),
          term,
          termLanguageTag,
          reading,
          translation,
          translationLanguageTag,
          notes,
          sourceType,
          sourceReference,
          createdAt: now,
          updatedAt: now,
          archivedAt: null,
        };
        savedEntry = created;
        return [created, ...prev];
      });

      return savedEntry;
    },
    [commitEntries],
  );

  const updateEntry = useCallback(
    (id: string, patch: UpdateWordbookEntryInput): WordbookEntry | null => {
      let updated: WordbookEntry | null = null;
      const now = new Date().toISOString();

      commitEntries((prev) =>
        prev.map((entry) => {
          if (entry.id !== id) return entry;

          const nextTerm = patch.term !== undefined ? patch.term.trim().slice(0, 256) : entry.term;
          const nextTranslation =
            patch.translation !== undefined ? patch.translation.trim().slice(0, 512) : entry.translation;
          const nextTermLang =
            patch.termLanguageTag !== undefined && isValidBcp47Tag(patch.termLanguageTag)
              ? normalizeLanguageTag(patch.termLanguageTag)
              : entry.termLanguageTag;
          const nextTransLang =
            patch.translationLanguageTag !== undefined && isValidBcp47Tag(patch.translationLanguageTag)
              ? normalizeLanguageTag(patch.translationLanguageTag)
              : entry.translationLanguageTag;

          if (!nextTerm || !nextTranslation) return entry;

          updated = {
            ...entry,
            term: nextTerm,
            termLanguageTag: nextTermLang,
            translation: nextTranslation,
            translationLanguageTag: nextTransLang,
            reading:
              patch.reading !== undefined ? patch.reading.trim().slice(0, 256) || undefined : entry.reading,
            notes: patch.notes !== undefined ? patch.notes.trim().slice(0, 2000) || undefined : entry.notes,
            updatedAt: now,
          };
          return updated;
        }),
      );

      return updated;
    },
    [commitEntries],
  );

  const archiveEntry = useCallback(
    (id: string): WordbookEntry | null => {
      let archived: WordbookEntry | null = null;
      const now = new Date().toISOString();

      commitEntries((prev) =>
        prev.map((entry) => {
          if (entry.id !== id) return entry;
          archived = { ...entry, archivedAt: now, updatedAt: now };
          return archived;
        }),
      );

      return archived;
    },
    [commitEntries],
  );

  const restoreEntry = useCallback(
    (id: string): WordbookEntry | null => {
      let restored: WordbookEntry | null = null;
      const now = new Date().toISOString();

      commitEntries((prev) =>
        prev.map((entry) => {
          if (entry.id !== id) return entry;
          restored = { ...entry, archivedAt: null, updatedAt: now };
          return restored;
        }),
      );

      return restored;
    },
    [commitEntries],
  );

  const deleteEntry = useCallback(
    (id: string) => {
      commitEntries((prev) => prev.filter((entry) => entry.id !== id));
    },
    [commitEntries],
  );

  const activeEntries = useMemo(() => entries.filter((e) => !e.archivedAt), [entries]);
  const archivedEntries = useMemo(() => entries.filter((e) => Boolean(e.archivedAt)), [entries]);

  const isSubjectSaved = useCallback(
    (subjectId: number | string) => {
      const ref = String(subjectId);
      return activeEntries.some((e) => e.sourceType === "bonpom" && e.sourceReference === ref);
    },
    [activeEntries],
  );

  const saveSubjectToWordbook = useCallback(
    (subject: Subject): WordbookEntry | null => {
      const term = subject.Characters?.trim();
      const primaryMeaning =
        subject.Meanings?.find((m) => m.Primary)?.Meaning || subject.Meanings?.[0]?.Meaning || "";
      if (!term || !primaryMeaning) return null;

      const primaryReading =
        subject.Readings?.find((r) => r.Primary)?.Reading || subject.Readings?.[0]?.Reading || undefined;
      const targetLang = languagePair.translationLanguageTag.toLowerCase() === "ja"
        ? "en"
        : languagePair.translationLanguageTag;

      return addEntry({
        term,
        termLanguageTag: "ja",
        reading: primaryReading,
        translation: primaryMeaning,
        translationLanguageTag: targetLang,
        sourceType: "bonpom",
        sourceReference: String(subject.Id),
      });
    },
    [addEntry, languagePair.translationLanguageTag],
  );

  const removeSubjectFromWordbook = useCallback(
    (subjectId: number | string) => {
      const ref = String(subjectId);
      const match = activeEntries.find((e) => e.sourceType === "bonpom" && e.sourceReference === ref);
      if (match) {
        archiveEntry(match.id);
      }
    },
    [activeEntries, archiveEntry],
  );

  const value = useMemo<WordbookContextValue>(
    () => ({
      entries,
      activeEntries,
      archivedEntries,
      isReady,
      languagePair,
      setLanguagePair,
      addEntry,
      updateEntry,
      archiveEntry,
      restoreEntry,
      deleteEntry,
      isSubjectSaved,
      saveSubjectToWordbook,
      removeSubjectFromWordbook,
    }),
    [
      entries,
      activeEntries,
      archivedEntries,
      isReady,
      languagePair,
      setLanguagePair,
      addEntry,
      updateEntry,
      archiveEntry,
      restoreEntry,
      deleteEntry,
      isSubjectSaved,
      saveSubjectToWordbook,
      removeSubjectFromWordbook,
    ],
  );

  return <WordbookContext.Provider value={value}>{children}</WordbookContext.Provider>;
};

export const useWordbook = (): WordbookContextValue => {
  const context = useContext(WordbookContext);
  if (!context) {
    throw new Error("useWordbook must be used within a WordbookProvider");
  }
  return context;
};

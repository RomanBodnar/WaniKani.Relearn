import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router";
import type { Route } from "./+types/new-vocabulary";
import {
  WORDBOOK_LANGUAGES,
  getLanguageShortCode,
  getTermPlaceholder,
  getTranslationPlaceholder,
  isValidBcp47Tag,
  normalizeLanguageTag,
  useWordbook,
} from "~/hooks/useWordbook";
import type { WordbookEntry } from "~/types/wordbook";
import "./new-vocabulary.css";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Personal Wordbook | BonPom" },
    {
      name: "description",
      content: "Save and organize words in Japanese or any language with instant search and editing.",
    },
  ];
}

interface LanguageSelectProps {
  id: string;
  label: string;
  value: string;
  onChange: (tag: string) => void;
}

const KNOWN_TAGS = new Set(WORDBOOK_LANGUAGES.map((l) => l.tag));

function LanguageSelect({ id, label, value, onChange }: LanguageSelectProps) {
  const normalized = value.trim().toLowerCase();
  const isCustom = normalized !== "" && !KNOWN_TAGS.has(normalized);
  const [customMode, setCustomMode] = useState(isCustom);
  const [customDraft, setCustomDraft] = useState(isCustom ? value : "");

  useEffect(() => {
    const nextIsCustom = normalized !== "" && !KNOWN_TAGS.has(normalized);
    if (nextIsCustom) {
      setCustomMode(true);
      setCustomDraft(value);
    }
  }, [normalized, value]);

  if (customMode) {
    return (
      <div className="wb-lang-custom">
        <label htmlFor={`${id}-custom`} className="sr-only">
          {label} (BCP 47 code)
        </label>
        <input
          id={`${id}-custom`}
          type="text"
          className="wb-lang-custom-input"
          value={customDraft}
          maxLength={35}
          placeholder="e.g. pt-BR"
          onChange={(e) => {
            const raw = e.target.value;
            setCustomDraft(raw);
            if (isValidBcp47Tag(raw)) {
              onChange(normalizeLanguageTag(raw));
            }
          }}
        />
        <button
          type="button"
          className="wb-lang-preset-btn"
          title="Choose from common languages"
          onClick={() => {
            setCustomMode(false);
            if (!KNOWN_TAGS.has(normalized)) {
              onChange("en");
            }
          }}
        >
          List
        </button>
      </div>
    );
  }

  return (
    <select
      id={id}
      aria-label={label}
      className="wb-lang-select"
      value={KNOWN_TAGS.has(normalized) ? normalized : "en"}
      onChange={(e) => {
        if (e.target.value === "__custom__") {
          setCustomMode(true);
          setCustomDraft("");
          return;
        }
        onChange(e.target.value);
      }}
    >
      {WORDBOOK_LANGUAGES.map((lang) => (
        <option key={lang.tag} value={lang.tag}>
          {lang.name} ({lang.shortCode})
        </option>
      ))}
      <option value="__custom__">Other code...</option>
    </select>
  );
}

interface WordbookRowProps {
  entry: WordbookEntry;
  isArchivedView: boolean;
  isEditing: boolean;
  onStartEdit: (id: string) => void;
  onCancelEdit: () => void;
  onSaveEdit: (
    id: string,
    patch: {
      term: string;
      termLanguageTag: string;
      reading: string;
      translation: string;
      translationLanguageTag: string;
      notes: string;
    },
  ) => void;
  onArchive: (entry: WordbookEntry) => void;
  onRestore: (entry: WordbookEntry) => void;
  onDelete: (id: string) => void;
}

function WordbookRow({
  entry,
  isArchivedView,
  isEditing,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onArchive,
  onRestore,
  onDelete,
}: WordbookRowProps) {
  const [term, setTerm] = useState(entry.term);
  const [termLang, setTermLang] = useState(entry.termLanguageTag);
  const [reading, setReading] = useState(entry.reading || "");
  const [translation, setTranslation] = useState(entry.translation);
  const [translationLang, setTranslationLang] = useState(entry.translationLanguageTag);
  const [notes, setNotes] = useState(entry.notes || "");

  useEffect(() => {
    if (isEditing) {
      setTerm(entry.term);
      setTermLang(entry.termLanguageTag);
      setReading(entry.reading || "");
      setTranslation(entry.translation);
      setTranslationLang(entry.translationLanguageTag);
      setNotes(entry.notes || "");
    }
  }, [isEditing, entry]);

  if (isEditing) {
    const handleEditSubmit = (e: FormEvent) => {
      e.preventDefault();
      if (!term.trim() || !translation.trim()) return;
      onSaveEdit(entry.id, {
        term,
        termLanguageTag: termLang,
        reading,
        translation,
        translationLanguageTag: translationLang,
        notes,
      });
    };

    return (
      <li className="wb-row wb-row-editing">
        <form
          className="wb-edit-form"
          onSubmit={handleEditSubmit}
          onKeyDown={(e) => {
            if (e.key === "Escape") onCancelEdit();
          }}
        >
          <div className="wb-edit-grid">
            <div className="wb-field">
              <div className="wb-field-top">
                <label htmlFor={`edit-term-${entry.id}`}>Term</label>
                <LanguageSelect
                  id={`edit-term-lang-${entry.id}`}
                  label="Term language"
                  value={termLang}
                  onChange={setTermLang}
                />
              </div>
              <input
                id={`edit-term-${entry.id}`}
                type="text"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                lang={termLang}
                maxLength={256}
                required
                autoFocus
              />
            </div>

            <div className="wb-field">
              <div className="wb-field-top">
                <label htmlFor={`edit-trans-${entry.id}`}>Meaning</label>
                <LanguageSelect
                  id={`edit-trans-lang-${entry.id}`}
                  label="Translation language"
                  value={translationLang}
                  onChange={setTranslationLang}
                />
              </div>
              <input
                id={`edit-trans-${entry.id}`}
                type="text"
                value={translation}
                onChange={(e) => setTranslation(e.target.value)}
                lang={translationLang}
                maxLength={512}
                required
              />
            </div>
          </div>

          <div className="wb-edit-grid wb-edit-extras">
            <div className="wb-field">
              <label htmlFor={`edit-reading-${entry.id}`}>Reading / Hint</label>
              <input
                id={`edit-reading-${entry.id}`}
                type="text"
                value={reading}
                onChange={(e) => setReading(e.target.value)}
                placeholder={termLang === "ja" ? "e.g. こもれび" : "Optional pronunciation"}
                maxLength={256}
              />
            </div>

            <div className="wb-field">
              <label htmlFor={`edit-notes-${entry.id}`}>Notes</label>
              <input
                id={`edit-notes-${entry.id}`}
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Context or usage note"
                maxLength={2000}
              />
            </div>
          </div>

          <div className="wb-edit-actions">
            <button type="button" className="wb-btn-secondary" onClick={onCancelEdit}>
              Cancel
            </button>
            <button type="submit" className="wb-btn-primary">
              Save changes
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className="wb-row">
      <div className="wb-row-main">
        <div className="wb-row-headline">
          <span
            className={`wb-term ${entry.termLanguageTag === "ja" ? "japanese-text" : ""}`}
            lang={entry.termLanguageTag}
          >
            {entry.term}
          </span>
          {entry.reading && (
            <span className="wb-reading japanese-text">（{entry.reading}）</span>
          )}
          <span className="wb-sep" aria-hidden="true">
            —
          </span>
          <span className="wb-translation" lang={entry.translationLanguageTag}>
            {entry.translation}
          </span>
        </div>

        <div className="wb-row-meta">
          <span className="wb-pair-label">
            {getLanguageShortCode(entry.termLanguageTag)} →{" "}
            {getLanguageShortCode(entry.translationLanguageTag)}
          </span>
          {entry.sourceType === "bonpom" && entry.sourceReference && (
            <Link to={`/subject/${entry.sourceReference}`} className="wb-source-link">
              View card ↗
            </Link>
          )}
          {entry.notes && <span className="wb-note">{entry.notes}</span>}
        </div>
      </div>

      <div className="wb-row-actions">
        {isArchivedView ? (
          <>
            <button type="button" className="wb-action-btn" onClick={() => onRestore(entry)}>
              Restore
            </button>
            <button
              type="button"
              className="wb-action-btn wb-action-danger"
              onClick={() => onDelete(entry.id)}
            >
              Delete
            </button>
          </>
        ) : (
          <>
            <button type="button" className="wb-action-btn" onClick={() => onStartEdit(entry.id)}>
              Edit
            </button>
            <button type="button" className="wb-action-btn" onClick={() => onArchive(entry)}>
              Archive
            </button>
          </>
        )}
      </div>
    </li>
  );
}

export default function NewVocabulary() {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    activeEntries,
    archivedEntries,
    entries,
    isReady,
    languagePair,
    setLanguagePair,
    addEntry,
    updateEntry,
    archiveEntry,
    restoreEntry,
    deleteEntry,
  } = useWordbook();

  const [term, setTerm] = useState("");
  const [translation, setTranslation] = useState("");
  const [reading, setReading] = useState("");
  const [notes, setNotes] = useState("");
  const [showDetails, setShowDetails] = useState(false);
  const [formError, setFormError] = useState("");
  const [lastSaved, setLastSaved] = useState<WordbookEntry | null>(null);
  const [lastArchived, setLastArchived] = useState<WordbookEntry | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const termInputRef = useRef<HTMLInputElement>(null);

  const viewParam = searchParams.get("view") === "archived" ? "archived" : "active";
  const queryParam = searchParams.get("q") || "";
  const pairParam = searchParams.get("pair") || "all";

  const updateQueryParam = (key: string, value: string, defaultVal: string = "") => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (!value || value === defaultVal) {
          next.delete(key);
        } else {
          next.set(key, value);
        }
        return next;
      },
      { replace: true },
    );
  };

  const handleSwapLanguages = () => {
    setLanguagePair(languagePair.translationLanguageTag, languagePair.termLanguageTag);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");

    const created = addEntry({
      term,
      termLanguageTag: languagePair.termLanguageTag,
      reading,
      translation,
      translationLanguageTag: languagePair.translationLanguageTag,
      notes,
      sourceType: "manual",
    });

    if (!created) {
      setFormError("Please enter both a term and a meaning.");
      return;
    }

    setLastSaved(created);
    setLastArchived(null);
    setTerm("");
    setTranslation("");
    setReading("");
    setNotes("");
    termInputRef.current?.focus();
  };

  const handleUndoSaved = () => {
    if (!lastSaved) return;
    deleteEntry(lastSaved.id);
    setTerm(lastSaved.term);
    setTranslation(lastSaved.translation);
    setReading(lastSaved.reading || "");
    setNotes(lastSaved.notes || "");
    setLastSaved(null);
    termInputRef.current?.focus();
  };

  const handleArchive = (entry: WordbookEntry) => {
    archiveEntry(entry.id);
    setLastArchived(entry);
    if (editingId === entry.id) setEditingId(null);
  };

  const handleUndoArchived = () => {
    if (!lastArchived) return;
    restoreEntry(lastArchived.id);
    setLastArchived(null);
  };

  const sourceList = viewParam === "archived" ? archivedEntries : activeEntries;

  const availablePairs = useMemo(() => {
    const pairSet = new Set<string>();
    for (const item of sourceList) {
      pairSet.add(`${item.termLanguageTag}->${item.translationLanguageTag}`);
    }
    return Array.from(pairSet).sort();
  }, [sourceList]);

  const filteredEntries = useMemo(() => {
    const q = queryParam.trim().toLowerCase();
    return sourceList.filter((item) => {
      if (pairParam !== "all") {
        const key = `${item.termLanguageTag}->${item.translationLanguageTag}`;
        if (key !== pairParam) return false;
      }
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.translation.toLowerCase().includes(q) ||
        (item.reading && item.reading.toLowerCase().includes(q)) ||
        (item.notes && item.notes.toLowerCase().includes(q))
      );
    });
  }, [sourceList, pairParam, queryParam]);

  const hasFilters = Boolean(queryParam.trim() || pairParam !== "all");

  return (
    <div className="wb-page">
      <div className="wb-shell">
        <Link to="/vocabulary" className="wb-back-link">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
          Vocabulary
        </Link>

        <header className="wb-header">
          <div>
            <h1>Personal Wordbook</h1>
            <p className="wb-subtitle">
              Save words in Japanese or any language, filter by language pair, and edit notes anytime.
            </p>
          </div>
          {isReady && (
            <span className="wb-count-pill">
              {activeEntries.length} {activeEntries.length === 1 ? "word" : "words"}
            </span>
          )}
        </header>

        {/* Quick-Add Form */}
        <form className="wb-add-card" onSubmit={handleSubmit}>
          <div className="wb-add-topbar">
            <div className="wb-pair-controls">
              <LanguageSelect
                id="wb-source-lang"
                label="Term language"
                value={languagePair.termLanguageTag}
                onChange={(tag) => setLanguagePair(tag, languagePair.translationLanguageTag)}
              />
              <button
                type="button"
                className="wb-swap-btn"
                onClick={handleSwapLanguages}
                aria-label="Swap term and translation languages"
                title="Swap languages"
              >
                ⇄
              </button>
              <LanguageSelect
                id="wb-target-lang"
                label="Translation language"
                value={languagePair.translationLanguageTag}
                onChange={(tag) => setLanguagePair(languagePair.termLanguageTag, tag)}
              />
            </div>

            <button
              type="button"
              className="wb-toggle-details-btn"
              aria-expanded={showDetails}
              onClick={() => setShowDetails((prev) => !prev)}
            >
              {showDetails ? "− Hide details" : "+ Reading & notes"}
            </button>
          </div>

          <div className="wb-add-fields">
            <div className="wb-field">
              <label htmlFor="wb-term-input">Word or phrase</label>
              <input
                ref={termInputRef}
                id="wb-term-input"
                type="text"
                value={term}
                onChange={(e) => {
                  setTerm(e.target.value);
                  setLastSaved(null);
                  setFormError("");
                }}
                placeholder={getTermPlaceholder(languagePair.termLanguageTag)}
                lang={languagePair.termLanguageTag}
                maxLength={256}
                autoFocus
                required
              />
            </div>

            <div className="wb-field">
              <label htmlFor="wb-meaning-input">Meaning or translation</label>
              <input
                id="wb-meaning-input"
                type="text"
                value={translation}
                onChange={(e) => {
                  setTranslation(e.target.value);
                  setLastSaved(null);
                  setFormError("");
                }}
                placeholder={getTranslationPlaceholder(languagePair.translationLanguageTag)}
                lang={languagePair.translationLanguageTag}
                maxLength={512}
                required
              />
            </div>
          </div>

          {showDetails && (
            <div className="wb-add-details">
              <div className="wb-field">
                <label htmlFor="wb-reading-input">
                  {languagePair.termLanguageTag === "ja" ? "Reading (kana, optional)" : "Pronunciation (optional)"}
                </label>
                <input
                  id="wb-reading-input"
                  type="text"
                  value={reading}
                  onChange={(e) => setReading(e.target.value)}
                  placeholder={
                    languagePair.termLanguageTag === "ja" ? "e.g. こもれび" : "Optional phonetic reading"
                  }
                  maxLength={256}
                />
              </div>

              <div className="wb-field">
                <label htmlFor="wb-notes-input">Notes (optional)</label>
                <input
                  id="wb-notes-input"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Context, example sentence, or reminder"
                  maxLength={2000}
                />
              </div>
            </div>
          )}

          {formError && (
            <p className="wb-form-error" role="alert">
              {formError}
            </p>
          )}

          <div className="wb-add-footer">
            <div className="wb-save-status" role="status" aria-live="polite">
              {lastSaved && (
                <>
                  <span>Saved &ldquo;{lastSaved.term}&rdquo;</span>
                  <button type="button" className="wb-inline-undo" onClick={handleUndoSaved}>
                    Undo
                  </button>
                </>
              )}
            </div>

            <button type="submit" className="wb-submit-btn">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
              Add to Wordbook
            </button>
          </div>
        </form>

        {/* Library Controls & List */}
        <section className="wb-library" aria-label="Saved words">
          <div className="wb-toolbar">
            <div className="wb-search-wrap">
              <input
                type="search"
                aria-label="Search wordbook"
                className="wb-search-input"
                placeholder="Search words, readings, translations, or notes..."
                value={queryParam}
                onChange={(e) => updateQueryParam("q", e.target.value)}
              />
              {queryParam && (
                <button
                  type="button"
                  className="wb-search-clear"
                  aria-label="Clear search"
                  onClick={() => updateQueryParam("q", "")}
                >
                  ×
                </button>
              )}
            </div>

            {availablePairs.length > 1 && (
              <select
                aria-label="Filter by language pair"
                className="wb-pair-filter"
                value={pairParam}
                onChange={(e) => updateQueryParam("pair", e.target.value, "all")}
              >
                <option value="all">All languages</option>
                {availablePairs.map((pair) => {
                  const [from, to] = pair.split("->");
                  return (
                    <option key={pair} value={pair}>
                      {getLanguageShortCode(from)} → {getLanguageShortCode(to)}
                    </option>
                  );
                })}
              </select>
            )}

            <div className="wb-view-tabs" role="tablist" aria-label="Wordbook view">
              <button
                type="button"
                role="tab"
                aria-selected={viewParam === "active"}
                className={`wb-view-tab ${viewParam === "active" ? "active" : ""}`}
                onClick={() => updateQueryParam("view", "active", "active")}
              >
                Active ({activeEntries.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewParam === "archived"}
                className={`wb-view-tab ${viewParam === "archived" ? "active" : ""}`}
                onClick={() => updateQueryParam("view", "archived", "active")}
              >
                Archived ({archivedEntries.length})
              </button>
            </div>
          </div>

          {lastArchived && (
            <div className="wb-undo-banner" role="status" aria-live="polite">
              <span>Archived &ldquo;{lastArchived.term}&rdquo;</span>
              <div className="wb-undo-banner-actions">
                <button type="button" className="wb-inline-undo" onClick={handleUndoArchived}>
                  Undo
                </button>
                <button
                  type="button"
                  className="wb-banner-close"
                  aria-label="Dismiss"
                  onClick={() => setLastArchived(null)}
                >
                  ×
                </button>
              </div>
            </div>
          )}

          {!isReady ? (
            <div className="wb-empty-state">Loading wordbook...</div>
          ) : filteredEntries.length > 0 ? (
            <ul className="wb-list">
              {filteredEntries.map((entry) => (
                <WordbookRow
                  key={entry.id}
                  entry={entry}
                  isArchivedView={viewParam === "archived"}
                  isEditing={editingId === entry.id}
                  onStartEdit={setEditingId}
                  onCancelEdit={() => setEditingId(null)}
                  onSaveEdit={(id, patch) => {
                    updateEntry(id, patch);
                    setEditingId(null);
                  }}
                  onArchive={handleArchive}
                  onRestore={(item) => restoreEntry(item.id)}
                  onDelete={deleteEntry}
                />
              ))}
            </ul>
          ) : hasFilters ? (
            <div className="wb-empty-state">
              <p>No words match your current search or language filter.</p>
              <button
                type="button"
                className="wb-btn-secondary"
                onClick={() => {
                  updateQueryParam("q", "");
                  updateQueryParam("pair", "all", "all");
                }}
              >
                Clear filters
              </button>
            </div>
          ) : viewParam === "archived" ? (
            <div className="wb-empty-state">
              <p>No archived words yet.</p>
            </div>
          ) : entries.length === 0 ? (
            <div className="wb-empty-state">
              <p>Your wordbook is empty. Add a word above or save words while reading sentences.</p>
              <Link to="/reading-practice" className="wb-empty-link">
                Browse Reading Practice →
              </Link>
            </div>
          ) : (
            <div className="wb-empty-state">
              <p>No active words right now. Check the Archived tab to restore saved entries.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

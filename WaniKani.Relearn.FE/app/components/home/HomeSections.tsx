import { Link } from "react-router";
import { useState, useEffect, useMemo } from "react";
import { useBookmarks } from "~/hooks/useBookmarks";
import { loadBookmarkAsync } from "~/hooks/useReadingSentences";
import type { ReadingBookmark } from "~/types/reading";
import { SubjectCard } from "../SubjectCard";
import PracticeCarousel from "../PracticeCarousel";
import { ToggleSwitch } from "../ToggleSwitch";

export const HomeDivider = () => <hr className="home-divider" />;

const isVocabObject = (obj?: string) => {
  const lower = obj?.toLowerCase();
  return lower === "vocabulary" || lower === "kana_vocabulary";
};

export const ReadingHeroHeader = () => {
  const handleScrollToDemo = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const demoEl = document.getElementById("demo-sentence-section");
    if (demoEl) {
      demoEl.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  return (
    <section className="home-hero-section">
      <h1 className="home-hero-headline">
        Read Real Japanese. <br />
        <span className="text-gradient">Drill Verbs &amp; Build Vocabulary</span>
      </h1>
      <p className="home-hero-subtext">
        Practice with 16,000+ graded sentences, tap any word for instant readings and meanings, and master verb endings with rule feedback.
      </p>
      <div className="home-hero-actions">
        <Link to="/reading-practice" className="btn-hero-primary">
          <span>Start Practicing</span>
          <span className="btn-hero-arrow" aria-hidden="true">→</span>
        </Link>
        <a href="#demo-sentence-section" onClick={handleScrollToDemo} className="btn-hero-secondary">
          <span>Try Live Demo</span>
          <span className="btn-hero-arrow-down" aria-hidden="true">↓</span>
        </a>
      </div>
    </section>
  );
};

export const HomeUserDashboard = () => {
  const { isLoggedIn, bookmarks } = useBookmarks();
  const [readingBookmark, setReadingBookmark] = useState<ReadingBookmark | null>(null);

  useEffect(() => {
    let isMounted = true;
    loadBookmarkAsync(isLoggedIn)
      .then((b) => {
        if (isMounted) {
          setReadingBookmark(b);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [isLoggedIn]);

  if (!isLoggedIn && !readingBookmark) return null;

  const radicalCount = bookmarks.filter((b) => b.Object?.toLowerCase() === "radical").length;
  const kanjiCount = bookmarks.filter((b) => b.Object?.toLowerCase() === "kanji").length;
  const vocabCount = bookmarks.filter((b) => isVocabObject(b.Object)).length;

  const handleScrollToMyBox = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const deckEl = document.getElementById("home-my-box-deck");
    if (deckEl) {
      e.preventDefault();
      deckEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const readingParams = readingBookmark
    ? `?page=${readingBookmark.page}${
        readingBookmark.minLevel !== undefined && readingBookmark.minLevel !== null
          ? `&minLevel=${readingBookmark.minLevel}`
          : ""
      }${
        readingBookmark.maxLevel !== undefined && readingBookmark.maxLevel !== null
          ? `&maxLevel=${readingBookmark.maxLevel}`
          : ""
      }`
    : "";

  if (!isLoggedIn && readingBookmark) {
    const stageLabel =
      readingBookmark.minLevel && readingBookmark.maxLevel
        ? `Stages ${readingBookmark.minLevel}–${readingBookmark.maxLevel}`
        : "All Stages";

    return (
      <section className="home-dashboard-section">
        <div className="home-resume-strip">
          <div className="home-resume-strip-info">
            <span className="dashboard-card-tag tag-reading">Resume</span>
            <strong className="home-resume-strip-title">Continue your reading session</strong>
            <span className="home-resume-strip-meta">{stageLabel}</span>
          </div>
          <Link
            to={`/reading-practice${readingParams}`}
            className="dashboard-action-btn btn-reading-action"
          >
            <span>Continue</span>
            <span className="btn-arrow" aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="home-dashboard-section">
      <div className="home-dashboard-grid">
        {/* Card 1: Continue Reading */}
        <div className="home-dashboard-card card-resume-reading">
          <div className="dashboard-card-top">
            <span className="dashboard-card-tag tag-reading">Reading</span>
          </div>

          <div className="dashboard-card-body">
            <h2 className="dashboard-card-title">
              {readingBookmark ? "Continue Reading" : "Start Reading"}
            </h2>
            {readingBookmark ? (
              <div className="dashboard-reading-meta">
                {readingBookmark.minLevel && readingBookmark.maxLevel ? (
                  <span className="reading-meta-badge badge-levels">
                    Stages {readingBookmark.minLevel}–{readingBookmark.maxLevel}
                  </span>
                ) : (
                  <span className="reading-meta-badge badge-levels">All Stages</span>
                )}
                <span className="reading-meta-badge badge-page">Saved Spot</span>
              </div>
            ) : (
              <p className="dashboard-card-desc">
                Practice natural Japanese sentences with instant kana readings and meanings.
              </p>
            )}
          </div>

          <div className="dashboard-card-footer">
            <Link
              to={`/reading-practice${readingParams}`}
              className="dashboard-action-btn btn-reading-action"
            >
              <span>{readingBookmark ? "Continue" : "Start Reading"}</span>
              <span className="btn-arrow" aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        {/* Card 2: My Box Summary */}
        <div className="home-dashboard-card card-my-box">
          <div className="dashboard-card-top">
            <span className="dashboard-card-tag tag-my-box">Study Box</span>
          </div>

          <div className="dashboard-card-body">
            <h2 className="dashboard-card-title">
              {bookmarks.length > 0
                ? `${bookmarks.length} Saved Card${bookmarks.length === 1 ? "" : "s"}`
                : "Study Box is Empty"}
            </h2>
            {bookmarks.length > 0 ? (
              <div className="dashboard-counts-breakdown">
                {radicalCount > 0 && <span className="count-tag radical-count">{radicalCount} Radicals</span>}
                {kanjiCount > 0 && <span className="count-tag kanji-count">{kanjiCount} Kanji</span>}
                {vocabCount > 0 && <span className="count-tag vocab-count">{vocabCount} Vocab</span>}
              </div>
            ) : (
              <p className="dashboard-card-desc">
                Save challenging radicals, kanji, and words while reading to review them here.
              </p>
            )}
          </div>

          <div className="dashboard-card-footer">
            {bookmarks.length > 0 ? (
              <div className="dashboard-action-group">
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent("start-home-practice"))}
                  className="dashboard-action-btn btn-my-box-action"
                >
                  <span>Practice</span>
                  <span className="btn-arrow" aria-hidden="true">→</span>
                </button>
                <a
                  href="#home-my-box-deck"
                  onClick={handleScrollToMyBox}
                  className="dashboard-sub-action-link"
                >
                  View All ({bookmarks.length}) ↓
                </a>
              </div>
            ) : (
              <Link to="/vocabulary" className="dashboard-action-btn btn-my-box-action">
                <span>Browse Vocabulary</span>
                <span className="btn-arrow" aria-hidden="true">→</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export const HomeMyBoxDeck = () => {
  const { isLoggedIn, bookmarks } = useBookmarks();
  const [isBoxOpen, setIsBoxOpen] = useState(true);
  const [isPracticeMode, setIsPracticeMode] = useState(false);
  const [practiceStartIndex, setPracticeStartIndex] = useState(0);
  const [typeFilter, setTypeFilter] = useState<"all" | "radical" | "kanji" | "vocabulary">("all");

  useEffect(() => {
    const handleStartPractice = () => {
      setIsBoxOpen(true);
      setIsPracticeMode(true);
      const deckEl = document.getElementById("home-my-box-deck");
      if (deckEl) {
        deckEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };
    window.addEventListener("start-home-practice", handleStartPractice);
    return () => window.removeEventListener("start-home-practice", handleStartPractice);
  }, []);

  const radicalCount = bookmarks.filter((b) => b.Object?.toLowerCase() === "radical").length;
  const kanjiCount = bookmarks.filter((b) => b.Object?.toLowerCase() === "kanji").length;
  const vocabCount = bookmarks.filter((b) => isVocabObject(b.Object)).length;

  const filteredBookmarks = useMemo(() => {
    return bookmarks.filter((b) => {
      if (typeFilter === "all") return true;
      if (typeFilter === "vocabulary") return isVocabObject(b.Object);
      return b.Object?.toLowerCase() === typeFilter;
    });
  }, [bookmarks, typeFilter]);

  if (!isLoggedIn || bookmarks.length === 0) return null;

  const handleFilterChange = (nextFilter: "all" | "radical" | "kanji" | "vocabulary") => {
    setTypeFilter(nextFilter);
    setPracticeStartIndex(0);
  };

  return (
    <section id="home-my-box-deck" className="home-my-box-section">
      <div className="my-box-deck-container home-my-box-container">
        <div className="home-my-box-header">
          <div className="home-my-box-header-left">
            <button
              type="button"
              onClick={() => setIsBoxOpen(!isBoxOpen)}
              className="my-box-collapse-btn"
              aria-label={isBoxOpen ? "Collapse My Box" : "Expand My Box"}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  transform: isBoxOpen ? "rotate(90deg)" : "none",
                  transition: "transform 0.2s",
                }}
              >
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </button>
            <h2 className="home-my-box-title">
              My Study Box
              <span className="home-my-box-badge">{bookmarks.length}</span>
            </h2>
          </div>

          <div className="home-my-box-controls">
            {/* Type filter tabs */}
            <div className="home-my-box-type-tabs" role="tablist" aria-label="Filter Study Box">
              <button
                type="button"
                className={`type-tab-btn ${typeFilter === "all" ? "active" : ""}`}
                onClick={() => handleFilterChange("all")}
              >
                All
              </button>
              {radicalCount > 0 && (
                <button
                  type="button"
                  className={`type-tab-btn tab-radical ${typeFilter === "radical" ? "active" : ""}`}
                  onClick={() => handleFilterChange("radical")}
                >
                  Radicals
                </button>
              )}
              {kanjiCount > 0 && (
                <button
                  type="button"
                  className={`type-tab-btn tab-kanji ${typeFilter === "kanji" ? "active" : ""}`}
                  onClick={() => handleFilterChange("kanji")}
                >
                  Kanji
                </button>
              )}
              {vocabCount > 0 && (
                <button
                  type="button"
                  className={`type-tab-btn tab-vocab ${typeFilter === "vocabulary" ? "active" : ""}`}
                  onClick={() => handleFilterChange("vocabulary")}
                >
                  Vocabulary
                </button>
              )}
            </div>

            <div className="home-my-box-divider"></div>

            <ToggleSwitch
              checked={isPracticeMode}
              onChange={setIsPracticeMode}
              label="Practice"
              color="var(--color-pink-hot, #FE3365)"
            />
          </div>
        </div>

        {isBoxOpen && (
          isPracticeMode ? (
            <div key={`practice-${typeFilter}`} className="mode-transition-enter" style={{ marginTop: "20px" }}>
              <PracticeCarousel
                subjects={filteredBookmarks}
                initialIndex={practiceStartIndex}
              />
            </div>
          ) : (
            <div
              key="grid-mode"
              className="subjects-grid my-box-grid mode-transition-enter"
              style={{ justifyContent: "flex-start", marginTop: "20px", marginBottom: 0 }}
            >
              {filteredBookmarks.map((subject, index) => (
                <SubjectCard
                  key={subject.Id}
                  subject={subject}
                  onClick={() => {
                    setPracticeStartIndex(index);
                    setIsPracticeMode(true);
                  }}
                />
              ))}
            </div>
          )
        )}
      </div>
    </section>
  );
};

export const CorePillarsHub = () => {
  return (
    <section className="home-pillars-section" aria-label="Core Study Pillars">
      <div className="pillars-grid">
        {/* Pillar 1: Context Reading */}
        <div className="pillar-card pillar-reading">
          <h2 className="pillar-title">Sentence Reading</h2>
          <p className="pillar-desc">
            Read natural sentences and tap any word for instant kana and meaning.
          </p>
          <Link to="/reading-practice" className="pillar-main-btn btn-reading">
            <span>Start Reading</span>
            <span className="btn-arrow" aria-hidden="true">→</span>
          </Link>
        </div>

        {/* Pillar 2: Grammar & Conjugation */}
        <div className="pillar-card pillar-grammar">
          <h2 className="pillar-title">Verbs &amp; Grammar</h2>
          <p className="pillar-desc">
            Drill verb endings with instant feedback on every conjugation rule.
          </p>
          <Link to="/grammar/exercise/tenses" className="pillar-main-btn btn-grammar">
            <span>Practice Verb Drills</span>
            <span className="btn-arrow" aria-hidden="true">→</span>
          </Link>
        </div>

        {/* Pillar 3: Vocabulary & Kanji */}
        <div className="pillar-card pillar-kanji">
          <h2 className="pillar-title">Words &amp; Kanji</h2>
          <p className="pillar-desc">
            Browse 8,700+ kanji and words by stage, or build your own word list.
          </p>
          <Link to="/vocabulary" className="pillar-main-btn btn-kanji">
            <span>Browse Vocabulary</span>
            <span className="btn-arrow" aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
};

interface DemoSentenceItem {
  levelLabel: string;
  english: string;
  defaultWord: string;
  morphemes: { surface: string; meaning: string; reading: string; type: "vocab" | "particle" | "punct" }[];
}

const DEMO_SENTENCES: DemoSentenceItem[] = [
  {
    levelLabel: "Starter Example",
    english: "I read Japanese sentences every day.",
    defaultWord: "文章",
    morphemes: [
      { surface: "毎日", meaning: "Every day", reading: "まいにち", type: "vocab" },
      { surface: "日本語", meaning: "Japanese language", reading: "にほんご", type: "vocab" },
      { surface: "の", meaning: "possessive particle", reading: "の", type: "particle" },
      { surface: "文章", meaning: "Sentence / Text", reading: "ぶんしょう", type: "vocab" },
      { surface: "を", meaning: "object particle", reading: "を", type: "particle" },
      { surface: "読みます", meaning: "To read (polite)", reading: "よみます", type: "vocab" },
      { surface: "。", meaning: "", reading: "", type: "punct" },
    ],
  },
  {
    levelLabel: "Everyday Example",
    english: "I ate dinner with a friend yesterday.",
    defaultWord: "晩ご飯",
    morphemes: [
      { surface: "昨日", meaning: "Yesterday", reading: "きのう", type: "vocab" },
      { surface: "友達", meaning: "Friend", reading: "ともだち", type: "vocab" },
      { surface: "と", meaning: "with (particle)", reading: "と", type: "particle" },
      { surface: "晩ご飯", meaning: "Dinner / evening meal", reading: "ばんごはん", type: "vocab" },
      { surface: "を", meaning: "object particle", reading: "を", type: "particle" },
      { surface: "食べました", meaning: "Ate (polite past)", reading: "たべました", type: "vocab" },
      { surface: "。", meaning: "", reading: "", type: "punct" },
    ],
  },
  {
    levelLabel: "Elementary Example",
    english: "The morning train is a little delayed today.",
    defaultWord: "遅れて",
    morphemes: [
      { surface: "今朝", meaning: "This morning", reading: "けさ", type: "vocab" },
      { surface: "の", meaning: "possessive particle", reading: "の", type: "particle" },
      { surface: "電車", meaning: "Train", reading: "でんしゃ", type: "vocab" },
      { surface: "は", meaning: "topic marker", reading: "は", type: "particle" },
      { surface: "少し", meaning: "A little", reading: "すこし", type: "vocab" },
      { surface: "遅れて", meaning: "Being delayed (te-form)", reading: "おくれて", type: "vocab" },
      { surface: "います", meaning: "Continuing state", reading: "います", type: "vocab" },
      { surface: "。", meaning: "", reading: "", type: "punct" },
    ],
  },
];

export const LiveSentenceDemo = () => {
  const [exampleIndex, setExampleIndex] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);
  const [activeMorpheme, setActiveMorpheme] = useState<string | null>(DEMO_SENTENCES[0].defaultWord);

  const currentExample = DEMO_SENTENCES[exampleIndex];

  const handleCycleExample = () => {
    const nextIdx = (exampleIndex + 1) % DEMO_SENTENCES.length;
    setExampleIndex(nextIdx);
    setActiveMorpheme(DEMO_SENTENCES[nextIdx].defaultWord);
    setIsRevealed(false);
  };

  return (
    <section id="demo-sentence-section" className="home-demo-section" aria-label="Live Reading Demo">
      <div className="demo-card-header">
        <div className="demo-card-header-left">
          <span className="demo-card-badge">{currentExample.levelLabel}</span>
          <span className="demo-onboarding-hint">Tap any underlined word</span>
        </div>
        <button type="button" className="demo-cycle-btn" onClick={handleCycleExample}>
          Next example ↻
        </button>
      </div>
      <div className="demo-card-body">
        <p className="demo-sentence-ja">
          {currentExample.morphemes.map((m, idx) => {
            if (m.type === "punct") return <span key={idx}>{m.surface}</span>;
            if (m.type === "particle") return <span key={idx} className="demo-particle">{m.surface}</span>;
            return (
              <button
                key={idx}
                type="button"
                className={`demo-morpheme-btn ${activeMorpheme === m.surface ? "active" : ""}`}
                onClick={() => setActiveMorpheme(activeMorpheme === m.surface ? null : m.surface)}
                title={`Click to view: ${m.meaning}`}
              >
                {m.surface}
              </button>
            );
          })}
        </p>

        {activeMorpheme && (
          <div className="demo-morpheme-popup">
            {(() => {
              const item = currentExample.morphemes.find(m => m.surface === activeMorpheme);
              if (!item) return null;
              return (
                <>
                  <b className="popup-reading">{item.reading}</b>
                  <span className="popup-meaning">— {item.meaning}</span>
                </>
              );
            })()}
          </div>
        )}

        <div className="demo-reveal-row">
          <button
            type="button"
            className={`demo-reveal-btn ${isRevealed ? "revealed" : ""}`}
            onClick={() => setIsRevealed(!isRevealed)}
          >
            {isRevealed ? "✓ Hide Translation" : "Show Translation"}
          </button>
          {isRevealed && (
            <p className="demo-sentence-en">{currentExample.english}</p>
          )}
          <Link to="/reading-practice" className="demo-cta-link">
            Read 16,000+ sentences →
          </Link>
        </div>
      </div>
    </section>
  );
};

export const QuickLevelSelector = () => {
  const levelRanges = [
    { label: "Stages 1–10", desc: "Everyday basics", stage: "Starter", min: 1, max: 10, barColor: "#00C853", inkColor: "#008542" },
    { label: "Stages 11–20", desc: "Core daily Japanese", stage: "Elementary", min: 11, max: 20, barColor: "#FF6D00", inkColor: "#D34E00" },
    { label: "Stages 21–30", desc: "Stories & articles", stage: "Intermediate", min: 21, max: 30, barColor: "#2962FF", inkColor: "#004BFF" },
    { label: "Stages 31–60", desc: "Fluent reading", stage: "Advanced", min: 31, max: 60, barColor: "#8A3FFC", inkColor: "#5E17EB" },
  ];

  return (
    <section className="home-quick-levels" aria-label="Reading Difficulty Paths">
      <div className="home-section-header">
        <h2 className="home-section-title">Pick Your Reading Level</h2>
        <p className="home-section-subtitle">
          Jump straight into sentences matched to your current Japanese comfort
        </p>
      </div>
      <div className="quick-levels-grid">
        {levelRanges.map((r) => (
          <Link
            key={r.label}
            to={`/reading-practice?minLevel=${r.min}&maxLevel=${r.max}`}
            className="level-pill-card"
          >
            <span className="level-pill-accent" style={{ background: r.barColor }} />
            <div className="level-pill-info">
              <div className="level-pill-header">
                <b className="level-pill-label">{r.label}</b>
                <span className="level-pill-stage" style={{ color: r.inkColor }}>
                  {r.stage}
                </span>
              </div>
              <small className="level-pill-desc">{r.desc}</small>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export const FeatureShowcaseGrid = () => {
  const { isLoggedIn, bookmarks } = useBookmarks();

  const handleScrollToBox = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const deckEl = document.getElementById("home-my-box-deck");
    if (deckEl) {
      e.preventDefault();
      deckEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const hasSavedCards = isLoggedIn && bookmarks.length > 0;

  const features = [
    {
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
      ),
      title: "Verb Drills",
      description: "Type romaji answers and learn verb rules.",
      link: "/grammar/exercise/tenses",
      colorClass: "feat-grammar",
    },
    {
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
        </svg>
      ),
      title: "Personal Wordbook",
      description: "Save custom words from your study anytime.",
      link: "/vocabulary/new",
      colorClass: "feat-vocab",
    },
    {
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="8" height="8" rx="1.5" />
          <rect x="13" y="3" width="8" height="8" rx="1.5" />
          <rect x="3" y="13" width="8" height="8" rx="1.5" />
          <rect x="13" y="13" width="8" height="8" rx="1.5" />
        </svg>
      ),
      title: "Kanji Parts",
      description: "Break kanji down into visual blocks.",
      link: "/radicals",
      colorClass: "feat-reading",
    },
    {
      icon: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
        </svg>
      ),
      title: "Study Box",
      description: "Pin tricky words and review flashcards.",
      link: hasSavedCards ? "#home-my-box-deck" : "/kanji",
      colorClass: "feat-kanji",
      isAnchor: hasSavedCards,
    },
  ];

  return (
    <section className="home-feature-showcase" aria-label="Key Features">
      <div className="home-section-header">
        <h2 className="home-section-title">Built for Everyday Practice</h2>
      </div>
      <div className="feature-cards-grid">
        {features.map((f) => {
          const content = (
            <>
              <div className="feature-card-top">
                <div className="feature-card-icon-wrap">{f.icon}</div>
                <span className="feature-card-chevron" aria-hidden="true">›</span>
              </div>
              <h3 className="feature-card-title">{f.title}</h3>
              <p className="feature-card-desc">{f.description}</p>
            </>
          );

          return f.isAnchor ? (
            <a
              key={f.title}
              href={f.link}
              onClick={handleScrollToBox}
              className={`feature-card ${f.colorClass}`}
            >
              {content}
            </a>
          ) : (
            <Link key={f.title} to={f.link} className={`feature-card ${f.colorClass}`}>
              {content}
            </Link>
          );
        })}
      </div>
    </section>
  );
};

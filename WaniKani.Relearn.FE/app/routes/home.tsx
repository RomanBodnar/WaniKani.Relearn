import type { Route } from "./+types/home";
import "./home.css";
import {
  ReadingHeroHeader,
  HomeUserDashboard,
  HomeMyBoxDeck,
  CorePillarsHub,
  LiveSentenceDemo,
  QuickLevelSelector,
  FeatureShowcaseGrid,
  HomeDivider
} from "../components/home/HomeSections";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "bonpom | Japanese Reading, Grammar & Vocabulary Practice" },
    { name: "description", content: "Practice real Japanese sentences with tap-to-reveal furigana and meanings, drill verb conjugations with instant rule feedback, and build your own vocabulary decks." },
  ];
}

export default function Home() {
  return (
    <div className="home-page">
      <ReadingHeroHeader />
      <HomeUserDashboard />
      <HomeMyBoxDeck />
      <CorePillarsHub />
      <HomeDivider />
      <LiveSentenceDemo />
      <QuickLevelSelector />
      <FeatureShowcaseGrid />
    </div>
  );
}

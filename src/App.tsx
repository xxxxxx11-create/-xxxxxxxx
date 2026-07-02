import { useEffect, useState } from "react";
import { initSmoothScroll, startScroll, stopScroll, ScrollTrigger } from "@/lib/smooth";
import { useRoute } from "@/lib/router";
import Preloader from "@/components/Preloader";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Home from "@/pages/Home";
import PracticePage from "@/pages/PracticePage";
import LibraryPage from "@/pages/LibraryPage";
import MotionPage from "@/pages/MotionPage";
import MotivatePage from "@/pages/MotivatePage";
import AuthPage from "@/pages/AuthPage";
import LeaderboardPage from "@/pages/LeaderboardPage";

export default function App() {
  const page = useRoute();
  const [entered, setEntered] = useState(false);
  const [showPreloader, setShowPreloader] = useState(true);

  // Smooth-scroll + ScrollTrigger wiring (once)
  useEffect(() => {
    initSmoothScroll();
    stopScroll();

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 600);
    return () => {
      window.removeEventListener("load", onLoad);
      window.clearTimeout(t);
    };
  }, []);

  // Refresh scroll positions when the routed page changes
  useEffect(() => {
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => window.clearTimeout(t);
  }, [page]);

  const handleIntroComplete = () => {
    startScroll();
    setEntered(true);
    setShowPreloader(false);
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };

  // Safety: never let the page stay locked if the intro is interrupted.
  useEffect(() => {
    if (entered) return;
    const id = window.setTimeout(() => {
      if (!entered) handleIntroComplete();
    }, 7000);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entered]);

  return (
    <>
      {showPreloader && <Preloader onComplete={handleIntroComplete} />}

      <Nav entered={entered} />

      <main>
        {page === "" && <Home entered={entered} />}
        {page === "practice" && <PracticePage />}
        {page === "library" && <LibraryPage />}
        {page === "motion" && <MotionPage />}
        {page === "motivate" && <MotivatePage />}
        {page === "auth" && <AuthPage />}
        {page === "leaderboard" && <LeaderboardPage />}
      </main>

      <Footer />
    </>
  );
}

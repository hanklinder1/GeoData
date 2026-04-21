"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import Confetti from "react-confetti";
import type { Country, GameState, Guess } from "@/app/lib/gameLogic";
import {
  getMysteryCountry,
  calcEconDistance,
  loadGameState,
  saveGameState,
  freshGameState,
} from "@/app/lib/gameLogic";
import CluePanel from "@/app/components/CluePanel";

// Dynamic import for globe (WebGL / no SSR)
const Globe = dynamic(() => import("@/app/components/Globe"), { ssr: false });

const MAX_GUESSES = 6;

export default function Home() {
  const [mystery, setMystery] = useState<Country | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });
  const [showConfetti, setShowConfetti] = useState(false);

  // Window size for confetti
  useEffect(() => {
    function update() {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    }
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // Bootstrap game
  useEffect(() => {
    const m = getMysteryCountry();
    setMystery(m);

    const saved = loadGameState();
    if (saved) {
      setGameState(saved);
      if (saved.won) setShowConfetti(true);
    } else {
      setGameState(freshGameState());
    }
  }, []);

  function handleGuess(guessed: Country) {
    if (!mystery || !gameState) return;
    if (gameState.won || gameState.lost) return;

    const dist = calcEconDistance(guessed.gdpPerCapita, mystery.gdpPerCapita);
    const newGuess: Guess = { country: guessed, econDistance: dist };
    const updatedGuesses = [...gameState.guesses, newGuess];
    const won = guessed.name === mystery.name;
    const lost = !won && updatedGuesses.length >= MAX_GUESSES;

    const updated: GameState = {
      ...gameState,
      guesses: updatedGuesses,
      won,
      lost,
    };
    setGameState(updated);
    saveGameState(updated);

    if (won) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 6000);
    }
  }

  if (!mystery || !gameState) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#080c14]">
        <div className="w-8 h-8 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const wrongGuesses = gameState.guesses
    .filter((g) => g.country.name !== mystery.name)
    .map((g) => g.country);
  const correctCountry = gameState.won ? mystery : null;

  return (
    <main className="flex flex-col h-[100dvh] overflow-hidden bg-[#080c14]">
      {showConfetti && (
        <Confetti
          width={windowSize.width}
          height={windowSize.height}
          recycle={false}
          numberOfPieces={350}
          gravity={0.25}
        />
      )}

      {/* Globe — top half */}
      <div className="relative flex-shrink-0" style={{ height: "45dvh" }}>
        {/* Guess counter badge */}
        <div className="absolute top-3 right-3 z-10 bg-black/60 backdrop-blur-sm text-white text-xs font-bold px-3 py-1.5 rounded-full border border-white/10">
          {gameState.guesses.length} / {MAX_GUESSES}
        </div>
        <Globe wrongGuesses={wrongGuesses} correctCountry={correctCountry} />
      </div>

      {/* Divider */}
      <div className="h-px bg-white/10 flex-shrink-0" />

      {/* Game panel — bottom half */}
      <div
        className="flex-1 bg-white rounded-t-3xl overflow-hidden flex flex-col"
        style={{ minHeight: 0 }}
      >
        <CluePanel
          mystery={mystery}
          guesses={gameState.guesses}
          won={gameState.won}
          lost={gameState.lost}
          onGuess={handleGuess}
        />
      </div>
    </main>
  );
}

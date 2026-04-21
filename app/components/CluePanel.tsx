"use client";

import { useState } from "react";
import type { Country, Guess, ClueKey, EconDistance } from "@/app/lib/gameLogic";
import {
  CLUE_ORDER,
  CLUE_LABELS,
  formatClueValue,
  getMysteryCountry,
  buildShareText,
} from "@/app/lib/gameLogic";
import GuessInput from "./GuessInput";
import countries from "@/app/data/countries.json";

interface CluePanelProps {
  mystery: Country;
  guesses: Guess[];
  won: boolean;
  lost: boolean;
  onGuess: (country: Country) => void;
}

function econChipStyle(dist: EconDistance) {
  if (dist === "very close")
    return "bg-amber-100 text-amber-800 border-amber-300";
  if (dist === "somewhat similar")
    return "bg-orange-100 text-orange-800 border-orange-300";
  return "bg-blue-100 text-blue-700 border-blue-300";
}

function econChipLabel(dist: EconDistance) {
  if (dist === "very close") return "🔥 Very close economically";
  if (dist === "somewhat similar") return "🌡 Somewhat similar economically";
  return "🧊 Far off economically";
}

export default function CluePanel({
  mystery,
  guesses,
  won,
  lost,
  onGuess,
}: CluePanelProps) {
  const [copied, setCopied] = useState(false);

  // Number of clues to show = number of wrong guesses (first clue shown before any guess)
  const cluesRevealed = Math.min(guesses.length + 1, CLUE_ORDER.length);
  const currentClueIndex = Math.min(guesses.length, CLUE_ORDER.length - 1);
  const currentClueKey: ClueKey = CLUE_ORDER[currentClueIndex];

  const usedNames = guesses.map((g) => g.country.name);
  const maxGuesses = 6;

  function handleShare() {
    const text = buildShareText(guesses, won);
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  // All clues revealed (win or lose state) — show full list
  const showAllClues = won || lost;

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-4 pb-2">
        <h1 className="text-xl font-bold text-gray-900 tracking-tight">
          GeoData
        </h1>
        <span className="text-sm font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
          {guesses.length} / {maxGuesses}
        </span>
      </div>

      {/* Clue display */}
      <div className="px-5 py-3 flex-shrink-0">
        {showAllClues ? (
          <div className="space-y-2">
            {CLUE_ORDER.map((key, i) => (
              <div key={key} className="bg-gray-50 rounded-xl px-4 py-3">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-0.5">
                  {CLUE_LABELS[key]}
                </p>
                <p className="text-sm font-medium text-gray-800">
                  {formatClueValue(key, mystery)}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-indigo-50 rounded-2xl px-5 py-4">
            <p className="text-xs font-semibold text-indigo-400 uppercase tracking-widest mb-1">
              {CLUE_LABELS[currentClueKey]} · clue {currentClueIndex + 1} of {maxGuesses}
            </p>
            <p className="text-2xl font-bold text-gray-900 leading-snug">
              {formatClueValue(currentClueKey, mystery)}
            </p>
          </div>
        )}
      </div>

      {/* Guess history */}
      {guesses.length > 0 && (
        <div className="px-5 pb-2 space-y-2 flex-shrink-0">
          {[...guesses].reverse().map((g, i) => (
            <div
              key={i}
              className="animate-fade-in"
            >
              {/* Econ chip (only on wrong guesses) */}
              {g.country.name !== mystery.name && (
                <div className="flex gap-2 mb-1.5">
                  <span
                    className={`inline-flex items-center text-xs font-semibold px-3 py-1 rounded-full border ${econChipStyle(g.econDistance)}`}
                  >
                    {econChipLabel(g.econDistance)}
                  </span>
                </div>
              )}
              {/* Pill */}
              <div className="flex items-center gap-2">
                <span className="text-sm px-3 py-1.5 rounded-full bg-red-50 text-red-700 font-medium border border-red-200">
                  {g.country.name} ❌
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* End state */}
      {(won || lost) && (
        <div
          className={`mx-5 mb-3 p-4 rounded-2xl text-center flex-shrink-0 ${
            won ? "bg-green-50 border border-green-200" : "bg-red-50 border border-red-200"
          }`}
        >
          {won ? (
            <>
              <p className="text-2xl font-black text-green-700">
                {guesses.length === 1 ? "Incredible! 🎉" : "Nice work! 🎉"}
              </p>
              <p className="text-sm text-green-600 mt-1">
                Got it in {guesses.length} guess{guesses.length !== 1 ? "es" : ""}
              </p>
            </>
          ) : (
            <>
              <p className="text-lg font-bold text-red-700">The answer was…</p>
              <p className="text-2xl font-black text-red-900 mt-1">
                {mystery.name}
              </p>
              <p className="text-xs text-gray-500 mt-1">Come back tomorrow!</p>
            </>
          )}
          <button
            onClick={handleShare}
            className="mt-3 w-full py-2.5 bg-gray-900 text-white rounded-xl font-semibold text-sm hover:bg-gray-700 active:scale-95 transition-all"
          >
            {copied ? "Copied! ✓" : "Share result"}
          </button>
        </div>
      )}

      {/* Input — pinned to bottom */}
      {!won && !lost && (
        <div className="px-5 pb-5 pt-2 mt-auto flex-shrink-0">
          <GuessInput
            onSubmit={onGuess}
            disabled={won || lost}
            usedNames={usedNames}
          />
        </div>
      )}
    </div>
  );
}

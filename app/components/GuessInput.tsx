"use client";

import { useState, useRef, useEffect } from "react";
import type { Country } from "@/app/lib/gameLogic";
import countries from "@/app/data/countries.json";

interface GuessInputProps {
  onSubmit: (country: Country) => void;
  disabled: boolean;
  usedNames: string[];
}

export default function GuessInput({ onSubmit, disabled, usedNames }: GuessInputProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = query.trim()
    ? (countries as Country[]).filter(
        (c) =>
          c.name.toLowerCase().includes(query.toLowerCase()) &&
          !usedNames.includes(c.name)
      )
    : [];

  useEffect(() => {
    setHighlighted(0);
  }, [query]);

  function select(country: Country) {
    setQuery("");
    setOpen(false);
    onSubmit(country);
  }

  function handleKey(e: React.KeyboardEvent) {
    if (!open || filtered.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlighted((h) => Math.min(h + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlighted((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filtered[highlighted]) select(filtered[highlighted]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  function handleSubmitButton() {
    if (filtered[highlighted]) select(filtered[highlighted]);
    else if (filtered.length === 1) select(filtered[0]);
  }

  return (
    <div className="relative w-full">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            ref={inputRef}
            type="text"
            value={query}
            disabled={disabled}
            placeholder="Type a country…"
            className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-indigo-400 focus:outline-none text-gray-800 text-base bg-white disabled:opacity-50 disabled:cursor-not-allowed"
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
            onKeyDown={handleKey}
            autoComplete="off"
          />
          {open && filtered.length > 0 && (
            <ul className="absolute bottom-full left-0 right-0 mb-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-52 overflow-y-auto z-50">
              {filtered.map((c, i) => (
                <li
                  key={c.name}
                  onMouseDown={() => select(c)}
                  className={`px-4 py-2.5 cursor-pointer text-sm text-gray-800 transition-colors ${
                    i === highlighted ? "bg-indigo-50 text-indigo-700 font-medium" : "hover:bg-gray-50"
                  }`}
                >
                  {c.name}
                </li>
              ))}
            </ul>
          )}
        </div>
        <button
          onClick={handleSubmitButton}
          disabled={disabled || filtered.length === 0}
          className="px-5 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100 whitespace-nowrap"
        >
          Guess
        </button>
      </div>
    </div>
  );
}

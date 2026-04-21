"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { Country } from "@/app/lib/gameLogic";

// Dynamically import so WebGL only runs on client
const GlobeGL = dynamic(() => import("react-globe.gl"), { ssr: false });

interface GlobeProps {
  wrongGuesses: Country[];
  correctCountry: Country | null; // non-null when game is won
}

interface Marker {
  lat: number;
  lng: number;
  label: string;
  correct: boolean;
}

export default function Globe({ wrongGuesses, correctCountry }: GlobeProps) {
  const globeRef = useRef<any>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  // Responsive sizing
  useEffect(() => {
    function updateSize() {
      if (containerRef.current) {
        setSize({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        });
      }
    }
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // Slow idle rotation
  useEffect(() => {
    if (!globeRef.current) return;
    const controls = globeRef.current.controls?.();
    if (controls) {
      controls.autoRotate = !correctCountry;
      controls.autoRotateSpeed = 0.4;
    }
  }, [correctCountry, size]);

  // Zoom to correct country on win
  useEffect(() => {
    if (!correctCountry || !globeRef.current) return;
    setTimeout(() => {
      globeRef.current.pointOfView(
        { lat: correctCountry.lat, lng: correctCountry.lng, altitude: 1.2 },
        1500
      );
    }, 300);
  }, [correctCountry]);

  const markers: Marker[] = [
    ...wrongGuesses.map((c) => ({
      lat: c.lat,
      lng: c.lng,
      label: c.name,
      correct: false,
    })),
    ...(correctCountry
      ? [
          {
            lat: correctCountry.lat,
            lng: correctCountry.lng,
            label: correctCountry.name,
            correct: true,
          },
        ]
      : []),
  ];

  return (
    <div ref={containerRef} className="w-full h-full relative bg-[#080c14]">
      {size.width > 0 && (
        <GlobeGL
          ref={globeRef}
          width={size.width}
          height={size.height}
          globeImageUrl="//unpkg.com/three-globe/example/img/earth-night.jpg"
          backgroundColor="rgba(8,12,20,1)"
          atmosphereColor="#1e3a5f"
          atmosphereAltitude={0.15}
          pointsData={markers}
          pointLat={(d: any) => d.lat}
          pointLng={(d: any) => d.lng}
          pointLabel={(d: any) => d.label}
          pointRadius={(d: any) => (d.correct ? 1.2 : 0.9)}
          pointColor={(d: any) => (d.correct ? "#22c55e" : "#ef4444")}
          pointAltitude={0.01}
          pointsMerge={false}
        />
      )}
    </div>
  );
}

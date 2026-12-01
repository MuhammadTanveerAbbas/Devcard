"use client";

import dynamic from "next/dynamic";
import { useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { useIsMobile } from "@/hooks/use-mobile";
import "./pixel-blast.css";

/**
 * Static fallback: soft radial vignette only, no dot grid, so there is no
 * visible swap when the canvas loads. Used for reduced-motion and WebGL
 * failures.
 */
function StaticField() {
  return <div aria-hidden="true" className="pixel-blast-static" />;
}

/**
 * While the canvas module is downloading we render nothing visible so the
 * background is the plain page colour. This prevents the dot-grid flicker
 * that happened when the static field was shown first and then replaced.
 */
const PixelBlast = dynamic(() => import("./pixel-blast"), {
  ssr: false,
  loading: () => null,
});

const subscribeToNothing = () => () => {};

function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function getReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function PixelBlastBackground() {
  const { resolvedTheme } = useTheme();
  const [failed, setFailed] = useState(false);
  const isMobile = useIsMobile();

  const mounted = useSyncExternalStore(subscribeToNothing, () => true, () => false);
  const reduced = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => false);

  // Hide the decorative field on small screens: it saves GPU/battery on
  // phones, and the page body colour underneath already matches the backdrop
  // exactly, so no seam shows when the field is gone. Hooks above always run;
  // only the JSX below is conditional.
  if (isMobile) return null;

  const isDark = mounted && resolvedTheme === "dark";
  const showCanvas = mounted && !reduced && !failed;

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-background dark:bg-[#050607]">
      {showCanvas ? (
        <PixelBlast
          variant="circle"
          pixelSize={isDark ? 3 : 4}
          color={isDark ? "#6E767E" : "#4B5563"}
          patternScale={2.6}
          patternDensity={2.0}
          pixelSizeJitter={0.35}
          enableRipples
          rippleSpeed={0.3}
          rippleThickness={0.12}
          rippleIntensityScale={1.2}
          liquid
          liquidStrength={0.08}
          liquidRadius={1}
          liquidWobbleSpeed={4}
          speed={0.35}
          edgeFade={0.25}
          transparent
          onError={() => setFailed(true)}
        />
      ) : (
        <StaticField />
      )}
    </div>
  );
}

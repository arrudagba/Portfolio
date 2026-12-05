"use client";

import { useEffect, useRef } from "react";

/**
 * The hero's small "scroll down" loop. It uses lottie-web's light build (SVG
 * renderer only, no expression engine), about half the size of the full player
 * that lottie-react pulls in; this animation uses no expressions, so it renders
 * identically. Both the player and the JSON are fetched only when this mounts.
 */
export default function ScrollDownAnimation() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    let destroy: (() => void) | undefined;

    Promise.all([
      import("lottie-web/build/player/lottie_light"),
      import("../../../public/scrolldown.json"),
    ]).then(([lottieModule, data]) => {
      if (cancelled || !containerRef.current) return;
      const animation = lottieModule.default.loadAnimation({
        container: containerRef.current,
        renderer: "svg",
        loop: true,
        autoplay: true,
        animationData: data.default,
      });
      destroy = () => animation.destroy();
    });

    return () => {
      cancelled = true;
      destroy?.();
    };
  }, []);

  return <div ref={containerRef} className="w-full h-full" aria-hidden="true" />;
}

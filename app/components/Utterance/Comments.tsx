'use client';

import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';

export default function UtterancesComments() {
  const ref = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  // Comments sit at the very end of long posts. The third-party script (and the
  // GitHub iframe it opens) is only loaded once the reader gets near them.
  const [nearViewport, setNearViewport] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || nearViewport) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: '600px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [nearViewport]);

  useEffect(() => {
    const container = ref.current;
    if (!container || !nearViewport) return;

    container.innerHTML = "";

    const script = document.createElement("script");
    script.src = "https://utteranc.es/client.js";
    script.setAttribute("repo", "arrudagba/Portfolio");
    script.setAttribute("issue-term", "pathname");
    script.setAttribute("label", "comments");
    script.setAttribute("crossorigin", "anonymous");
    script.setAttribute("async", "true");
    script.setAttribute("theme", theme === 'dark' ? "github-dark" : "github-light");

    // Deferred a tick so a mount/unmount/mount cycle (Strict Mode) never starts
    // a script that gets detached before it runs.
    const timeoutId = setTimeout(() => container.appendChild(script), 100);

    return () => {
      clearTimeout(timeoutId);
      container.innerHTML = "";
    };
  }, [theme, nearViewport]);

  // min-height keeps the page from jumping when the iframe arrives.
  return <div ref={ref} id="utterances-container" className="w-full min-h-[200px]" />;
}

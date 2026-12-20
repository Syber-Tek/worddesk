import React, { useEffect, useRef, useState } from "react";
import PresentationOutputWindow from "./PresentationOutputWindow";

// The real output component rendered at a fixed 1280x720 stage and scaled to
// fit the page, so the preview is 16:9 whatever the window size and cannot
// drift from what the projector draws.
const STAGE_WIDTH = 1280;
const STAGE_HEIGHT = 720;

export default function LivePreview({ payload, themeMode }) {
  const boxRef = useRef(null);
  const [scale, setScale] = useState(0.5);
  const isLight = themeMode === "light";

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const update = () => setScale(el.clientWidth / STAGE_WIDTH);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div>
        <h2
          className={`text-sm font-bold ${isLight ? "text-[#111827]" : "text-text-primary"}`}
        >
          Live Output Preview
        </h2>
        <p
          className={`text-xs mt-1 ${isLight ? "text-[#6B7280]" : "text-text-secondary"}`}
        >
          Exactly what the projector is showing, scaled to fit. Present a slide
          and it appears here.
        </p>
      </div>

      <div
        ref={boxRef}
        className="relative w-full aspect-video rounded-xl overflow-hidden border border-border bg-black shadow-lg"
      >
        <div
          className="absolute left-0 top-0 origin-top-left"
          style={{
            width: STAGE_WIDTH,
            height: STAGE_HEIGHT,
            transform: `scale(${scale})`,
          }}
        >
          <PresentationOutputWindow previewData={payload || {}} />
        </div>
      </div>
    </div>
  );
}

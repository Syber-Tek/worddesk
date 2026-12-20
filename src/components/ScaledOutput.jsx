import React, { useEffect, useRef, useState } from "react";
import PresentationOutputWindow from "./PresentationOutputWindow";

// The real output component rendered at a fixed 1280x720 stage and scaled to
// fit its box. Used for compact previews (the live rail) so what you see is the
// projector's own renderer, not a second approximation of it.
const STAGE_WIDTH = 1280;
const STAGE_HEIGHT = 720;
const EMPTY = {};

// Memoised so the full output tree only re-renders when the slide payload
// actually changes, not on every keystroke elsewhere in the control window.
const OutputView = React.memo(function OutputView({ data }) {
  return <PresentationOutputWindow previewData={data} />;
});

export default function ScaledOutput({ payload, className = "" }) {
  const boxRef = useRef(null);
  const [scale, setScale] = useState(0.2);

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
    <div ref={boxRef} className={`relative overflow-hidden ${className}`}>
      <div
        className="absolute left-0 top-0 origin-top-left"
        style={{
          width: STAGE_WIDTH,
          height: STAGE_HEIGHT,
          transform: `scale(${scale})`,
        }}
      >
        <OutputView data={payload || EMPTY} />
      </div>
    </div>
  );
}
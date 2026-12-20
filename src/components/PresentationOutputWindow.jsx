import React, { useEffect, useState } from "react";
import { resolveBackground, resolveVideo } from "./outputBackgrounds";
import MediaSlide from "./MediaSlide";
import { getFontScaleMultiplier } from "../lib/fontScale.js";
import { formatCountdown } from "../lib/countdown.js";
import { parseChordLine, stripChords, transposeLyrics } from "../lib/chords.js";
import RichText from "./RichText";

// Which window am I, and am I allowed to make noise? Set by the main process when
// the window is created: the stage display is always silent, and exactly one
// projector window is the audio owner.
const params = new URLSearchParams(window.location.search);
const WINDOW_ROLE = params.get("window") || "control";
const IS_AUDIO_OWNER = params.get("audio") === "1";

// Pre-service countdown. It ticks locally from the end time the control window
// sent, so the projector never depends on a per-second IPC stream.
function CountdownOutput({ endsAt, showClock, serviceStart, screenClass = "h-screen w-screen" }) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, []);

  const { label, finalSeconds } = formatCountdown(endsAt, now);
  const clock = new Date(now).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className={`${screenClass} bg-bg text-text-primary flex flex-col items-center justify-center select-none font-sans gap-6`}>
      {finalSeconds ? (
        <div className="text-[38vh] font-black leading-none text-accent tabular-nums">
          {finalSeconds}
        </div>
      ) : (
        <div className="text-[26vh] font-black leading-none text-accent tabular-nums font-mono">
          {label}
        </div>
      )}
      <div className="text-sm font-semibold tracking-widest uppercase text-muted">
        Service starts soon
      </div>
      {showClock && serviceStart ? (
        <div className="flex items-center gap-3 text-sm font-mono text-text-secondary">
          <span>Now {clock}</span>
          <span className="opacity-50">·</span>
          <span>Service at {serviceStart}</span>
        </div>
      ) : null}
    </div>
  );
}

// Countdown ring for auto-advance. It restarts whenever the slide changes, so
// it only needs the interval and a per-slide key, not a synchronized end time.
function AutoAdvanceRing({ seconds, resetKey }) {
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => {
    setRemaining(seconds);
    const startedAt = Date.now();
    const id = setInterval(() => {
      setRemaining(Math.max(0, seconds - (Date.now() - startedAt) / 1000));
    }, 250);
    return () => clearInterval(id);
  }, [seconds, resetKey]);

  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const fraction = seconds > 0 ? remaining / seconds : 0;

  return (
    <div className="relative w-16 h-16">
      <svg viewBox="0 0 64 64" className="w-16 h-16 -rotate-90 text-accent">
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          className="opacity-20"
        />
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - fraction)}
          strokeLinecap="round"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-accent tabular-nums">
        {Math.ceil(remaining)}
      </span>
    </div>
  );
}

// Announcement templates. An announcement has no verse/hymn structure, so it
// gets its own deliberate layouts instead of the scripture renderer.
function AnnouncementOutput({ title, content, template, marginClass, overlay, screenClass = "h-screen w-screen" }) {
  const templates = {
    speaker: { label: "Guest Speaker" },
    offering: { label: "Offering" },
    notices: { label: "Notices" },
  };
  const { label } = templates[template] || { label: "Announcement" };
  const lines = String(content || "")
    .split(/\r?\n/)
    .filter((line) => line.trim());

  return (
    <div
      className={`wd-slide-in ${screenClass} bg-bg text-text-primary flex flex-col justify-center ${marginClass} select-none font-sans overflow-hidden`}
    >
      {overlay}
      <div className="max-w-5xl mx-auto w-full border-l-8 border-accent pl-10">
        <div className="text-accent text-xs font-bold uppercase tracking-[0.3em]">
          {label}
        </div>

        {template === "speaker" ? (
          <>
            <h2 className="text-6xl font-black mt-4 leading-tight">
              {title || "Speaker"}
            </h2>
            <p className="text-2xl text-text-secondary mt-3 whitespace-pre-line">
              {content}
            </p>
          </>
        ) : template === "offering" ? (
          <>
            <h2 className="text-5xl font-black mt-4">
              {title || "Offering"}
            </h2>
            <p className="text-2xl text-text-secondary mt-3 whitespace-pre-line">
              {content}
            </p>
            <div className="text-accent text-lg font-mono mt-6">
              Thank you for giving
            </div>
          </>
        ) : (
          <>
            <h2 className="text-5xl font-black mt-4">{title || "Notices"}</h2>
            <ul className="mt-4 space-y-2 text-2xl text-text-secondary">
              {lines.map((line, i) => (
                <li key={i} className="flex gap-3">
                  <span className="text-accent">•</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

// Lyrics with a chord layer above the words. Each chord is a column over the
// text that follows it, so the line keeps its shape at any font scale.
function ChordLines({ lines, className, style }) {
  return (
    <div className={className} style={style}>
      {lines.map((line, index) => {
        const segments = parseChordLine(line);
        const hasChords = segments.some((segment) => segment.chord);
        if (!hasChords) {
          return (
            <div key={index} className="whitespace-pre-wrap">
              {stripChords(line) || "\u00A0"}
            </div>
          );
        }
        return (
          <div key={index} className="flex flex-wrap items-end justify-center">
            {segments.map((segment, i) => (
              <span key={i} className="inline-flex flex-col items-start">
                <span
                  className="font-bold leading-none text-accent"
                  style={{ fontSize: "0.55em" }}
                >
                  {segment.chord || "\u00A0"}
                </span>
                <span className="whitespace-pre-wrap">{segment.text}</span>
              </span>
            ))}
          </div>
        );
      })}
    </div>
  );
}

// Wall clock for the overlay, ticking once a second.
function OverlayClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="text-accent font-mono font-bold text-lg px-2 py-1 rounded bg-black/40">
      {now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
    </span>
  );
}

export default function PresentationOutputWindow({ previewData = null }) {
  const [liveSlideData, setLiveSlideData] = useState({});
  // The Preview tab renders this same component with the payload the control
  // window last broadcast, so the preview cannot drift from the real output.
  const slideData = previewData || liveSlideData;
  // In preview the component is scaled inside the app window, so it fills its
  // box instead of the whole screen.
  const screenClass = previewData ? "h-full w-full" : "h-screen w-screen";
  // A media slide stores only a filename. The main process turns it into a
  // file:// URL and reports whether the file is still there, so a moved or
  // deleted file produces a clear message instead of a black screen.
  const [media, setMedia] = useState({ url: null, exists: false });

  useEffect(() => {
    const name = slideData.mediaName;
    if (!name || !window.api || !window.api.resolveMediaUrls) {
      setMedia({ url: null, exists: false });
      return;
    }
    let cancelled = false;
    window.api.resolveMediaUrls([name]).then((map) => {
      if (cancelled) return;
      setMedia(map?.[name] || { url: null, exists: false });
    });
    return () => {
      cancelled = true;
    };
  }, [slideData.mediaName]);

  useEffect(() => {
    if (previewData) return;
    if (window.api && window.api.onPresentationUpdate) {
      const unsubscribe = window.api.onPresentationUpdate((data) => {
        setLiveSlideData((prev) => ({ ...prev, ...data }));
      });
      return unsubscribe;
    }
  }, [previewData]);

  // Arrow keys / space on the projector window move through the verse deck.
  useEffect(() => {
    if (previewData) return;
    const onKey = (e) => {
      if (!window.api || !window.api.sendDeckNav) return;
      if (
        ["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(e.key)
      ) {
        e.preventDefault();
        window.api.sendDeckNav("next");
      } else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) {
        e.preventDefault();
        window.api.sendDeckNav("prev");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [previewData]);

  // Persistent watermark. `fixed` so it sits in the same corner whatever the
  // slide layout underneath is. Blackout deliberately hides it.
  const overlayPositionClass =
    {
      "top-left": "top-6 left-6",
      "top-right": "top-6 right-6",
      "bottom-left": "bottom-6 left-6",
      "bottom-right": "bottom-6 right-6",
    }[slideData.overlayPosition] || "top-6 right-6";
  const overlaySizeClass =
    { small: "h-10", medium: "h-16", large: "h-24" }[slideData.overlaySize] ||
    "h-16";
  const overlayAlign = overlayPositionClass.includes("left")
    ? "items-start"
    : "items-end";
  const overlayNode =
    slideData.overlayImage || slideData.overlayText || slideData.overlayClock ? (
      <div
        className={`pointer-events-none fixed z-50 flex flex-col gap-1 drop-shadow-lg ${overlayAlign} ${overlayPositionClass}`}
      >
        {slideData.overlayImage && (
          <img
            src={slideData.overlayImage}
            alt=""
            className={`object-contain ${overlaySizeClass}`}
          />
        )}
        {slideData.overlayText && (
          <span className="text-accent font-bold text-lg px-2 py-1 rounded bg-black/40">
            {slideData.overlayText}
          </span>
        )}
        {slideData.overlayClock && <OverlayClock />}
      </div>
    ) : null;

  // Explicit Black Screen Override Mode
  if (slideData.isBlack) {
    return (
      <div className={`${screenClass} bg-black flex items-center justify-center select-none`} />
    );
  }

  // Pre-service countdown overrides whatever is on air (or standby), until the
  // operator stops it. Blackout still wins over it.
  if (slideData.countdownActive) {
    return (
      <CountdownOutput
        endsAt={slideData.countdownEndsAt}
        showClock={slideData.countdownShowClock}
        serviceStart={slideData.countdownServiceStart}
        screenClass={screenClass}
      />
    );
  }

  // Standby Display Mode (When not live on air)
  if (!slideData.isLive) {
    return (
      <div className={`${screenClass} bg-bg text-text-primary flex flex-col items-center justify-center select-none font-sans p-8 border-4 border-border`}>
        {overlayNode}
        <div className="flex flex-col items-center gap-3 opacity-70">
          <h2 className="text-xl font-bold tracking-widest text-text-primary uppercase">
            WordDesk
          </h2>
          <div className="px-3 py-1 rounded bg-raised border border-border text-[11px] font-semibold text-accent flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            PROJECTOR DISPLAY READY — STANDBY MODE
          </div>
          <p className="text-xs text-muted max-w-md text-center mt-1 leading-relaxed">
            Click <span className="text-accent font-bold">"Present"</span> or
            toggle{" "}
            <span className="text-live font-bold">"LIVE ON-AIR"</span> in
            the main control window to project scriptures and hymns.
          </p>
        </div>
      </div>
    );
  }

  // A media slide IS the slide: the picked file or online stream fills the screen, and the
  // app-wide output theme (dark/light/image/video) does not apply to it.
  const effectiveMediaUrl = slideData.mediaUrl || media.url;
  const isYouTube =
    slideData.mediaType === "youtube" ||
    slideData.type === "YouTube Video" ||
    !!slideData.youtubeId;

  if (slideData.mediaName || slideData.mediaUrl || isYouTube) {
    if (!effectiveMediaUrl && !slideData.youtubeId) {
      return (
        <div className={`${screenClass} bg-black flex flex-col items-center justify-center gap-3 text-white select-none font-sans p-8`}>
          <div className="text-xl font-bold tracking-widest uppercase text-red-400">
            Media Not Available
          </div>
          <p className="text-sm text-white/70 text-center max-w-lg leading-relaxed">
            {slideData.title || slideData.mediaName || "No URL provided"}
          </p>
          <p className="text-xs text-white/50 text-center max-w-lg leading-relaxed">
            The media item could not be loaded. Check the file or internet link in your Service Plan.
          </p>
        </div>
      );
    }

    return (
      <div className={`${screenClass} bg-black relative overflow-hidden select-none`}>
        {overlayNode}
        <MediaSlide
          type={isYouTube ? "youtube" : slideData.mediaType || (slideData.type === "Online Image" ? "image" : undefined)}
          url={effectiveMediaUrl || (slideData.youtubeId ? `https://www.youtube.com/watch?v=${slideData.youtubeId}` : "")}
          youtubeId={slideData.youtubeId}
          fit={slideData.mediaFit}
          allowAudio={IS_AUDIO_OWNER && slideData.mediaMuted === false}
          label={slideData.title}
          page={slideData.mediaPage || 0}
          replayKey={slideData.mediaReplay || 0}
        />
      </div>
    );
  }

  const theme = slideData.outputTheme || "dark";
  const isLight = theme === "light";
  const isImage = theme === "image";
  const isVideo = theme === "video";
  const bgImg = resolveBackground(slideData.outputBgImage || "dark-horizon");
  const bgVideo = resolveVideo(slideData.outputBgVideo || "galaxy-stars");

  const isHymn = slideData.type === "Hymn";
  // Quotes only make sense around scripture verses, never around hymns/sermons.
  const showQuotes =
    slideData.type !== "Hymn" && slideData.showVerseQuotes !== false;
  const content = slideData.content ?? "";
  const displayContent = showQuotes ? `"${content}"` : content;
  // The chord layer is transposed here, at render time: stored lyrics keep the
  // key they were imported in.
  const chordLines = slideData.chords
    ? String(slideData.chords)
        .split("\n")
        .map((line) => transposeLyrics(line, slideData.hymnTranspose || 0))
    : null;

  // Live output font scale: applies to both scripture verses and hymns!
  const fontMultiplier = getFontScaleMultiplier(
    slideData.outputFontSize || slideData.hymnTextScale || "normal"
  );

  const primaryStyle = {
    fontSize: isHymn
      ? `calc(clamp(1.5rem, 3.2vw, 2.25rem) * ${fontMultiplier})`
      : `calc(clamp(1.875rem, 4vw, 3rem) * ${fontMultiplier})`,
  };
  const dualPrimaryStyle = {
    fontSize: isHymn
      ? `calc(clamp(1.25rem, 2.5vw, 1.875rem) * ${fontMultiplier})`
      : `calc(clamp(1.5rem, 3.2vw, 2.25rem) * ${fontMultiplier})`,
  };
  const dualSecondaryStyle = {
    fontSize: isHymn
      ? `calc(clamp(1.25rem, 2.5vw, 1.875rem) * ${fontMultiplier})`
      : `calc(clamp(1.5rem, 3.2vw, 2.25rem) * ${fontMultiplier})`,
  };
  const attributionPos = slideData.attributionPosition || "bottom";
  const attributionStyle = {
    fontSize:
      attributionPos === "top"
        ? `calc(clamp(0.875rem, 1.5vw, 1.125rem) * ${fontMultiplier})`
        : `calc(clamp(1.125rem, 2vw, 1.5rem) * ${fontMultiplier})`,
  };

  const bodyClasses = isHymn
    ? "whitespace-pre-line font-normal leading-normal tracking-normal"
    : "whitespace-pre-line font-bold leading-relaxed tracking-wide";

  const dualBodyClasses = isHymn
    ? "whitespace-pre-line font-normal leading-relaxed"
    : "whitespace-pre-line font-bold leading-relaxed";

  const marginClass =
    slideData.slideMargin === "2rem"
      ? "p-8"
      : slideData.slideMargin === "6rem"
        ? "p-24"
        : "p-16";

  const attributionNode =
    !slideData.isBlank && slideData.title ? (
      <h2
        className={`font-bold tracking-wider uppercase text-center w-full ${
          isImage ? "drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]" : ""
        }`}
        style={attributionStyle}
      >
        — {slideData.title} —
      </h2>
    ) : null;

  const deckChip =
    slideData.deckTotal > 0 ? (
      <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-current/10 opacity-90">
        {slideData.deckPosition} / {slideData.deckTotal}
      </span>
    ) : null;
  const brandText = slideData.customHeaderTitle || "WordDesk";
  const appNamePos = slideData.appNamePosition || "top-left";

  // Auto-advance ring: only while a multi-slide deck is live and advancing.
  const autoAdvanceNode =
    slideData.autoAdvanceSeconds > 0 &&
    slideData.deckTotal > 1 &&
    !slideData.isBlank ? (
      <div className="absolute top-6 right-6 z-20 drop-shadow">
        <AutoAdvanceRing
          seconds={slideData.autoAdvanceSeconds}
          resetKey={`${slideData.deckPosition || 0}:${slideData.title || ""}:${(slideData.content || "").slice(0, 24)}`}
        />
      </div>
    ) : null;

  const slideTypeNode = slideData.isBlank ? null : (
    <span className="flex items-center gap-2">
      {slideData.hymnLabel || slideData.type}
      {deckChip}
    </span>
  );

  let headerLeft = null;
  let headerRight = null;

  if (appNamePos === "top-left") {
    headerLeft = <span>{brandText}</span>;
    headerRight = slideTypeNode;
  } else if (appNamePos === "top-right") {
    headerLeft = slideTypeNode;
    headerRight = <span>{brandText}</span>;
  } else {
    headerLeft = slideTypeNode;
    headerRight = null;
  }

  const footerLeft =
    appNamePos === "bottom-left" ? (
      <span className="text-xs font-semibold tracking-wider uppercase">
        {brandText}
      </span>
    ) : null;
  const footerRight =
    appNamePos === "bottom-right" ? (
      <span className="text-xs font-semibold tracking-wider uppercase">
        {brandText}
      </span>
    ) : null;

  // Fade on content change only. Keyed on the slide, not on every broadcast, so
  // a playing video is never remounted by a mere theme or fullscreen change.
  const slideKey = `${slideData.type || ""}|${slideData.title || ""}|${
    slideData.content || ""
  }|${slideData.deckPosition || 0}|${slideData.mediaPage || 0}|${
    slideData.isBlank ? 1 : 0
  }|${slideData.isBlack ? 1 : 0}`;

  // Lower-third output for streaming: the text sits in the bottom quarter so a
  // camera feed or another app can occupy the rest. "chroma" paints the
  // background green for OBS/ATEM keyers; the bar itself stays opaque.
  const lowerThirdMode = slideData.lowerThirdMode || "fullscreen";
  if (lowerThirdMode !== "fullscreen") {
    const chroma = lowerThirdMode === "chroma";
    const lowerThirdStyle = {
      fontSize: `calc(clamp(1.25rem, 2.4vw, 2rem) * ${fontMultiplier})`,
    };
    return (
      <div
        key={slideKey}
        className={`wd-slide-in ${screenClass} relative overflow-hidden select-none font-sans ${
          chroma ? "bg-[#00B140]" : "bg-black"
        }`}
      >
        {overlayNode}
        <div className="absolute inset-x-0 bottom-0 p-10">
          <div className="max-w-6xl mx-auto border-l-8 border-accent bg-black/80 px-10 py-6 rounded-r-lg">
            <div className="flex items-start justify-between gap-6">
              <div className="min-w-0">
                {!slideData.isBlank && (
                  <p className={`text-white ${bodyClasses}`} style={lowerThirdStyle}>
                    <RichText text={displayContent} />
                  </p>
                )}
                {slideData.secondaryText && (
                  <p
                    className="text-accent italic font-medium mt-2"
                    style={{
                      fontSize: `calc(clamp(1rem, 1.7vw, 1.4rem) * ${fontMultiplier})`,
                    }}
                  >
                    {showQuotes
                      ? `"${slideData.secondaryText}"`
                      : slideData.secondaryText}
                  </p>
                )}
                {!slideData.isBlank && slideData.title && (
                  <h2
                    className="font-bold tracking-wider uppercase text-accent mt-3"
                    style={attributionStyle}
                  >
                    — {slideData.title} —
                  </h2>
                )}
              </div>
              {deckChip ? (
                <div className="text-accent shrink-0">{deckChip}</div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (slideData.type === "Announcement") {
    return (
      <AnnouncementOutput
        key={slideKey}
        overlay={overlayNode}
        screenClass={screenClass}
        title={slideData.title}
        content={slideData.content}
        template={slideData.announcementTemplate}
        marginClass={marginClass}
      />
    );
  }

  if (isImage || isVideo) {
    return (
      <div
        className={`${screenClass} relative flex flex-col justify-between ${marginClass} select-none overflow-hidden font-sans bg-cover bg-center bg-no-repeat`}
        style={isImage ? { backgroundImage: `url("${bgImg}")` } : {}}
      >
        {overlayNode}
        {isVideo && (
          <video
            src={bgVideo}
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        {/* Dark overlay for contrast */}
        <div className="absolute inset-0 bg-black/60 backdrop-blur-[1px]" />
        {autoAdvanceNode}

        <div key={slideKey} className="wd-slide-in relative z-10 flex flex-col justify-between h-full">
          {/* Top Header Label (title shown here when attribution is 'top') */}
          <div className="flex items-center justify-between gap-4 text-sm font-semibold tracking-widest text-accent uppercase border-b border-white/20 pb-4 drop-shadow">
            <div className="flex-1">{headerLeft}</div>
            {attributionPos === "top" ? (
              <div className="text-center">{attributionNode}</div>
            ) : null}
            <div className="flex-1 flex justify-end">{headerRight}</div>
          </div>

          {/* Main Centered Text Block */}
          {!slideData.isBlank && (
            <div className="my-auto max-w-7xl mx-auto w-full px-4">
              {slideData.secondaryText ? (
                <div className="grid grid-cols-2 divide-x divide-white/20 items-stretch">
                  {/* Primary Translation */}
                  <div className="flex flex-col justify-center text-center space-y-3 pr-8 md:pr-12">
                    <p
                      className={`${dualBodyClasses} text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)]`}
                      style={dualPrimaryStyle}
                    >
                      <RichText text={displayContent} />
                    </p>
                  </div>

                  {/* Secondary Parallel Translation */}
                  <div className="flex flex-col justify-center text-center space-y-3 pl-8 md:pl-12">
                    <p
                      className={`${dualBodyClasses} text-accent/95 italic font-medium drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)]`}
                      style={dualSecondaryStyle}
                    >
                      {showQuotes ? `"${slideData.secondaryText}"` : slideData.secondaryText}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="text-center">
                  {isHymn && chordLines ? (
                    <ChordLines
                      lines={chordLines}
                      className={`${bodyClasses} text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)]`}
                      style={primaryStyle}
                    />
                  ) : (
                    <p
                      className={`${bodyClasses} text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)]`}
                      style={primaryStyle}
                    >
                      <RichText text={displayContent} />
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Reference / Attribution Line Below & Footer App Name */}
          {attributionPos !== "top" && (
            <div className="relative flex items-center pt-6 border-t border-white/20 text-accent">
              <div
                className={`absolute left-0 drop-shadow ${attributionPos === "bottom-right" ? "invisible" : ""}`}
              >
                {footerLeft}
              </div>
              <div
                className={`w-full ${attributionPos === "bottom-right" ? "text-right" : "text-center"}`}
              >
                {attributionNode}
              </div>
              <div className="absolute right-0 drop-shadow">{footerRight}</div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (isLight) {
    return (
      <div
        key={slideKey}
        className={`wd-slide-in ${screenClass} bg-[#FFFFFF] text-[#111827] flex flex-col justify-between ${marginClass} select-none overflow-hidden font-sans`}
      >
        {overlayNode}
        {autoAdvanceNode}
        {/* Top Header Label */}
        <div className="flex items-center justify-between gap-4 text-sm font-semibold tracking-widest text-[#B4821E] uppercase border-b border-[#E5E7EB] pb-4">
          <div className="flex-1">{headerLeft}</div>
          {attributionPos === "top" ? (
            <div className="text-center">{attributionNode}</div>
          ) : null}
          <div className="flex-1 flex justify-end">{headerRight}</div>
        </div>

        {/* Main Centered Text Block */}
        {!slideData.isBlank && (
          <div className="my-auto max-w-7xl mx-auto w-full px-4">
            {slideData.secondaryText ? (
              <div className="grid grid-cols-2 divide-x divide-[#E5E7EB] items-stretch">
                {/* Primary Translation */}
                <div className="flex flex-col justify-center text-center space-y-3 pr-8 md:pr-12">
                  <p className={`${dualBodyClasses} text-[#111827]`} style={dualPrimaryStyle}>
                    <RichText text={displayContent} />
                  </p>
                </div>

                {/* Secondary Parallel Translation */}
                <div className="flex flex-col justify-center text-center space-y-3 pl-8 md:pl-12">
                  <p
                    className={`${dualBodyClasses} text-[#B4821E] italic font-medium`}
                    style={dualSecondaryStyle}
                  >
                    {showQuotes ? `"${slideData.secondaryText}"` : slideData.secondaryText}
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center">
                {isHymn && chordLines ? (
                  <ChordLines
                    lines={chordLines}
                    className={`${bodyClasses} text-[#111827]`}
                    style={primaryStyle}
                  />
                ) : (
                  <p className={`${bodyClasses} text-[#111827]`} style={primaryStyle}>
                    <RichText text={displayContent} />
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Reference / Attribution Line Below & Footer App Name */}
        {attributionPos !== "top" && (
          <div className="relative flex items-center pt-6 border-t border-[#E5E7EB] text-[#B4821E]">
            <div
              className={`absolute left-0 ${attributionPos === "bottom-right" ? "invisible" : ""}`}
            >
              {footerLeft}
            </div>
            <div
              className={`w-full ${attributionPos === "bottom-right" ? "text-right" : "text-center"}`}
            >
              {attributionNode}
            </div>
            <div className="absolute right-0">{footerRight}</div>
          </div>
        )}
      </div>
    );
  }

  // Dark Theme (Default)
  return (
    <div
      key={slideKey}
      className={`wd-slide-in ${screenClass} bg-bg text-text-primary flex flex-col justify-between ${marginClass} select-none overflow-hidden font-sans`}
    >
      {overlayNode}
      {autoAdvanceNode}
      {/* Top Header Label */}
      <div className="flex items-center justify-between gap-4 text-sm font-semibold tracking-widest text-accent uppercase border-b border-[#2A2C31]/40 pb-4">
        <div className="flex-1">{headerLeft}</div>
        {attributionPos === "top" ? (
          <div className="text-center">{attributionNode}</div>
        ) : null}
        <div className="flex-1 flex justify-end">{headerRight}</div>
      </div>

      {/* Main Centered Text Block */}
      {!slideData.isBlank && (
        <div className="my-auto max-w-7xl mx-auto w-full px-4">
          {slideData.secondaryText ? (
            <div className="grid grid-cols-2 divide-x divide-[#2A2C31]/40 items-stretch">
              {/* Primary Translation */}
              <div className="flex flex-col justify-center text-center space-y-3 pr-8 md:pr-12">
                <p className={`${dualBodyClasses} text-text-primary`} style={dualPrimaryStyle}>
                  <RichText text={displayContent} />
                </p>
              </div>

              {/* Secondary Parallel Translation */}
              <div className="flex flex-col justify-center text-center space-y-3 pl-8 md:pl-12">
                <p
                  className={`${dualBodyClasses} text-accent italic font-medium`}
                  style={dualSecondaryStyle}
                >
                  {showQuotes ? `"${slideData.secondaryText}"` : slideData.secondaryText}
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center">
              {isHymn && chordLines ? (
                <ChordLines
                  lines={chordLines}
                  className={`${bodyClasses} text-text-primary`}
                  style={primaryStyle}
                />
              ) : (
                <p className={`${bodyClasses} text-text-primary`} style={primaryStyle}>
                  <RichText text={displayContent} />
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Reference / Attribution Line Below & Footer App Name */}
      {attributionPos !== "top" && (
        <div className="relative flex items-center pt-6 border-t border-[#2A2C31]/40 text-accent">
          <div
            className={`absolute left-0 ${attributionPos === "bottom-right" ? "invisible" : ""}`}
          >
            {footerLeft}
          </div>
          <div
            className={`w-full ${attributionPos === "bottom-right" ? "text-right" : "text-center"}`}
          >
            {attributionNode}
          </div>
          <div className="absolute right-0">{footerRight}</div>
        </div>
      )}
    </div>
  );
}

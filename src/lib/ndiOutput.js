// NDI output, main process only. A hidden offscreen projector window renders the
// existing PresentationOutputWindow route, its paint events become frames, and a
// fixed-rate pump publishes them as the NDI source "WordDesk".
//
// Never import this from the preload or renderer: `grandi` is a native addon and
// a browser bundle cannot load it. The UI talks to it through IPC.
import { BrowserWindow } from 'electron';
import { createFramePump } from './ndiFramePump.js';

export const NDI_SOURCE_NAME = 'WordDesk';
const FRAME_RATE = 30;
const FRAME_INTERVAL_MS = Math.round(1000 / FRAME_RATE);

let ndiWindow = null;
let sender = null;
let grandi = null;
let pump = null;
let timer = null;
let frameCheckTimer = null;
let starting = null;
let status = { active: false, error: null };
let statusListener = () => {};

export const getNdiStatus = () => ({ ...status });

export const onNdiStatusChange = (listener) => {
  statusListener = listener;
};

const publish = (patch) => {
  status = { ...status, ...patch };
  statusListener(getNdiStatus());
};

// Same slide stream the projector and stage windows get.
export const sendNdiSlide = (slideData) => {
  if (ndiWindow && !ndiWindow.isDestroyed()) {
    ndiWindow.webContents.send('update-presentation-slide', slideData);
  }
};

// nativeImage.toBitmap() is BGRA, which is exactly NDI's BGRA FourCC. getSize()
// is in DIPs while the bitmap is scaled by the display scale factor, so the real
// resolution comes from the buffer length plus the DIP aspect ratio.
const framePayload = (image) => {
  const data = image.toBitmap();
  const size = image.getSize();
  const pixels = data.length / 4;
  if (!pixels || !size.width || !size.height) return null;

  const scale = Math.sqrt(pixels / (size.width * size.height));
  const xres = Math.round(size.width * scale);
  const yres = Math.round(size.height * scale);
  return {
    xres,
    yres,
    frameRateN: FRAME_RATE * 1000,
    frameRateD: 1001,
    pictureAspectRatio: xres / yres,
    fourCC: grandi.FourCC.BGRA,
    frameFormatType: grandi.FrameType.Progressive,
    lineStrideBytes: xres * 4,
    data,
    timecode: grandi.TIMECODE_SYNTHESIZE,
  };
};

const cleanup = () => {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  if (frameCheckTimer) {
    clearTimeout(frameCheckTimer);
    frameCheckTimer = null;
  }
  if (pump) {
    pump.stop();
    pump = null;
  }
  if (ndiWindow && !ndiWindow.isDestroyed()) {
    ndiWindow.destroy();
  }
  ndiWindow = null;
  if (sender) {
    try {
      sender.destroy();
    } catch {
      // Already gone; nothing left to release.
    }
    sender = null;
  }
  if (grandi) {
    try {
      grandi.destroy();
    } catch {
      // Same.
    }
    grandi = null;
  }
};

const startOnce = async ({ preload, rendererUrl, rendererFile }) => {
  try {
    grandi = (await import('grandi')).default;
    if (!grandi.initialize()) throw new Error('NDI is not supported on this CPU');

    ndiWindow = new BrowserWindow({
      show: false,
      // Content pixels, not outer window: the NDI frame should be 16:9, not
      // 1920x1080 minus whatever title bar a hidden framed window reserves.
      useContentSize: true,
      width: 1920,
      height: 1080,
      webPreferences: {
        offscreen: true,
        preload,
        contextIsolation: true,
        nodeIntegration: false,
        backgroundThrottling: false,
      },
    });
    ndiWindow.webContents.setFrameRate(FRAME_RATE);

    pump = createFramePump(
      async (image) => {
        const payload = framePayload(image);
        if (!payload) return;
        await sender.video(payload);
        if (status.error) publish({ error: null });
      },
      {
        // A send can reject after a stop; only report while a sender exists, and
        // only once per distinct message instead of 30 times a second.
        onError: (err) => {
          const message = String((err && err.message) || err);
          if (sender && message !== status.error) publish({ error: message });
        },
      },
    );
    ndiWindow.webContents.on('paint', (_event, _dirty, image) => pump.push(image));

    if (rendererUrl) {
      await ndiWindow.loadURL(`${rendererUrl}?window=presentation&audio=0`);
    } else {
      await ndiWindow.loadFile(rendererFile, { query: { window: 'presentation', audio: '0' } });
    }

    sender = await grandi.send({ name: NDI_SOURCE_NAME, clockVideo: true });
    timer = setInterval(() => {
      void pump.tick();
    }, FRAME_INTERVAL_MS);
    // A sender with no frames is indistinguishable from a working one on the
    // receiving side, so say it in the UI instead of failing silently. The
    // error clears itself on the first successful frame.
    frameCheckTimer = setTimeout(() => {
      if (pump && pump.sent === 0) {
        publish({
          error:
            "NDI is on but no frames have arrived from the output window yet",
        });
      }
    }, 5000);
    publish({ active: true, error: null });
  } catch (err) {
    cleanup();
    publish({ active: false, error: String((err && err.message) || err) });
  }
};

export const startNdi = async (options) => {
  if (sender) return getNdiStatus();
  // One start at a time: React StrictMode runs the toggle effect twice in dev.
  if (!starting) {
    starting = startOnce(options).finally(() => {
      starting = null;
    });
  }
  await starting;
  return getNdiStatus();
};

export const stopNdi = async () => {
  // A stop during startup must clean up what startup is about to create.
  if (starting) {
    try {
      await starting;
    } catch {
      // startOnce already reports its own failure.
    }
  }
  cleanup();
  publish({ active: false, error: null });
  return getNdiStatus();
};

import { useEffect, useRef, useState } from "react";
import { ShieldCheck, Maximize, Minimize, Play, Pause, Volume2, VolumeX } from "lucide-react";

function extractVideoId(url) {
  const value = String(url || "").trim();
  if (!value) return "";
  const match = value.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([A-Za-z0-9_-]{11})/);
  if (match) return match[1];
  if (/^[A-Za-z0-9_-]{11}$/.test(value)) return value;
  return "";
}

// ملف فيديو مباشر (mp4 / webm / ogg) — بيتشغل بمشغل المنصة نفسه بالعلامة المائية
export function isDirectVideo(url) {
  return /\.(mp4|webm|ogg|ogv|m4v|mov)(\?|#|$)/i.test(String(url || "").trim());
}

const fmtTime = (s) => {
  const t = Math.max(0, Math.floor(s || 0));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

export default function WatermarkVideo({
  url,
  viewerCode = "",
  watermark = true,
  startAt = 0,
  onPlayingChange,
  onTick,
  onEnded,
  onDuration,
}) {
  const wrapRef = useRef(null);
  const boxRef = useRef(null);
  const playerRef = useRef(null);
  const fileRef = useRef(null);
  const tickRef = useRef(null);
  const cbRef = useRef({ onPlayingChange, onTick, onEnded });
  const [pos, setPos] = useState({ x: 14, y: 12 });
  const [isFull, setIsFull] = useState(false);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const videoId = extractVideoId(url);
  const fileUrl = !videoId && isDirectVideo(url) ? String(url).trim() : "";

  cbRef.current = { onPlayingChange, onTick, onEnded, onDuration };

  const stopTick = () => {
    if (tickRef.current) clearInterval(tickRef.current);
    tickRef.current = null;
  };

  // عدّاد المشاهدة لملفات الفيديو المباشرة — بيحسب ثانية كل ثانية تشغيل فعلية
  const startFileTick = () => {
    stopTick();
    tickRef.current = setInterval(() => {
      const video = fileRef.current;
      if (!video) return;
      cbRef.current.onTick?.(1, Math.floor(video.currentTime || 0));
    }, 1000);
  };

  useEffect(() => {
    if (duration > 0) cbRef.current.onDuration?.(duration);
  }, [duration]);

  useEffect(() => {
    if (!videoId || !wrapRef.current) return undefined;
    let disposed = false;
    let created = null;

    const sync = () => {
      const player = playerRef.current;
      if (!player || typeof player.getCurrentTime !== "function") return;
      setTime(Math.floor(player.getCurrentTime() || 0));
      try { setDuration(Math.floor(player.getDuration() || 0)); } catch { /* ignore */ }
    };

    const init = () => {
      if (disposed || !wrapRef.current || !window.YT?.Player) return;
      const el = document.createElement("div");
      el.style.width = "100%";
      el.style.height = "100%";
      wrapRef.current.appendChild(el);
      created = new window.YT.Player(el, {
        videoId,
        playerVars: {
          controls: 0,
          rel: 0,
          playsinline: 1,
          fs: 0,
          iv_load_policy: 3,
          cc_load_policy: 0,
          disablekb: 1,
        },
        events: {
          onReady: (event) => {
            setReady(true);
            try { setDuration(Math.floor(event.target.getDuration() || 0)); } catch { /* ignore */ }
            if (startAt > 5) {
              try { event.target.seekTo(startAt, true); } catch { /* ignore */ }
            } else {
              try { event.target.mute?.(); setMuted(true); } catch { /* ignore */ }
            }
          },
          onStateChange: (event) => {
            const isPlaying = event.data === 1;
            setPlaying(isPlaying);
            cbRef.current.onPlayingChange?.(isPlaying);
            if (isPlaying) {
              if (tickRef.current) clearInterval(tickRef.current);
              tickRef.current = setInterval(() => {
                const player = playerRef.current;
                if (!player || typeof player.getCurrentTime !== "function") return;
                sync();
                cbRef.current.onTick?.(1, Math.floor(player.getCurrentTime() || 0));
              }, 1000);
            } else {
              if (tickRef.current) clearInterval(tickRef.current);
              tickRef.current = null;
              sync();
              if (event.data === 0) cbRef.current.onEnded?.();
            }
          },
        },
      });
      playerRef.current = created;
    };

    if (window.YT?.Player) {
      init();
    } else {
      const existing = document.getElementById("youtube-iframe-api");
      if (!existing) {
        const tag = document.createElement("script");
        tag.id = "youtube-iframe-api";
        tag.src = "https://www.youtube.com/iframe_api";
        document.body.appendChild(tag);
      }
      const previous = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        try { previous?.(); } catch { /* ignore */ }
        init();
      };
      const poll = setInterval(() => {
        if (window.YT?.Player) { clearInterval(poll); init(); }
      }, 400);
      setTimeout(() => clearInterval(poll), 12000);
    }

    return () => {
      disposed = true;
      if (tickRef.current) clearInterval(tickRef.current);
      try { created?.destroy?.(); } catch { /* ignore */ }
      if (wrapRef.current) wrapRef.current.innerHTML = "";
      playerRef.current = null;
      setReady(false);
      setPlaying(false);
      setTime(0);
      setDuration(0);
    };
  }, [videoId]);

  useEffect(() => {
    if (!watermark) return undefined;
    const id = setInterval(() => {
      setPos({ x: 6 + Math.random() * 60, y: 8 + Math.random() * 62 });
    }, 5000);
    return () => clearInterval(id);
  }, [watermark]);

  useEffect(() => {
    const onFsChange = () => setIsFull(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const togglePlay = () => {
    const video = fileRef.current;
    if (video) {
      if (video.paused) video.play().catch(() => {});
      else video.pause();
      return;
    }
    const player = playerRef.current;
    if (!player) return;
    try { playing ? player.pauseVideo() : player.playVideo(); } catch { /* ignore */ }
  };

  const seekTo = (value) => {
    const video = fileRef.current;
    if (video) {
      try { video.currentTime = value; } catch { /* ignore */ }
      setTime(value);
      return;
    }
    const player = playerRef.current;
    if (!player) return;
    try { player.seekTo(value, true); } catch { /* ignore */ }
    setTime(value);
  };

  const toggleMute = () => {
    const video = fileRef.current;
    if (video) {
      video.muted = !video.muted;
      setMuted(video.muted);
      return;
    }
    const player = playerRef.current;
    if (!player) return;
    try {
      if (player.isMuted()) { player.unMute(); setMuted(false); }
      else { player.mute(); setMuted(true); }
    } catch { /* ignore */ }
  };

  const toggleFullscreen = async () => {
    const box = boxRef.current;
    if (!box) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await box.requestFullscreen();
    } catch {
      /* ignore */
    }
  };

  if (!videoId && !fileUrl) {
    return (
      <div className="grid aspect-video w-full place-items-center rounded-2xl border border-border bg-card text-sm text-muted-foreground">
        لم يتم إضافة فيديو لهذا الدرس بعد
      </div>
    );
  }

  return (
    <div
      ref={boxRef}
      className={`relative w-full select-none overflow-hidden border border-border bg-black no-select ${isFull ? "flex h-screen w-screen items-center justify-center rounded-none border-0" : "rounded-2xl"}`}
      onContextMenu={(e) => e.preventDefault()}
      onCopy={(e) => e.preventDefault()}
      onCut={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
    >
      <div className={`relative w-full ${isFull ? "h-full" : "aspect-video"}`}>
        {/* provider player never receives clicks — all controls are ours */}
        <div ref={wrapRef} className="pointer-events-none absolute inset-0 h-full w-full" />

        {fileUrl && (
          <video
            ref={fileRef}
            src={fileUrl}
            playsInline
            preload="metadata"
            className="pointer-events-none absolute inset-0 h-full w-full bg-black object-contain"
            onLoadedMetadata={(event) => {
              const video = event.currentTarget;
              setReady(true);
              setDuration(Math.floor(video.duration || 0));
              if (startAt > 5 && Number.isFinite(video.duration)) {
                try { video.currentTime = Math.min(startAt, video.duration - 1); } catch { /* ignore */ }
              }
            }}
            onTimeUpdate={(event) => setTime(Math.floor(event.currentTarget.currentTime || 0))}
            onPlay={() => {
              setPlaying(true);
              cbRef.current.onPlayingChange?.(true);
              startFileTick();
            }}
            onPause={() => {
              setPlaying(false);
              cbRef.current.onPlayingChange?.(false);
              stopTick();
            }}
            onEnded={() => {
              setPlaying(false);
              stopTick();
              cbRef.current.onEnded?.();
            }}
            onError={() => setReady(false)}
          />
        )}

        <button type="button" onClick={togglePlay} aria-label="تشغيل / إيقاف" className="absolute inset-0 z-10 cursor-pointer" />

        {/* blocks the provider title / share / copy-link strip — clickable area stays dead */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-16 bg-gradient-to-b from-black via-black/85 to-transparent" />

        {watermark && viewerCode && (
          <>
            <div
              className="pointer-events-none absolute z-30 select-none rounded-md bg-black/50 px-2 py-1 font-mono text-[11px] font-bold text-white/85 transition-all duration-1000"
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
            >
              {viewerCode}
            </div>
            <div className="pointer-events-none absolute bottom-14 left-2 z-30 select-none rounded bg-black/45 px-2 py-0.5 font-mono text-[10px] font-bold text-white/70">
              {viewerCode} · ZAD
            </div>
          </>
        )}

        {ready && (
          <div className="absolute inset-x-0 bottom-0 z-40 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-3 pb-2.5 pt-10">
            <div className="flex items-center gap-2.5 text-white" dir="ltr">
              <button type="button" onClick={togglePlay} className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/10 backdrop-blur transition hover:bg-white/20">
                {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </button>
              <span className="shrink-0 font-mono text-[11px] tabular-nums text-white/90">
                {fmtTime(time)} / {fmtTime(duration)}
              </span>
              <input
                type="range"
                min="0"
                max={duration || 0}
                step="1"
                value={Math.min(time, duration || 0)}
                onChange={(e) => seekTo(Number(e.target.value))}
                className="h-1.5 min-w-0 flex-1 cursor-pointer accent-white"
                dir="ltr"
              />
              <button type="button" onClick={toggleMute} className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/10 backdrop-blur transition hover:bg-white/20">
                {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
              <button type="button" onClick={toggleFullscreen} className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/10 backdrop-blur transition hover:bg-white/20">
                {isFull ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
              </button>
            </div>
          </div>
        )}
      </div>

      {!isFull && (
        <div className="flex items-center justify-between gap-3 border-t border-border/70 bg-card/80 px-3 py-2 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-accent" />
            محتوى محمي — التصوير أو إعادة النشر يعرّض الحساب للإيقاف
          </span>
          <span className="hidden sm:inline">ZAD ACADEMY</span>
        </div>
      )}
    </div>
  );
}
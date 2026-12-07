// محرك أصوات المنصة: نغمات حقيقية متعددة الطبقات (جرس + نويز + ريفيرب) بدل النغمة الجافة
// وبيطلب إذن الصوت من الموبايل: أول لمسة في أي مكان بتفتح الصوت تلقائيًا
let ctx = null;
let master = null;
let reverb = null;
let unlocked = false;
const watchers = new Set();

function impulse(seconds, decay) {
  const rate = ctx.sampleRate;
  const length = Math.max(1, Math.floor(rate * seconds));
  const buffer = ctx.createBuffer(2, length, rate);
  for (let channel = 0; channel < 2; channel += 1) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
    }
  }
  return buffer;
}

function build() {
  if (ctx) return ctx;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  ctx = new Ctx();
  master = ctx.createGain();
  master.gain.value = 0.85;
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -18;
  compressor.knee.value = 22;
  compressor.ratio.value = 3;
  master.connect(compressor).connect(ctx.destination);
  // ريفيرب قصير يخلي الصوت طبيعي مش جاف
  reverb = ctx.createConvolver();
  reverb.buffer = impulse(1.15, 2.6);
  const wet = ctx.createGain();
  wet.gain.value = 0.24;
  reverb.connect(wet).connect(master);
  return ctx;
}

function notify() {
  watchers.forEach((fn) => {
    try {
      fn(unlocked);
    } catch {
      /* المستمع مش أساسي */
    }
  });
}

export function audioReady() {
  return Boolean(unlocked && ctx && ctx.state === "running");
}

export function subscribeAudio(fn) {
  watchers.add(fn);
  return () => watchers.delete(fn);
}

export function unlockAudio() {
  try {
    const context = build();
    if (!context) return false;
    if (context.state === "suspended") context.resume().catch(() => {});
    unlocked = true;
    localStorage.setItem("zad_sound", "on");
    notify();
    return true;
  } catch {
    return false;
  }
}

function tone(context, { freq, start, dur, type = "sine", gain = 0.2, glide = 0 }) {
  const at = context.currentTime + start;
  const osc = context.createOscillator();
  const env = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  if (glide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + glide), at + dur);
  env.gain.setValueAtTime(0.0001, at);
  env.gain.exponentialRampToValueAtTime(gain, at + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(env);
  env.connect(master);
  env.connect(reverb);
  osc.start(at);
  osc.stop(at + dur + 0.05);
  return osc;
}

function sparkle(context, { start, dur = 0.3, gain = 0.08, freq = 5200 }) {
  const at = context.currentTime + start;
  const length = Math.floor(context.sampleRate * dur);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 3);
  }
  const source = context.createBufferSource();
  source.buffer = buffer;
  const filter = context.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  filter.Q.value = 0.9;
  const env = context.createGain();
  env.gain.value = gain;
  source.connect(filter).connect(env);
  env.connect(master);
  env.connect(reverb);
  source.start(at);
}

function ready() {
  if (!soundEnabled()) return null;
  try {
    const context = build();
    if (!context) return null;
    if (context.state === "suspended") context.resume().catch(() => {});
    return context;
  } catch {
    return null;
  }
}

export function soundEnabled() {
  return localStorage.getItem("zad_sound") !== "off";
}

export function setSoundEnabled(enabled) {
  localStorage.setItem("zad_sound", enabled ? "on" : "off");
  if (enabled) {
    unlockAudio();
    playSuccessSound();
  }
}

// إشعار (طراز الآيفون): جرسين ناعمين
export function playNotificationSound() {
  const context = ready();
  if (!context) return;
  try {
    tone(context, { freq: 1568, start: 0, dur: 0.34, gain: 0.16 });
    tone(context, { freq: 1568, start: 0, dur: 0.34, gain: 0.05, type: "triangle" });
    tone(context, { freq: 2093, start: 0.13, dur: 0.5, gain: 0.14 });
    sparkle(context, { start: 0.02, dur: 0.25, gain: 0.04, freq: 6200 });
  } catch {
    /* الصوت مش أساسي */
  }
}

// نجاح: ثلاثة أجراس صاعدة + وميض
export function playSuccessSound() {
  const context = ready();
  if (!context) return;
  try {
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, index) => {
      tone(context, { freq, start: index * 0.09, dur: 0.42, gain: 0.16 });
      tone(context, { freq: freq * 2, start: index * 0.09, dur: 0.3, gain: 0.05, type: "triangle" });
    });
    tone(context, { freq: 1046.5, start: 0.3, dur: 0.55, gain: 0.12 });
    sparkle(context, { start: 0.26, dur: 0.35, gain: 0.06 });
  } catch {
    /* الصوت مش أساسي */
  }
}

// خطأ: نغمتين هابطتين + ضربة منخفضة
export function playErrorSound() {
  const context = ready();
  if (!context) return;
  try {
    tone(context, { freq: 311.13, start: 0, dur: 0.16, gain: 0.16, type: "sawtooth", glide: -60 });
    tone(context, { freq: 233.08, start: 0.15, dur: 0.26, gain: 0.16, type: "sawtooth", glide: -50 });
    tone(context, { freq: 116.54, start: 0.15, dur: 0.3, gain: 0.1, type: "sine" });
  } catch {
    /* الصوت مش أساسي */
  }
}

// احتفال النقاط: فانفير صاعد + رنة عملة + وميض
export function playCelebrationSound() {
  const context = ready();
  if (!context) return;
  try {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, index) => {
      tone(context, { freq, start: index * 0.08, dur: 0.5, gain: 0.15 });
      tone(context, { freq: freq * 2.01, start: index * 0.08, dur: 0.28, gain: 0.045, type: "triangle" });
    });
    tone(context, { freq: 1318.5, start: 0.36, dur: 0.7, gain: 0.1, type: "triangle" });
    sparkle(context, { start: 0.3, dur: 0.5, gain: 0.07 });
    sparkle(context, { start: 0.5, dur: 0.4, gain: 0.05, freq: 7200 });
  } catch {
    /* الصوت مش أساسي */
  }
}

// فتح الصوت بأول لمسة على الشاشة (شرط الموبايلات)
if (typeof window !== "undefined") {
  const kick = () => {
    if (unlocked) return;
    unlockAudio();
  };
  window.addEventListener("pointerdown", kick, { passive: true });
  window.addEventListener("touchstart", kick, { passive: true });
  window.addEventListener("keydown", kick);
}
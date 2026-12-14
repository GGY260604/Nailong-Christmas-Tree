import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const TOTAL_NAILONG = 30;
const TIER_COUNTS = [8, 7, 6, 4, 3, 2];
const BGM_FILENAME = 'Bobby Helms - Jingle Bell Rock (Lyrics).mp3';
const BGM_SRC = `assets/audios/${encodeURIComponent(BGM_FILENAME)}`;
const SCRIPTS_SRC = 'assets/texts/nailong_scripts.md';

const BGM_NORMAL_VOLUME = 0.45;
const BGM_DUCKED_VOLUME = 0.1;

const FALLBACK_SCRIPTS = [
  '嘿嘿，希望你以后每一天都能过得很好呀，所有不开心都被我一口吃掉！',
  '别再一个人偷偷扛着烦恼啦，有我在，你只要负责无忧无虑就好啦。',
  '愿你往后的日子像刚出炉的小面包，暖呼呼、软绵绵的，一点委屈都没有。',
  '那些让你睡不着觉的小烦恼，今晚通通打包丢掉，明天醒来又是元气满满！',
  '希望你被这个世界温柔对待，累了就歇一歇，不用事事都逼自己那么紧呀。',
  '偷偷告诉你，你已经做得超级棒啦，所以不许再难过咯，笑一个嘛！',
  '愿你每天都能吃到喜欢的东西，睡个安稳的好觉，烦恼统统绕道走。',
  '不管外面有多吵闹，希望你的小世界里永远风和日丽，每天都有好心情。',
  '把所有的不顺心都留给昨天吧，接下来的每一天，好运都会排着队来找你！',
  '希望你永远保有心底的那份小骄傲和小快乐，不被任何琐事打败呀。',
  '希望你能遇到一个真正懂你的人，不用你多说，就能读懂你心里的每一句潜台词。',
  '愿有人能看穿你逞强背后的小脆弱，把你当成小朋友一样宠着、护着。',
  '希望未来陪在你身边的人，懂你的奇奇怪怪，也陪你一起可可爱爱。',
  '愿你遇到的所有人都真诚又善良，特别是那个能走进你心里的人，一定要早点出现呀。',
  '就算全世界都在催你长大，我也希望你能在对的人面前，安心做回无忧无虑的小孩。',
  '希望有人能接住你所有的情绪，在你低落的时候，给你一个最温暖的抱抱。',
  '愿你往后余生，有人问你粥可温，有人懂你黄昏与清晨，再也不觉得孤单。',
  '希望你遇到一个满眼都是你的人，把你的小情绪和小愿望都放在心尖上。',
  '所有的温柔和偏爱都应该留给你，希望那个懂你内心的人，正在快马加鞭赶来的路上！',
  '别着急呀，最好的那个人一定会带着满满的诚意，穿过人海来好好爱你。',
  '叮咚！圣诞快乐呀，我特意从圣诞树上蹦下来，把今年份的好运全部送给你！',
  '圣诞老人忙不过来啦，所以我替他来啦！祝你平安喜乐，钱包鼓鼓，吃嘛嘛香！',
  '愿这棵闪闪发光的圣诞树，照亮你前方的每一步，走到哪里都有鲜花和掌声。',
  '冬天虽然冷飕飕的，但希望我的祝福能像小太阳一样，把你的心烘得暖暖的。',
  '圣诞快乐！新的一年，祝你自由自在、无忧无虑，想做的事情全都能实现！',
  '嘿嘿，被你点到啦！这说明你接下来的整整一年，都会被超级无敌大的幸运砸中哦！',
  '希望你每天的快乐都像圣诞树上的小彩灯一样，亮晶晶的，怎么闪都闪不完。',
  '祝你岁岁常欢愉，年年皆胜意，不管什么时候，都有重新出发的勇气和底气。',
  '今天的风很温柔，雪花也很浪漫，希望你和你的生活，都能变得越来越好呀。',
  '30 号彩蛋奶龙报道！祝你往后余生，眼里有光，心中有爱，永远自由，永远快乐！',
];

// ==================== DOM References ====================
const canvas = document.getElementById('tree-canvas');
const progressPill = document.getElementById('progress-pill');
const collectedCountEl = document.getElementById('collected-count');
const bgmToggleBtn = document.getElementById('bgm-toggle');

const welcomeOverlay = document.getElementById('welcome-overlay');
const loadingFill = document.getElementById('loading-fill');
const loadingText = document.getElementById('loading-text');
const enterBtn = document.getElementById('enter-btn');
const enterBtnLabel = document.getElementById('enter-btn-label');

const blessingModal = document.getElementById('blessing-modal');
const modalBackdrop = document.getElementById('modal-backdrop');
const modalBadge = document.getElementById('modal-badge');
const modalImg = document.getElementById('modal-nailong-img');
const voiceStatus = document.getElementById('voice-status');
const voiceStatusText = document.getElementById('voice-status-text');
const modalText = document.getElementById('modal-text');
const replayVoiceBtn = document.getElementById('replay-voice-btn');
const closeModalBtn = document.getElementById('close-modal-btn');

// ==================== Utility Helpers ====================
function parseScriptsMarkdown(raw) {
  const result = [...FALLBACK_SCRIPTS];
  if (!raw) return result;
  const lines = raw.split(/\r?\n/);
  for (const line of lines) {
    const match = line.trim().match(/^(\d+)\.\s+(.+)$/);
    if (match) {
      const idx = Number.parseInt(match[1], 10);
      if (idx >= 1 && idx <= TOTAL_NAILONG) {
        result[idx - 1] = match[2].trim();
      }
    }
  }
  return result;
}

async function loadScripts() {
  try {
    const res = await fetch(SCRIPTS_SRC, { cache: 'no-cache' });
    if (!res.ok) return [...FALLBACK_SCRIPTS];
    const md = await res.text();
    return parseScriptsMarkdown(md);
  } catch {
    return [...FALLBACK_SCRIPTS];
  }
}

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Removes baked-in gray/white checkerboard background using edge-seeded BFS
 * and soft anti-aliased edge decontamination, then tightly crops to character bounds.
 */
function processNaiLongImage(img, maxAnisotropy) {
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;

  const workCanvas = document.createElement('canvas');
  workCanvas.width = w;
  workCanvas.height = h;
  const ctx = workCanvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, w, h);

  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;

  // Detect whether image already uses true alpha transparency
  let hasNativeAlpha = false;
  for (let i = 3; i < data.length; i += 16) {
    if (data[i] < 245) {
      hasNativeAlpha = true;
      break;
    }
  }

  if (!hasNativeAlpha) {
    const bgMask = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let head = 0;
    let tail = 0;

    const isBgCandidate = (idx) => {
      const o = idx * 4;
      const r = data[o];
      const g = data[o + 1];
      const b = data[o + 2];
      const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
      const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
      const sat = maxC - minC;
      const lum = (r + g + b) / 3;
      return sat <= 5 && lum >= 230;
    };

    const seedPixel = (x, y) => {
      const idx = y * w + x;
      if (!bgMask[idx] && isBgCandidate(idx)) {
        bgMask[idx] = 1;
        queue[tail++] = idx;
      }
    };

    for (let x = 0; x < w; x++) {
      seedPixel(x, 0);
      seedPixel(x, h - 1);
    }
    for (let y = 0; y < h; y++) {
      seedPixel(0, y);
      seedPixel(w - 1, y);
    }

    while (head < tail) {
      const idx = queue[head++];
      const cx = idx % w;
      const cy = (idx - cx) / w;

      if (cx > 0) seedPixel(cx - 1, cy);
      if (cx + 1 < w) seedPixel(cx + 1, cy);
      if (cy > 0) seedPixel(cx, cy - 1);
      if (cy + 1 < h) seedPixel(cx, cy + 1);
    }

    const dirs = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ];

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        const o = idx * 4;
        if (bgMask[idx]) {
          data[o + 3] = 0;
          continue;
        }

        let bgLumSum = 0;
        let bgNeighbors = 0;
        for (let d = 0; d < dirs.length; d++) {
          const nx = x + dirs[d][0];
          const ny = y + dirs[d][1];
          if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
            const nIdx = ny * w + nx;
            if (bgMask[nIdx]) {
              const no = nIdx * 4;
              bgLumSum += (data[no] + data[no + 1] + data[no + 2]) / 3;
              bgNeighbors++;
            }
          }
        }

        if (bgNeighbors > 0) {
          const exp = bgLumSum / bgNeighbors;
          const r = data[o];
          const g = data[o + 1];
          const b = data[o + 2];
          const lum = (r + g + b) / 3;
          const distBg = Math.sqrt(((r - exp) ** 2 + (g - exp) ** 2 + (b - exp) ** 2) / 3);
          if (distBg < 52 && lum > 185) {
            const alpha = Math.min(1, Math.max(0, distBg / 52));
            if (alpha < 0.1) {
              data[o + 3] = 0;
            } else {
              data[o + 3] = Math.round(alpha * 255);
              data[o] = Math.max(0, Math.min(255, Math.round((r - exp * (1 - alpha)) / alpha)));
              data[o + 1] = Math.max(0, Math.min(255, Math.round((g - exp * (1 - alpha)) / alpha)));
              data[o + 2] = Math.max(0, Math.min(255, Math.round((b - exp * (1 - alpha)) / alpha)));
            }
          }
        }
      }
    }
    ctx.putImageData(imageData, 0, 0);
  }

  // Tightly crop non-transparent silhouette with small padding
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 12) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    minX = 0;
    minY = 0;
    maxX = w - 1;
    maxY = h - 1;
  }

  const pad = 4;
  minX = Math.max(0, minX - pad);
  minY = Math.max(0, minY - pad);
  maxX = Math.min(w - 1, maxX + pad);
  maxY = Math.min(h - 1, maxY + pad);

  const cw = maxX - minX + 1;
  const ch = maxY - minY + 1;

  const croppedCanvas = document.createElement('canvas');
  croppedCanvas.width = cw;
  croppedCanvas.height = ch;
  const croppedCtx = croppedCanvas.getContext('2d', { willReadFrequently: true });
  croppedCtx.drawImage(workCanvas, minX, minY, cw, ch, 0, 0, cw, ch);

  const croppedData = croppedCtx.getImageData(0, 0, cw, ch).data;
  const hitMask = new Uint8Array(cw * ch);
  for (let i = 0; i < cw * ch; i++) {
    hitMask[i] = croppedData[i * 4 + 3] > 24 ? 1 : 0;
  }

  const texture = new THREE.CanvasTexture(croppedCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = Math.min(4, maxAnisotropy);
  texture.needsUpdate = true;

  return {
    texture,
    previewUrl: croppedCanvas.toDataURL('image/png'),
    hitMask,
    width: cw,
    height: ch,
  };
}

function createSoftGlowTexture(innerRgba, midRgba, outerRgba, size = 128) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, innerRgba);
  g.addColorStop(0.38, midRgba);
  g.addColorStop(1, outerRgba);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBokehTexture(size = 64) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const half = size / 2;
  const g = ctx.createRadialGradient(half, half, 0, half, half, half);
  g.addColorStop(0, 'rgba(255, 255, 255, 1)');
  g.addColorStop(0.28, 'rgba(255, 245, 210, 0.85)');
  g.addColorStop(0.65, 'rgba(255, 215, 120, 0.28)');
  g.addColorStop(1, 'rgba(255, 215, 120, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFireworkSparkTexture(size = 64) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const half = size / 2;
  const g = ctx.createRadialGradient(half, half, 0, half, half, half);
  g.addColorStop(0, 'rgba(255, 255, 255, 1)');
  g.addColorStop(0.2, 'rgba(255, 255, 255, 0.92)');
  g.addColorStop(0.48, 'rgba(255, 255, 255, 0.35)');
  g.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ==================== Audio Manager with Ducking ====================
class AudioManager {
  constructor(onBgmStateChange, onVoiceStateChange) {
    this.onBgmStateChange = onBgmStateChange;
    this.onVoiceStateChange = onVoiceStateChange;

    this.audioCtx = null;
    this.bgmGain = null;

    // Pre-fetch BGM bytes early so decoding is instant when user enters
    this.bgmArrayBufferPromise = fetch(BGM_SRC)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .catch(() => null);
    this.bgmBuffer = null;
    this.bgmSourceNode = null;
    this.bgmPauseOffset = 0;
    this.bgmStartedAt = 0;

    // Fallback HTMLAudioElement if Web Audio decoding is unavailable
    this.bgmFallbackAudio = null;
    this.usingFallbackElement = false;

    this.isBgmEnabled = false;
    this.isDucked = false;
    this.currentVolume = BGM_NORMAL_VOLUME;
    this.targetVolume = BGM_NORMAL_VOLUME;
    this.volumeRaf = null;
    this.activeVoice = null;
  }

  _ensureContext() {
    if (!this.audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      try {
        this.audioCtx = new AudioCtx();
        this.bgmGain = this.audioCtx.createGain();
        this.bgmGain.gain.value = this.currentVolume;
        this.bgmGain.connect(this.audioCtx.destination);
        this.audioCtx.addEventListener('statechange', () => {
          if (
            this.isBgmEnabled &&
            this.audioCtx &&
            (this.audioCtx.state === 'suspended' || this.audioCtx.state === 'interrupted')
          ) {
            this.audioCtx.resume().catch(() => {});
          }
        });
      } catch {
        this.audioCtx = null;
        this.bgmGain = null;
        return false;
      }
    }

    if (this.audioCtx.state === 'suspended' || this.audioCtx.state === 'interrupted') {
      this.audioCtx.resume().catch(() => {});
    }
    return true;
  }

  _applyGain(vol) {
    const clamped = Math.min(1, Math.max(0, vol));
    this.currentVolume = clamped;

    if (this.bgmGain && this.audioCtx) {
      this.bgmGain.gain.setValueAtTime(clamped, this.audioCtx.currentTime);
    }
    if (this.usingFallbackElement && this.bgmFallbackAudio) {
      this.bgmFallbackAudio.volume = clamped;
    }
  }

  _setBgmTargetVolume(targetVolume) {
    const clampedTarget = Math.min(1, Math.max(0, targetVolume));
    this.targetVolume = clampedTarget;

    if (this.volumeRaf) {
      cancelAnimationFrame(this.volumeRaf);
      this.volumeRaf = null;
    }

    const startVol = this.currentVolume;
    const startTime = performance.now();
    const duration = 320;

    const step = (now) => {
      const t = Math.min(1, Math.max(0, (now - startTime) / duration));
      const eased = 1 - (1 - t) ** 3;
      this._applyGain(startVol + (clampedTarget - startVol) * eased);
      if (t < 1) {
        this.volumeRaf = requestAnimationFrame(step);
      } else {
        this.volumeRaf = null;
      }
    };
    this.volumeRaf = requestAnimationFrame(step);
  }

  _stopSourceNode() {
    if (this.bgmSourceNode) {
      try {
        this.bgmSourceNode.stop();
        this.bgmSourceNode.disconnect();
      } catch {
        // Ignore already-stopped source node errors
      }
      this.bgmSourceNode = null;
    }
  }

  _startSourceNode() {
    if (!this.bgmBuffer || !this.audioCtx || !this.bgmGain) return;
    this._stopSourceNode();

    const source = this.audioCtx.createBufferSource();
    source.buffer = this.bgmBuffer;
    source.loop = true;
    source.connect(this.bgmGain);

    const offset = this.bgmBuffer.duration > 0 ? this.bgmPauseOffset % this.bgmBuffer.duration : 0;
    source.start(0, offset);
    this.bgmStartedAt = this.audioCtx.currentTime - offset;
    this.bgmSourceNode = source;
    this.usingFallbackElement = false;
  }

  _restoreBgmIfEnabled() {
    this.isDucked = false;
    if (!this.isBgmEnabled) return;

    if (this.audioCtx && (this.audioCtx.state === 'suspended' || this.audioCtx.state === 'interrupted')) {
      this.audioCtx.resume().catch(() => {});
    }
    this._setBgmTargetVolume(BGM_NORMAL_VOLUME);

    if (this.usingFallbackElement && this.bgmFallbackAudio && this.bgmFallbackAudio.paused) {
      this.bgmFallbackAudio.play().catch(() => {});
    }
  }

  async startBgm() {
    const hasCtx = this._ensureContext();
    this.isBgmEnabled = true;
    const desiredVol = this.isDucked ? BGM_DUCKED_VOLUME : BGM_NORMAL_VOLUME;
    this._applyGain(desiredVol);
    this.targetVolume = desiredVol;
    this.onBgmStateChange(true);

    if (hasCtx && !this.bgmBuffer) {
      try {
        const raw = await this.bgmArrayBufferPromise;
        if (raw && this.audioCtx) {
          this.bgmBuffer = await this.audioCtx.decodeAudioData(raw.slice(0));
        }
      } catch {
        this.bgmBuffer = null;
      }
    }

    if (!this.isBgmEnabled) return;

    if (hasCtx && this.bgmBuffer) {
      if (this.audioCtx.state === 'suspended' || this.audioCtx.state === 'interrupted') {
        try {
          await this.audioCtx.resume();
        } catch {
          // Ignore resume errors; user interaction will retry
        }
      }
      this._startSourceNode();
      return;
    }

    // Fallback to HTMLAudioElement if Web Audio decoding failed
    if (!this.bgmFallbackAudio) {
      this.bgmFallbackAudio = new Audio(BGM_SRC);
      this.bgmFallbackAudio.loop = true;
      this.bgmFallbackAudio.preload = 'auto';
    }
    this.usingFallbackElement = true;
    this.bgmFallbackAudio.volume = this.currentVolume;
    try {
      await this.bgmFallbackAudio.play();
    } catch {
      this.isBgmEnabled = false;
      this.onBgmStateChange(false);
    }
  }

  async toggleBgm() {
    if (this.isBgmEnabled) {
      this.isBgmEnabled = false;
      if (this.volumeRaf) {
        cancelAnimationFrame(this.volumeRaf);
        this.volumeRaf = null;
      }
      if (this.bgmSourceNode && this.bgmBuffer && this.audioCtx) {
        this.bgmPauseOffset =
          this.bgmBuffer.duration > 0
            ? (this.audioCtx.currentTime - this.bgmStartedAt) % this.bgmBuffer.duration
            : 0;
        this._stopSourceNode();
      }
      if (this.bgmFallbackAudio) {
        this.bgmFallbackAudio.pause();
      }
      this.onBgmStateChange(false);
    } else {
      await this.startBgm();
    }
  }

  playVoice(index) {
    this.stopVoice({ restoreBgm: false });

    this.isDucked = true;
    if (this.isBgmEnabled) {
      if (this.audioCtx && (this.audioCtx.state === 'suspended' || this.audioCtx.state === 'interrupted')) {
        this.audioCtx.resume().catch(() => {});
      }
      this._setBgmTargetVolume(BGM_DUCKED_VOLUME);
    }

    const voice = new Audio(`assets/voices/voice-${index}.mp3`);
    voice.preload = 'auto';
    this.activeVoice = voice;
    this.onVoiceStateChange(true, '奶龙正在为你送上语音祝福…');

    voice.onended = () => {
      if (this.activeVoice !== voice) return;
      this.activeVoice = null;
      this._restoreBgmIfEnabled();
      this.onVoiceStateChange(false, '祝福已送达，点击可重听语音');
    };

    voice.onerror = () => {
      if (this.activeVoice !== voice) return;
      this.activeVoice = null;
      this._restoreBgmIfEnabled();
      this.onVoiceStateChange(false, '语音播放暂不可用');
    };

    voice.play().catch(() => {
      if (this.activeVoice !== voice) return;
      this._restoreBgmIfEnabled();
      this.onVoiceStateChange(false, '点击“重听语音”播放祝福');
    });
  }

  stopVoice({ restoreBgm = true } = {}) {
    if (this.activeVoice) {
      this.activeVoice.onended = null;
      this.activeVoice.onerror = null;
      this.activeVoice.pause();
      this.activeVoice.currentTime = 0;
      this.activeVoice = null;
    }
    if (restoreBgm) {
      this._restoreBgmIfEnabled();
      this.onVoiceStateChange(false, '');
    }
  }
}

// ==================== 3D Tree Builder Helpers ====================
function createStarTopper() {
  const group = new THREE.Group();

  const outerR = 0.56;
  const innerR = 0.23;
  const points = 5;
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points + Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.09,
    bevelSize: 0.06,
    bevelSegments: 2,
  });
  extrudeGeo.center();

  const starMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xffe178).multiplyScalar(2.15),
    toneMapped: false,
  });
  const starMesh = new THREE.Mesh(extrudeGeo, starMat);
  group.add(starMesh);

  // Orbiting glowing ring around topper
  const orbitRingGeo = new THREE.TorusGeometry(0.76, 0.015, 10, 64);
  const orbitRingMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xfff1ba).multiplyScalar(1.65),
    toneMapped: false,
    transparent: true,
    opacity: 0.85,
  });
  const orbitRing = new THREE.Mesh(orbitRingGeo, orbitRingMat);
  orbitRing.rotation.x = Math.PI * 0.36;
  group.add(orbitRing);

  // Soft golden halo sprite behind star
  const haloTex = createSoftGlowTexture(
    'rgba(255, 248, 210, 0.95)',
    'rgba(255, 212, 102, 0.42)',
    'rgba(255, 180, 60, 0)',
    256
  );
  const haloMat = new THREE.SpriteMaterial({
    map: haloTex,
    color: new THREE.Color(0xffdf85).multiplyScalar(1.35),
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const haloSprite = new THREE.Sprite(haloMat);
  haloSprite.scale.set(3.2, 3.2, 1);
  group.add(haloSprite);

  return { group, starMesh, orbitRing, haloSprite };
}

function createSkyDome() {
  const geo = new THREE.SphereGeometry(68, 32, 24);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTopColor: { value: new THREE.Color('#090a0f') },
      uMidColor: { value: new THREE.Color('#141622') },
      uBottomColor: { value: new THREE.Color('#090a0f') },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uBottomColor;
      varying vec3 vWorldPos;
      void main() {
        float len = length(vWorldPos);
        float h = len > 0.0001 ? vWorldPos.y / len : 0.0;
        vec3 col = mix(uBottomColor, uMidColor, smoothstep(-0.35, 0.08, h));
        col = mix(col, uTopColor, smoothstep(0.08, 0.78, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return new THREE.Mesh(geo, mat);
}

function getSnowHeight(x, z) {
  const r = Math.hypot(x, z);
  // Keep tree base & golden floor rings flat, then smoothly rise into gentle drifts
  const flatBlend = THREE.MathUtils.smoothstep(r, 4.7, 8.6);
  const drift =
    Math.sin(x * 0.24) * Math.cos(z * 0.22) * 0.36 +
    Math.sin(x * 0.55 + z * 0.42) * 0.14 +
    Math.cos(r * 0.34) * 0.16;
  return drift * flatBlend;
}

function createSnowTerrainAndRings() {
  const floorGroup = new THREE.Group();

  // Gently undulating snowfield plane with radial vertex color fade to midnight sky
  const size = 96;
  const segs = 72;
  const snowGeo = new THREE.PlaneGeometry(size, size, segs, segs);
  snowGeo.rotateX(-Math.PI / 2);

  const posAttr = snowGeo.attributes.position;
  const colors = new Float32Array(posAttr.count * 3);
  const snowInner = new THREE.Color(0xe6effc);
  const snowOuter = new THREE.Color(0xc5d4ee);
  const skyFade = new THREE.Color(0x090a0f);
  const tmp = new THREE.Color();

  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const y = getSnowHeight(x, z);
    posAttr.setY(i, y);

    const r = Math.hypot(x, z);
    const driftTint = THREE.MathUtils.clamp((y + 0.35) / 0.85, 0, 1);
    tmp.copy(snowOuter).lerp(snowInner, driftTint);

    // Seamless blend into deep midnight horizon beyond r = 18..42
    const horizonFade = THREE.MathUtils.smoothstep(r, 17, 43);
    tmp.lerp(skyFade, horizonFade);

    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  snowGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  snowGeo.computeVertexNormals();

  const snowMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.86,
    metalness: 0.04,
  });
  const snowMesh = new THREE.Mesh(snowGeo, snowMat);
  snowMesh.position.y = 0;
  floorGroup.add(snowMesh);

  // Subtle specular snow glints scattered across the winter snowfield
  const glintCount = 420;
  const glintGeo = new THREE.BufferGeometry();
  const glintPos = new Float32Array(glintCount * 3);
  const glintCol = new Float32Array(glintCount * 3);
  const glintSeeds = new Float32Array(glintCount * 2);

  for (let i = 0; i < glintCount; i++) {
    const r = 1.5 + Math.pow(Math.random(), 0.72) * 21.0;
    const a = Math.random() * Math.PI * 2;
    const gx = Math.cos(a) * r;
    const gz = Math.sin(a) * r;
    const gy = getSnowHeight(gx, gz) + 0.03;
    glintPos[i * 3] = gx;
    glintPos[i * 3 + 1] = gy;
    glintPos[i * 3 + 2] = gz;

    const isWarm = r < 6.0 && Math.random() < 0.55;
    glintCol[i * 3] = isWarm ? 1.0 : 0.85;
    glintCol[i * 3 + 1] = isWarm ? 0.9 : 0.93;
    glintCol[i * 3 + 2] = isWarm ? 0.65 : 1.0;

    glintSeeds[i * 2] = 1.6 + Math.random() * 2.8;
    glintSeeds[i * 2 + 1] = Math.random() * Math.PI * 2;
  }
  glintGeo.setAttribute(
    'position',
    new THREE.BufferAttribute(glintPos, 3)
  );
  glintGeo.setAttribute(
    'color',
    new THREE.BufferAttribute(glintCol, 3).setUsage(THREE.DynamicDrawUsage)
  );
  const glintPoints = new THREE.Points(
    glintGeo,
    new THREE.PointsMaterial({
      size: 0.1,
      map: createFireworkSparkTexture(48),
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    })
  );
  floorGroup.add(glintPoints);

  // Soft warm reflection glow directly under the tree on the snow
  const floorGlowTex = createSoftGlowTexture(
    'rgba(255, 224, 145, 0.46)',
    'rgba(255, 195, 90, 0.18)',
    'rgba(255, 180, 70, 0)',
    256
  );
  const floorGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(8.6, 8.6),
    new THREE.MeshBasicMaterial({
      map: floorGlowTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  floorGlow.rotation.x = -Math.PI / 2;
  floorGlow.position.y = 0.018;
  floorGroup.add(floorGlow);

  // Concentric glowing golden/white floor rings resting cleanly atop the flat snow pad
  const ringSpecs = [
    { inner: 3.55, outer: 3.61, color: 0xffd978, intensity: 1.55, opacity: 0.9 },
    { inner: 4.18, outer: 4.22, color: 0xfff0c8, intensity: 1.45, opacity: 0.72 },
    { inner: 4.92, outer: 4.95, color: 0xffca63, intensity: 1.35, opacity: 0.5 },
  ];

  const rings = [];
  for (const spec of ringSpecs) {
    const ringGeo = new THREE.RingGeometry(spec.inner, spec.outer, 128);
    const ringMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(spec.color).multiplyScalar(spec.intensity),
      toneMapped: false,
      transparent: true,
      opacity: spec.opacity,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.028;
    floorGroup.add(ring);
    rings.push({ mesh: ring, baseOpacity: spec.opacity });
  }

  // Orbiting stardust ring dots around r = 4.55
  const dotCount = 48;
  const dotGeo = new THREE.BufferGeometry();
  const dotPos = new Float32Array(dotCount * 3);
  for (let i = 0; i < dotCount; i++) {
    const a = (i / dotCount) * Math.PI * 2;
    dotPos[i * 3] = Math.cos(a) * 4.55;
    dotPos[i * 3 + 1] = 0.045;
    dotPos[i * 3 + 2] = Math.sin(a) * 4.55;
  }
  dotGeo.setAttribute('position', new THREE.BufferAttribute(dotPos, 3));
  const dotPoints = new THREE.Points(
    dotGeo,
    new THREE.PointsMaterial({
      size: 0.14,
      map: createBokehTexture(64),
      color: new THREE.Color(0xffe79c).multiplyScalar(1.6),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    })
  );
  floorGroup.add(dotPoints);

  return { floorGroup, rings, dotPoints, glintPoints, glintSeeds, glintCol };
}

function createSnowman() {
  const group = new THREE.Group();
  const posX = 3.72;
  const posZ = 1.72;
  const baseY = getSnowHeight(posX, posZ);
  group.position.set(posX, baseY, posZ);
  group.rotation.y = -0.45;

  const swayPivot = new THREE.Group();
  group.add(swayPivot);

  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xf4f8ff,
    roughness: 0.85,
    metalness: 0.02,
    emissive: new THREE.Color(0x162238),
    emissiveIntensity: 0.24,
  });

  const coalMat = new THREE.MeshStandardMaterial({
    color: 0x14161e,
    roughness: 0.25,
    metalness: 0.15,
  });

  const redKnitMat = new THREE.MeshStandardMaterial({
    color: 0xc92a3b,
    roughness: 0.85,
    emissive: new THREE.Color(0x3a070c),
    emissiveIntensity: 0.22,
  });

  const goldAccentMat = new THREE.MeshStandardMaterial({
    color: 0xffd268,
    roughness: 0.35,
    metalness: 0.45,
    emissive: new THREE.Color(0x5a3d08),
    emissiveIntensity: 0.3,
  });

  const carrotMat = new THREE.MeshStandardMaterial({
    color: 0xff7b28,
    roughness: 0.6,
    emissive: new THREE.Color(0x471700),
    emissiveIntensity: 0.2,
  });

  const twigMat = new THREE.MeshStandardMaterial({
    color: 0x4b311e,
    roughness: 0.92,
  });

  // Plump snow body & head
  const bodyMesh = new THREE.Mesh(new THREE.SphereGeometry(0.54, 28, 22), snowMat);
  bodyMesh.scale.set(1.06, 0.9, 1.06);
  bodyMesh.position.y = 0.45;
  swayPivot.add(bodyMesh);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.36, 28, 22), snowMat);
  headMesh.scale.set(1.04, 0.94, 1.04);
  headMesh.position.y = 1.15;
  swayPivot.add(headMesh);

  // Cozy red & gold knitted scarf around neck
  const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.072, 14, 32), redKnitMat);
  scarfRing.rotation.x = Math.PI / 2;
  scarfRing.position.y = 0.87;
  swayPivot.add(scarfRing);

  const scarfGoldTrim = new THREE.Mesh(new THREE.TorusGeometry(0.315, 0.017, 10, 32), goldAccentMat);
  scarfGoldTrim.rotation.x = Math.PI / 2;
  scarfGoldTrim.position.y = 0.84;
  swayPivot.add(scarfGoldTrim);

  // Hanging scarf tails on front chest
  const tail1 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.32, 0.05), redKnitMat);
  tail1.position.set(0.16, 0.72, 0.35);
  tail1.rotation.set(-0.22, 0.15, -0.18);
  swayPivot.add(tail1);

  const tailTip1 = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.045, 0.054), goldAccentMat);
  tailTip1.position.set(0.19, 0.56, 0.38);
  tailTip1.rotation.set(-0.22, 0.15, -0.18);
  swayPivot.add(tailTip1);

  const tail2 = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.24, 0.045), redKnitMat);
  tail2.position.set(0.27, 0.76, 0.29);
  tail2.rotation.set(-0.18, 0.3, -0.32);
  swayPivot.add(tail2);

  // Coal buttons on belly
  const buttonHeights = [0.64, 0.48, 0.32];
  const buttonZ = [0.51, 0.56, 0.52];
  buttonHeights.forEach((bh, idx) => {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 12), coalMat);
    btn.position.set(0, bh, buttonZ[idx]);
    swayPivot.add(btn);
  });

  // Facial details: glossy coal eyes, carrot nose, cheerful coal smile
  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 14), coalMat);
    eye.position.set(side * 0.125, 1.23, 0.32);
    swayPivot.add(eye);

    const glint = new THREE.Mesh(
      new THREE.SphereGeometry(0.011, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    glint.position.set(side * 0.132, 1.245, 0.356);
    swayPivot.add(glint);
  });

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.22, 16), carrotMat);
  nose.rotation.x = Math.PI / 2 + 0.08;
  nose.position.set(0, 1.15, 0.43);
  swayPivot.add(nose);

  for (let i = -2; i <= 2; i++) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), coalMat);
    const angle = i * 0.24;
    dot.position.set(Math.sin(angle) * 0.12, 1.04 + (i * i) * 0.008, 0.34 - Math.abs(i) * 0.012);
    swayPivot.add(dot);
  }

  // Dark brown forked twig arms
  [-1, 1].forEach((side) => {
    const armGroup = new THREE.Group();
    armGroup.position.set(side * 0.46, 0.68, 0.04);
    armGroup.rotation.z = side * -0.58;
    armGroup.rotation.y = side * 0.18;

    const mainTwig = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, 0.56, 8), twigMat);
    mainTwig.position.y = 0.24;
    armGroup.add(mainTwig);

    const fork1 = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.017, 0.17, 6), twigMat);
    fork1.position.set(side * 0.05, 0.49, 0.02);
    fork1.rotation.z = side * -0.55;
    armGroup.add(fork1);

    const fork2 = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.016, 0.14, 6), twigMat);
    fork2.position.set(side * -0.04, 0.52, -0.02);
    fork2.rotation.z = side * 0.45;
    armGroup.add(fork2);

    swayPivot.add(armGroup);
  });

  // Classic top hat tilted playfully with red/gold ribbon & holly berry accent
  const hatGroup = new THREE.Group();
  hatGroup.position.set(0.04, 1.44, -0.01);
  hatGroup.rotation.set(0.08, 0.1, -0.15);

  const hatMat = new THREE.MeshStandardMaterial({
    color: 0x191d2b,
    roughness: 0.58,
    metalness: 0.12,
  });

  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.47, 0.042, 32), hatMat);
  hatGroup.add(brim);

  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.26, 0.4, 32), hatMat);
  crown.position.y = 0.21;
  hatGroup.add(crown);

  const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.274, 0.268, 0.085, 32), redKnitMat);
  ribbon.position.y = 0.075;
  hatGroup.add(ribbon);

  const ribbonGold = new THREE.Mesh(new THREE.CylinderGeometry(0.278, 0.276, 0.018, 32), goldAccentMat);
  ribbonGold.position.y = 0.036;
  hatGroup.add(ribbonGold);

  // Tiny holly leaf & berry detail on hat band
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x1e6b3a, roughness: 0.65 });
  const berryMat = new THREE.MeshStandardMaterial({
    color: 0xe6293d,
    roughness: 0.3,
    emissive: new THREE.Color(0x550812),
    emissiveIntensity: 0.45,
  });
  [-1, 1].forEach((side) => {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), leafMat);
    leaf.scale.set(1.4, 0.55, 0.35);
    leaf.position.set(0.18 + side * 0.03, 0.095, 0.21);
    leaf.rotation.set(0, -0.5, side * 0.45);
    hatGroup.add(leaf);
  });
  const berry1 = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 10), berryMat);
  berry1.position.set(0.18, 0.09, 0.238);
  hatGroup.add(berry1);
  const berry2 = new THREE.Mesh(new THREE.SphereGeometry(0.021, 10, 10), berryMat);
  berry2.position.set(0.21, 0.072, 0.228);
  hatGroup.add(berry2);

  swayPivot.add(hatGroup);

  return { group, swayPivot, baseY };
}

class HeartFireworksSystem {
  constructor(scene) {
    this.maxParticles = 2400;
    this.maxActiveFireworks = 12;
    this.positions = new Float32Array(this.maxParticles * 3);
    this.colors = new Float32Array(this.maxParticles * 3);

    // Flat typed arrays for zero-allocation particle updates
    this.vx = new Float32Array(this.maxParticles);
    this.vy = new Float32Array(this.maxParticles);
    this.vz = new Float32Array(this.maxParticles);
    this.age = new Float32Array(this.maxParticles);
    this.maxAge = new Float32Array(this.maxParticles);
    this.baseR = new Float32Array(this.maxParticles);
    this.baseG = new Float32Array(this.maxParticles);
    this.baseB = new Float32Array(this.maxParticles);
    this.hdrScale = new Float32Array(this.maxParticles);
    this.drag = new Float32Array(this.maxParticles);
    this.gravity = new Float32Array(this.maxParticles);
    this.phase = new Float32Array(this.maxParticles);
    this.glitterMode = new Uint8Array(this.maxParticles);
    this.active = new Uint8Array(this.maxParticles);
    this.cursor = 0;

    for (let i = 0; i < this.maxParticles; i++) {
      this.positions[i * 3 + 1] = -999;
    }

    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(this.positions, 3).setUsage(THREE.DynamicDrawUsage)
    );
    this.geometry.setAttribute(
      'color',
      new THREE.BufferAttribute(this.colors, 3).setUsage(THREE.DynamicDrawUsage)
    );

    this.points = new THREE.Points(
      this.geometry,
      new THREE.PointsMaterial({
        size: 0.42,
        map: createFireworkSparkTexture(64),
        vertexColors: true,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
        fog: false,
      })
    );
    this.points.frustumCulled = false;
    scene.add(this.points);

    this.palettes = [
      [new THREE.Color(0xff3d8b), new THREE.Color(0xffe299)], // Hot rose pink + champagne gold
      [new THREE.Color(0x3ae8ff), new THREE.Color(0xbd85ff)], // Electric cyan + lavender violet
      [new THREE.Color(0xff6e42), new THREE.Color(0xffe866)], // Coral orange + warm yellow
      [new THREE.Color(0x45ffb3), new THREE.Color(0x57b8ff)], // Emerald mint + sky blue
      [new THREE.Color(0xff4be0), new THREE.Color(0xff2a55)], // Magenta + ruby red
    ];
    this.rainbowPalette = [
      new THREE.Color(0xff4e88),
      new THREE.Color(0xffd859),
      new THREE.Color(0x45f5b0),
      new THREE.Color(0x4ae3ff),
      new THREE.Color(0xb97cff),
    ];
    this.paletteIdx = 0;
    this.burstCounter = 0;

    // Pre-allocated rocket & burst lifetime tracking pools (max 12 active fireworks)
    this.rockets = [];
    this.burstTimers = [];
    this.nextAutoLaunch = 0.05;
    this.launchQueue = [0.05, 0.28, 0.55];
  }

  _allocParticle(px, py, pz, vx, vy, vz, color, hdr, maxAge, drag, gravity, glitter = 0) {
    for (let attempt = 0; attempt < this.maxParticles; attempt++) {
      const idx = (this.cursor + attempt) % this.maxParticles;
      if (!this.active[idx]) {
        this.cursor = (idx + 1) % this.maxParticles;
        this.active[idx] = 1;
        this.positions[idx * 3] = px;
        this.positions[idx * 3 + 1] = py;
        this.positions[idx * 3 + 2] = pz;
        this.vx[idx] = vx;
        this.vy[idx] = vy;
        this.vz[idx] = vz;
        this.age[idx] = 0;
        this.maxAge[idx] = maxAge;
        this.baseR[idx] = color.r;
        this.baseG[idx] = color.g;
        this.baseB[idx] = color.b;
        this.hdrScale[idx] = hdr;
        this.drag[idx] = drag;
        this.gravity[idx] = gravity;
        this.phase[idx] = Math.random() * Math.PI * 2;
        this.glitterMode[idx] = glitter;
        return;
      }
    }
  }

  _pickPalette() {
    this.burstCounter++;
    if (this.burstCounter % 6 === 0) {
      return { isRainbow: true, colors: this.rainbowPalette };
    }
    const step = 1 + Math.floor(Math.random() * 2);
    this.paletteIdx = (this.paletteIdx + step) % this.palettes.length;
    return { isRainbow: false, colors: this.palettes[this.paletteIdx] };
  }

  launchBurstAtAngle(angle = Math.random() * Math.PI * 2) {
    if (this.rockets.length + this.burstTimers.length >= this.maxActiveFireworks) return;

    const r = 16 + Math.random() * 18;
    const burstY = 8 + Math.random() * 14;
    const burstPos = new THREE.Vector3(Math.cos(angle) * r, burstY, Math.sin(angle) * r);

    const startPos = new THREE.Vector3(
      burstPos.x + (Math.random() - 0.5) * 1.8,
      0.4,
      burstPos.z + (Math.random() - 0.5) * 1.8
    );

    // Orient heart plane to face scene center (lookAt(0, burstY, 0))
    const toCenter = new THREE.Vector3(-burstPos.x, 0, -burstPos.z).normalize();
    const worldUp = new THREE.Vector3(0, 1, 0);
    const heartRight = new THREE.Vector3().crossVectors(worldUp, toCenter).normalize();

    this.rockets.push({
      startPos,
      burstPos,
      heartRight,
      toCenter,
      paletteInfo: this._pickPalette(),
      scaleMul: 0.7 + Math.random() * 0.7, // 0.7x to 1.4x
      age: 0,
      duration: 0.42 + Math.random() * 0.34,
      trailAccum: 0,
    });
  }

  launchCelebrationSalvo(camera, target) {
    // Launch 2 vivid bursts into the sky hemisphere ahead of the viewer
    const forward = new THREE.Vector3().subVectors(target, camera.position);
    forward.y = 0;
    if (forward.lengthSq() < 0.001) forward.set(0, 0, -1);
    forward.normalize();
    const baseAngle = Math.atan2(forward.z, forward.x);

    this.launchBurstAtAngle(baseAngle - (0.28 + Math.random() * 0.38));
    this.launchBurstAtAngle(baseAngle + (0.28 + Math.random() * 0.38));
  }

  _explodeHeart(rocket) {
    const { burstPos, heartRight, toCenter, paletteInfo, scaleMul } = rocket;
    const { isRainbow, colors } = paletteInfo;
    const heartScale = 0.165 * scaleMul;
    const tilt = (Math.random() - 0.5) * 0.24;
    const cosTilt = Math.cos(tilt);
    const sinTilt = Math.sin(tilt);

    const contourCount = 84;
    const coreCount = 44;
    const glitterCount = 18;
    const total = contourCount + coreCount + glitterCount;
    let maxBurstLife = 0;

    for (let i = 0; i < total; i++) {
      const isCore = i >= contourCount && i < contourCount + coreCount;
      const isGlitter = i >= contourCount + coreCount;
      const t = isCore || isGlitter
        ? Math.random() * Math.PI * 2
        : (i / contourCount) * Math.PI * 2;
      const sinT = Math.sin(t);
      const hxRaw = 16 * sinT * sinT * sinT;
      const hyRaw =
        13 * Math.cos(t) -
        5 * Math.cos(2 * t) -
        2 * Math.cos(3 * t) -
        Math.cos(4 * t) +
        2.2;

      const radialFactor = isCore
        ? 0.12 + Math.pow(Math.random(), 0.62) * 0.74
        : isGlitter
          ? 0.4 + Math.random() * 0.65
          : 0.96 + Math.random() * 0.08;
      const hx = hxRaw * radialFactor * heartScale;
      const hy = hyRaw * radialFactor * heartScale;

      const tx = hx * cosTilt - hy * sinTilt;
      const ty = hx * sinTilt + hy * cosTilt;
      const tz = (Math.random() - 0.5) * (isCore ? 1.05 : 0.48);

      const speedMul = isGlitter ? 2.15 : 2.55;
      const vx = (heartRight.x * tx + toCenter.x * tz) * speedMul;
      const vy = ty * speedMul + 0.42;
      const vz = (heartRight.z * tx + toCenter.z * tz) * speedMul;

      let col;
      if (isRainbow) {
        const cIdx = Math.floor(((t / (Math.PI * 2)) * colors.length + i * 0.1) % colors.length);
        col = colors[cIdx];
      } else {
        col = isCore || isGlitter || i % 3 === 0 ? colors[1] : colors[0];
      }

      const life = 2.2 + Math.random() * 1.3; // 2.2s - 3.5s
      if (life > maxBurstLife) maxBurstLife = life;

      this._allocParticle(
        burstPos.x,
        burstPos.y,
        burstPos.z,
        vx,
        vy,
        vz,
        col,
        isGlitter ? 2.7 : isCore ? 2.15 : 2.55,
        life,
        isGlitter ? 1.65 : isCore ? 2.45 : 2.22,
        isGlitter ? 0.88 : 0.48,
        isGlitter ? 1 : 0
      );
    }

    this.burstTimers.push(maxBurstLife);
  }

  update(dt, elapsed) {
    // Decrement active burst timers
    for (let i = this.burstTimers.length - 1; i >= 0; i--) {
      this.burstTimers[i] -= dt;
      if (this.burstTimers[i] <= 0) {
        this.burstTimers.splice(i, 1);
      }
    }

    // Immediate opening salvos
    for (let i = this.launchQueue.length - 1; i >= 0; i--) {
      this.launchQueue[i] -= dt;
      if (this.launchQueue[i] <= 0) {
        this.launchBurstAtAngle(Math.random() * Math.PI * 2);
        this.launchQueue.splice(i, 1);
      }
    }

    // Continuous 360° staggered firework launches every 0.45s - 0.85s
    this.nextAutoLaunch -= dt;
    if (this.nextAutoLaunch <= 0) {
      const baseAngle = Math.random() * Math.PI * 2;
      this.launchBurstAtAngle(baseAngle);

      const activeCount = this.rockets.length + this.burstTimers.length;
      const roll = Math.random();
      if (activeCount < this.maxActiveFireworks - 1 && roll < 0.36) {
        this.launchBurstAtAngle(baseAngle + 1.1 + Math.random() * 1.6);
      }
      if (activeCount < this.maxActiveFireworks - 2 && roll < 0.14) {
        this.launchBurstAtAngle(baseAngle + 3.4 + Math.random() * 1.4);
      }

      this.nextAutoLaunch = 0.45 + Math.random() * 0.4;
    }

    // Update rising rockets & emit glittering rocket trails
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.age += dt;
      const p = Math.min(1, r.age / r.duration);
      const easedY = 1 - (1 - p) ** 2;

      const curX = THREE.MathUtils.lerp(r.startPos.x, r.burstPos.x, p);
      const curY = THREE.MathUtils.lerp(r.startPos.y, r.burstPos.y, easedY);
      const curZ = THREE.MathUtils.lerp(r.startPos.z, r.burstPos.z, p);

      r.trailAccum += dt;
      if (r.trailAccum >= 0.016) {
        r.trailAccum = 0;
        const trailCol = r.paletteInfo.colors[1 % r.paletteInfo.colors.length];
        this._allocParticle(
          curX + (Math.random() - 0.5) * 0.1,
          curY,
          curZ + (Math.random() - 0.5) * 0.1,
          (Math.random() - 0.5) * 0.55,
          -1.0 - Math.random() * 0.75,
          (Math.random() - 0.5) * 0.55,
          trailCol,
          2.35,
          0.38,
          1.35,
          0.85,
          1
        );
      }

      if (p >= 1) {
        this._explodeHeart(r);
        this.rockets.splice(i, 1);
      }
    }

    // Step all pooled particles
    let hasChanges = false;
    for (let i = 0; i < this.maxParticles; i++) {
      if (!this.active[i]) continue;
      hasChanges = true;

      this.age[i] += dt;
      const life = this.age[i] / this.maxAge[i];
      if (life >= 1) {
        this.active[i] = 0;
        this.positions[i * 3 + 1] = -999;
        this.colors[i * 3] = 0;
        this.colors[i * 3 + 1] = 0;
        this.colors[i * 3 + 2] = 0;
        continue;
      }

      const damping = Math.exp(-this.drag[i] * dt);
      this.vx[i] *= damping;
      this.vy[i] = this.vy[i] * damping - this.gravity[i] * dt;
      this.vz[i] *= damping;

      const o = i * 3;
      this.positions[o] += this.vx[i] * dt;
      this.positions[o + 1] += this.vy[i] * dt;
      this.positions[o + 2] += this.vz[i] * dt;

      const fade = life < 0.1 ? life / 0.1 : Math.pow(Math.max(0, 1 - (life - 0.1) / 0.9), 1.45);
      const twinkle = this.glitterMode[i]
        ? 0.35 + 0.65 * Math.pow(Math.max(0, 0.5 + 0.5 * Math.sin(elapsed * 22 + this.phase[i])), 2)
        : 0.68 + 0.32 * Math.sin(elapsed * 16 + this.phase[i]);
      const intensity = this.hdrScale[i] * fade * twinkle;

      this.colors[o] = this.baseR[i] * intensity;
      this.colors[o + 1] = this.baseG[i] * intensity;
      this.colors[o + 2] = this.baseB[i] * intensity;
    }

    if (hasChanges) {
      this.geometry.attributes.position.needsUpdate = true;
      this.geometry.attributes.color.needsUpdate = true;
    }
  }
}

function buildSpiralRibbonsAndLights() {
  const group = new THREE.Group();
  const curves = [];

  const createSpiralCurve = (turns, phaseOffset, yStart, yEnd, rStart, rEnd) => {
    const pts = [];
    const steps = 160;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const y = THREE.MathUtils.lerp(yStart, yEnd, t);
      const r = THREE.MathUtils.lerp(rStart, rEnd, Math.pow(t, 0.95));
      const angle = t * Math.PI * 2 * turns + phaseOffset;
      pts.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
    }
    return new THREE.CatmullRomCurve3(pts);
  };

  // Main warm-gold light ribbon
  const mainCurve = createSpiralCurve(6.2, 0.25, 0.85, 9.75, 3.62, 0.26);
  curves.push(mainCurve);
  const mainTube = new THREE.Mesh(
    new THREE.TubeGeometry(mainCurve, 300, 0.021, 8, false),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(0xffd268).multiplyScalar(1.65),
      toneMapped: false,
      transparent: true,
      opacity: 0.88,
    })
  );
  group.add(mainTube);

  // Secondary delicate warm-white fairy ribbon
  const subCurve = createSpiralCurve(6.2, Math.PI + 0.25, 0.95, 9.65, 3.45, 0.28);
  curves.push(subCurve);
  const subTube = new THREE.Mesh(
    new THREE.TubeGeometry(subCurve, 280, 0.012, 6, false),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(0xfff1c6).multiplyScalar(1.45),
      toneMapped: false,
      transparent: true,
      opacity: 0.68,
    })
  );
  group.add(subTube);

  // Instanced mini fairy lights along both spiral ribbons
  const bulbCount = 176;
  const bulbGeo = new THREE.SphereGeometry(0.042, 8, 8);
  const bulbMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    toneMapped: false,
  });
  const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, bulbCount);
  const bulbMeta = [];
  const dummy = new THREE.Object3D();
  const baseColors = [new THREE.Color(0xffe082), new THREE.Color(0xfff4d0), new THREE.Color(0xffb86b)];

  for (let i = 0; i < bulbCount; i++) {
    const curve = curves[i % 2];
    const t = (Math.floor(i / 2) + 0.5) / (bulbCount / 2);
    const pos = curve.getPointAt(t);
    dummy.position.copy(pos);
    const scale = THREE.MathUtils.lerp(1.15, 0.72, t);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    bulbs.setMatrixAt(i, dummy.matrix);

    const col = baseColors[i % baseColors.length].clone();
    bulbs.setColorAt(i, col.clone().multiplyScalar(1.7));
    bulbMeta.push({
      baseColor: col,
      phase: i * 0.63,
      speed: 1.8 + (i % 5) * 0.45,
    });
  }
  bulbs.instanceMatrix.needsUpdate = true;
  if (bulbs.instanceColor) bulbs.instanceColor.needsUpdate = true;
  group.add(bulbs);

  return { group, bulbs, bulbMeta };
}

function buildTwinklingOrnaments() {
  const group = new THREE.Group();
  const ornamentPalette = [
    new THREE.Color(0xffd86b), // Warm Gold
    new THREE.Color(0xff94c2), // Soft Pink
    new THREE.Color(0x7be0ff), // Icy Blue
    new THREE.Color(0xfff199), // Pastel Yellow
  ];

  const sphereCount = 26;
  const diamondCount = 22;
  const sphereGeo = new THREE.SphereGeometry(0.095, 14, 14);
  const diamondGeo = new THREE.OctahedronGeometry(0.115, 0);

  const sphereMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const diamondMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });

  const sphereInst = new THREE.InstancedMesh(sphereGeo, sphereMat, sphereCount);
  const diamondInst = new THREE.InstancedMesh(diamondGeo, diamondMat, diamondCount);

  const items = [];
  const dummy = new THREE.Object3D();
  const total = sphereCount + diamondCount;

  let sIdx = 0;
  let dIdx = 0;

  for (let i = 0; i < total; i++) {
    const t = (i + 0.4) / total;
    const y = THREE.MathUtils.lerp(1.15, 9.25, t);
    const r = THREE.MathUtils.lerp(3.38, 0.36, t) * (0.88 + ((i * 37) % 10) * 0.022);
    const angle = i * 2.39996 + 0.9; // Golden angle distribution interspersed with NaiLongs
    const basePos = new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r);
    const color = ornamentPalette[i % ornamentPalette.length];

    const isDiamond = i % 2 === 1 && dIdx < diamondCount;
    const inst = isDiamond ? diamondInst : sphereInst;
    const idx = isDiamond ? dIdx++ : sIdx++;

    dummy.position.copy(basePos);
    dummy.rotation.set(0, angle, 0);
    dummy.scale.setScalar(THREE.MathUtils.lerp(1.1, 0.72, t));
    dummy.updateMatrix();
    inst.setMatrixAt(idx, dummy.matrix);
    inst.setColorAt(idx, color.clone().multiplyScalar(1.55));

    items.push({
      inst,
      idx,
      basePos,
      scale: THREE.MathUtils.lerp(1.1, 0.72, t),
      color,
      phase: i * 0.77,
      speed: 1.5 + (i % 6) * 0.35,
      isDiamond,
    });
  }

  sphereInst.instanceMatrix.needsUpdate = true;
  if (sphereInst.instanceColor) sphereInst.instanceColor.needsUpdate = true;
  diamondInst.instanceMatrix.needsUpdate = true;
  if (diamondInst.instanceColor) diamondInst.instanceColor.needsUpdate = true;

  group.add(sphereInst);
  group.add(diamondInst);
  return { group, items, instancedMeshes: [sphereInst, diamondInst] };
}

function createAmbientParticles() {
  const bokehTex = createBokehTexture(64);

  // Distant twinkling night stars
  const starCount = 260;
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 0.85 + 0.05);
    const r = 34 + Math.random() * 20;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi) + 2;
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starPoints = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({
      size: 0.24,
      map: bokehTex,
      color: 0xdce8ff,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    })
  );

  // Falling ambient snow
  const snowCount = 320;
  const snowGeo = new THREE.BufferGeometry();
  const snowPos = new Float32Array(snowCount * 3);
  const snowSeeds = new Float32Array(snowCount * 2);
  for (let i = 0; i < snowCount; i++) {
    snowPos[i * 3] = (Math.random() - 0.5) * 24;
    snowPos[i * 3 + 1] = Math.random() * 14 + 0.3;
    snowPos[i * 3 + 2] = (Math.random() - 0.5) * 24;
    snowSeeds[i * 2] = 0.45 + Math.random() * 0.65; // fall speed
    snowSeeds[i * 2 + 1] = Math.random() * Math.PI * 2; // sway phase
  }
  snowGeo.setAttribute(
    'position',
    new THREE.BufferAttribute(snowPos, 3).setUsage(THREE.DynamicDrawUsage)
  );
  const snowPoints = new THREE.Points(
    snowGeo,
    new THREE.PointsMaterial({
      size: 0.14,
      map: bokehTex,
      color: 0xeaf4ff,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );

  // Floating golden stardust bokeh
  const goldCount = 200;
  const goldGeo = new THREE.BufferGeometry();
  const goldPos = new Float32Array(goldCount * 3);
  const goldSeeds = new Float32Array(goldCount * 2);
  for (let i = 0; i < goldCount; i++) {
    const r = 1.6 + Math.random() * 7.2;
    const a = Math.random() * Math.PI * 2;
    goldPos[i * 3] = Math.cos(a) * r;
    goldPos[i * 3 + 1] = Math.random() * 11.2 + 0.2;
    goldPos[i * 3 + 2] = Math.sin(a) * r;
    goldSeeds[i * 2] = 0.22 + Math.random() * 0.4; // rise speed
    goldSeeds[i * 2 + 1] = Math.random() * Math.PI * 2;
  }
  goldGeo.setAttribute(
    'position',
    new THREE.BufferAttribute(goldPos, 3).setUsage(THREE.DynamicDrawUsage)
  );
  const goldPoints = new THREE.Points(
    goldGeo,
    new THREE.PointsMaterial({
      size: 0.22,
      map: bokehTex,
      color: new THREE.Color(0xffd773).multiplyScalar(1.45),
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    })
  );

  return {
    starPoints,
    snowPoints,
    snowSeeds,
    goldPoints,
    goldSeeds,
  };
}

function buildConicalSpiralPlacements() {
  const placements = [];
  let runningIndex = 0;
  let angleAcc = 0.35;

  for (let tierIdx = 0; tierIdx < TIER_COUNTS.length; tierIdx++) {
    const count = TIER_COUNTS[tierIdx];
    const deltaAngle = (Math.PI * 2) / count;
    // Slight rotational stagger per tier so figures never stack into rigid vertical lines
    angleAcc += deltaAngle * 0.42;

    for (let j = 0; j < count; j++) {
      const globalProgress = runningIndex / (TOTAL_NAILONG - 1); // 0 (bottom #1) -> 1 (crown #30)
      const isCrownEgg = runningIndex === TOTAL_NAILONG - 1;
      const y = isCrownEgg
        ? 9.18
        : THREE.MathUtils.lerp(1.36, 8.58, Math.pow(globalProgress, 0.95));
      const radius = isCrownEgg
        ? 0.42
        : THREE.MathUtils.lerp(3.28, 0.64, Math.pow(globalProgress, 0.94));
      const angle = angleAcc;

      placements.push({
        index: runningIndex + 1,
        tier: tierIdx,
        globalProgress,
        basePos: new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius),
        targetSize: THREE.MathUtils.lerp(1.1, 0.86, globalProgress),
        bobPhase: runningIndex * 0.67,
        bobSpeed: 1.35 + (runningIndex % 5) * 0.18,
      });

      angleAcc += deltaAngle;
      runningIndex++;
    }
  }

  return placements;
}

// ==================== Main Application ====================
async function init() {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x090a0f, 0.017);

  const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.35,
    140
  );

  const getDefaultCameraDistance = () => {
    const aspect = window.innerWidth / window.innerHeight;
    if (aspect < 0.65) return 18.2;
    if (aspect < 0.95) return 15.6;
    return 13.6;
  };

  const DEFAULT_TARGET = new THREE.Vector3(0, 5.05, 0);
  camera.position.set(0, 6.1, getDefaultCameraDistance());

  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(DEFAULT_TARGET);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 5.2;
  controls.maxDistance = 22;
  controls.minPolarAngle = 0.25;
  controls.maxPolarAngle = Math.PI * 0.485;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.72;
  controls.update();

  // Post-processing with selective HDR UnrealBloomPass (threshold > 1.0 keeps NaiLongs vivid!)
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.58,
    0.5,
    1.02
  );
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  // Lighting & Sky
  scene.add(createSkyDome());
  scene.add(new THREE.AmbientLight(0xfff1d6, 0.56));
  scene.add(new THREE.HemisphereLight(0xaecbff, 0x090a0f, 0.78));

  const moonLight = new THREE.DirectionalLight(0xbcd6ff, 0.85);
  moonLight.position.set(-10, 14, 9);
  scene.add(moonLight);

  const coreLightTree = new THREE.PointLight(0xffbd55, 3.4, 20, 1.25);
  coreLightTree.position.set(0, 3.8, 0);
  scene.add(coreLightTree);

  // Tree Group
  const treeGroup = new THREE.Group();
  scene.add(treeGroup);

  // Warm-lit central trunk
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.3, 8.9, 24),
    new THREE.MeshStandardMaterial({
      color: 0x452d1a,
      emissive: 0x2d1a0a,
      emissiveIntensity: 0.45,
      roughness: 0.78,
      metalness: 0.1,
    })
  );
  trunk.position.y = 4.65;
  treeGroup.add(trunk);

  // Translucent glowing conical veil giving soft tree volume without hiding rear ornaments
  const coneVeilMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        vNormalView = normalMatrix * normal;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        float nLen = length(vNormalView);
        float vLen = length(vViewPos);
        vec3 n = nLen > 0.0001 ? vNormalView / nLen : vec3(0.0, 1.0, 0.0);
        vec3 v = vLen > 0.0001 ? vViewPos / vLen : vec3(0.0, 0.0, 1.0);
        float ndotv = clamp(abs(dot(n, v)), 0.0, 1.0);
        float fresnel = pow(max(1.0 - ndotv, 0.0), 1.8);
        float verticalFade = smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.85, vUv.y);
        vec3 col = mix(vec3(0.09, 0.25, 0.18), vec3(1.0, 0.82, 0.42), vUv.y * 0.65 + 0.15);
        float alpha = (0.045 + fresnel * 0.085) * verticalFade;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
  const coneVeil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 3.05, 8.85, 40, 1, true),
    coneVeilMat
  );
  coneVeil.position.y = 5.25;
  treeGroup.add(coneVeil);

  // Snowy winter terrain, glints & concentric luminous rings
  const {
    floorGroup,
    rings: floorRings,
    dotPoints: floorDots,
    glintPoints,
    glintSeeds,
    glintCol,
  } = createSnowTerrainAndRings();
  scene.add(floorGroup);

  // Cute 3D snowman standing on the snow beside the tree (not in clickableMeshes)
  const snowman = createSnowman();
  scene.add(snowman.group);

  // Colorful radiant heart particle fireworks in the background sky
  const fireworks = new HeartFireworksSystem(scene);

  // Spiral ribbons & fairy lights
  const { group: ribbonGroup, bulbs, bulbMeta } = buildSpiralRibbonsAndLights();
  treeGroup.add(ribbonGroup);

  // Twinkling diamond/sphere ornaments
  const {
    group: ornamentGroup,
    items: ornamentItems,
    instancedMeshes: ornamentInstancedMeshes,
  } = buildTwinklingOrnaments();
  treeGroup.add(ornamentGroup);

  // Topper star
  const topper = createStarTopper();
  topper.group.position.set(0, 10.22, 0);
  treeGroup.add(topper.group);

  // Ambient particles
  const particles = createAmbientParticles();
  scene.add(particles.starPoints);
  scene.add(particles.snowPoints);
  scene.add(particles.goldPoints);

  // Preload scripts + all 30 NaiLong textures cleanly
  const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
  const auraTex = createSoftGlowTexture(
    'rgba(255, 232, 160, 0.85)',
    'rgba(255, 200, 90, 0.34)',
    'rgba(255, 180, 60, 0)',
    128
  );
  const visitedBadgeTex = createSoftGlowTexture(
    'rgba(255, 248, 205, 1)',
    'rgba(255, 215, 100, 0.65)',
    'rgba(255, 200, 70, 0)',
    64
  );

  const placements = buildConicalSpiralPlacements();
  const nailongEntries = [];
  const clickableMeshes = [];
  const visitedSet = new Set();

  let loadedCount = 0;
  const updateProgress = () => {
    loadedCount++;
    const pct = Math.round((loadedCount / TOTAL_NAILONG) * 100);
    loadingFill.style.width = `${pct}%`;
    loadingText.textContent = `正在点亮圣诞树 (${loadedCount} / ${TOTAL_NAILONG})…`;
  };

  const [scripts, assets] = await Promise.all([
    loadScripts(),
    Promise.all(
      placements.map(async (p) => {
        try {
          const img = await loadImageElement(`assets/images/NaiLong-${p.index}.png`);
          const processed = processNaiLongImage(img, maxAnisotropy);
          updateProgress();
          return processed;
        } catch {
          updateProgress();
          return null;
        }
      })
    ),
  ]);

  placements.forEach((p, idx) => {
    const asset = assets[idx];
    if (!asset) return;

    const norm = Math.sqrt(asset.width * asset.height);
    const planeW = (asset.width / norm) * p.targetSize;
    const planeH = (asset.height / norm) * p.targetSize;

    const anchorGroup = new THREE.Group();
    anchorGroup.position.copy(p.basePos);
    treeGroup.add(anchorGroup);

    const billboardPivot = new THREE.Group();
    anchorGroup.add(billboardPivot);

    // Subtle golden aura behind NaiLong
    const auraMat = new THREE.MeshBasicMaterial({
      map: auraTex,
      color: p.index === TOTAL_NAILONG ? new THREE.Color(0xffe082) : new THREE.Color(0xffd070),
      transparent: true,
      opacity: p.index === TOTAL_NAILONG ? 0.5 : 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const auraMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(planeW * 1.48, planeH * 1.38),
      auraMat
    );
    auraMesh.position.z = -0.04;
    billboardPivot.add(auraMesh);

    // Main NaiLong character billboard mesh (unlit vibrant MeshBasicMaterial)
    const charMat = new THREE.MeshBasicMaterial({
      map: asset.texture,
      transparent: true,
      alphaTest: 0.04,
      side: THREE.DoubleSide,
    });
    const charMesh = new THREE.Mesh(new THREE.PlaneGeometry(planeW, planeH), charMat);
    charMesh.userData = {
      index: p.index,
      asset,
    };
    billboardPivot.add(charMesh);

    // Subtle golden star badge shown once visited
    const visitedStar = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: visitedBadgeTex,
        color: new THREE.Color(0xffe694).multiplyScalar(1.5),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      })
    );
    visitedStar.scale.set(0.26, 0.26, 1);
    visitedStar.position.set(planeW * 0.38, planeH * 0.42, 0.04);
    billboardPivot.add(visitedStar);

    clickableMeshes.push(charMesh);
    nailongEntries.push({
      index: p.index,
      script: scripts[p.index - 1],
      asset,
      anchorGroup,
      billboardPivot,
      auraMesh,
      auraMat,
      charMesh,
      visitedStar,
      basePos: p.basePos.clone(),
      bobPhase: p.bobPhase,
      bobSpeed: p.bobSpeed,
      currentScale: 1,
      targetScale: 1,
    });
  });

  loadingText.textContent = '30 只奶龙已全部就位！';
  enterBtn.disabled = false;
  enterBtnLabel.textContent = '开启圣诞惊喜';

  // ==================== Audio & UI Interaction State ====================
  let isModalOpen = false;
  let hoveredIndex = null;
  let autoRotateResumeTimer = null;
  let typewriterTimer = null;
  let cameraTween = null;

  const audioManager = new AudioManager(
    (isPlaying) => {
      bgmToggleBtn.classList.toggle('is-playing', isPlaying);
      bgmToggleBtn.classList.toggle('is-muted', !isPlaying);
    },
    (isSpeaking, statusMsg) => {
      voiceStatus.classList.toggle('is-speaking', isSpeaking);
      if (statusMsg) voiceStatusText.textContent = statusMsg;
    }
  );

  const pauseAutoRotate = () => {
    controls.autoRotate = false;
    if (autoRotateResumeTimer) {
      clearTimeout(autoRotateResumeTimer);
      autoRotateResumeTimer = null;
    }
  };

  const scheduleAutoRotateResume = (delayMs = 2500) => {
    if (autoRotateResumeTimer) clearTimeout(autoRotateResumeTimer);
    autoRotateResumeTimer = setTimeout(() => {
      if (!isModalOpen) {
        controls.autoRotate = true;
      }
    }, delayMs);
  };

  const startCameraTween = (toPos, toTarget, duration = 680) => {
    cameraTween = {
      fromPos: camera.position.clone(),
      toPos: toPos.clone(),
      fromTarget: controls.target.clone(),
      toTarget: toTarget.clone(),
      startTime: performance.now(),
      duration,
    };
  };

  const runTypewriter = (fullText) => {
    if (typewriterTimer) clearInterval(typewriterTimer);
    modalText.textContent = '';
    const chars = Array.from(fullText);
    let pos = 0;
    typewriterTimer = setInterval(() => {
      pos++;
      modalText.textContent = chars.slice(0, pos).join('');
      if (pos >= chars.length) {
        clearInterval(typewriterTimer);
        typewriterTimer = null;
      }
    }, 32);
  };

  let activeEntry = null;

  const openBlessingModal = (entry) => {
    activeEntry = entry;
    isModalOpen = true;
    pauseAutoRotate();

    // Update visited progress
    if (!visitedSet.has(entry.index)) {
      visitedSet.add(entry.index);
      collectedCountEl.textContent = String(visitedSet.size);
      if (visitedSet.size === TOTAL_NAILONG) {
        progressPill.classList.add('is-complete');
      }
      entry.visitedStar.material.opacity = 0.95;
    }

    // Smoothly focus camera toward clicked NaiLong
    const worldPos = new THREE.Vector3();
    entry.anchorGroup.getWorldPosition(worldPos);
    const radialDir = new THREE.Vector3(worldPos.x, 0, worldPos.z);
    if (radialDir.lengthSq() < 0.001) {
      radialDir.set(0, 0, 1);
    } else {
      radialDir.normalize();
    }
    const aspect = window.innerWidth / window.innerHeight;
    const focusDistance = aspect < 0.75 ? 8.6 : 7.0;
    const focusTarget = new THREE.Vector3(
      worldPos.x * 0.25,
      THREE.MathUtils.clamp(worldPos.y, 2.4, 8.2),
      worldPos.z * 0.25
    );
    const focusCamPos = focusTarget
      .clone()
      .addScaledVector(radialDir, focusDistance)
      .add(new THREE.Vector3(0, 0.55, 0));
    startCameraTween(focusCamPos, focusTarget, 680);

    // Populate modal UI
    const isSpecial = entry.index === TOTAL_NAILONG;
    modalBadge.textContent = isSpecial
      ? `🌟 第 ${entry.index} 号彩蛋奶龙的专属祝福`
      : `✨ 第 ${entry.index} 号奶龙的专属祝福`;
    modalBadge.classList.toggle('is-special', isSpecial);
    modalImg.src = entry.asset.previewUrl;
    modalImg.alt = `第 ${entry.index} 号奶龙`;

    blessingModal.classList.add('is-open');
    blessingModal.setAttribute('aria-hidden', 'false');

    runTypewriter(entry.script);
    audioManager.playVoice(entry.index);
    fireworks.launchCelebrationSalvo(camera, DEFAULT_TARGET);
  };

  const closeBlessingModal = () => {
    if (!isModalOpen) return;
    isModalOpen = false;
    activeEntry = null;

    if (typewriterTimer) {
      clearInterval(typewriterTimer);
      typewriterTimer = null;
    }

    blessingModal.classList.remove('is-open');
    blessingModal.setAttribute('aria-hidden', 'true');
    audioManager.stopVoice({ restoreBgm: true });

    // Gently glide back to balanced full-tree view & resume rotation
    const curDir = camera.position.clone().sub(controls.target);
    curDir.y = 0;
    if (curDir.lengthSq() < 0.001) curDir.set(0, 0, 1);
    curDir.normalize();

    const defaultDist = getDefaultCameraDistance();
    const restorePos = DEFAULT_TARGET.clone()
      .addScaledVector(curDir, defaultDist)
      .add(new THREE.Vector3(0, 1.05, 0));
    startCameraTween(restorePos, DEFAULT_TARGET, 700);
    scheduleAutoRotateResume(900);
  };

  // Welcome button
  enterBtn.addEventListener('click', () => {
    welcomeOverlay.classList.add('is-dismissed');
    audioManager.startBgm();
    fireworks.launchCelebrationSalvo(camera, DEFAULT_TARGET);
  });

  // BGM toggle
  bgmToggleBtn.addEventListener('click', () => {
    audioManager.toggleBgm();
  });

  // Modal controls
  replayVoiceBtn.addEventListener('click', () => {
    if (activeEntry) {
      audioManager.playVoice(activeEntry.index);
    }
  });
  closeModalBtn.addEventListener('click', closeBlessingModal);
  modalBackdrop.addEventListener('click', closeBlessingModal);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isModalOpen) {
      closeBlessingModal();
    }
  });

  // OrbitControls auto-rotation pause/resume
  controls.addEventListener('start', () => {
    cameraTween = null;
    pauseAutoRotate();
  });

  controls.addEventListener('end', () => {
    if (!isModalOpen) {
      scheduleAutoRotateResume(2500);
    }
  });

  // ==================== Raycasting (Hover & <5px Tap/Click) ====================
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  const activePointerIds = new Set();
  let pointerDownInfo = null;
  let wasMultiTouch = false;

  const isHitOpaqueEnough = (intersect) => {
    if (!intersect.uv || !intersect.object.userData.asset) return true;
    const { asset } = intersect.object.userData;
    const { width: w, height: h, hitMask } = asset;
    const px = Math.min(w - 1, Math.max(0, Math.floor(intersect.uv.x * w)));
    const py = Math.min(h - 1, Math.max(0, Math.floor((1 - intersect.uv.y) * h)));

    const pad = 7;
    const x0 = Math.max(0, px - pad);
    const x1 = Math.min(w - 1, px + pad);
    const y0 = Math.max(0, py - pad);
    const y1 = Math.min(h - 1, py + pad);
    for (let y = y0; y <= y1; y += 2) {
      for (let x = x0; x <= x1; x += 2) {
        if (hitMask[y * w + x]) return true;
      }
    }
    return false;
  };

  const raycastNailong = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);

    const hits = raycaster.intersectObjects(clickableMeshes, false);
    for (const hit of hits) {
      if (isHitOpaqueEnough(hit)) {
        return hit.object.userData.index;
      }
    }
    return null;
  };

  let lastCursor = 'grab';
  const setCanvasCursor = (next) => {
    if (lastCursor !== next) {
      lastCursor = next;
      canvas.style.cursor = next;
    }
  };

  canvas.addEventListener('pointerdown', (e) => {
    activePointerIds.add(e.pointerId);
    setCanvasCursor('grabbing');
    if (activePointerIds.size > 1) {
      wasMultiTouch = true;
      pointerDownInfo = null;
      return;
    }
    if (isModalOpen) return;
    wasMultiTouch = false;
    pointerDownInfo = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      button: e.button,
      pointerType: e.pointerType,
    };
  });

  canvas.addEventListener('pointermove', (e) => {
    // Skip hover raycasting while dragging/pinching or when modal is open
    if (activePointerIds.size > 0 || isModalOpen || e.pointerType !== 'mouse') {
      if (hoveredIndex !== null) {
        hoveredIndex = null;
      }
      if (activePointerIds.size === 0) setCanvasCursor('grab');
      return;
    }
    const hitIdx = raycastNailong(e.clientX, e.clientY);
    hoveredIndex = hitIdx;
    setCanvasCursor(hitIdx !== null ? 'pointer' : 'grab');
  });

  window.addEventListener('pointerup', (e) => {
    activePointerIds.delete(e.pointerId);
    if (activePointerIds.size === 0) setCanvasCursor('grab');
    if (wasMultiTouch) {
      if (activePointerIds.size === 0) wasMultiTouch = false;
      pointerDownInfo = null;
      return;
    }
    if (!pointerDownInfo || e.pointerId !== pointerDownInfo.id) return;
    const dx = e.clientX - pointerDownInfo.x;
    const dy = e.clientY - pointerDownInfo.y;
    const dist = Math.hypot(dx, dy);
    const wasPrimary = pointerDownInfo.pointerType !== 'mouse' || pointerDownInfo.button === 0;
    pointerDownInfo = null;

    if (!wasPrimary || isModalOpen || dist >= 5) return;

    const hitIdx = raycastNailong(e.clientX, e.clientY);
    if (hitIdx !== null) {
      const entry = nailongEntries.find((item) => item.index === hitIdx);
      if (entry) openBlessingModal(entry);
    }
  });

  window.addEventListener('pointercancel', (e) => {
    activePointerIds.delete(e.pointerId);
    if (activePointerIds.size === 0) {
      wasMultiTouch = false;
      setCanvasCursor('grab');
    }
    pointerDownInfo = null;
  });

  // ==================== Resize Handling ====================
  const handleResize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const nextDpr = Math.min(window.devicePixelRatio || 1, 2);

    camera.aspect = w / h;
    camera.updateProjectionMatrix();

    renderer.setPixelRatio(nextDpr);
    renderer.setSize(w, h);
    composer.setPixelRatio(nextDpr);
    composer.setSize(w, h);
  };
  window.addEventListener('resize', handleResize);

  // ==================== Animation Loop ====================
  const clock = new THREE.Clock();
  const tempColor = new THREE.Color();
  const tempDummy = new THREE.Object3D();
  const tempWorldPos = new THREE.Vector3();
  const tempLookTarget = new THREE.Vector3();

  const animate = () => {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    // Smooth camera focus / restore tween
    if (cameraTween) {
      const progress = Math.min(1, (performance.now() - cameraTween.startTime) / cameraTween.duration);
      const eased = 1 - (1 - progress) ** 3;
      camera.position.lerpVectors(cameraTween.fromPos, cameraTween.toPos, eased);
      controls.target.lerpVectors(cameraTween.fromTarget, cameraTween.toTarget, eased);
      if (progress >= 1) {
        cameraTween = null;
      }
    }

    controls.update();

    // Topper star gentle rotation & radiant pulse
    topper.starMesh.rotation.y = elapsed * 0.72;
    topper.orbitRing.rotation.z = elapsed * 0.55;
    topper.orbitRing.rotation.y = -elapsed * 0.35;
    const haloScale = 3.15 + Math.sin(elapsed * 2.2) * 0.25;
    topper.haloSprite.scale.set(haloScale, haloScale, 1);

    // Floor rings gentle breathe & rotating outer dots
    floorDots.rotation.y = elapsed * 0.14;
    floorRings.forEach((ringObj, idx) => {
      ringObj.mesh.material.opacity =
        ringObj.baseOpacity * (0.85 + Math.sin(elapsed * 1.6 + idx * 1.2) * 0.15);
    });

    // Subtle specular snow glints twinkle
    const glintArr = glintPoints.geometry.attributes.color.array;
    for (let i = 0; i < glintSeeds.length / 2; i++) {
      const speed = glintSeeds[i * 2];
      const phase = glintSeeds[i * 2 + 1];
      const spark = 0.25 + Math.pow(Math.max(0, Math.sin(elapsed * speed + phase) * 0.5 + 0.5), 3) * 1.35;
      glintArr[i * 3] = glintCol[i * 3] * spark;
      glintArr[i * 3 + 1] = glintCol[i * 3 + 1] * spark;
      glintArr[i * 3 + 2] = glintCol[i * 3 + 2] * spark;
    }
    glintPoints.geometry.attributes.color.needsUpdate = true;

    // Cute snowman gentle sway & festive bobbing
    snowman.swayPivot.rotation.z = Math.sin(elapsed * 1.45) * 0.045;
    snowman.group.position.y = snowman.baseY + Math.abs(Math.sin(elapsed * 1.45)) * 0.032;

    // Heart particle fireworks update
    fireworks.update(dt, elapsed);

    // Twinkling spiral fairy bulbs
    for (let i = 0; i < bulbMeta.length; i++) {
      const m = bulbMeta[i];
      const glow = 1.25 + (Math.sin(elapsed * m.speed + m.phase) * 0.5 + 0.5) * 1.1;
      tempColor.copy(m.baseColor).multiplyScalar(glow);
      bulbs.setColorAt(i, tempColor);
    }
    if (bulbs.instanceColor) bulbs.instanceColor.needsUpdate = true;

    // Twinkling decorative diamond & sphere pendants
    for (let i = 0; i < ornamentItems.length; i++) {
      const item = ornamentItems[i];
      const bob = Math.sin(elapsed * item.speed * 0.75 + item.phase) * 0.045;
      tempDummy.position.set(item.basePos.x, item.basePos.y + bob, item.basePos.z);
      tempDummy.rotation.set(0, elapsed * (item.isDiamond ? 0.9 : 0.4) + item.phase, 0);
      tempDummy.scale.setScalar(item.scale);
      tempDummy.updateMatrix();
      item.inst.setMatrixAt(item.idx, tempDummy.matrix);

      const pulse = 1.15 + (Math.sin(elapsed * item.speed + item.phase) * 0.5 + 0.5) * 0.95;
      tempColor.copy(item.color).multiplyScalar(pulse);
      item.inst.setColorAt(item.idx, tempColor);
    }
    ornamentInstancedMeshes.forEach((inst) => {
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    });

    // Update all 30 NaiLong billboards, idle bobbing, hover scale, & aura glow
    const scaleLerp = 1 - Math.exp(-12 * dt);
    for (let i = 0; i < nailongEntries.length; i++) {
      const entry = nailongEntries[i];
      const bobY = Math.sin(elapsed * entry.bobSpeed + entry.bobPhase) * 0.055;
      const swayZ = Math.sin(elapsed * entry.bobSpeed * 0.7 + entry.bobPhase) * 0.038;

      entry.anchorGroup.position.set(entry.basePos.x, entry.basePos.y + bobY, entry.basePos.z);
      entry.charMesh.rotation.z = swayZ;

      // Y-axis locked billboard with gentle 25% vertical camera tracking so figures stay upright
      entry.anchorGroup.getWorldPosition(tempWorldPos);
      tempLookTarget.set(
        camera.position.x,
        tempWorldPos.y + (camera.position.y - tempWorldPos.y) * 0.25,
        camera.position.z
      );
      entry.billboardPivot.lookAt(tempLookTarget);

      const isHovered = hoveredIndex === entry.index;
      const isVisited = visitedSet.has(entry.index);
      const isEgg = entry.index === TOTAL_NAILONG;

      entry.targetScale = isHovered ? 1.12 : 1.0;
      entry.currentScale += (entry.targetScale - entry.currentScale) * scaleLerp;
      entry.billboardPivot.scale.setScalar(entry.currentScale);

      const targetAura = isHovered ? 0.85 : isVisited ? 0.52 : isEgg ? 0.48 : 0.24;
      entry.auraMat.opacity += (targetAura - entry.auraMat.opacity) * scaleLerp;

      if (isVisited) {
        entry.visitedStar.material.opacity = 0.72 + Math.sin(elapsed * 3.0 + entry.bobPhase) * 0.28;
      }
    }

    // Falling snow animation
    const snowArr = particles.snowPoints.geometry.attributes.position.array;
    const snowSeeds = particles.snowSeeds;
    for (let i = 0; i < snowSeeds.length / 2; i++) {
      const speed = snowSeeds[i * 2];
      const phase = snowSeeds[i * 2 + 1];
      snowArr[i * 3 + 1] -= speed * dt;
      snowArr[i * 3] += Math.sin(elapsed * 0.8 + phase) * 0.16 * dt;
      if (snowArr[i * 3 + 1] < 0.1) {
        snowArr[i * 3 + 1] = 14.0;
      }
    }
    particles.snowPoints.geometry.attributes.position.needsUpdate = true;

    // Floating golden bokeh animation
    const goldArr = particles.goldPoints.geometry.attributes.position.array;
    const goldSeeds = particles.goldSeeds;
    for (let i = 0; i < goldSeeds.length / 2; i++) {
      const speed = goldSeeds[i * 2];
      const phase = goldSeeds[i * 2 + 1];
      goldArr[i * 3 + 1] += speed * dt;
      goldArr[i * 3] += Math.cos(elapsed * 0.65 + phase) * 0.14 * dt;
      goldArr[i * 3 + 2] += Math.sin(elapsed * 0.65 + phase) * 0.14 * dt;
      if (goldArr[i * 3 + 1] > 11.8) {
        goldArr[i * 3 + 1] = 0.2;
      }
    }
    particles.goldPoints.geometry.attributes.position.needsUpdate = true;

    composer.render();
  };

  animate();
}

init();

/**
 * Small sounds, made on the spot so there are no files to load. Phones
 * only allow sound after a tap, so the first one is always answering a tap.
 */
const KEY = 'nosey-sound'
let ctx: AudioContext | null = null

export function soundOn(): boolean {
  try {
    return localStorage.getItem(KEY) !== 'off'
  } catch {
    return true
  }
}

export function setSound(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off')
  } catch {
    // Storage blocked. The choice just will not be remembered.
  }
}

function tone(c: AudioContext, at: number, from: number, to: number, length: number, volume: number) {
  const osc = c.createOscillator()
  const gain = c.createGain()
  osc.frequency.setValueAtTime(from, at)
  osc.frequency.exponentialRampToValueAtTime(to, at + length)
  gain.gain.setValueAtTime(0.0001, at)
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.008)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
  osc.connect(gain).connect(c.destination)
  osc.start(at)
  osc.stop(at + length)
}

function breath(c: AudioContext, at: number, length: number) {
  const buffer = c.createBuffer(1, Math.ceil(c.sampleRate * length), c.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / data.length)
  }
  const noise = c.createBufferSource()
  noise.buffer = buffer
  const filter = c.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.setValueAtTime(1400, at)
  filter.frequency.linearRampToValueAtTime(2800, at + length)
  const gain = c.createGain()
  gain.gain.value = 0.25
  noise.connect(filter).connect(gain).connect(c.destination)
  noise.start(at)
}

const SOUNDS = {
  /** Wine leaving a full bottle. */
  pour: (c: AudioContext, t: number) =>
    [0, 0.13, 0.25, 0.36].forEach((d, i) => tone(c, t + d, 230 + i * 45, 420 + i * 60, 0.1, 0.2)),
  /** Two glasses touching. */
  clink: (c: AudioContext, t: number) =>
    [2093, 3322, 4710].forEach((f, i) => tone(c, t, f, f * 0.998, 0.9 - i * 0.2, 0.07)),
  /** A new badge or level. */
  cheer: (c: AudioContext, t: number) =>
    [523, 659, 784, 1047].forEach((f, i) => tone(c, t + i * 0.11, f, f, i === 3 ? 0.6 : 0.22, 0.12)),
  sniff: (c: AudioContext, t: number) => {
    breath(c, t, 0.16)
    breath(c, t + 0.24, 0.22)
  },
  /** Something coming off all at once. */
  pop: (c: AudioContext, t: number) => tone(c, t, 320, 950, 0.1, 0.25),
  sneeze: (c: AudioContext, t: number) => {
    breath(c, t, 0.45)
    tone(c, t, 520, 130, 0.3, 0.2)
  },
  /** Under the table, or a tower on the move. */
  slide: (c: AudioContext, t: number) => tone(c, t, 720, 170, 1, 0.1),
  /** Something solid. */
  thud: (c: AudioContext, t: number) => tone(c, t, 170, 60, 0.16, 0.35),
  /** A foot, or a very big one. */
  step: (c: AudioContext, t: number) => tone(c, t, 260, 140, 0.09, 0.2),
  splat: (c: AudioContext, t: number) => {
    breath(c, t, 0.12)
    tone(c, t, 300, 90, 0.12, 0.22)
  },
  splash: (c: AudioContext, t: number) => {
    breath(c, t, 0.5)
    tone(c, t, 420, 120, 0.25, 0.12)
  },
  /** Leaves going down. */
  munch: (c: AudioContext, t: number) => {
    breath(c, t, 0.08)
    breath(c, t + 0.13, 0.08)
  },
}

export type Sound = keyof typeof SOUNDS

/** Call from a tap, so sounds that come later without one are allowed. */
export function wake() {
  if (!soundOn()) return
  try {
    if (!ctx) {
      // Asks iPhones to follow the silent switch and leave any music playing.
      const session = (navigator as { audioSession?: { type: string } }).audioSession
      if (session) session.type = 'ambient'
      ctx = new AudioContext()
    }
    void ctx.resume().catch(() => {})
  } catch {
    // No sound is never a reason to break a tap.
  }
}

export function play(name: Sound) {
  if (!soundOn()) return
  wake()
  if (!ctx) return
  try {
    const c = ctx
    void c.resume().then(() => SOUNDS[name](c, c.currentTime + 0.02), () => {})
  } catch {
    // No sound is never a reason to break a tap.
  }
}

"""Pure-stdlib procedural BGM (16s 4-chord seamless loop) and UI SFX generator."""

import array
import math
import random
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "public" / "audio"
SR = 44100


def write_wav_mono(path: Path, samples: list[float]) -> None:
    pcm = array.array("h")
    for s in samples:
        clamped = max(-0.98, min(0.98, s))
        pcm.append(int(clamped * 32767.0))
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def build_bgm() -> Path:
    """16.0s seamless loop (480 frames @ 30fps): Am9 -> Fmaj7 -> Cmaj7 -> G6."""
    dur = 16.0
    total = int(SR * dur)
    chords = [
        # (bass_hz, [chord_hz...])
        (110.00, [220.00, 261.63, 329.63, 392.00, 493.88]),  # Am9
        (87.31, [174.61, 220.00, 261.63, 329.63, 392.00]),   # Fmaj7
        (130.81, [196.00, 246.94, 261.63, 329.63, 392.00]),  # Cmaj7
        (98.00, [196.00, 246.94, 293.66, 329.63, 392.00]),   # G6
    ]
    bar_len = 4.0
    beat_len = 0.5  # 120 BPM eighth-feel pulse
    rng = random.Random(42)
    samples = [0.0] * total

    for i in range(total):
        t = i / SR
        bar_idx = int(t // bar_len) % 4
        bt = t % bar_len
        beat_t = t % beat_len
        bass_f, notes = chords[bar_idx]

        # 1) Warm electric-piano pad with smooth bar crossfade envelope
        env_bar = min(1.0, bt / 0.18) * min(1.0, (bar_len - bt) / 0.22)
        pad = 0.0
        for f in notes[:4]:
            pad += math.sin(2.0 * math.pi * f * t) * 0.55
            pad += math.sin(2.0 * math.pi * f * 2.0 * t) * 0.14
        pad *= (0.13 / 4.0) * (0.65 + 0.35 * env_bar)

        # 2) Sub-bass anchoring each bar
        bass = (
            math.sin(2.0 * math.pi * bass_f * t) * 0.18
            + math.sin(2.0 * math.pi * bass_f * 2.0 * t) * 0.05
        ) * (0.55 + 0.45 * env_bar)

        # 3) Soft plucked arpeggio (2 notes per second)
        arp_step = int(bt // 0.5)
        arp_t = bt % 0.5
        arp_f = notes[arp_step % len(notes)] * 2.0
        arp_env = math.exp(-arp_t * 7.5) * min(1.0, arp_t / 0.008)
        arp = (
            math.sin(2.0 * math.pi * arp_f * arp_t) * 0.75
            + math.sin(2.0 * math.pi * arp_f * 2.0 * arp_t) * 0.18
        ) * 0.075 * arp_env

        # 4) Soft kick pulse on beats 0, 2 (every 1.0s)
        kick_t = t % 1.0
        kick_f = 52.0 + 75.0 * math.exp(-kick_t * 28.0)
        kick = math.sin(2.0 * math.pi * kick_f * kick_t) * math.exp(-kick_t * 14.0) * 0.16

        # 5) Gentle brushed hi-hat on off-beats
        hat = 0.0
        if (t % 0.5) >= 0.25:
            ht = (t % 0.5) - 0.25
            hat = (rng.random() * 2.0 - 1.0) * math.exp(-ht * 65.0) * 0.022

        # Seamless loop boundary micro-fade (5 ms)
        edge = 1.0
        if i < 220:
            edge = i / 220.0
        elif i > total - 220:
            edge = (total - i) / 220.0

        samples[i] = (pad + bass + arp + kick + hat) * edge

    out = AUDIO_DIR / "bgm.wav"
    write_wav_mono(out, samples)
    return out


def build_whoosh() -> Path:
    dur = 0.36
    total = int(SR * dur)
    rng = random.Random(7)
    samples = []
    low = 0.0
    for i in range(total):
        p = i / total
        env = math.sin(math.pi * p) ** 1.4
        noise = rng.random() * 2.0 - 1.0
        alpha = 0.05 + 0.25 * p
        low = low + alpha * (noise - low)
        tone = math.sin(2.0 * math.pi * (180.0 + 520.0 * p) * (i / SR)) * 0.18
        samples.append((low * 0.65 + tone) * env * 0.55)
    out = AUDIO_DIR / "whoosh.wav"
    write_wav_mono(out, samples)
    return out


def build_pop() -> Path:
    dur = 0.14
    total = int(SR * dur)
    samples = []
    for i in range(total):
        t = i / SR
        f = 520.0 + 420.0 * math.exp(-t * 32.0)
        env = math.exp(-t * 28.0) * min(1.0, t / 0.004)
        samples.append(math.sin(2.0 * math.pi * f * t) * env * 0.62)
    out = AUDIO_DIR / "pop.wav"
    write_wav_mono(out, samples)
    return out


def build_hit() -> Path:
    dur = 0.38
    total = int(SR * dur)
    samples = []
    for i in range(total):
        t = i / SR
        f = 58.0 + 130.0 * math.exp(-t * 22.0)
        sub = math.sin(2.0 * math.pi * f * t) * math.exp(-t * 9.5)
        click = math.sin(2.0 * math.pi * 1100.0 * t) * math.exp(-t * 80.0) * 0.18
        samples.append((sub * 0.8 + click) * 0.65)
    out = AUDIO_DIR / "hit.wav"
    write_wav_mono(out, samples)
    return out


def build_shimmer() -> Path:
    dur = 0.75
    total = int(SR * dur)
    freqs = [523.25, 659.25, 783.99, 1046.50]
    samples = []
    for i in range(total):
        t = i / SR
        env = min(1.0, t / 0.04) * math.exp(-t * 3.8)
        val = sum(math.sin(2.0 * math.pi * f * t) for f in freqs) / len(freqs)
        samples.append(val * env * 0.45)
    out = AUDIO_DIR / "shimmer.wav"
    write_wav_mono(out, samples)
    return out


def main() -> None:
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    for fn in (build_bgm, build_whoosh, build_pop, build_hit, build_shimmer):
        p = fn()
        print(f"Generated {p.relative_to(ROOT)} ({p.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()

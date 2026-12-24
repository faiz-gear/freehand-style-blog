// Adapted from Coquette Desktop Portfolio by Kedhareswer Naidu (MIT, see LICENSE).
import * as React from "react";
/* ------------------------------------------------------------ sound */

// A tiny music box: a pentatonic loop on sine + triangle voices, made live.
const MELODY = [
  0,
  4,
  7,
  12,
  11,
  7,
  4,
  2,
  4,
  7,
  9,
  7,
  4,
  0,
  2,
  -1,
  0,
  4,
  7,
  12,
  14,
  12,
  9,
  7,
  9,
  7,
  4,
  2,
  0,
  -1,
  0,
  null,
];

export function useMusicBox() {
  const ctx = React.useRef(null as AudioContext | null);
  const timer = React.useRef(null as number | null);
  const step = React.useRef(0);
  const [playing, setPlaying] = React.useState(false);

  const stop = React.useCallback(() => {
    if (timer.current !== null) window.clearInterval(timer.current);
    timer.current = null;
    setPlaying(false);
  }, []);

  const play = React.useCallback(() => {
    try {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!ctx.current) ctx.current = new AC();
      const ac = ctx.current;
      void ac.resume();
      const note = (semi: number) => {
        const t = ac.currentTime;
        const f = 523.25 * Math.pow(2, semi / 12);
        for (const [type, vol, mul] of [
          ["sine", 0.07, 1],
          ["triangle", 0.025, 2],
        ] as const) {
          const o = ac.createOscillator();
          const g = ac.createGain();
          o.type = type;
          o.frequency.value = f * mul;
          g.gain.setValueAtTime(0, t);
          g.gain.linearRampToValueAtTime(vol, t + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
          o.connect(g).connect(ac.destination);
          o.start(t);
          o.stop(t + 1.2);
        }
      };
      if (timer.current !== null) window.clearInterval(timer.current);
      timer.current = window.setInterval(() => {
        const n = MELODY[step.current % MELODY.length];
        step.current++;
        if (n != null) note(n);
      }, 260);
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  }, []);

  React.useEffect(
    () => () => {
      if (timer.current !== null) window.clearInterval(timer.current);
      void ctx.current?.close().catch(() => undefined);
    },
    [],
  );
  return { playing, play, stop };
}

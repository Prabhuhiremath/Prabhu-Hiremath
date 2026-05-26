/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, {useState, useEffect, useRef, useMemo, useCallback} from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Trophy,
  Flame,
  Share2,
  Github,
} from 'lucide-react';
import {motion} from 'motion/react';

// The RCB Kannada Anthem Lyrics
const anthemData = [
  {time: 0, kan: 'ಒಂದೇ ಉಸಿರು, ಒಂದೇ ಹೆಸರು...', eng: 'Onde usiru, onde hesaru...'},
  {time: 4, kan: 'ಕೆಂಪು ಮತ್ತು ಚಿನ್ನ, ನಮ್ಮ ಹೆಮ್ಮೆಯ ಬಣ್ಣ!', eng: 'Kempu mattu chinna, namma hemmeya banna!'},
  {time: 8, kan: 'ಬೆಂಗಳೂರು ನಮ್ಮ ಊರು, ಆರ್ ಸಿ ಬಿ ನಮ್ಮ ಉಸಿರು.', eng: 'Bengaluru namma ooru, RCB namma usiru.'},
  {time: 13, kan: 'ಗುಡುಗಲಿ ಚಿನ್ನಸ್ವಾಮಿ, ಆರ್ಭಟಿಸಲಿ ನಮ್ಮ ಪಡೆ!', eng: 'Gudugali Chinnaswamy, aarbhatisali namma pade!'},
  {time: 18, kan: 'ಕಿಂಗ್ ಕೊಹ್ಲಿ ಬ್ಯಾಟು ಹಿಡಿದ್ರೆ, ಎದುರಾಳಿಗಳೆಲ್ಲಾ ಧೂಳುಪಟ!', eng: 'King Kohli baatu hididre, eduraaligalella dhoolupata!'},
  {time: 24, kan: 'ಈ ಸಲ ಕಪ್ ನಮ್ದೇ... ಈ ಸಲ ಕಪ್ ನಮ್ದೇ!', eng: 'Ee sala cup namde... ee sala cup namde!'},
  {time: 29, kan: 'ಗೆದ್ದರೂ ಸೋತರೂ ಸದಾ ನಿಮ್ಮ ಹಿಂದೆ.', eng: 'Geddaru sotaru sadaa nimma hinde.'},
  {time: 34, kan: 'ಆರ್ ಸಿ ಬಿ! ಆರ್ ಸಿ ಬಿ! ಆರ್ ಸಿ ಬಿ!', eng: 'RCB! RCB! RCB!'},
  {time: 40, kan: 'ಆರ್ ಸಿ ಬಿ! ಆರ್ ಸಿ ಬಿ! ಆರ್ ಸಿ ಬಿ!', eng: 'RCB! RCB! RCB!'},
];

// Optional: drop a real audio file at /public/anthem.mp3 (or change the path)
// to play actual audio instead of the simulated playhead. Set to null to keep
// the visual-only / lyrics-only mode.
const AUDIO_SRC: string | null = '/anthem.mp3';
const TOTAL_DURATION = 45; // fallback duration when no real audio metadata available

// Deterministic pseudo-random so particles & visualizer don't jitter on re-render
const seededRandom = (seed: number) => {
  let x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
};

export default function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(TOTAL_DURATION);
  const [activeLyricIndex, setActiveLyricIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [hasRealAudio, setHasRealAudio] = useState(false);
  const [shareMessage, setShareMessage] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // --- Real audio wiring (graceful fallback) ---
  useEffect(() => {
    if (!AUDIO_SRC) return;
    const audio = new Audio(AUDIO_SRC);
    audio.preload = 'metadata';

    const onLoaded = () => {
      setHasRealAudio(true);
      if (!Number.isNaN(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
    };
    const onTime = () => setCurrentTime(audio.currentTime);
    const onEnd = () => setIsPlaying(false);
    const onError = () => setHasRealAudio(false); // fall back to simulation

    audio.addEventListener('loadedmetadata', onLoaded);
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('ended', onEnd);
    audio.addEventListener('error', onError);
    audioRef.current = audio;

    return () => {
      audio.pause();
      audio.removeEventListener('loadedmetadata', onLoaded);
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('ended', onEnd);
      audio.removeEventListener('error', onError);
      audioRef.current = null;
    };
  }, []);

  // --- Simulated playhead (only when no real audio is loaded) ---
  useEffect(() => {
    if (hasRealAudio || !isPlaying) return;
    const interval = window.setInterval(() => {
      setCurrentTime((prev) => {
        if (prev >= duration) {
          setIsPlaying(false);
          return duration;
        }
        return prev + 0.1;
      });
    }, 100);
    return () => window.clearInterval(interval);
  }, [isPlaying, hasRealAudio, duration]);

  // --- Sync lyrics with time ---
  useEffect(() => {
    const nextLyricIndex = anthemData.findIndex((lyric) => lyric.time > currentTime);
    if (nextLyricIndex === -1) {
      setActiveLyricIndex(anthemData.length - 1);
    } else {
      setActiveLyricIndex(Math.max(0, nextLyricIndex - 1));
    }
  }, [currentTime]);

  // --- Mute reflection on real audio ---
  useEffect(() => {
    if (audioRef.current) audioRef.current.muted = isMuted;
  }, [isMuted]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (hasRealAudio && audio) {
      if (audio.ended || currentTime >= duration) audio.currentTime = 0;
      if (isPlaying) {
        audio.pause();
        setIsPlaying(false);
      } else {
        audio
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      }
      return;
    }
    if (currentTime >= duration) setCurrentTime(0);
    setIsPlaying((p) => !p);
  }, [hasRealAudio, isPlaying, currentTime, duration]);

  const seekTo = useCallback(
    (t: number) => {
      const clamped = Math.max(0, Math.min(duration, t));
      setCurrentTime(clamped);
      if (hasRealAudio && audioRef.current) audioRef.current.currentTime = clamped;
    },
    [duration, hasRealAudio],
  );

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => seekTo(Number(e.target.value));

  // --- Keyboard shortcuts: Space to play/pause, Arrows to seek, M to mute ---
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.code === 'ArrowRight') {
        seekTo(currentTime + 5);
      } else if (e.code === 'ArrowLeft') {
        seekTo(currentTime - 5);
      } else if (e.key.toLowerCase() === 'm') {
        setIsMuted((m) => !m);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [togglePlay, seekTo, currentTime]);

  // --- Share ---
  const onShare = async () => {
    const url = typeof window !== 'undefined' ? window.location.href : 'https://prabhuhiremath.in';
    const data = {
      title: 'Namma Anthem - RCB',
      text: 'Ee sala cup namde! 🔴🟡',
      url,
    };
    try {
      if (navigator.share) {
        await navigator.share(data);
        return;
      }
      await navigator.clipboard.writeText(url);
      setShareMessage('Link copied!');
    } catch {
      setShareMessage('Could not share');
    } finally {
      window.setTimeout(() => setShareMessage(null), 2000);
    }
  };

  const formatTime = (timeInSeconds: number) => {
    const mins = Math.floor(timeInSeconds / 60);
    const secs = Math.floor(timeInSeconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // --- Memoized particles (deterministic) ---
  const particles = useMemo(
    () =>
      Array.from({length: 20}).map((_, i) => ({
        x: seededRandom(i * 7.31) * 100,
        opacity: seededRandom(i * 3.17) * 0.5 + 0.2,
        duration: seededRandom(i * 1.93) * 5 + 5,
        delay: seededRandom(i * 11.7) * 5,
      })),
    [],
  );

  // --- Memoized visualizer bar metadata (deterministic phase offsets) ---
  const visualizerBars = useMemo(
    () =>
      Array.from({length: 32}).map((_, i) => ({
        delay: i * 0.05,
        opacityDelay: seededRandom(i * 5.13),
        peakHeight: 12 + seededRandom(i * 9.7) * 36,
      })),
    [],
  );

  return (
    <div className="min-h-screen bg-black text-white selection:bg-red-600 selection:text-white font-sans flex flex-col justify-between overflow-hidden relative">
      {/* Background Gradient & Effects */}
      <div className="absolute inset-0 z-0 bg-radial-[at_50%_0%] from-red-950 via-zinc-950 to-black opacity-80" />
      <div className="absolute top-0 left-0 w-full h-full z-0 overflow-hidden pointer-events-none">
        {particles.map((p, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-[#D1AB3E] rounded-full blur-[1px]"
            initial={{y: '110vh', x: `${p.x}vw`, opacity: p.opacity}}
            animate={{y: '-10vh'}}
            transition={{duration: p.duration, repeat: Infinity, ease: 'linear', delay: p.delay}}
          />
        ))}
      </div>

      <motion.main
        initial={{opacity: 0, y: 20}}
        animate={{opacity: 1, y: 0}}
        transition={{duration: 0.8, ease: 'easeOut'}}
        className="flex-1 w-full max-w-4xl mx-auto px-6 py-12 md:py-20 flex flex-col lg:flex-row items-center justify-center gap-12 z-10"
      >
        {/* Left Side: Disc / Artwork */}
        <div className="flex-1 flex flex-col items-center">
          <div className="relative group">
            <motion.div
              animate={{rotate: isPlaying ? 360 : 0}}
              transition={{duration: 10, repeat: Infinity, ease: 'linear'}}
              className="w-56 h-56 sm:w-64 sm:h-64 md:w-80 md:h-80 rounded-full border-4 border-[#111] shadow-[0_0_50px_rgba(236,28,36,0.3)] flex items-center justify-center relative overflow-hidden bg-zinc-900"
              style={{
                background: 'repeating-radial-gradient(circle, #1a1a1a, #111 2px, #000 4px)',
              }}
              aria-hidden="true"
            >
              {/* Disc Center Label */}
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#EC1C24] to-[#a01318] flex flex-col items-center justify-center z-10 shadow-[0_0_20px_black]">
                <Flame className="text-[#D1AB3E] mb-1" size={24} />
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#D1AB3E]">Namma</span>
                <span className="text-sm uppercase font-black text-white">RCB</span>
              </div>

              {/* Vinyl Grooves inner reflection */}
              <div className="absolute w-full h-full rounded-full bg-gradient-to-tr from-transparent via-[rgba(255,255,255,0.05)] to-transparent pointer-events-none mix-blend-overlay" />
            </motion.div>
          </div>

          <div className="mt-10 md:mt-12 text-center">
            <h1 className="text-3xl md:text-5xl font-black italic tracking-tighter uppercase inline-flex items-center gap-3">
              <span className="text-[#EC1C24] drop-shadow-[0_0_15px_rgba(236,28,36,0.5)]">NAMMA</span>
              <span className="text-[#D1AB3E] drop-shadow-[0_0_15px_rgba(209,171,62,0.3)]">ANTHEM</span>
            </h1>
            <p className="mt-3 text-zinc-400 font-mono text-xs sm:text-sm tracking-widest flex items-center justify-center gap-2">
              <Trophy size={16} className="text-[#D1AB3E]" />
              ROYAL CHALLENGERS BENGALURU
            </p>
            {!hasRealAudio && AUDIO_SRC && (
              <p className="mt-4 text-[10px] uppercase tracking-widest text-zinc-600">
                Lyrics-only preview · drop an audio file at {AUDIO_SRC} to enable playback
              </p>
            )}
          </div>
        </div>

        {/* Right Side: Lyrics display */}
        <div
          className="flex-1 w-full max-w-lg relative h-[260px] md:h-[300px] flex items-center overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_20%,black_80%,transparent)]"
          aria-live="polite"
          aria-atomic="false"
        >
          <div
            className="w-full transition-transform duration-500 ease-out"
            style={{transform: `translateY(${(2 - activeLyricIndex) * 80}px)`}}
          >
            {anthemData.map((lyric, index) => {
              const isActive = index === activeLyricIndex;
              const isPast = index < activeLyricIndex;

              return (
                <div
                  key={index}
                  className={`py-5 transition-all duration-500 ${
                    isActive
                      ? 'opacity-100 scale-105'
                      : isPast
                        ? 'opacity-30 scale-95 origin-top'
                        : 'opacity-30 scale-95 origin-bottom'
                  }`}
                >
                  <p
                    className={`text-2xl md:text-3xl font-bold mb-2 transition-colors duration-500 ${
                      isActive
                        ? 'text-white text-shadow-[0_0_20px_rgba(255,255,255,0.3)]'
                        : 'text-zinc-500'
                    }`}
                    style={{fontFamily: '"Noto Sans Kannada", system-ui, sans-serif'}}
                  >
                    {lyric.kan}
                  </p>
                  <p
                    className={`text-sm md:text-base font-mono tracking-wide transition-colors duration-500 ${
                      isActive ? 'text-[#D1AB3E]' : 'text-zinc-600'
                    }`}
                  >
                    {lyric.eng}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </motion.main>

      {/* Bottom Audio Player Controls */}
      <div className="w-full z-20 pb-6 px-6 backdrop-blur-md bg-black/40 border-t border-zinc-900/50 pt-6">
        <div className="max-w-4xl mx-auto">
          {/* Visualizer & Progress */}
          <div className="mb-6">
            <div className="flex items-end justify-center gap-1 h-12 w-full mb-4 px-4 overflow-hidden" aria-hidden="true">
              {visualizerBars.map((b, i) => (
                <motion.div
                  key={i}
                  className="w-1.5 md:w-2 bg-[#EC1C24] rounded-t-sm"
                  initial={{height: '4px'}}
                  animate={{
                    height: isPlaying ? [`${4}px`, `${b.peakHeight}px`, `${6}px`] : '4px',
                    opacity: isPlaying ? [0.6, 1, 0.6] : 0.3,
                  }}
                  transition={{
                    height: {duration: 0.6, repeat: Infinity, repeatType: 'mirror', delay: b.delay},
                    opacity: {duration: 0.5, repeat: Infinity, delay: b.opacityDelay},
                  }}
                />
              ))}
            </div>

            <div className="flex items-center gap-4 text-xs font-mono text-zinc-400">
              <span>{formatTime(currentTime)}</span>
              <div className="relative flex-1 h-2 group cursor-pointer">
                <div className="absolute top-0 left-0 w-full h-full bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#EC1C24] to-[#D1AB3E] transition-all duration-100 ease-linear"
                    style={{width: `${(currentTime / duration) * 100}%`}}
                  />
                </div>
                <input
                  type="range"
                  min="0"
                  max={duration}
                  step="0.1"
                  value={currentTime}
                  onChange={handleSeek}
                  aria-label="Seek"
                  className="absolute top-[-5px] left-0 w-full h-[15px] opacity-0 cursor-pointer"
                />
                <div
                  className="absolute top-1/2 -mt-2 w-4 h-4 bg-white rounded-full shadow-[0_0_10px_white] transition-transform duration-100 ease-linear scale-0 group-hover:scale-100 pointer-events-none"
                  style={{left: `calc(${(currentTime / duration) * 100}% - 8px)`}}
                />
              </div>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between gap-3">
            <button
              onClick={() => setIsMuted((m) => !m)}
              aria-label={isMuted ? 'Unmute' : 'Mute'}
              aria-pressed={isMuted}
              className="text-zinc-500 hover:text-white cursor-pointer transition-colors p-2 -ml-2 rounded-full focus:outline-none focus:ring-2 focus:ring-[#D1AB3E]/50"
            >
              {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </button>

            <div className="flex items-center gap-6 md:gap-10">
              <button
                onClick={() => seekTo(currentTime - 5)}
                aria-label="Skip back 5 seconds"
                className="text-zinc-400 hover:text-white transition-all transform hover:scale-110 active:scale-95 p-2 rounded-full focus:outline-none focus:ring-2 focus:ring-[#D1AB3E]/50"
              >
                <SkipBack size={24} />
              </button>

              <button
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-[#EC1C24] to-[#a01318] rounded-full flex items-center justify-center text-white shadow-[0_0_30px_rgba(236,28,36,0.4)] hover:shadow-[0_0_50px_rgba(236,28,36,0.6)] hover:scale-105 active:scale-95 transition-all focus:outline-none focus:ring-4 focus:ring-[#EC1C24]/40"
              >
                {isPlaying ? <Pause size={32} /> : <Play size={32} className="ml-2" />}
              </button>

              <button
                onClick={() => seekTo(currentTime + 5)}
                aria-label="Skip forward 5 seconds"
                className="text-zinc-400 hover:text-white transition-all transform hover:scale-110 active:scale-95 p-2 rounded-full focus:outline-none focus:ring-2 focus:ring-[#D1AB3E]/50"
              >
                <SkipForward size={24} />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={onShare}
                aria-label="Share"
                className="text-zinc-500 hover:text-white transition-colors p-2 rounded-full focus:outline-none focus:ring-2 focus:ring-[#D1AB3E]/50"
              >
                <Share2 size={20} />
              </button>
              <span className="hidden sm:inline text-xs font-bold tracking-widest text-[#D1AB3E] px-4 py-2 rounded-full border border-[#D1AB3E]/30">
                #PlayBold
              </span>
            </div>
          </div>

          {/* Share toast */}
          {shareMessage && (
            <div
              role="status"
              className="mt-3 text-center text-xs font-mono text-[#D1AB3E] tracking-widest"
            >
              {shareMessage}
            </div>
          )}

          {/* Footer */}
          <footer className="mt-6 pt-4 border-t border-zinc-900/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] uppercase tracking-widest text-zinc-600">
            <span>Built with love by Prabhu Hiremath · Not affiliated with RCB</span>
            <span className="flex items-center gap-3">
              <span className="hidden sm:inline">Space ▸ play · ← → ▸ seek · M ▸ mute</span>
              <a
                href="https://github.com/Prabhuhiremath"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="hover:text-white transition-colors"
              >
                <Github size={14} />
              </a>
            </span>
          </footer>
        </div>
      </div>
    </div>
  );
}

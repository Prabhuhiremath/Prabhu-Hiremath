/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, Trophy, Flame } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// The RCB Kannada Anthem Lyrics
const anthemData = [
  { time: 0, kan: "ಒಂದೇ ಉಸಿರು, ಒಂದೇ ಹೆಸರು...", eng: "Onde usiru, onde hesaru..." },
  { time: 4, kan: "ಕೆಂಪು ಮತ್ತು ಚಿನ್ನ, ನಮ್ಮ ಹೆಮ್ಮೆಯ ಬಣ್ಣ!", eng: "Kempu mattu chinna, namma hemmeya banna!" },
  { time: 8, kan: "ಬೆಂಗಳೂರು ನಮ್ಮ ಊರು, ಆರ್ ಸಿ ಬಿ ನಮ್ಮ ಉಸಿರು.", eng: "Bengaluru namma ooru, RCB namma usiru." },
  { time: 13, kan: "ಗುಡುಗಲಿ ಚಿನ್ನಸ್ವಾಮಿ, ಆರ್ಭಟಿಸಲಿ ನಮ್ಮ ಪಡೆ!", eng: "Gudugali Chinnaswamy, aarbhatisali namma pade!" },
  { time: 18, kan: "ಕಿಂಗ್ ಕೊಹ್ಲಿ ಬ್ಯಾಟು ಹಿಡಿದ್ರೆ, ಎದುರಾಳಿಗಳೆಲ್ಲಾ ಧೂಳುಪಟ!", eng: "King Kohli baatu hididre, eduraaligalella dhoolupata!" },
  { time: 24, kan: "ಈ ಸಲ ಕಪ್ ನಮ್ದೇ... ಈ ಸಲ ಕಪ್ ನಮ್ದೇ!", eng: "Ee sala cup namde... ee sala cup namde!" },
  { time: 29, kan: "ಗೆದ್ದರೂ ಸೋತರೂ ಸದಾ ನಿಮ್ಮ ಹಿಂದೆ.", eng: "Geddaru sotaru sadaa nimma hinde." },
  { time: 34, kan: "ಆರ್ ಸಿ ಬಿ! ಆರ್ ಸಿ ಬಿ! ಆರ್ ಸಿ ಬಿ!", eng: "RCB! RCB! RCB!" },
  { time: 40, kan: "ಆರ್ ಸಿ ಬಿ! ಆರ್ ಸಿ ಬಿ! ಆರ್ ಸಿ ಬಿ!", eng: "RCB! RCB! RCB!" },
];

const TOTAL_DURATION = 40;

export default function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [activeLyricIndex, setActiveLyricIndex] = useState(0);

  // Handle Play/Pause simulation
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime((prevTime) => {
          if (prevTime >= TOTAL_DURATION) {
            setIsPlaying(false);
            return TOTAL_DURATION; // Keep at end
          }
          return prevTime + 0.1;
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  // Sync lyrics with time
  useEffect(() => {
    const nextLyricIndex = anthemData.findIndex((lyric) => lyric.time > currentTime);
    if (nextLyricIndex === -1) {
      setActiveLyricIndex(anthemData.length - 1);
    } else {
      setActiveLyricIndex(Math.max(0, nextLyricIndex - 1));
    }
  }, [currentTime]);

  const togglePlay = () => {
    if (currentTime >= TOTAL_DURATION) {
      setCurrentTime(0);
    }
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentTime(Number(e.target.value));
  };

  const formatTime = (timeInSeconds: number) => {
    const mins = Math.floor(timeInSeconds / 60);
    const secs = Math.floor(timeInSeconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Generate glowing visualizer bars
  const visualizerBars = Array.from({ length: 32 });

  return (
    <div className="min-h-screen bg-black text-white selection:bg-red-600 selection:text-white font-sans flex flex-col justify-between overflow-hidden relative">
      
      {/* Background Gradient & Effects */}
      <div className="absolute inset-0 z-0 bg-radial-[at_50%_0%] from-red-950 via-zinc-950 to-black opacity-80" />
      <div className="absolute top-0 left-0 w-full h-full z-0 overflow-hidden pointer-events-none">
         {/* Particles */}
         {Array.from({length: 20}).map((_, i) => (
           <motion.div
             key={i}
             className="absolute w-1 h-1 bg-[#D1AB3E] rounded-full blur-[1px]"
             initial={{ 
               y: "110vh", 
               x: `${Math.random() * 100}vw`,
               opacity: Math.random() * 0.5 + 0.2
             }}
             animate={{ 
               y: "-10vh",
             }}
             transition={{ 
               duration: Math.random() * 5 + 5,
               repeat: Infinity,
               ease: "linear",
               delay: Math.random() * 5
             }}
           />
         ))}
      </div>

      <main className="flex-1 w-full max-w-4xl mx-auto px-6 py-12 md:py-20 flex flex-col lg:flex-row items-center justify-center gap-12 z-10">
        
        {/* Left Side: Disc / Artwork */}
        <div className="flex-1 flex flex-col items-center">
          <div className="relative group">
            <motion.div 
              animate={{ rotate: isPlaying ? 360 : 0 }}
              transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              className="w-64 h-64 md:w-80 md:h-80 rounded-full border-4 border-[#111] shadow-[0_0_50px_rgba(236,28,36,0.3)] flex items-center justify-center relative overflow-hidden bg-zinc-900"
              style={{
                background: "repeating-radial-gradient(circle, #1a1a1a, #111 2px, #000 4px)"
              }}
            >
              {/* Disc Center Label */}
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#EC1C24] to-[#a01318] flex flex-col items-center justify-center z-10 shadow-[0_0_20px_black]">
                <Flame className="text-[#D1AB3E] mb-1" size={24} />
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#D1AB3E]">Namma</span>
                <span className="text-sm uppercase font-black text-white">RCB</span>
              </div>
              
              {/* Vinyl Grooves inner reflection */}
              <div className="absolute w-full h-full rounded-full bg-gradient-to-tr from-transparent via-[rgba(255,255,255,0.05)] to-transparent pointer-events-none mix-blend-screen mix-blend-overlay" />
            </motion.div>
          </div>

          <div className="mt-12 text-center">
            <h1 className="text-3xl md:text-5xl font-black italic tracking-tighter uppercase inline-flex items-center gap-3">
              <span className="text-[#EC1C24] drop-shadow-[0_0_15px_rgba(236,28,36,0.5)]">NAMMA</span> 
              <span className="text-[#D1AB3E] drop-shadow-[0_0_15px_rgba(209,171,62,0.3)]">ANTHEM</span>
            </h1>
            <p className="mt-3 text-zinc-400 font-mono text-sm tracking-widest flex items-center justify-center gap-2">
              <Trophy size={16} className="text-[#D1AB3E]" /> 
              ROYAL CHALLENGERS BENGALURU
            </p>
          </div>
        </div>

        {/* Right Side: Lyrics display */}
        <div className="flex-1 w-full max-w-lg relative h-[300px] flex items-center overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_20%,black_80%,transparent)]">
          <div 
             className="w-full transition-transform duration-500 ease-out"
             style={{ transform: `translateY(${(2 - activeLyricIndex) * 80}px)` }}
          >
            {anthemData.map((lyric, index) => {
              const isActive = index === activeLyricIndex;
              const isPast = index < activeLyricIndex;

              return (
                <div 
                  key={index} 
                  className={`py-5 transition-all duration-500 ${
                    isActive 
                      ? "opacity-100 scale-105" 
                      : isPast 
                        ? "opacity-30 scale-95 origin-top" 
                        : "opacity-30 scale-95 origin-bottom"
                  }`}
                >
                  <p className={`text-2xl md:text-3xl font-bold mb-2 transition-colors duration-500 ${isActive ? "text-white text-shadow-[0_0_20px_rgba(255,255,255,0.3)]" : "text-zinc-500"}`}>
                    {lyric.kan}
                  </p>
                  <p className={`text-sm md:text-base font-mono tracking-wide transition-colors duration-500 ${isActive ? "text-[#D1AB3E]" : "text-zinc-600"}`}>
                    {lyric.eng}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      {/* Bottom Audio Player Controls */}
      <div className="w-full z-20 pb-8 px-6 backdrop-blur-md bg-black/40 border-t border-zinc-900/50 pt-6">
        <div className="max-w-4xl mx-auto">
          
          {/* Visualizer & Progress */}
          <div className="mb-8">
             <div className="flex items-end justify-center gap-1 h-12 w-full mb-4 px-4 overflow-hidden">
               {visualizerBars.map((_, i) => (
                 <motion.div 
                   key={i}
                   className="w-1.5 md:w-2 bg-[#EC1C24] rounded-t-sm"
                   initial={{ height: "4px" }}
                   animate={{ 
                     height: isPlaying 
                       ? Math.random() * 40 + 8 + "px" 
                       : "4px",
                     opacity: isPlaying ? [0.6, 1, 0.6] : 0.3
                   }}
                   transition={{
                     height: { duration: 0.2, repeat: Infinity, repeatType: "mirror", delay: i * 0.05 },
                     opacity: { duration: 0.5, repeat: Infinity, delay: Math.random() }
                   }}
                 />
               ))}
             </div>

             <div className="flex items-center gap-4 text-xs font-mono text-zinc-400">
               <span>{formatTime(currentTime)}</span>
               <div className="relative flex-1 h-2 group cursor-pointer">
                 {/* Custom range slider thumb is hidden via custom CSS, built a custom styled visual */}
                 <div className="absolute top-0 left-0 w-full h-full bg-zinc-800 rounded-full overflow-hidden">
                   <div 
                     className="h-full bg-gradient-to-r from-[#EC1C24] to-[#D1AB3E] transition-all duration-100 ease-linear"
                     style={{ width: `${(currentTime / TOTAL_DURATION) * 100}%` }}
                   />
                 </div>
                 <input 
                   type="range"
                   min="0"
                   max={TOTAL_DURATION}
                   step="0.1"
                   value={currentTime}
                   onChange={handleSeek}
                   className="absolute top-[-5px] left-0 w-full h-[15px] opacity-0 cursor-pointer"
                 />
                 {/* Playhead */}
                 <div 
                   className="absolute top-1/2 -mt-2 w-4 h-4 bg-white rounded-full shadow-[0_0_10px_white] transition-transform duration-100 ease-linear scale-0 group-hover:scale-100 pointer-events-none"
                   style={{ left: `calc(${(currentTime / TOTAL_DURATION) * 100}% - 8px)` }}
                 />
               </div>
               <span>{formatTime(TOTAL_DURATION)}</span>
             </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between">
            <Volume2 className="text-zinc-500 hover:text-white cursor-pointer transition-colors" size={20} />
            
            <div className="flex items-center gap-6 md:gap-10">
              <button 
                onClick={() => setCurrentTime(Math.max(0, currentTime - 5))}
                className="text-zinc-400 hover:text-white transition-all transform hover:scale-110 active:scale-95"
              >
                <SkipBack size={24} />
              </button>
              
              <button 
                onClick={togglePlay}
                className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-[#EC1C24] to-[#a01318] rounded-full flex items-center justify-center text-white shadow-[0_0_30px_rgba(236,28,36,0.4)] hover:shadow-[0_0_50px_rgba(236,28,36,0.6)] hover:scale-105 active:scale-95 transition-all outline-none"
              >
                {isPlaying ? <Pause size={32} /> : <Play size={32} className="ml-2" />}
              </button>
              
              <button 
                onClick={() => setCurrentTime(Math.min(TOTAL_DURATION, currentTime + 5))}
                className="text-zinc-400 hover:text-white transition-all transform hover:scale-110 active:scale-95"
              >
                <SkipForward size={24} />
              </button>
            </div>
            
            <button className="text-xs font-bold tracking-widest text-[#D1AB3E] px-4 py-2 rounded-full border border-[#D1AB3E]/30 hover:bg-[#D1AB3E]/10 transition-colors hidden sm:block">
              #PlayBold
            </button>
          </div>

        </div>
      </div>
      
    </div>
  );
}

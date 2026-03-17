import { useEffect, useRef, useState } from 'react';
import { GameEngine } from './game/controllers/GameEngine';
import { GameState } from './game/constants';
import { Trophy, Play, RotateCcw, ArrowLeft, ArrowRight, ArrowUp, ArrowDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<GameEngine | null>(null);
  const [gameState, setGameState] = useState<GameState>(GameState.START);
  const [score, setScore] = useState(0);
  const [powerUps, setPowerUps] = useState({ shield: 0, magnet: 0, multiplier: 0, boost: 0 });
  const [highScore, setHighScore] = useState(() => {
    const saved = localStorage.getItem('highScore');
    return saved ? parseInt(saved) : 0;
  });

  useEffect(() => {
    if (containerRef.current && !gameRef.current) {
      gameRef.current = new GameEngine(containerRef.current, (finalScore) => {
        setGameState(GameState.GAME_OVER);
        setScore(finalScore);
        setHighScore(prev => {
          const next = Math.max(prev, finalScore);
          localStorage.setItem('highScore', next.toString());
          return next;
        });
      });
    }

    const interval = setInterval(() => {
      if (gameRef.current && gameRef.current.state === GameState.PLAYING) {
        setScore(gameRef.current.getScore());
        setPowerUps(gameRef.current.getPowerUps());
      }
    }, 100);

    return () => clearInterval(interval);
  }, []);

  const startGame = () => {
    if (gameRef.current) {
      gameRef.current.start();
      setGameState(GameState.PLAYING);
    }
  };

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden font-sans text-white">
      {/* Game Canvas Container */}
      <div ref={containerRef} className="absolute inset-0" />

      {/* HUD */}
      {gameState === GameState.PLAYING && (
        <>
          <div className="absolute top-8 left-8 flex flex-col gap-1">
            <div className="text-xs uppercase tracking-widest text-emerald-400 font-bold">Distance</div>
            <div className="text-4xl font-black tabular-nums tracking-tighter">
              {Math.floor(score)}m
            </div>
          </div>

          {/* Power-ups HUD */}
          <div className="absolute top-8 right-8 flex flex-col items-end gap-3">
            <AnimatePresence>
              {powerUps.multiplier > 0 && (
                <motion.div 
                  initial={{ x: 50, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: 50, opacity: 0 }}
                  className="flex items-center gap-3 px-4 py-2 bg-purple-500/20 border border-purple-500/40 rounded-xl backdrop-blur-md"
                >
                  <div className="text-[10px] uppercase font-bold tracking-widest text-purple-400">2X Multiplier</div>
                  <div className="w-12 h-1 bg-white/10 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-purple-400"
                      initial={{ width: "100%" }}
                      animate={{ width: `${(powerUps.multiplier / 10) * 100}%` }}
                      transition={{ duration: 0.1 }}
                    />
                  </div>
                </motion.div>
              )}
              {powerUps.magnet > 0 && (
                <motion.div 
                  initial={{ x: 50, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: 50, opacity: 0 }}
                  className="flex items-center gap-3 px-4 py-2 bg-red-500/20 border border-red-500/40 rounded-xl backdrop-blur-md"
                >
                  <div className="text-[10px] uppercase font-bold tracking-widest text-red-400">Coin Magnet</div>
                  <div className="w-12 h-1 bg-white/10 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-red-400"
                      initial={{ width: "100%" }}
                      animate={{ width: `${(powerUps.magnet / 10) * 100}%` }}
                      transition={{ duration: 0.1 }}
                    />
                  </div>
                </motion.div>
              )}
              {powerUps.shield > 0 && (
                <motion.div 
                  initial={{ x: 50, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: 50, opacity: 0 }}
                  className="flex items-center gap-3 px-4 py-2 bg-blue-500/20 border border-blue-500/40 rounded-xl backdrop-blur-md"
                >
                  <div className="text-[10px] uppercase font-bold tracking-widest text-blue-400">Shield Active</div>
                  <div className="w-12 h-1 bg-white/10 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-blue-400"
                      initial={{ width: "100%" }}
                      animate={{ width: `${(powerUps.shield / 10) * 100}%` }}
                      transition={{ duration: 0.1 }}
                    />
                  </div>
                </motion.div>
              )}
              {powerUps.boost > 0 && (
                <motion.div 
                  initial={{ x: 50, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: 50, opacity: 0 }}
                  className="flex items-center gap-3 px-4 py-2 bg-emerald-500/20 border border-emerald-500/40 rounded-xl backdrop-blur-md"
                >
                  <div className="text-[10px] uppercase font-bold tracking-widest text-emerald-400">Speed Boost</div>
                  <div className="w-12 h-1 bg-white/10 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-emerald-400"
                      initial={{ width: "100%" }}
                      animate={{ width: `${(powerUps.boost / 3) * 100}%` }}
                      transition={{ duration: 0.1 }}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </>
      )}

      {/* Overlays */}
      <AnimatePresence>
        {gameState === GameState.START && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm z-10"
          >
            <motion.h1 
              initial={{ y: 20 }}
              animate={{ y: 0 }}
              className="text-7xl font-black italic tracking-tighter mb-2 text-transparent bg-clip-text bg-gradient-to-b from-white to-emerald-500"
            >
              NEON RUNNER
            </motion.h1>
            <p className="text-emerald-400/60 uppercase tracking-[0.3em] text-xs mb-12">Endless 3D Experience</p>
            
            <button 
              onClick={startGame}
              className="group relative flex items-center gap-4 px-12 py-5 bg-white text-black font-bold rounded-full hover:scale-105 transition-transform active:scale-95"
            >
              <Play className="w-6 h-6 fill-current" />
              <span className="text-xl uppercase tracking-tight">Start Run</span>
              <div className="absolute -inset-1 bg-emerald-500 rounded-full blur opacity-20 group-hover:opacity-40 transition-opacity" />
            </button>

            <div className="mt-16 grid grid-cols-4 gap-8 opacity-40">
              <div className="flex flex-col items-center gap-2">
                <div className="p-2 border border-white/20 rounded-lg"><ArrowLeft className="w-4 h-4" /></div>
                <span className="text-[10px] uppercase">Left</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <div className="p-2 border border-white/20 rounded-lg"><ArrowRight className="w-4 h-4" /></div>
                <span className="text-[10px] uppercase">Right</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <div className="p-2 border border-white/20 rounded-lg"><ArrowUp className="w-4 h-4" /></div>
                <span className="text-[10px] uppercase">Jump</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <div className="p-2 border border-white/20 rounded-lg"><ArrowDown className="w-4 h-4" /></div>
                <span className="text-[10px] uppercase">Slide</span>
              </div>
            </div>
          </motion.div>
        )}

        {gameState === GameState.GAME_OVER && (
          <motion.div 
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-red-950/40 backdrop-blur-md z-20"
          >
            <div className="text-red-500 uppercase tracking-[0.5em] text-sm font-bold mb-4">Wasted</div>
            <div className="text-8xl font-black tracking-tighter mb-8">GAME OVER</div>
            
            <div className="flex gap-12 mb-12">
              <div className="text-center">
                <div className="text-xs uppercase text-white/40 mb-1">Score</div>
                <div className="text-4xl font-bold">{score}m</div>
              </div>
              <div className="text-center">
                <div className="text-xs uppercase text-emerald-400/40 mb-1 flex items-center justify-center gap-1">
                  <Trophy className="w-3 h-3" /> Best
                </div>
                <div className="text-4xl font-bold text-emerald-400">{highScore}m</div>
              </div>
            </div>

            <button 
              onClick={startGame}
              className="flex items-center gap-3 px-10 py-4 bg-white text-black font-bold rounded-full hover:bg-emerald-400 transition-colors"
            >
              <RotateCcw className="w-5 h-5" />
              <span className="uppercase tracking-tight">Try Again</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Vignette Effect */}
      <div className="pointer-events-none absolute inset-0 bg-radial-gradient from-transparent via-transparent to-black/80" />
    </div>
  );
}

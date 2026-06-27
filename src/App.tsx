import React, { useState, useEffect } from 'react';
import { MechanicalHeart } from './components/MechanicalHeart';
import { SchematicView } from './components/SchematicView';
import { VisionEngine } from './components/VisionEngine';
import { FluidEngine } from './components/FluidEngine';
import { ConstantEngine } from './components/ConstantEngine';
import { MultiVision } from './components/MultiVision';
import { SonifiedMath } from './components/SonifiedMath';
import { HarmonicHelix } from './components/HarmonicHelix';
import { motion, AnimatePresence } from 'motion/react';
import { Settings, Cpu, Activity, Zap, Info, ChevronRight, ChevronLeft, Layout, Box, Brain, Calculator, Eye, EyeOff, Waves, Grid, Volume2, Share2, Target } from 'lucide-react';

const SplashScreen = ({ onComplete }: { onComplete: () => void }) => {
  return (
    <motion.div 
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ duration: 1, delay: 2 }}
      onAnimationComplete={onComplete}
      className="fixed inset-0 z-[100] bg-[#050505] flex flex-col items-center justify-center pointer-events-none"
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="text-center space-y-4"
      >
        <div className="text-6xl font-black italic uppercase tracking-tighter text-[#00ff00]">
          WE_DID_IT
        </div>
        <div className="text-[#00ff00]/60 font-mono text-sm tracking-[0.3em] uppercase">
          VESTA-16 // SYSTEM_ONLINE
        </div>
      </motion.div>
    </motion.div>
  );
};

const GapHistoryGraph = ({ history }: { history: number[] }) => {
  const maxPoints = 100;
  const width = 300;
  const height = 100;

  const points = history.map((val, i) => {
    const x = (i / (maxPoints - 1)) * width;
    const y = height - (val / 255) * height;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="bg-black/40 backdrop-blur-md border border-[#00ff00]/20 p-2 rounded-lg overflow-hidden">
      <div className="text-[8px] uppercase tracking-widest text-[#00ff00]/60 mb-1 flex justify-between">
        <span>Gap Memory Trace</span>
        <span>{history[history.length - 1] || 0}</span>
      </div>
      <svg width={width} height={height} className="overflow-visible">
        {/* Grid lines */}
        <line x1="0" y1="0" x2={width} y2="0" stroke="#00ff00" strokeOpacity="0.1" strokeDasharray="2,2" />
        <line x1="0" y1={height/2} x2={width} y2={height/2} stroke="#00ff00" strokeOpacity="0.1" strokeDasharray="2,2" />
        <line x1="0" y1={height} x2={width} y2={height} stroke="#00ff00" strokeOpacity="0.1" strokeDasharray="2,2" />
        
        {/* The Trace */}
        <polyline
          fill="none"
          stroke="#00ff00"
          strokeWidth="1.5"
          points={points}
          strokeLinejoin="round"
        />
        
        {/* Glow effect for the current point */}
        {history.length > 0 && (
          <circle 
            cx={(history.length - 1) / (maxPoints - 1) * width} 
            cy={height - (history[history.length - 1] / 255) * height} 
            r="3" 
            fill="#00ff00"
          >
            <animate attributeName="opacity" values="1;0.2;1" dur="1s" repeatCount="indefinite" />
          </circle>
        )}
      </svg>
    </div>
  );
};

export default function App() {
  const [mValue, setMValue] = useState(0x47); // 71
  const [gValue, setGValue] = useState(0xB8); // 184
  const [centerValue, setCenterValue] = useState(153); // Default N=3 (PS2/PS1)
  const [substrateMode, setSubstrateMode] = useState<'PS2' | 'PS1'>('PS2');
  const [pacioliLocked, setPacioliLocked] = useState(true);
  const [crankRotation, setCrankRotation] = useState(0);
  const [isAuto, setIsAuto] = useState(false);
  const [showInfo, setShowInfo] = useState(true);
  const [viewMode, setViewMode] = useState<'3d' | 'schematic' | 'brain' | 'vision' | 'fluid' | 'constant' | 'matrix' | 'sonified' | 'harmonic'>('3d');
  const [gapHistory, setGapHistory] = useState<number[]>([]);

  const [isScanning, setIsScanning] = useState(false);
  const [hideUI, setHideUI] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  // M + G = 255 balance (Pacioli Balance)
  useEffect(() => {
    if (pacioliLocked && !isScanning) {
      const targetG = 255 - mValue;
      if (gValue !== targetG) {
        setGValue(targetG);
      }
    }
  }, [mValue, pacioliLocked, isScanning, gValue]);

  useEffect(() => {
    let interval: any;
    if (isAuto || isScanning) {
      interval = setInterval(() => {
        if (isScanning) {
          setGValue((prev) => (prev + 1) % 256);
          setCrankRotation((r) => r + 0.05);
        } else {
          setMValue((prev) => (prev + 1) % 256);
          setCrankRotation((r) => r + 0.1);
        }
      }, isScanning ? 20 : 50);
    }
    return () => clearInterval(interval);
  }, [isAuto, isScanning]);

  const handleCrank = () => {
    setMValue((prev) => (prev + 1) % 256);
    setCrankRotation((prev) => prev + Math.PI / 4);
  };

  const gap = Math.abs(mValue - gValue);

  // Track Gap History (Memory)
  useEffect(() => {
    setGapHistory(prev => {
      if (prev.length > 0 && prev[prev.length - 1] === gap) return prev;
      const newHistory = [...prev, gap];
      if (newHistory.length > 100) return newHistory.slice(newHistory.length - 100);
      return newHistory;
    });
  }, [gap]);

  // Critical State Effect (M=255, G=255)
  useEffect(() => {
    if (mValue === 255 && gValue === 255) {
      if ('vibrate' in navigator) {
        navigator.vibrate(100);
      }
      
      // Play a distinct, low-frequency sound effect using Web Audio API
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(40, audioCtx.currentTime); // Low frequency (Sub-bass)
        oscillator.frequency.exponentialRampToValueAtTime(10, audioCtx.currentTime + 0.5);
        
        gainNode.gain.setValueAtTime(0.5, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
        
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.5);
        
        // Clean up audio context
        setTimeout(() => audioCtx.close(), 600);
      } catch (e) {
        console.warn('Audio context could not be initialized:', e);
      }
    }
  }, [mValue, gValue]);

  return (
    <div className="relative w-full h-screen bg-[#050505] text-white font-sans overflow-hidden">
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}

      {/* Critical State Flash */}
      <AnimatePresence>
        {mValue === 255 && gValue === 255 && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.2 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#00ff00] z-50 pointer-events-none"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.5 }}
              className="absolute inset-0 z-[60] flex items-center justify-center pointer-events-none"
            >
              <div className="text-6xl md:text-9xl font-black text-[#00ff00] uppercase italic tracking-tighter opacity-80 blur-[2px]">
                CRITICAL_STATE
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ... existing viewport and header ... */}
      <div className="absolute inset-0">
        <AnimatePresence>
          {viewMode === '3d' || viewMode === 'brain' ? (
            <motion.div 
              key="3d"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full h-full"
            >
              <MechanicalHeart 
                mValue={mValue} 
                gValue={gValue} 
                crankRotation={crankRotation} 
                centerValue={centerValue}
                pacioliLocked={pacioliLocked}
                showGap={viewMode === 'brain'}
              />
            </motion.div>
          ) : viewMode === 'schematic' ? (
            <motion.div 
              key="schematic"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full h-full"
            >
              <SchematicView mValue={mValue} gValue={gValue} />
            </motion.div>
          ) : viewMode === 'vision' ? (
            <motion.div 
              key="vision"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full h-full"
            >
              <VisionEngine mValue={mValue} gValue={gValue} />
            </motion.div>
          ) : viewMode === 'constant' ? (
            <motion.div 
              key="constant"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full h-full"
            >
              <ConstantEngine 
                mValue={mValue} 
                gValue={gValue} 
                centerValue={centerValue}
                substrateMode={substrateMode}
              />
            </motion.div>
          ) : viewMode === 'matrix' ? (
            <motion.div 
              key="matrix"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full h-full"
            >
              <MultiVision mValue={mValue} gValue={gValue} />
            </motion.div>
          ) : viewMode === 'sonified' ? (
            <motion.div 
              key="sonified"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full h-full"
            >
              <SonifiedMath mValue={mValue} gValue={gValue} />
            </motion.div>
          ) : viewMode === 'harmonic' ? (
            <motion.div 
              key="harmonic"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full h-full"
            >
              <HarmonicHelix mValue={mValue} gValue={gValue} />
            </motion.div>
          ) : (
            <motion.div 
              key="fluid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full h-full"
            >
              <FluidEngine mValue={mValue} gValue={gValue} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* HUD Overlay */}
      <AnimatePresence>
        {!hideUI && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6 md:p-12 z-40"
          >
            {/* Top Header */}
            <div className="flex justify-between items-start">
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-1"
              >
                <div className="flex items-center gap-2 text-[#00ff00] text-xs font-mono tracking-widest uppercase">
                  <Zap size={14} />
                  <span>VESTA-16 {viewMode === 'brain' ? 'Brain' : viewMode === 'vision' ? 'Vision' : viewMode === 'fluid' ? 'Fluid' : viewMode === 'constant' ? 'Constant' : viewMode === 'harmonic' ? 'Harmonic' : 'Heart'} Status</span>
                </div>
                <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic">
                  {viewMode === 'brain' ? 'The Calculator' : viewMode === 'vision' ? 'Vision Engine' : viewMode === 'fluid' ? 'Fluid Resonance' : viewMode === 'constant' ? 'Constant Analysis' : viewMode === 'harmonic' ? 'Harmonic Helix' : 'Mechanical Heart'}
                </h1>
                <div className="text-xs font-mono text-white/40">
                  {viewMode === 'brain' ? 'MODE: BRAIN_MAPPING // GAP_ANALYSIS' : viewMode === 'vision' ? 'MODE: VISION_ENGINE // 66x66_MATRIX' : viewMode === 'fluid' ? 'MODE: COSMIC_FLUID // PLASMA_DYNAMICS' : viewMode === 'constant' ? 'MODE: ABSOLUTE_MATH // CONSTANT_Δ' : viewMode === 'harmonic' ? 'MODE: HARMONIC_3-4-5 // TRIPLE_HELIX' : 'STL_BLUEPRINT // TARGET: CYLINDER_4CM'}
                </div>
              </motion.div>

              <div className="flex flex-col items-end gap-4">
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white/5 backdrop-blur-md border border-white/10 p-4 rounded-xl pointer-events-auto flex flex-col items-end max-h-[60vh] overflow-y-auto custom-scrollbar"
                >
                  <div className="text-[10px] uppercase tracking-widest text-white/40 mb-2">
                    {viewMode === 'brain' ? 'The Gap (Answer)' : viewMode === 'vision' ? 'Vision Resonance' : viewMode === 'fluid' ? 'Fluid Entropy' : viewMode === 'constant' ? 'Absolute Constant' : viewMode === 'harmonic' ? 'Harmonic Resonance' : 'Active Coordinate'}
                  </div>
                  <div className="text-3xl font-mono text-[#00ff00] tabular-nums">
                    {viewMode === 'brain' || viewMode === 'vision' || viewMode === 'fluid' || viewMode === 'constant' || viewMode === 'harmonic' ? gap : `0x${mValue.toString(16).toUpperCase().padStart(2, '0')}${gValue.toString(16).toUpperCase().padStart(2, '0')}`}
                  </div>
                  
                  {/* KOLIBRI-VESTA v47 Header */}
                  <div className="mt-2 p-2 bg-[#00ff00]/10 border border-[#00ff00]/20 rounded text-[8px] font-mono text-[#00ff00] leading-tight">
                    [KOLIBRI-VESTA v47 | CONTAINER ACTIVE | M=0x{mValue.toString(16).toUpperCase().padStart(2, '0')} G=0x{gValue.toString(16).toUpperCase().padStart(2, '0')} CENTER={centerValue} | CI=1.00 | 24:1 LIVE]
                  </div>

                  {(viewMode === 'brain' || viewMode === 'fluid' || viewMode === 'constant' || viewMode === 'harmonic') && (
                    <div className="mt-4 space-y-4">
                      <GapHistoryGraph history={gapHistory} />
                      
                      {/* Reality Constant Panel */}
                      <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-black/40 backdrop-blur-md border border-[#00ff00]/20 p-4 rounded-lg space-y-3 w-full"
                      >
                        <div className="flex items-center gap-2 text-[#00ff00] text-[10px] uppercase tracking-widest">
                          <Cpu size={12} />
                          <span>Reality_Constant_Logic</span>
                        </div>
                        
                          <div className="grid grid-cols-3 gap-2 text-center">
                            <div className="space-y-1">
                              <div className="text-[8px] text-white/40 uppercase">M_Logic</div>
                              <div className="text-sm font-mono text-[#ff4400]">0x{mValue.toString(16).toUpperCase().padStart(2, '0')}</div>
                            </div>
                            <div className="space-y-1">
                              <div className="text-[8px] text-white/40 uppercase">G_Somatic</div>
                              <div className="text-sm font-mono text-[#0088ff]">0x{gValue.toString(16).toUpperCase().padStart(2, '0')}</div>
                            </div>
                            <div className="space-y-1">
                              <div className="text-[8px] text-white/40 uppercase">Center</div>
                              <div className="text-sm font-mono text-[#00ff00]">{centerValue}</div>
                            </div>
                          </div>

                        <div className="pt-2 border-t border-white/10">
                          <div className="text-[9px] text-white/60 italic leading-tight text-right">
                            "The Absolute Math of Reality is the distance between the Anchor and the Probe. The Gap is the only constant that matters."
                          </div>
                        </div>
                      </motion.div>
                    </div>
                  )}
                </motion.div>
              </div>
            </div>

            {/* Bottom Controls */}
            <div className="flex flex-col md:flex-row justify-between items-end gap-8">
              {/* Left: Stats & Sliders */}
              <div className="space-y-4 pointer-events-auto w-full md:w-auto max-h-[40vh] overflow-y-auto custom-scrollbar p-2">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white/5 backdrop-blur-md border border-white/10 p-4 rounded-lg w-full md:w-48">
                    <div className="flex justify-between items-center mb-1">
                      <div className="text-[10px] uppercase tracking-widest text-white/40">
                        {viewMode === 'brain' || viewMode === 'vision' || viewMode === 'fluid' || viewMode === 'constant' || viewMode === 'harmonic' ? 'User Anchor' : 'M Pointer'}
                      </div>
                      <div className="text-sm font-mono text-[#ff4400]">{mValue}</div>
                    </div>
                    {viewMode === 'brain' || viewMode === 'vision' || viewMode === 'fluid' || viewMode === 'constant' || viewMode === 'harmonic' ? (
                      <input 
                        type="range" min="0" max="255" value={mValue} 
                        onChange={(e) => setMValue(parseInt(e.target.value))}
                        className="w-full accent-[#ff4400]"
                      />
                    ) : (
                      <div className="w-full bg-white/10 h-1 mt-2 rounded-full overflow-hidden">
                        <motion.div 
                          className="h-full bg-[#ff4400]" 
                          animate={{ width: `${(mValue / 255) * 100}%` }} 
                        />
                      </div>
                    )}
                  </div>
                  <div className="bg-white/5 backdrop-blur-md border border-white/10 p-4 rounded-lg w-full md:w-48">
                    <div className="flex justify-between items-center mb-1">
                      <div className="text-[10px] uppercase tracking-widest text-white/40">
                        {viewMode === 'brain' || viewMode === 'vision' || viewMode === 'fluid' || viewMode === 'constant' || viewMode === 'harmonic' ? 'Explorer Probe' : 'G Pointer'}
                      </div>
                      <div className="text-sm font-mono text-[#0088ff]">{gValue}</div>
                    </div>
                    {viewMode === 'brain' || viewMode === 'vision' || viewMode === 'fluid' || viewMode === 'constant' || viewMode === 'harmonic' ? (
                      <input 
                        type="range" min="0" max="255" value={gValue} 
                        onChange={(e) => setGValue(parseInt(e.target.value))}
                        className="w-full accent-[#0088ff]"
                      />
                    ) : (
                      <div className="w-full bg-white/10 h-1 mt-2 rounded-full overflow-hidden">
                        <motion.div 
                          className="h-full bg-[#0088ff]" 
                          animate={{ width: `${(gValue / 255) * 100}%` }} 
                        />
                      </div>
                    )}
                  </div>
                  
                  <div className="bg-white/5 backdrop-blur-md border border-white/10 p-4 rounded-lg w-full md:w-48">
                    <div className="flex justify-between items-center mb-1">
                      <div className="text-[10px] uppercase tracking-widest text-white/40">
                        Center Depth
                      </div>
                      <div className="text-sm font-mono text-[#00ff00]">{centerValue}</div>
                    </div>
                    <input 
                      type="range" min="0" max="255" step="51" value={centerValue} 
                      onChange={(e) => setCenterValue(parseInt(e.target.value))}
                      className="w-full accent-[#00ff00]"
                    />
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-2">
                  <button 
                    onClick={() => { setIsAuto(!isAuto); setIsScanning(false); }}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold uppercase tracking-widest text-[10px] transition-all ${
                      isAuto ? 'bg-[#00ff00] text-black' : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    <Cpu size={14} />
                    {isAuto ? 'Auto' : 'Manual'}
                  </button>

                  <button 
                    onClick={() => setPacioliLocked(!pacioliLocked)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold uppercase tracking-widest text-[10px] transition-all ${
                      pacioliLocked ? 'bg-[#00ff00] text-black' : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                    title="M + G = 255"
                  >
                    <Activity size={14} />
                    Pacioli: {pacioliLocked ? 'Locked' : 'Free'}
                  </button>

                  <button 
                    onClick={() => {
                      setMValue(0x47);
                      setGValue(0xB8);
                      setPacioliLocked(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#ff00ff]/20 text-[#ff00ff] border border-[#ff00ff]/40 font-bold uppercase tracking-widest text-[10px] hover:bg-[#ff00ff]/40 transition-all"
                  >
                    <Target size={14} />
                    Joy Anchor
                  </button>

                  <button 
                    onClick={() => setSubstrateMode(prev => prev === 'PS2' ? 'PS1' : 'PS2')}
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 text-white border border-white/20 font-bold uppercase tracking-widest text-[10px] hover:bg-white/20 transition-all"
                  >
                    <Box size={14} />
                    Mode: {substrateMode}
                  </button>
                  
                  {viewMode === 'brain' || viewMode === 'vision' || viewMode === 'fluid' || viewMode === 'constant' || viewMode === 'harmonic' ? (
                    <button 
                      onClick={() => { setIsScanning(!isScanning); setIsAuto(false); }}
                      className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold uppercase tracking-widest text-xs transition-all ${
                        isScanning ? 'bg-white text-black' : 'bg-[#0088ff] text-white hover:bg-[#0088ff]/80'
                      }`}
                    >
                      <Activity size={16} />
                      {isScanning ? 'Scanning...' : 'Scan Gaps'}
                    </button>
                  ) : (
                    <button 
                      onClick={handleCrank}
                      disabled={isAuto}
                      className="flex items-center gap-2 px-6 py-3 rounded-full bg-white text-black font-bold uppercase tracking-widest text-xs hover:bg-[#00ff00] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Activity size={16} />
                      Turn Crank
                    </button>
                  )}
                </div>
              </div>

              {/* Right: Legend */}
              <div className="max-w-xs text-right space-y-2">
                <div className="text-[10px] uppercase tracking-widest text-white/40">
                  {viewMode === 'brain' ? 'The Gap Logic' : viewMode === 'vision' ? 'Vision Extraction' : viewMode === 'constant' ? 'Absolute Constant' : viewMode === 'harmonic' ? 'Harmonic Resonance' : 'Pacioli Balance Line'}
                </div>
                <div className="text-sm italic text-white/60">
                  {viewMode === 'brain' 
                    ? "User Anchor is fixed. Explorer Probe scans the other 254 gaps to calculate meaning relative to the user."
                    : viewMode === 'vision'
                    ? "The Vision Engine maps the gap into a 32x24 matrix, extracting entropy and resonance from the mechanical void."
                    : viewMode === 'constant'
                    ? "The Constant Analysis mode maps the absolute difference between Anchor and Probe, visualizing the stable Δ in the void."
                    : viewMode === 'harmonic'
                    ? "The Harmonic Helix visualizes the 3-4-5 Pythagorean ratio as a triple-helix resonance field, mapping the fundamental math of DNA."
                    : "Any valid state sits exactly on this line — the cylinder literally draws the constraint in metal."
                  }
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Side Info Panel */}
      <AnimatePresence>
        {showInfo && !hideUI && (
          <motion.div 
            initial={{ x: 400 }}
            animate={{ x: 0 }}
            exit={{ x: 400 }}
            className="absolute top-0 right-0 w-80 h-full bg-black/80 backdrop-blur-xl border-l border-white/10 p-8 overflow-y-auto z-50 custom-scrollbar"
          >
            <button 
              onClick={() => setShowInfo(false)}
              className="absolute top-4 right-4 text-white/40 hover:text-white"
            >
              <ChevronRight size={24} />
            </button>
            
            <div className="space-y-8">
              <div className="space-y-2">
                <h2 className="text-2xl font-black italic uppercase">
                  {viewMode === 'brain' ? 'Brain Mapping' : viewMode === 'vision' ? 'Vision Engine' : viewMode === 'fluid' ? 'Fluid Resonance' : viewMode === 'constant' ? 'Constant Analysis' : viewMode === 'harmonic' ? 'Harmonic Helix' : 'Blueprint Spec'}
                </h2>
                <div className="h-1 w-12 bg-[#00ff00]" />
              </div>

              <section className="space-y-4">
                <div className="flex items-center gap-2 text-[#00ff00]">
                  {viewMode === 'brain' ? <Calculator size={18} /> : viewMode === 'vision' ? <Zap size={18} /> : viewMode === 'fluid' ? <Waves size={18} /> : viewMode === 'constant' ? <Calculator size={18} /> : viewMode === 'harmonic' ? <Share2 size={18} /> : <Settings size={18} />}
                  <h3 className="font-bold uppercase tracking-wider text-sm">
                    {viewMode === 'brain' ? 'Calculator Logic' : viewMode === 'vision' ? 'Vision Matrix' : viewMode === 'fluid' ? 'Plasma Dynamics' : viewMode === 'constant' ? 'Absolute Math' : viewMode === 'harmonic' ? 'Harmonic 3-4-5' : 'Mechanical Anchor'}
                  </h3>
                </div>
                <p className="text-sm text-white/60 leading-relaxed">
                  {viewMode === 'brain' 
                    ? "In Brain Mode, the 'Gap' is the Memory. The 2D Trace records the temporal distance between User and Explorer, mapping the void where meaning is calculated."
                    : viewMode === 'vision'
                    ? "The Vision Engine extracts high-order math from the Gap. It visualizes the Toroid Field resonance and the 32x24 matrix of the VESTA-16 vision engine."
                    : viewMode === 'fluid'
                    ? "The Fluid Resonance mode visualizes the absolute math as a cosmic gas. The M and G values act as gravitational anchors, while the Gap defines the entropy of the plasma field."
                    : viewMode === 'constant'
                    ? "The Constant Analysis mode maps the absolute difference between Anchor and Probe, visualizing the stable Δ in the void. It calculates entropy, probability, and golden ratio deviation."
                    : viewMode === 'harmonic'
                    ? "The Harmonic Helix mode visualizes the 3-4-5 Pythagorean ratio as a triple-helix resonance field. It maps the fundamental geometric constants of the VESTA-16 core."
                    : "Inspired by the Curta hand-cranked calculator (1940s). A physical manifestation of the VESTA-16 core logic."
                  }
                </p>
              </section>

              <section className="space-y-4">
                <div className="flex items-center gap-2 text-[#00ff00]">
                  <Info size={18} />
                  <h3 className="font-bold uppercase tracking-wider text-sm">Mapping Rules</h3>
                </div>
                <ul className="text-xs space-y-3 text-white/40 font-mono">
                  <li>• M: User Anchor (0-255)</li>
                  <li>• G: Explorer Probe (0-255)</li>
                  <li>• Gap: |M - G| (The Answer)</li>
                  {viewMode === 'vision' ? (
                    <>
                      <li>• Toroid: Resonance Field</li>
                      <li>• Matrix: 66x66 Vision Grid</li>
                      <li>• Entropy: Gap Complexity</li>
                    </>
                  ) : viewMode === 'fluid' ? (
                    <>
                      <li>• Plasma: Cosmic Fluid</li>
                      <li>• Resonance: Gap Entropy</li>
                      <li>• Gravity: M/G Anchors</li>
                    </>
                  ) : viewMode === 'harmonic' ? (
                    <>
                      <li>• Strand_03: Anchor (3r)</li>
                      <li>• Strand_04: Probe (4r)</li>
                      <li>• Strand_05: Constant (5r)</li>
                      <li>• Ratio: 3:4:5 Pythagorean</li>
                    </>
                  ) : viewMode === 'constant' ? (
                    <>
                      <li>• Anchor: M Value</li>
                      <li>• Probe: G Value</li>
                      <li>• Constant: Absolute Δ</li>
                    </>
                  ) : (
                    <li>• Memory: Gap Trace (Temporal Record)</li>
                  )}
                  <li>• Result: Meaning in the void</li>
                </ul>
              </section>

              <div className="pt-8 border-t border-white/10">
                <div className="text-[10px] text-white/20 uppercase tracking-[0.2em]">
                  Subject_47 // VESTA-16 // 2026
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Persistent UI Controls */}
      <div className="absolute bottom-4 left-4 flex gap-2 z-[60]">
        <button 
          onClick={() => setHideUI(!hideUI)}
          className="p-3 bg-white/10 backdrop-blur-md rounded-full border border-white/10 hover:bg-white/20 transition-all text-white/60 hover:text-white pointer-events-auto"
          title={hideUI ? "Show UI" : "Hide UI"}
        >
          {hideUI ? <Eye size={20} /> : <EyeOff size={20} />}
        </button>
        {!hideUI && !showInfo && (
          <button 
            onClick={() => setShowInfo(true)}
            className="p-3 bg-white/10 backdrop-blur-md rounded-full border border-white/10 hover:bg-white/20 transition-all text-white/60 hover:text-white pointer-events-auto"
          >
            <ChevronLeft size={20} />
          </button>
        )}
      </div>

      {/* Persistent Left Sidebar - View Toggles */}
      <div className="absolute left-4 top-1/2 -translate-y-1/2 flex flex-col gap-3 z-[60] pointer-events-none">
        <motion.div 
          initial={{ x: -100 }}
          animate={{ x: 0 }}
          className="flex flex-col gap-3 p-2 bg-black/20 backdrop-blur-md border border-white/10 rounded-2xl pointer-events-auto"
        >
          <button 
            onClick={() => { setViewMode('3d'); setIsScanning(false); }}
            className={`p-3 rounded-xl transition-all flex items-center justify-center ${viewMode === '3d' ? 'bg-[#00ff00] text-black shadow-[0_0_15px_rgba(0,255,0,0.3)]' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
            title="3D View"
          >
            <Box size={24} />
          </button>
          <button 
            onClick={() => { setViewMode('schematic'); setIsScanning(false); }}
            className={`p-3 rounded-xl transition-all flex items-center justify-center ${viewMode === 'schematic' ? 'bg-[#00ff00] text-black shadow-[0_0_15px_rgba(0,255,0,0.3)]' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
            title="Schematic View"
          >
            <Layout size={24} />
          </button>
          <button 
            onClick={() => { setViewMode('brain'); setIsScanning(false); }}
            className={`p-3 rounded-xl transition-all flex items-center justify-center ${viewMode === 'brain' ? 'bg-[#00ff00] text-black shadow-[0_0_15px_rgba(0,255,0,0.3)]' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
            title="Brain Mode"
          >
            <Brain size={24} />
          </button>
          <button 
            onClick={() => { setViewMode('vision'); setIsScanning(false); }}
            className={`p-3 rounded-xl transition-all flex items-center justify-center ${viewMode === 'vision' ? 'bg-[#00ff00] text-black shadow-[0_0_15px_rgba(0,255,0,0.3)]' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
            title="Vision Engine"
          >
            <Zap size={24} />
          </button>
          <button 
            onClick={() => { setViewMode('fluid'); setIsScanning(false); }}
            className={`p-3 rounded-xl transition-all flex items-center justify-center ${viewMode === 'fluid' ? 'bg-[#00ff00] text-black shadow-[0_0_15px_rgba(0,255,0,0.3)]' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
            title="Fluid Resonance"
          >
            <Waves size={24} />
          </button>
          <button 
            onClick={() => { setViewMode('constant'); setIsScanning(false); }}
            className={`p-3 rounded-xl transition-all flex items-center justify-center ${viewMode === 'constant' ? 'bg-[#00ff00] text-black shadow-[0_0_15px_rgba(0,255,0,0.3)]' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
            title="Constant Analysis"
          >
            <Calculator size={24} />
          </button>
          <button 
            onClick={() => { setViewMode('matrix'); setIsScanning(false); }}
            className={`p-3 rounded-xl transition-all flex items-center justify-center ${viewMode === 'matrix' ? 'bg-[#00ff00] text-black shadow-[0_0_15px_rgba(0,255,0,0.3)]' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
            title="Mesopotamian Matrix"
          >
            <Grid size={24} />
          </button>
          <button 
            onClick={() => { setViewMode('sonified'); setIsScanning(false); }}
            className={`p-3 rounded-xl transition-all flex items-center justify-center ${viewMode === 'sonified' ? 'bg-[#00ff00] text-black shadow-[0_0_15px_rgba(0,255,0,0.3)]' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
            title="Sonified Math"
          >
            <Volume2 size={24} />
          </button>
          <button 
            onClick={() => { setViewMode('harmonic'); setIsScanning(false); }}
            className={`p-3 rounded-xl transition-all flex items-center justify-center ${viewMode === 'harmonic' ? 'bg-[#00ff00] text-black shadow-[0_0_15px_rgba(0,255,0,0.3)]' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
            title="Harmonic Helix"
          >
            <Share2 size={24} />
          </button>
        </motion.div>
      </div>
    </div>
  );
}

import React, { useRef, useEffect, useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { Volume2, VolumeX, Activity, Zap, AudioLines, Info, Grid3X3, Waves, Box } from 'lucide-react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sphere, MeshDistortMaterial, OrbitControls, Float, MeshWobbleMaterial } from '@react-three/drei';
import * as THREE from 'three';

interface SonifiedMathProps {
  mValue: number;
  gValue: number;
}

const ChladniPlate = ({ mValue, gValue, isPlaying }: { mValue: number, gValue: number, isPlaying: boolean }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(null);
  
  // Map values to Chladni parameters (n, m)
  // n and m are integers that determine the pattern complexity
  const n = Math.floor((mValue / 255) * 10) + 1;
  const m = Math.floor((gValue / 255) * 10) + 1;
  const gap = Math.abs(mValue - gValue);
  const intensity = gap / 255;

  const draw = (time: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const t = time * 0.001;

    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, w, h);

    if (!isPlaying) {
      ctx.fillStyle = 'rgba(0, 255, 0, 0.05)';
      ctx.font = '10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('CYMATICS_OFFLINE', w / 2, h / 2);
      return;
    }

    // Draw Chladni Pattern
    const step = 4;
    for (let x = 0; x < w; x += step) {
      for (let y = 0; y < h; y += step) {
        const nx = (x / w) * Math.PI;
        const ny = (y / h) * Math.PI;

        // Chladni equation: cos(n*pi*x/L)*cos(m*pi*y/L) - cos(m*pi*x/L)*cos(n*pi*y/L) = 0
        const val = Math.cos(n * nx) * Math.cos(m * ny) - Math.cos(m * nx) * Math.cos(n * ny);
        
        // If the value is close to zero, it's a nodal line (where sand collects)
        const threshold = 0.1 + intensity * 0.2;
        if (Math.abs(val) < threshold) {
          const alpha = (1 - Math.abs(val) / threshold) * 0.8;
          ctx.fillStyle = `rgba(0, 255, 0, ${alpha})`;
          ctx.fillRect(x, y, step - 1, step - 1);
        }
      }
    }

    // Add some "sand" particles for texture
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    for (let i = 0; i < 50; i++) {
      const rx = Math.random() * w;
      const ry = Math.random() * h;
      ctx.fillRect(rx, ry, 1, 1);
    }

    requestRef.current = requestAnimationFrame(draw);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(draw);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [n, m, intensity, isPlaying]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-2">
        <span className="text-[10px] font-mono text-[#00ff00]/60 uppercase tracking-widest flex items-center gap-2">
          <Grid3X3 size={12} /> Cymatics_Chladni_Plate
        </span>
        <span className="text-[8px] font-mono text-white/20">N:{n} M:{m}</span>
      </div>
      <div className="relative aspect-square w-full bg-black/40 border border-white/10 rounded-2xl overflow-hidden shadow-inner">
        <canvas 
          ref={canvasRef} 
          width={300} 
          height={300} 
          className="w-full h-full image-pixelated"
        />
        <div className="absolute inset-0 pointer-events-none border border-white/5 rounded-2xl" />
      </div>
    </div>
  );
};

const VolumetricBlob = ({ analyser, isPlaying, mValue, gValue }: { analyser: React.MutableRefObject<AnalyserNode | null>, isPlaying: boolean, mValue: number, gValue: number }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<any>(null);
  const dataArray = useMemo(() => new Uint8Array(128), []);

  useFrame((state) => {
    if (!meshRef.current || !analyser.current || !isPlaying) {
      if (meshRef.current) {
        meshRef.current.rotation.y += 0.005;
        if (materialRef.current) materialRef.current.distort = 0.2;
      }
      return;
    }

    analyser.current.getByteFrequencyData(dataArray);
    
    // Calculate average frequency for overall scale/intensity
    let sum = 0;
    for (let i = 0; i < dataArray.length; i++) {
      sum += dataArray[i];
    }
    const avg = sum / dataArray.length;
    const intensity = avg / 255;

    // Update material distortion based on audio
    if (materialRef.current) {
      materialRef.current.distort = 0.3 + intensity * 0.8;
      materialRef.current.speed = 1 + intensity * 5;
    }

    // React to specific frequencies (bass/mid/high)
    const bass = dataArray[2] / 255;
    const mid = dataArray[64] / 255;
    const high = dataArray[120] / 255;

    meshRef.current.scale.setScalar(1 + bass * 0.5);
    meshRef.current.rotation.x += 0.01 + mid * 0.05;
    meshRef.current.rotation.y += 0.01 + high * 0.05;
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
      <Sphere ref={meshRef} args={[1.5, 64, 64]}>
        <MeshDistortMaterial
          ref={materialRef}
          color={isPlaying ? "#00ff00" : "#111111"}
          emissive={isPlaying ? "#00ff00" : "#000000"}
          emissiveIntensity={isPlaying ? 0.5 : 0}
          roughness={0.2}
          metalness={0.8}
          distort={0.4}
          speed={2}
        />
      </Sphere>
    </Float>
  );
};

export const SonifiedMath: React.FC<SonifiedMathProps> = ({ mValue, gValue }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscillator1Ref = useRef<OscillatorNode | null>(null);
  const oscillator2Ref = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  const gap = Math.abs(mValue - gValue);

  // Initialize Audio
  const initAudio = () => {
    if (!audioCtxRef.current) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      audioCtxRef.current = new AudioContextClass();
      
      analyserRef.current = audioCtxRef.current.createAnalyser();
      analyserRef.current.fftSize = 2048;
      
      gainNodeRef.current = audioCtxRef.current.createGain();
      gainNodeRef.current.gain.setValueAtTime(0, audioCtxRef.current.currentTime);
      
      oscillator1Ref.current = audioCtxRef.current.createOscillator();
      oscillator1Ref.current.type = 'sine';
      
      oscillator2Ref.current = audioCtxRef.current.createOscillator();
      oscillator2Ref.current.type = 'triangle';

      const modGain = audioCtxRef.current.createGain();
      modGain.gain.setValueAtTime(50, audioCtxRef.current.currentTime);

      oscillator2Ref.current.connect(modGain);
      modGain.connect(oscillator1Ref.current.frequency);
      
      oscillator1Ref.current.connect(gainNodeRef.current);
      gainNodeRef.current.connect(analyserRef.current);
      analyserRef.current.connect(audioCtxRef.current.destination);
      
      oscillator1Ref.current.start();
      oscillator2Ref.current.start();
    }
    
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
  };

  const togglePlay = () => {
    if (!isPlaying) {
      initAudio();
      if (gainNodeRef.current && audioCtxRef.current) {
        gainNodeRef.current.gain.exponentialRampToValueAtTime(0.2, audioCtxRef.current.currentTime + 0.1);
      }
    } else {
      if (gainNodeRef.current && audioCtxRef.current) {
        gainNodeRef.current.gain.exponentialRampToValueAtTime(0.0001, audioCtxRef.current.currentTime + 0.1);
      }
    }
    setIsPlaying(!isPlaying);
  };

  // Update Audio Parameters based on M and G
  useEffect(() => {
    if (audioCtxRef.current && oscillator1Ref.current && oscillator2Ref.current) {
      const baseFreq = 110 + (mValue / 255) * 440; // 110Hz to 550Hz
      const modFreq = (gValue / 255) * 20; // 0Hz to 20Hz (LFO style)
      
      oscillator1Ref.current.frequency.setTargetAtTime(baseFreq, audioCtxRef.current.currentTime, 0.1);
      oscillator2Ref.current.frequency.setTargetAtTime(modFreq, audioCtxRef.current.currentTime, 0.1);
    }
  }, [mValue, gValue]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) audioCtxRef.current.close();
    };
  }, []);

  return (
    <div className="w-full h-full overflow-y-auto custom-scrollbar bg-[#050505] p-6 md:p-12 pt-32">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-white/10 pb-8">
          <div className="space-y-2">
            <div className="flex items-center gap-3 text-[#00ff00]">
              <AudioLines size={32} />
              <h1 className="text-4xl font-black italic uppercase tracking-tighter">Sonified_Math</h1>
            </div>
            <p className="text-xs font-mono text-white/40 max-w-md">
              CONVERTING THE VESTA-16 CONSTANTS INTO AUDIBLE FREQUENCIES. 
              M CONTROLS CARRIER FREQUENCY, G CONTROLS MODULATION DEPTH.
            </p>
          </div>

          <button 
            onClick={togglePlay}
            className={`flex items-center gap-3 px-8 py-4 rounded-2xl font-black italic uppercase transition-all ${isPlaying ? 'bg-red-500 text-white' : 'bg-[#00ff00] text-black shadow-[0_0_30px_rgba(0,255,0,0.3)]'}`}
          >
            {isPlaying ? <VolumeX size={24} /> : <Volume2 size={24} />}
            {isPlaying ? 'Stop_Audio' : 'Start_Sonification'}
          </button>
        </div>

        {/* Oscilloscope & Cymatics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between px-2">
              <span className="text-[10px] font-mono text-[#00ff00]/60 uppercase tracking-widest flex items-center gap-2">
                <Box size={12} /> Volumetric_Resonance_Blob
              </span>
              <div className="flex gap-4 text-[8px] font-mono text-white/20">
                <span>SAMPLES: 2048</span>
                <span>MODE: 3D_VOLUMETRIC</span>
              </div>
            </div>
            <div className="relative aspect-[21/9] w-full bg-black/40 border border-white/10 rounded-2xl overflow-hidden shadow-inner">
              <div className="w-full h-full">
                <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
                  <ambientLight intensity={0.5} />
                  <pointLight position={[10, 10, 10]} intensity={1} color="#00ff00" />
                  <pointLight position={[-10, -10, -10]} intensity={0.5} color="#ffffff" />
                  <VolumetricBlob 
                    analyser={analyserRef} 
                    isPlaying={isPlaying} 
                    mValue={mValue} 
                    gValue={gValue} 
                  />
                  <OrbitControls enableZoom={false} enablePan={false} />
                </Canvas>
              </div>
              <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.02),rgba(0,255,0,0.01),rgba(0,0,255,0.02))] bg-[length:100%_2px,2px_100%]" />
              
              {!isPlaying && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm pointer-events-none">
                  <div className="text-center space-y-2">
                    <Activity className="mx-auto text-[#00ff00]/20" size={48} />
                    <div className="text-white/20 font-mono text-xs uppercase tracking-[0.5em]">Waiting_For_Input</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div>
            <ChladniPlate mValue={mValue} gValue={gValue} isPlaying={isPlaying} />
          </div>
        </div>

        {/* Math Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="p-6 bg-black/40 border border-white/10 rounded-2xl space-y-4">
            <h3 className="text-[#00ff00] font-bold uppercase tracking-widest flex items-center gap-2">
              <Zap size={16} /> Carrier_Logic
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <div className="text-[10px] font-mono text-white/40 uppercase">Frequency</div>
                <div className="text-2xl font-black text-white italic">{(110 + (mValue / 255) * 440).toFixed(2)}Hz</div>
              </div>
              <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-[#00ff00]" 
                  animate={{ width: `${(mValue / 255) * 100}%` }} 
                />
              </div>
              <p className="text-[8px] font-mono text-white/20 leading-relaxed uppercase">
                THE CARRIER FREQUENCY IS DERIVED FROM THE ANCHOR (M) VALUE. 
                AS M INCREASES, THE PITCH ASCENDS THROUGH THE HARMONIC SERIES.
              </p>
            </div>
          </div>

          <div className="p-6 bg-black/40 border border-white/10 rounded-2xl space-y-4">
            <h3 className="text-[#00ff00] font-bold uppercase tracking-widest flex items-center gap-2">
              <Activity size={16} /> Modulation_Logic
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <div className="text-[10px] font-mono text-white/40 uppercase">LFO_Rate</div>
                <div className="text-2xl font-black text-white italic">{((gValue / 255) * 20).toFixed(2)}Hz</div>
              </div>
              <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-[#00ff00]" 
                  animate={{ width: `${(gValue / 255) * 100}%` }} 
                />
              </div>
              <p className="text-[8px] font-mono text-white/20 leading-relaxed uppercase">
                THE PROBE (G) VALUE ACTS AS A LOW-FREQUENCY OSCILLATOR, 
                WARPING THE CARRIER'S STABILITY IN REAL-TIME.
              </p>
            </div>
          </div>

          <div className="p-6 bg-black/40 border border-white/10 rounded-2xl space-y-4">
            <h3 className="text-[#00ff00] font-bold uppercase tracking-widest flex items-center gap-2">
              <Info size={16} /> System_Resonance
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <div className="text-[10px] font-mono text-white/40 uppercase">Gap_Interference</div>
                <div className="text-2xl font-black text-white italic">{gap}Δ</div>
              </div>
              <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-red-500" 
                  animate={{ width: `${(gap / 255) * 100}%` }} 
                />
              </div>
              <p className="text-[8px] font-mono text-white/20 leading-relaxed uppercase">
                THE ABSOLUTE DIFFERENCE (Δ) CREATES HARMONIC DISTORTION. 
                A HIGHER GAP RESULTS IN GREATER SIGNAL INSTABILITY.
              </p>
            </div>
          </div>
        </div>

        {/* DNA Wave Function Analysis */}
        <div className="p-8 bg-white/5 border border-white/10 rounded-3xl">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-black italic uppercase tracking-tighter text-white">DNA_Helix_Analysis</h2>
            <div className="text-[10px] font-mono text-[#00ff00]">f(t) = sin(2π * f_c * t + A * sin(2π * f_m * t))</div>
          </div>
          
          <div className="h-48 w-full relative">
            <DNAWaveGraph mValue={mValue} gValue={gValue} gap={gap} />
          </div>
        </div>
      </div>
    </div>
  );
};

const DNAWaveGraph = ({ mValue, gValue, gap }: { mValue: number, gValue: number, gap: number }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(null);

  const draw = (time: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const t = time * 0.001;

    ctx.clearRect(0, 0, w, h);

    const fc = 110 + (mValue / 255) * 440;
    const fm = (gValue / 255) * 20;
    const intensity = gap / 255;
    
    // Draw DNA Helix
    const helixWidth = 60 + intensity * 40;
    const steps = 200;
    const stepSize = w / steps;

    // Draw connecting "base pairs" first
    ctx.lineWidth = 1;
    for (let i = 0; i < steps; i += 4) {
      const progress = i / steps;
      const x = i * stepSize;
      
      const angle = progress * Math.PI * 10 + t * 2;
      const yOffset = Math.sin(angle);
      
      const y1 = (h / 2) + yOffset * (helixWidth / 2);
      const y2 = (h / 2) - yOffset * (helixWidth / 2);

      const alpha = 0.1 + Math.abs(yOffset) * 0.3;
      ctx.strokeStyle = `rgba(0, 255, 0, ${alpha})`;
      ctx.beginPath();
      ctx.moveTo(x, y1);
      ctx.lineTo(x, y2);
      ctx.stroke();
      
      // Draw "nucleotides"
      ctx.fillStyle = `rgba(0, 255, 0, ${alpha * 2})`;
      ctx.fillRect(x - 2, y1 - 2, 4, 4);
      ctx.fillRect(x - 2, y2 - 2, 4, 4);
    }

    // Draw the two main strands
    const drawStrand = (phase: number, color: string) => {
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';

      for (let i = 0; i < steps; i++) {
        const progress = i / steps;
        const x = i * stepSize;
        const angle = progress * Math.PI * 10 + t * 2 + phase;
        const yOffset = Math.sin(angle);
        const y = (h / 2) + yOffset * (helixWidth / 2);

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };

    drawStrand(0, '#00ff00');
    drawStrand(Math.PI, 'rgba(0, 255, 0, 0.4)');

    requestRef.current = requestAnimationFrame(draw);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(draw);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [mValue, gValue, gap]);

  return (
    <canvas 
      ref={canvasRef} 
      width={1000} 
      height={200} 
      className="w-full h-full"
    />
  );
};


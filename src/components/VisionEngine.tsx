import React, { useRef, useMemo, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial, PerspectiveCamera, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'motion/react';
import { Activity, Box, Eye, Thermometer, Layers } from 'lucide-react';

const ToroidField = ({ gap, perspective }: { gap: number, perspective: string }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const outerRef = useRef<THREE.Group>(null);
  const shockwaveRef = useRef<THREE.Mesh>(null);
  
  // Normalize gap for visual parameters
  const intensity = gap / 255;
  
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (meshRef.current) {
      meshRef.current.rotation.x = time * 0.2;
      meshRef.current.rotation.y = time * 0.3;
    }
    if (groupRef.current) {
      groupRef.current.rotation.z = time * 0.1;
      groupRef.current.scale.setScalar(1 + Math.sin(time * 2) * 0.05 * intensity);
      
      // Adjust rotation based on perspective
      if (perspective === 'up') {
        groupRef.current.rotation.x = Math.PI / 4;
      } else if (perspective === 'side') {
        groupRef.current.rotation.y = Math.PI / 2;
      } else {
        groupRef.current.rotation.x = 0;
        groupRef.current.rotation.y = 0;
      }
    }
    if (outerRef.current) {
      outerRef.current.rotation.y = -time * 0.15;
    }
    if (shockwaveRef.current) {
      const s = (time * 2) % 10;
      shockwaveRef.current.scale.setScalar(s * intensity);
      (shockwaveRef.current.material as THREE.MeshBasicMaterial).opacity = (1 - s/10) * intensity * 0.5;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Primary Toroid */}
      <mesh ref={meshRef}>
        <torusGeometry args={[2, 0.8, 32, 100]} />
        <meshStandardMaterial 
          color={intensity > 0.8 ? "#ff0000" : "#00ff00"} 
          wireframe 
          transparent 
          opacity={0.3 + intensity * 0.4}
          emissive={intensity > 0.8 ? "#ff0000" : "#00ff00"}
          emissiveIntensity={0.5 + intensity * 2}
        />
      </mesh>
      
      {/* Shockwave (Big Bang) */}
      <mesh ref={shockwaveRef}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial color={intensity > 0.9 ? "#ff0000" : "#00ff00"} transparent opacity={0} wireframe />
      </mesh>
      
      {/* Outer Shell Field */}
      <group ref={outerRef}>
        <mesh>
          <torusGeometry args={[3.5, 0.1, 16, 100]} />
          <meshBasicMaterial color="#00ff00" transparent opacity={0.1 * intensity} wireframe />
        </mesh>
      </group>
      
      {/* Inner Energy Core */}
      <mesh>
        <sphereGeometry args={[0.5, 32, 32]} />
        <MeshDistortMaterial 
          color={intensity > 0.9 ? "#ff0000" : "#00ff00"} 
          speed={2 + intensity * 8} 
          distort={0.4 + intensity * 0.8} 
          radius={1}
          emissive={intensity > 0.9 ? "#ff0000" : "#00ff00"}
          emissiveIntensity={intensity * 2}
        />
      </mesh>

      {/* Field Lines (Dynamic) */}
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh key={i} rotation={[0, (i * Math.PI) / 6, 0]}>
          <torusGeometry args={[2.5 + Math.sin(i) * 0.5, 0.005, 16, 100]} />
          <meshBasicMaterial color="#00ff00" transparent opacity={0.05 + intensity * 0.1} />
        </mesh>
      ))}
    </group>
  );
};

const VisionGrid = ({ gap, perspective, isHeatMap }: { gap: number, perspective: string, isHeatMap: boolean }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(null);
  const intensity = gap / 255;

  const animate = (time: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const t = time * 0.001;
    const rows = 24; // 32x24 Spatial Vision Table
    const cols = 32; // 32x24 Spatial Vision Table
    const w = canvas.width / cols;
    const h = canvas.height / rows;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        let x = (j / cols) * 2 - 1;
        let y = (i / rows) * 2 - 1;
        
        // Perspective shifts
        if (perspective === 'up') {
          y += Math.sin(t * 0.5) * 0.2;
        } else if (perspective === 'side') {
          x += Math.cos(t * 0.5) * 0.2;
        }

        const dist = Math.sqrt(x * x + y * y);
        const angle = Math.atan2(y, x);
        
        // Multi-layered interference pattern for Aurora feel
        const val1 = Math.sin(dist * 6 - t * 2.5 - gap * 0.04);
        const val2 = Math.sin(angle * 5 + t * 1.5 + gap * 0.03);
        const val3 = Math.sin((x * 2 + y * 3) + t * 0.8);
        const val = (val1 + val2 + val3) / 3 + 0.5;

        const isActive = val > 0.6;
        const alpha = val * (0.1 + intensity * 0.9);
        
        // Dynamic Palette
        let r = 0, g = 0, b = 0;
        
        if (isHeatMap) {
          // Heat Map Palette: Blue -> Cyan -> Green -> Yellow -> Red
          if (val < 0.2) {
            b = 255; g = val * 5 * 255;
          } else if (val < 0.4) {
            b = (1 - (val - 0.2) * 5) * 255; g = 255;
          } else if (val < 0.6) {
            g = 255; r = (val - 0.4) * 5 * 255;
          } else if (val < 0.8) {
            g = (1 - (val - 0.6) * 5) * 255; r = 255;
          } else {
            r = 255;
          }
        } else {
          // Aurora Palette
          g = 255;
          if (intensity > 0.9) {
            const flash = Math.sin(t * 20) * 0.5 + 0.5;
            r = 255; g = 50 * flash; b = 50 * flash;
          } else if (intensity > 0.6) {
            r = 150 + Math.sin(t + dist * 5) * 105;
            g = 50 + Math.cos(t * 0.5) * 50;
            b = 255;
          } else if (intensity > 0.3) {
            r = 0; g = 255; b = 150 + Math.sin(t * 2) * 105;
          }
        }

        if (isActive) {
          const glowIntensity = (0.3 + intensity * 0.7) * val;
          const pulse = 1 + Math.sin(t * 10 + i * 0.5 + j * 0.5) * 0.15 * intensity;
          
          ctx.save();
          ctx.shadowBlur = 10 * intensity * val;
          ctx.shadowColor = `rgba(${r}, ${g}, ${b}, ${glowIntensity})`;
          
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
          
          const rw = w * 0.8 * pulse;
          const rh = h * 0.8 * pulse;
          const rx = j * w + (w - rw) / 2;
          const ry = i * h + (h - rh) / 2;
          
          ctx.fillRect(rx, ry, rw, rh);
          
          if (intensity > 0.7 && !isHeatMap) {
            ctx.globalAlpha = 0.3 * intensity;
            ctx.shadowBlur = 20 * intensity;
            ctx.fillRect(rx - 1, ry - 1, rw + 2, rh + 2);
          }
          
          ctx.restore();
        } else {
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha * 0.2})`;
          ctx.fillRect(j * w + w * 0.3, i * h + h * 0.3, w * 0.4, h * 0.4);
        }
      }
    }
    requestRef.current = requestAnimationFrame(animate);
  };

  React.useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gap]);

  return (
    <div className="w-full h-full bg-black/60 border border-white/10 rounded-xl overflow-hidden shadow-[0_0_50px_rgba(0,255,0,0.1)] relative group">
      <canvas 
        ref={canvasRef} 
        width={640} 
        height={480} 
        className="w-full h-full opacity-90"
      />
      {/* CRT Scanline Overlay */}
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.03),rgba(0,255,0,0.01),rgba(0,0,255,0.03))] bg-[length:100%_3px,3px_100%]" />
      <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_60px_rgba(0,0,0,0.5)]" />
    </div>
  );
};

const MathAnalysis = ({ gap, mValue, gValue }: { gap: number, mValue: number, gValue: number }) => {
  const entropy = (gap / 255) * Math.log2(gap + 1.1);
  const resonance = Math.sin(mValue * 0.05) * Math.cos(gValue * 0.05);
  const fieldDensity = (mValue + gValue) / 510;
  const harmonicIndex = (mValue * gValue) / (255 * 255);
  
  // Golden Ratio Analysis
  const phi = 1.61803398875;
  const mGRatio = mValue / (gValue || 1);
  const gMRatio = gValue / (mValue || 1);
  const phiResonance = Math.abs(mGRatio - phi) < 0.1 || Math.abs(gMRatio - phi) < 0.1;
  const goldenSync = phiResonance ? (1 - Math.min(Math.abs(mGRatio - phi), Math.abs(gMRatio - phi))) : 0;

  return (
    <div className="space-y-3 font-mono text-[10px] uppercase tracking-tighter">
      <div className="p-3 bg-white/5 border border-white/10 rounded-lg group hover:border-[#00ff00]/40 transition-colors">
        <div className="flex justify-between items-center mb-1">
          <div className="text-[#00ff00]/60">Golden_Ratio_Sync</div>
          <div className="text-[8px] text-white/20">Φ ≈ 1.618</div>
        </div>
        <div className="text-xl text-white font-black">{(goldenSync * 100).toFixed(2)}%</div>
        <div className="w-full bg-white/10 h-1 mt-2 rounded-full overflow-hidden">
          <motion.div className="bg-[#ffaa00] h-full" animate={{ width: `${goldenSync * 100}%` }} />
        </div>
      </div>

      <div className="p-3 bg-white/5 border border-white/10 rounded-lg group hover:border-[#00ff00]/40 transition-colors">
        <div className="flex justify-between items-center mb-1">
          <div className="text-[#00ff00]/60">Entropy_Coefficient</div>
          <div className="text-[8px] text-white/20">S = -Σ p log p</div>
        </div>
        <div className="text-xl text-white font-black">{entropy.toFixed(4)}</div>
        <div className="w-full bg-white/10 h-1 mt-2 rounded-full overflow-hidden">
          <motion.div className="bg-[#00ff00] h-full" animate={{ width: `${(entropy / 8) * 100}%` }} />
        </div>
      </div>
      
      <div className="p-3 bg-white/5 border border-white/10 rounded-lg group hover:border-[#00ff00]/40 transition-colors">
        <div className="flex justify-between items-center mb-1">
          <div className="text-[#00ff00]/60">Resonance_Sync</div>
          <div className="text-[8px] text-white/20">Φ = sin(M) * cos(G)</div>
        </div>
        <div className="text-xl text-white font-black">{(Math.abs(resonance) * 100).toFixed(2)}%</div>
        <div className="w-full bg-white/10 h-1 mt-2 rounded-full overflow-hidden">
          <motion.div className="bg-[#00ff00] h-full" animate={{ width: `${Math.abs(resonance) * 100}%` }} />
        </div>
      </div>

      <div className="p-3 bg-white/5 border border-white/10 rounded-lg group hover:border-[#00ff00]/40 transition-colors">
        <div className="flex justify-between items-center mb-1">
          <div className="text-[#00ff00]/60">Field_Density</div>
          <div className="text-[8px] text-white/20">ρ = (M+G)/Σ</div>
        </div>
        <div className="text-xl text-white font-black">{fieldDensity.toFixed(4)}</div>
        <div className="w-full bg-white/10 h-1 mt-2 rounded-full overflow-hidden">
          <motion.div className="bg-[#00ff00] h-full" animate={{ width: `${fieldDensity * 100}%` }} />
        </div>
      </div>

      <div className="p-3 bg-white/5 border border-white/10 rounded-lg group hover:border-[#00ff00]/40 transition-colors">
        <div className="flex justify-between items-center mb-1">
          <div className="text-[#00ff00]/60">Harmonic_Index</div>
          <div className="text-[8px] text-white/20">H = (M*G)/Σ²</div>
        </div>
        <div className="text-xl text-white font-black">{harmonicIndex.toFixed(4)}</div>
        <div className="w-full bg-white/10 h-1 mt-2 rounded-full overflow-hidden">
          <motion.div className="bg-[#00ff00] h-full" animate={{ width: `${harmonicIndex * 100}%` }} />
        </div>
      </div>

      <div className="p-3 bg-white/5 border border-white/10 rounded-lg group hover:border-[#00ff00]/40 transition-colors">
        <div className="flex justify-between items-center mb-1">
          <div className="text-[#00ff00]/60">Reality_Constant</div>
          <div className="text-[8px] text-white/20">K = |M - G| / 255</div>
        </div>
        <div className="text-xl text-white font-black">{(gap / 255).toFixed(6)}</div>
        <div className="w-full bg-white/10 h-1 mt-2 rounded-full overflow-hidden">
          <motion.div className="bg-[#00ff00] h-full" animate={{ width: `${(gap / 255) * 100}%` }} />
        </div>
      </div>
    </div>
  );
};

import { withWebGL } from './WebGLFallback';

export const VisionEngine = withWebGL(({ mValue, gValue }: { mValue: number, gValue: number }) => {
  const gap = Math.abs(mValue - gValue);
  const [perspective, setPerspective] = useState<'up' | 'middle' | 'side'>('middle');
  const [isHeatMap, setIsHeatMap] = useState(false);

  return (
    <div className="w-full h-full overflow-y-auto custom-scrollbar">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6 md:p-12 pt-32 min-h-full">
        {/* Left: Math Analysis */}
        <div className="space-y-6 order-2 lg:order-1">
          <div className="flex items-center gap-2 text-[#00ff00] mb-4">
            <Activity size={18} />
            <h2 className="font-black italic uppercase tracking-widest">Math_Extraction</h2>
          </div>
          <MathAnalysis gap={gap} mValue={mValue} gValue={gValue} />
          
          {/* Perspective Controls */}
          <div className="p-4 bg-black/40 border border-[#00ff00]/20 rounded-xl space-y-4">
            <div className="text-[10px] text-[#00ff00]/60 uppercase flex items-center gap-2">
              <Layers size={12} /> Perspective_Selection
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(['up', 'middle', 'side'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setPerspective(p)}
                  className={`py-2 text-[10px] uppercase font-bold border transition-all ${
                    perspective === p 
                      ? 'bg-[#00ff00] text-black border-[#00ff00]' 
                      : 'bg-transparent text-[#00ff00] border-[#00ff00]/30 hover:border-[#00ff00]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 bg-black/40 border border-[#00ff00]/20 rounded-xl">
            <div className="text-[10px] text-[#00ff00]/60 uppercase mb-2">Heartbeat_Monitor</div>
            <div className="h-24 flex items-end gap-[2px]">
              {Array.from({ length: 40 }).map((_, i) => (
                <motion.div 
                  key={i}
                  className="w-1 bg-[#00ff00]"
                  animate={{ 
                    height: `${20 + Math.random() * 60 * (gap/255)}%`,
                    opacity: [0.2, 1, 0.2]
                  }}
                  transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.05 }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Center: Toroid Field */}
        <div className="relative flex flex-col items-center justify-center min-h-[400px] order-1 lg:order-2">
          <AnimatePresence>
            {gap > 250 && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 2 }}
                className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none"
              >
                <div className="text-6xl font-black text-[#ff0000] uppercase italic tracking-tighter blur-[1px] animate-pulse">
                  BIG_BANG_EVENT
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div className="absolute inset-0 z-0">
            <Canvas shadows>
              <PerspectiveCamera makeDefault position={[0, 0, 8]} />
              <ambientLight intensity={0.5} />
              <pointLight position={[10, 10, 10]} intensity={1} />
              <ToroidField gap={gap} perspective={perspective} />
              <OrbitControls enableZoom={false} />
            </Canvas>
          </div>
          <div className="z-10 mt-auto text-center">
            <div className="text-[10px] text-[#00ff00] uppercase tracking-[0.5em] mb-2">Toroid_Field_Resonance</div>
            <div className="text-4xl font-black italic text-white/20">VESTA_VISION</div>
          </div>
        </div>

        {/* Right: 32x24 Vision Grid */}
        <div className="space-y-6 order-3">
          <div className="flex items-center justify-between gap-2 text-[#00ff00] mb-4">
            <div className="flex items-center gap-2">
              <Box size={18} />
              <h2 className="font-black italic uppercase tracking-widest">Vision_Engine_32x24</h2>
            </div>
            <button 
              onClick={() => setIsHeatMap(!isHeatMap)}
              className={`flex items-center gap-2 px-3 py-1 border rounded-full text-[10px] uppercase font-bold transition-all ${
                isHeatMap ? 'bg-red-500 text-white border-red-500' : 'bg-transparent text-[#00ff00] border-[#00ff00]/30'
              }`}
            >
              <Thermometer size={12} /> {isHeatMap ? 'Heat_Map_ON' : 'Heat_Map_OFF'}
            </button>
          </div>
          <div className="aspect-video w-full">
            <VisionGrid gap={gap} perspective={perspective} isHeatMap={isHeatMap} />
          </div>
          <div className="p-4 bg-white/5 border border-white/10 rounded-xl text-[10px] text-white/40 leading-relaxed font-mono">
            <p>SCANNING_VOID_MATRIX...</p>
            <p>RESOLUTION: 32x24_PIXELS (768 CELLS)</p>
            <p>SOURCE: 24:1_COMPRESSION_ENGINE</p>
            <p>PERSPECTIVE: {perspective.toUpperCase()}</p>
            <p>STATUS: {gap > 200 ? 'CRITICAL_OVERLOAD' : 'NOMINAL_SYNC'}</p>
          </div>
        </div>
      </div>
    </div>
  );
});

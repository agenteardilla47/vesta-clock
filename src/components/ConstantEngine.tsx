import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { PerspectiveCamera, OrbitControls, Text, Float, Line } from '@react-three/drei';
import * as THREE from 'three';
import { motion } from 'motion/react';
import { Calculator, Target, Zap, Activity } from 'lucide-react';

const CoordinateSystem = ({ mValue, gValue }: { mValue: number, gValue: number }) => {
  const linearGap = Math.abs(mValue - gValue);
  const gap = Math.min(linearGap, 256 - linearGap);
  
  // Scale values for visualization (0-255 -> 0-8)
  const sM = (mValue / 255) * 8;
  const sG = (gValue / 255) * 8;
  const sGap = (gap / 255) * 8;

  const fontUrl = "https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hjp-Ek-_EeA.woff";

  return (
    <group position={[-4, -4, -4]}>
      {/* Axes */}
      {/* X Axis - M Value */}
      <Line points={[[0, 0, 0], [10, 0, 0]]} color="#ff4400" lineWidth={2} />
      <Text position={[10.5, 0, 0]} fontSize={0.4} color="#ff4400" font={fontUrl}>M_AXIS</Text>
      
      {/* Y Axis - G Value */}
      <Line points={[[0, 0, 0], [0, 10, 0]]} color="#0088ff" lineWidth={2} />
      <Text position={[0, 10.5, 0]} fontSize={0.4} color="#0088ff" font={fontUrl}>G_AXIS</Text>
      
      {/* Z Axis - Gap Value */}
      <Line points={[[0, 0, 0], [0, 0, 10]]} color="#00ff00" lineWidth={2} />
      <Text position={[0, 0, 10.5]} fontSize={0.4} color="#00ff00" font={fontUrl}>Δ_AXIS</Text>

      {/* Grid Planes (The 3 POVs) */}
      <gridHelper args={[10, 10, 0x333333, 0x222222]} rotation={[Math.PI / 2, 0, 0]} position={[5, 5, 0]} />
      <gridHelper args={[10, 10, 0x333333, 0x222222]} position={[5, 0, 5]} />
      <gridHelper args={[10, 10, 0x333333, 0x222222]} rotation={[0, 0, Math.PI / 2]} position={[0, 5, 5]} />

      {/* Base Point (M, G, 0) */}
      <mesh position={[sM, sG, 0]}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.4} />
      </mesh>

      {/* State Point (M, G, Gap) */}
      <mesh position={[sM, sG, sGap]}>
        <sphereGeometry args={[0.25, 16, 16]} />
        <meshStandardMaterial color="#00ff00" emissive="#00ff00" emissiveIntensity={2} />
        <Text position={[0, 0.6, 0]} fontSize={0.35} color="#00ff00" font={fontUrl} fontStyle="italic">
          STATE(M:{mValue}, G:{gValue}, Δ:{gap})
        </Text>
      </mesh>

      {/* The Gap Vector (Vertical Displacement) */}
      <Line 
        points={[[sM, sG, 0], [sM, sG, sGap]]} 
        color="#00ff00" 
        lineWidth={4} 
      />
      
      {/* Projections to Planes */}
      {/* To XY (Front) */}
      <Line points={[[sM, sG, sGap], [sM, sG, 0]]} color="#ffffff" lineWidth={1} dashed dashSize={0.2} gapSize={0.1} transparent opacity={0.3} />
      
      {/* To XZ (Bottom) */}
      <Line points={[[sM, sG, sGap], [sM, 0, sGap]]} color="#ffffff" lineWidth={1} dashed dashSize={0.2} gapSize={0.1} transparent opacity={0.3} />
      <mesh position={[sM, 0, sGap]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.15, 16]} />
        <meshBasicMaterial color="#ffff44" transparent opacity={0.8} />
      </mesh>

      {/* To YZ (Side) */}
      <Line points={[[sM, sG, sGap], [0, sG, sGap]]} color="#ffffff" lineWidth={1} dashed dashSize={0.2} gapSize={0.1} transparent opacity={0.3} />
      <mesh position={[0, sG, sGap]} rotation={[0, Math.PI / 2, 0]}>
        <circleGeometry args={[0.15, 16]} />
        <meshBasicMaterial color="#44ffff" transparent opacity={0.8} />
      </mesh>

      {/* Projection lines to axes for clarity */}
      <Line points={[[sM, 0, 0], [sM, sG, 0]]} color="#ff4400" lineWidth={1} transparent opacity={0.2} />
      <Line points={[[0, sG, 0], [sM, sG, 0]]} color="#0088ff" lineWidth={1} transparent opacity={0.2} />
      
      <Line points={[[sM, 0, 0], [sM, 0, sGap]]} color="#ff4400" lineWidth={1} transparent opacity={0.2} />
      <Line points={[[0, 0, sGap], [sM, 0, sGap]]} color="#00ff00" lineWidth={1} transparent opacity={0.2} />

      <Line points={[[0, sG, 0], [0, sG, sGap]]} color="#0088ff" lineWidth={1} transparent opacity={0.2} />
      <Line points={[[0, 0, sGap], [0, sG, sGap]]} color="#00ff00" lineWidth={1} transparent opacity={0.2} />
    </group>
  );
};

const ConstantMath = ({ mValue, gValue }: { mValue: number, gValue: number }) => {
  const linearGap = Math.abs(mValue - gValue);
  const gap = Math.min(linearGap, 256 - linearGap);
  const phi = 1.61803398875;
  const trace = mValue + gValue;
  
  // High-level calculations
  const absoluteVector = Math.sqrt(mValue * mValue + gValue * gValue);
  const entropy = (gap / 128) * Math.log2(gap + 1.1);
  const probability = 1 - (gap / 128);
  const goldenDeviation = Math.abs((mValue / (gValue || 1)) - phi);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 font-mono text-[10px] uppercase">
      <div className="p-4 bg-white/5 border border-white/10 rounded-xl space-y-2">
        <div className="text-[#00ff00]/60 flex justify-between">
          <span>Matrix_Trace</span>
          <span>tr(A) = Σ a_ii</span>
        </div>
        <div className="text-2xl text-white font-black">{trace}</div>
        <div className="text-[8px] text-white/40">SUM OF DIAGONAL ELEMENTS (M + G)</div>
        <div className="h-1 bg-white/10 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-white" 
            animate={{ width: `${(trace / 510) * 100}%` }} 
          />
        </div>
      </div>

      <div className="p-4 bg-white/5 border border-white/10 rounded-xl space-y-2">
        <div className="text-[#00ff00]/60 flex justify-between">
          <span>Absolute_Vector</span>
          <span>V = √(M² + G²)</span>
        </div>
        <div className="text-2xl text-white font-black">{absoluteVector.toFixed(4)}</div>
        <div className="h-1 bg-white/10 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-[#00ff00]" 
            animate={{ width: `${(absoluteVector / 360) * 100}%` }} 
          />
        </div>
      </div>

      <div className="p-4 bg-white/5 border border-white/10 rounded-xl space-y-2">
        <div className="text-[#00ff00]/60 flex justify-between">
          <span>Entropy_Potential</span>
          <span>S = (Δ/Σ) * log(Δ)</span>
        </div>
        <div className="text-2xl text-white font-black">{entropy.toFixed(4)}</div>
        <div className="h-1 bg-white/10 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-[#00ff00]" 
            animate={{ width: `${(entropy / 8) * 100}%` }} 
          />
        </div>
      </div>

      <div className="p-4 bg-white/5 border border-white/10 rounded-xl space-y-2">
        <div className="text-[#00ff00]/60 flex justify-between">
          <span>Reality_Probability</span>
          <span>P = 1 - (Δ/255)</span>
        </div>
        <div className="text-2xl text-white font-black">{(probability * 100).toFixed(2)}%</div>
        <div className="h-1 bg-white/10 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-[#00ff00]" 
            animate={{ width: `${probability * 100}%` }} 
          />
        </div>
      </div>

      <div className="p-4 bg-white/5 border border-white/10 rounded-xl space-y-2">
        <div className="text-[#00ff00]/60 flex justify-between">
          <span>Golden_Deviation</span>
          <span>δ = |(M/G) - Φ|</span>
        </div>
        <div className="text-2xl text-white font-black">{goldenDeviation.toFixed(6)}</div>
        <div className="h-1 bg-white/10 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-[#ffaa00]" 
            animate={{ width: `${Math.max(0, 100 - goldenDeviation * 100)}%` }} 
          />
        </div>
      </div>
    </div>
  );
};

export const ConstantEngine = ({ mValue, gValue, centerValue, substrateMode }: { mValue: number, gValue: number, centerValue: number, substrateMode: 'PS2' | 'PS1' }) => {
  // Modular (Torus) Distance calculation
  const linearGap = Math.abs(mValue - gValue);
  const gap = Math.min(linearGap, 256 - linearGap);
  const isPacioli = mValue + gValue === 255;

  return (
    <div className="w-full h-full flex flex-col overflow-y-auto custom-scrollbar bg-[#050505]">
      <div className="min-h-[600px] flex-1 relative">
        <Canvas shadows>
          <PerspectiveCamera makeDefault position={[8, 8, 15]} />
          <ambientLight intensity={0.5} />
          <pointLight position={[10, 10, 10]} intensity={1} />
          <CoordinateSystem mValue={mValue} gValue={gValue} />
          
          {/* Pacioli Balance Plane Visualization */}
          <mesh rotation={[Math.PI / 4, 0, 0]} position={[0, 0, 0]}>
            <planeGeometry args={[20, 20]} />
            <meshBasicMaterial color="#00ff00" transparent opacity={0.05} wireframe={substrateMode === 'PS1'} />
          </mesh>

          {/* Center Depth Visualization */}
          <group position={[0, 0, (centerValue / 255) * 10 - 5]}>
            <gridHelper args={[20, 20, 0x00ff00, 0x00ff00]} rotation={[Math.PI / 2, 0, 0]} />
          </group>

          <OrbitControls enableZoom={true} />
        </Canvas>

        {/* Overlay Labels */}
        <div className="absolute top-32 left-12 space-y-4 pointer-events-none">
          <div className="flex items-center gap-3 text-[#00ff00]">
            <Calculator size={24} />
            <h2 className="text-3xl font-black italic uppercase tracking-tighter">Kolibri-Vesta v47</h2>
          </div>
          <div className="text-[10px] font-mono text-white/40 max-w-xs leading-relaxed">
            [MODE: {substrateMode}] | [CENTER: {centerValue}] | [PACIOLI: {isPacioli ? 'BALANCED' : 'UNSTABLE'}]
            <br />
            DIESEL_EFFICIENCY: 64.7% (SUBJECT_47_SIG)
          </div>
        </div>

        <div className="absolute top-32 right-12 text-right pointer-events-none">
          <div className="text-6xl font-black italic text-white/10 uppercase tracking-tighter">
            {isPacioli ? 'PACIOLI_LOCKED' : 'MODULAR_MATH'}
          </div>
          <div className="text-[#00ff00] font-mono text-xl tabular-nums">
            Δ = {gap}
          </div>
        </div>
      </div>

      {/* Bottom Math Panel */}
      <div className="p-6 md:p-12 bg-black/40 border-t border-white/10 backdrop-blur-xl shrink-0">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="flex items-center justify-center gap-2 text-[#00ff00]">
            <Activity size={16} />
            <span className="text-xs font-bold uppercase tracking-[0.3em]">Live_Constant_Calculations</span>
          </div>
          <ConstantMath mValue={mValue} gValue={gValue} />
        </div>
      </div>
    </div>
  );
};

import React, { useRef, useMemo, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Float, Text, MeshDistortMaterial, PerspectiveCamera, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { motion } from 'motion/react';

const HelixStrand = ({ 
  radius, 
  pitch, 
  color, 
  speed, 
  offset = 0, 
  thickness = 0.05,
  label
}: { 
  radius: number, 
  pitch: number, 
  color: string, 
  speed: number, 
  offset?: number,
  thickness?: number,
  label: string
}) => {
  const meshRef = useRef<THREE.Group>(null);
  
  const points = useMemo(() => {
    const p = [];
    for (let i = 0; i < 100; i++) {
      const t = (i / 100) * Math.PI * 4;
      p.push(new THREE.Vector3(
        Math.cos(t + offset) * radius,
        (t / (Math.PI * 4)) * 10 - 5,
        Math.sin(t + offset) * radius
      ));
    }
    return p;
  }, [radius, offset]);

  const curve = useMemo(() => new THREE.CatmullRomCurve3(points), [points]);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.getElapsedTime() * speed;
    }
  });

  return (
    <group ref={meshRef}>
      <mesh>
        <tubeGeometry args={[curve, 100, thickness, 8, false]} />
        <meshBasicMaterial 
          color={color} 
          transparent 
          opacity={0.8} 
        />
      </mesh>
      {/* Nucleotides / Connectors */}
      {points.filter((_, i) => i % 5 === 0).map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[thickness * 2, 8, 8]} />
          <meshBasicMaterial color={color} />
        </mesh>
      ))}
      {/* Text labels removed for troubleshooting */}
    </group>
  );
};

const HarmonicConnectors = ({ speed, mValue, gValue }: { speed: number, mValue: number, gValue: number }) => {
  const groupRef = useRef<THREE.Group>(null);
  const intensity = Math.abs(mValue - gValue) / 255;
  
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.getElapsedTime() * speed;
    }
  });

  const connectors = useMemo(() => {
    const c = [];
    const strands = [
      { r: 3, off: 0 },
      { r: 4, off: (Math.PI * 2) / 3 },
      { r: 5, off: (Math.PI * 2 * 2) / 3 }
    ];

    for (let i = 0; i < 30; i++) {
      const t = (i / 30) * Math.PI * 4;
      const y = (t / (Math.PI * 4)) * 10 - 5;
      
      const p1 = new THREE.Vector3(Math.cos(t + strands[0].off) * strands[0].r, y, Math.sin(t + strands[0].off) * strands[0].r);
      const p2 = new THREE.Vector3(Math.cos(t + strands[1].off) * strands[1].r, y, Math.sin(t + strands[1].off) * strands[1].r);
      const p3 = new THREE.Vector3(Math.cos(t + strands[2].off) * strands[2].r, y, Math.sin(t + strands[2].off) * strands[2].r);

      c.push({ p1, p2, color: '#ff4400' });
      c.push({ p2, p3, color: '#0088ff' });
      c.push({ p3, p1, color: '#00ff00' });
    }
    return c;
  }, []);

  return (
    <group ref={groupRef}>
      {connectors.map((c, i) => (
        <mesh key={i}>
          <tubeGeometry args={[new THREE.LineCurve3(c.p1, c.p2), 8, 0.02, 8, false]} />
          <meshBasicMaterial 
            color={c.color} 
            transparent 
            opacity={0.3 + intensity * 0.4} 
          />
        </mesh>
      ))}
    </group>
  );
};

const PythagoreanTriangle = ({ speed }: { speed: number }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    // 3-4-5 Triangle coordinates
    s.moveTo(0, 0);
    s.lineTo(3, 0);
    s.lineTo(3, 4);
    s.lineTo(0, 0);
    return s;
  }, []);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.getElapsedTime() * speed;
      meshRef.current.position.y = Math.sin(state.clock.getElapsedTime()) * 0.5;
    }
  });

  return (
    <mesh ref={meshRef} rotation={[Math.PI / 2, 0, 0]} position={[-1.5, 0, -2]}>
      <extrudeGeometry args={[shape, { depth: 0.1, bevelEnabled: false }]} />
      <meshBasicMaterial 
        color="#00ff00" 
        transparent 
        opacity={0.2} 
        wireframe 
      />
    </mesh>
  );
};

const MathTree = ({ mValue, gValue }: { mValue: number, gValue: number }) => {
  const gap = Math.abs(mValue - gValue);
  
  return (
    <div className="absolute top-32 left-12 z-10 space-y-6 pointer-events-none">
      <motion.div 
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        className="bg-black/60 backdrop-blur-xl border border-[#00ff00]/30 p-6 rounded-3xl space-y-4 max-w-md"
      >
        <div className="flex items-center gap-3 text-[#00ff00]">
          <div className="w-2 h-2 bg-[#00ff00] rounded-full animate-pulse" />
          <h2 className="text-xl font-black italic uppercase tracking-tighter">Harmonic_3-4-5_Logic</h2>
        </div>

        <div className="space-y-4 font-mono text-xs">
          <div className="p-3 bg-white/5 rounded-xl border border-white/10">
            <div className="text-white/40 mb-1 uppercase">Pythagorean Identity</div>
            <div className="text-lg text-[#00ff00]">3² + 4² = 5²</div>
            <div className="text-[10px] text-white/20">9 + 16 = 25</div>
          </div>

          <div className="grid grid-cols-1 gap-2">
            <div className="p-3 bg-white/5 rounded-xl border border-white/10 flex justify-between items-center">
              <span className="text-white/40 uppercase">Resonance_Ratio</span>
              <div className="text-right">
                <div className="text-[#00ff00]">3:4 (0.750)</div>
                <div className="text-[#00ff00]">4:5 (0.800)</div>
                <div className="text-[#00ff00]">3:5 (0.600)</div>
              </div>
            </div>
            <div className="p-3 bg-white/5 rounded-xl border border-white/10 flex justify-between items-center">
              <span className="text-white/40 uppercase">Harmonic_Mean</span>
              <span className="text-[#00ff00]">{((3*4*5)/(3+4+5)).toFixed(2)} Hz</span>
            </div>
            <div className="p-3 bg-white/5 rounded-xl border border-white/10 flex justify-between items-center">
              <span className="text-white/40 uppercase">Angular_Resonance</span>
              <span className="text-[#00ff00]">{(Math.atan(4/3) * 180 / Math.PI).toFixed(1)}°</span>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 space-y-2">
            <div className="text-[10px] text-white/40 uppercase tracking-widest">Active_Constants</div>
            <div className="flex justify-between">
              <span className="text-white/20">M_Anchor</span>
              <span className="text-[#ff4400]">0x{mValue.toString(16).toUpperCase()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/20">G_Probe</span>
              <span className="text-[#0088ff]">0x{gValue.toString(16).toUpperCase()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/20">Gap_Δ</span>
              <span className="text-white">{gap}</span>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-black/60 backdrop-blur-xl border border-[#00ff00]/30 p-6 rounded-3xl max-w-sm"
      >
        <div className="text-[10px] text-[#00ff00] uppercase tracking-[0.3em] mb-4">System_Analysis</div>
        <p className="text-sm text-white/60 leading-relaxed italic">
          "The 3-4-5 ratio is the fundamental geometric constant of the VESTA-16 core. It represents the perfect alignment of the Anchor, the Probe, and the Resulting Gap."
        </p>
      </motion.div>
    </div>
  );
};

export const HarmonicHelix = ({ mValue, gValue }: { mValue: number, gValue: number }) => {
  return (
    <div className="w-full h-full relative bg-[#050505]">
      <div className="absolute top-4 left-4 z-[100] text-[#00ff00] font-mono text-xs">
        DEBUG: HARMONIC_HELIX_MOUNTED
      </div>
      
      <MathTree mValue={mValue} gValue={gValue} />
      
      <Canvas camera={{ position: [0, 0, 15], fov: 50 }}>
        <OrbitControls enableZoom={true} enablePan={false} />
        
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1.5} color="#00ff00" />
        
        <group position={[0, 0, 0]} rotation={[0.2, 0, 0.1]}>
          {/* 3-Strand DNA */}
          <HelixStrand 
            radius={3} 
            pitch={2} 
            color="#ff4400" 
            speed={0.5 + (mValue / 255)} 
            offset={0} 
            label="Strand_03 (Anchor)"
          />
          <HelixStrand 
            radius={4} 
            pitch={2} 
            color="#0088ff" 
            speed={0.5 + (gValue / 255)} 
            offset={(Math.PI * 2) / 3} 
            label="Strand_04 (Probe)"
          />
          <HelixStrand 
            radius={5} 
            pitch={2} 
            color="#00ff00" 
            speed={0.5 + (Math.abs(mValue - gValue) / 255)} 
            offset={(Math.PI * 2 * 2) / 3} 
            label="Strand_05 (Constant)"
          />
          
          <HarmonicConnectors speed={0.5} mValue={mValue} gValue={gValue} />
          <PythagoreanTriangle speed={0.5} />

          <mesh>
            <sphereGeometry args={[1, 32, 32]} />
            <meshBasicMaterial color="#00ff00" wireframe />
          </mesh>
        </group>

        <gridHelper args={[50, 50, 0x00ff00, 0x111111]} position={[0, -8, 0]} rotation={[Math.PI/2, 0, 0]} />
      </Canvas>

      {/* Bottom Label */}
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 text-center pointer-events-none">
        <div className="text-[10px] text-[#00ff00] uppercase tracking-[0.5em] mb-2">Harmonic_Resonance_Field</div>
        <div className="text-4xl font-black italic uppercase tracking-tighter text-white opacity-20">
          VESTA_TRIPLE_HELIX
        </div>
      </div>
    </div>
  );
};

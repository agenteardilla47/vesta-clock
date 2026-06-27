import React, { useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Grid, Watch, Compass, Activity } from 'lucide-react';

interface VisionGridProps {
  rows: number;
  cols: number;
  gap: number;
  mValue: number;
  gValue: number;
  title: string;
  className?: string;
}

const VisionGrid: React.FC<VisionGridProps> = ({ rows, cols, gap, mValue, gValue, title, className }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(null);
  const intensity = gap / 255;

  const animate = (time: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const t = time * 0.001;
    const w = canvas.width;
    const h = canvas.height;

    // For very high resolutions, use ImageData for performance
    if (cols > 100) {
      const imageData = ctx.createImageData(w, h);
      const data = imageData.data;

      for (let i = 0; i < h; i++) {
        for (let j = 0; j < w; j++) {
          const x = (j / w) * 2 - 1;
          const y = (i / h) * 2 - 1;
          const dist = Math.sqrt(x * x + y * y);
          const angle = Math.atan2(y, x);

          const petalPattern = Math.sin(12 * angle + t + gap * 0.05);
          const starPattern = Math.sin(5 * angle - t * 2);
          const ring = Math.sin(dist * 10 - t * 3);
          const val = (petalPattern * 0.5 + starPattern * 0.3 + ring * 0.2) + 0.5;

          const idx = (i * w + j) * 4;
          if (val > 0.6) {
            const alpha = val * (0.2 + intensity * 0.8);
            data[idx] = 255;
            data[idx + 1] = 200 + Math.sin(t + dist * 5) * 55;
            data[idx + 2] = 50 + Math.cos(t) * 50;
            data[idx + 3] = alpha * 255;
          } else {
            data[idx] = 0;
            data[idx + 1] = 255;
            data[idx + 2] = 0;
            data[idx + 3] = 10; // Faint grid
          }
        }
      }
      ctx.putImageData(imageData, 0, 0);
    } else {
      const cellW = w / cols;
      const cellH = h / rows;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
          const x = (j / cols) * 2 - 1;
          const y = (i / rows) * 2 - 1;
          const dist = Math.sqrt(x * x + y * y);
          const angle = Math.atan2(y, x);

          const petalPattern = Math.sin(12 * angle + t + gap * 0.05);
          const starPattern = Math.sin(5 * angle - t * 2);
          const ring = Math.sin(dist * 10 - t * 3);
          const val = (petalPattern * 0.5 + starPattern * 0.3 + ring * 0.2) + 0.5;

          if (val > 0.6) {
            const alpha = val * (0.2 + intensity * 0.8);
            let r = 255;
            let g = 200 + Math.sin(t + dist * 5) * 55;
            let b = 50 + Math.cos(t) * 50;
            if (intensity > 0.8) { r = 255; g = 50; b = 50; }
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
            ctx.fillRect(j * cellW, i * cellH, cellW * 0.9, cellH * 0.9);
          } else {
            ctx.fillStyle = `rgba(0, 255, 0, 0.05)`;
            ctx.fillRect(j * cellW + cellW * 0.4, i * cellH + cellH * 0.4, cellW * 0.2, cellH * 0.2);
          }
        }
      }
    }
    requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gap, mValue, gValue]);

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <div className="flex justify-between items-center px-2">
        <span className="text-[10px] font-mono text-[#00ff00]/60 uppercase tracking-widest">{title}</span>
        <span className="text-[8px] font-mono text-white/20">{cols}x{rows}</span>
      </div>
      <div className="relative aspect-square w-full bg-black/40 border border-white/10 rounded-lg overflow-hidden group">
        <canvas 
          ref={canvasRef} 
          width={cols > 100 ? 200 : cols * 4} 
          height={rows > 100 ? 200 : rows * 4} 
          className="w-full h-full image-pixelated"
        />
        <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.02),rgba(0,255,0,0.01),rgba(0,0,255,0.02))] bg-[length:100%_2px,2px_100%]" />
      </div>
    </div>
  );
};

export const MultiVision = ({ mValue, gValue }: { mValue: number, gValue: number }) => {
  const gap = Math.abs(mValue - gValue);

  return (
    <div className="w-full h-full overflow-y-auto custom-scrollbar bg-[#050505] p-6 md:p-12 pt-32">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-white/10 pb-8">
          <div className="space-y-2">
            <div className="flex items-center gap-3 text-[#00ff00]">
              <Watch size={32} />
              <h1 className="text-4xl font-black italic uppercase tracking-tighter">Mesopotamian_Matrix</h1>
            </div>
            <p className="text-xs font-mono text-white/40 max-w-md">
              ANCIENT ANCHORING PROTOCOLS DETECTED. MULTI-RESOLUTION VISION SYNCING WITH THE 12-PETAL ROSETTE GEOMETRY.
            </p>
          </div>
          
          <div className="flex gap-4">
            <div className="p-4 bg-white/5 border border-white/10 rounded-xl flex items-center gap-4">
              <Compass className="text-[#00ff00]" size={24} />
              <div>
                <div className="text-[10px] text-white/40 uppercase">Sync_Status</div>
                <div className="text-xl font-black text-white italic">{(100 - (gap/255)*100).toFixed(2)}%</div>
              </div>
            </div>
            <div className="p-4 bg-white/5 border border-white/10 rounded-xl flex items-center gap-4">
              <Activity className="text-[#00ff00]" size={24} />
              <div>
                <div className="text-[10px] text-white/40 uppercase">Petal_Resonance</div>
                <div className="text-xl font-black text-white italic">12_FOLD</div>
              </div>
            </div>
          </div>
        </div>

        {/* Grids Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* 66x66 */}
          <VisionGrid 
            rows={66} 
            cols={66} 
            gap={gap} 
            mValue={mValue} 
            gValue={gValue} 
            title="High_Res_Matrix" 
          />
          
          {/* 32x24 */}
          <VisionGrid 
            rows={24} 
            cols={32} 
            gap={gap} 
            mValue={mValue} 
            gValue={gValue} 
            title="Medium_Res_Watch" 
          />

          {/* 640x720 */}
          <VisionGrid 
            rows={720} 
            cols={640} 
            gap={gap} 
            mValue={mValue} 
            gValue={gValue} 
            title="Macro_Structure_Analysis" 
          />
        </div>

        {/* Bottom Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="p-6 bg-black/40 border border-white/10 rounded-2xl space-y-4">
            <h3 className="text-[#00ff00] font-bold uppercase tracking-widest flex items-center gap-2">
              <Grid size={16} /> Geometric_Anchoring_Data
            </h3>
            <div className="space-y-2 font-mono text-[10px] text-white/60">
              <div className="flex justify-between border-b border-white/5 pb-1">
                <span>Petal_Count</span>
                <span className="text-white">12 (Fixed)</span>
              </div>
              <div className="flex justify-between border-b border-white/5 pb-1">
                <span>Star_Influence</span>
                <span className="text-white">5-Point (Variable)</span>
              </div>
              <div className="flex justify-between border-b border-white/5 pb-1">
                <span>Matrix_Resolution</span>
                <span className="text-white">Multi-Tiered</span>
              </div>
              <div className="flex justify-between border-b border-white/5 pb-1">
                <span>Void_Stability</span>
                <span className="text-white">{gap < 50 ? 'OPTIMAL' : gap < 150 ? 'STABLE' : 'UNSTABLE'}</span>
              </div>
            </div>
          </div>

          <div className="p-6 bg-black/40 border border-white/10 rounded-2xl flex items-center justify-center">
            <div className="text-center space-y-2">
              <div className="text-6xl font-black italic text-white/5 uppercase tracking-tighter">
                ANCIENT_SYNC
              </div>
              <p className="text-[10px] font-mono text-[#00ff00]/40">
                "THE 12 PETALS HOLD THE ANCHOR IN THE VOID"
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

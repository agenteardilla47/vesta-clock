import React from 'react';
import { motion } from 'motion/react';

interface SchematicViewProps {
  mValue: number;
  gValue: number;
}

export const SchematicView: React.FC<SchematicViewProps> = ({ mValue, gValue }) => {
  return (
    <div className="w-full h-full flex items-center justify-center bg-[#0a0a0a] p-8 overflow-auto">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative w-full max-w-4xl aspect-[4/3] border border-[#00ff00]/20 bg-[#050505] p-12 font-mono text-[#00ff00]"
      >
        {/* Blueprint Grid Background */}
        <div className="absolute inset-0 opacity-5 pointer-events-none" 
             style={{ backgroundImage: 'radial-gradient(#00ff00 0.5px, transparent 0.5px)', backgroundSize: '20px 20px' }} />

        {/* Header */}
        <div className="flex justify-between items-start border-b border-[#00ff00]/30 pb-4 mb-8">
          <div>
            <div className="text-[10px] tracking-[0.3em] uppercase opacity-50">Technical Schematic</div>
            <div className="text-2xl font-black italic uppercase tracking-tighter">VESTA-16 Mechanical Heart</div>
          </div>
          <div className="text-right">
            <div className="text-[10px] opacity-50 uppercase">Document ID</div>
            <div className="text-sm">STL-BLUEPRINT-47-B8</div>
          </div>
        </div>

        {/* Main Diagram Area */}
        <div className="grid grid-cols-2 gap-12 h-[calc(100%-120px)]">
          
          {/* Top View (Plan) */}
          <div className="relative flex flex-col items-center justify-center border border-[#00ff00]/10 rounded-lg p-4">
            <div className="absolute top-2 left-2 text-[10px] opacity-30 uppercase">Fig 01: Top View (Plan)</div>
            
            <svg viewBox="0 0 200 200" className="w-48 h-48">
              {/* Outer Diameter */}
              <circle cx="100" cy="100" r="80" fill="none" stroke="#00ff00" strokeWidth="1" strokeDasharray="4 2" />
              {/* Inner Window */}
              <circle cx="100" cy="100" r="60" fill="none" stroke="#00ff00" strokeWidth="0.5" />
              {/* Central Axle */}
              <circle cx="100" cy="100" r="5" fill="#00ff00" />
              
              {/* M Lever */}
              <motion.line 
                x1="100" y1="100" 
                x2={100 + Math.cos((mValue/255) * Math.PI * 2 - Math.PI/2) * 55} 
                y2={100 + Math.sin((mValue/255) * Math.PI * 2 - Math.PI/2) * 55} 
                stroke="#ff4400" strokeWidth="2" 
              />
              {/* G Lever */}
              <motion.line 
                x1="100" y1="100" 
                x2={100 + Math.cos((gValue/255) * Math.PI * 2 - Math.PI/2) * 55} 
                y2={100 + Math.sin((gValue/255) * Math.PI * 2 - Math.PI/2) * 55} 
                stroke="#0088ff" strokeWidth="2" 
              />

              {/* Reality Vector Line */}
              <motion.line 
                x1={100 + Math.cos((mValue/255) * Math.PI * 2 - Math.PI/2) * 55} 
                y1={100 + Math.sin((mValue/255) * Math.PI * 2 - Math.PI/2) * 55} 
                x2={100 + Math.cos((gValue/255) * Math.PI * 2 - Math.PI/2) * 55} 
                y2={100 + Math.sin((gValue/255) * Math.PI * 2 - Math.PI/2) * 55} 
                stroke="#ffffff" strokeWidth="0.5" strokeDasharray="2 2" opacity="0.3"
              />

              {/* Dimension Lines */}
              <line x1="20" y1="100" x2="180" y2="100" stroke="#00ff00" strokeWidth="0.2" strokeDasharray="2 2" />
              <text x="185" y="103" fontSize="6" fill="#00ff00" opacity="0.5">Ø 40mm</text>
            </svg>
            
            <div className="mt-4 text-[10px] text-center opacity-50">
              Dual 8-bit Mechanical Pointers<br/>
              M: {mValue} | G: {gValue}
            </div>
          </div>

          {/* Side View (Elevation) */}
          <div className="relative flex flex-col items-center justify-center border border-[#00ff00]/10 rounded-lg p-4">
            <div className="absolute top-2 left-2 text-[10px] opacity-30 uppercase">Fig 02: Side Elevation</div>
            
            <svg viewBox="0 0 200 200" className="w-48 h-48">
              {/* Cylinder Body */}
              <rect x="40" y="60" width="120" height="80" fill="none" stroke="#00ff00" strokeWidth="1" />
              
              {/* Diagonal Line Engraving */}
              <line x1="40" y1="140" x2="160" y2="60" stroke="#00ff00" strokeWidth="2" opacity="0.5" />
              
              {/* Grid Area */}
              <rect x="80" y="80" width="40" height="30" fill="none" stroke="#00ff00" strokeWidth="0.5" strokeDasharray="1 1" />
              
              {/* Crank Shaft */}
              <rect x="160" y="95" width="20" height="10" fill="none" stroke="#00ff00" strokeWidth="1" />
              
              {/* Dimension Lines */}
              <line x1="30" y1="60" x2="30" y2="140" stroke="#00ff00" strokeWidth="0.2" strokeDasharray="2 2" />
              <text x="10" y="105" fontSize="6" fill="#00ff00" opacity="0.5" transform="rotate(-90 10 105)">H: 20mm</text>
            </svg>

            <div className="mt-4 text-[10px] text-center opacity-50">
              Laser-engraved 16-bit Map<br/>
              Constraint: M + G = 255
            </div>
          </div>

        </div>

        {/* Footer Data */}
        <div className="absolute bottom-8 left-12 right-12 flex justify-between items-end border-t border-[#00ff00]/30 pt-4">
          <div className="space-y-1">
            <div className="text-[8px] opacity-30 uppercase tracking-widest">Material Specification</div>
            <div className="text-[10px]">NYLON-12 / CLEAR POLYCARBONATE / LASER ETCH</div>
          </div>
          <div className="text-right space-y-1">
            <div className="text-[8px] opacity-30 uppercase tracking-widest">Reality Constant</div>
            <div className="text-lg font-bold">K: {(Math.abs(mValue - gValue) / 255).toFixed(4)}</div>
          </div>
          <div className="text-right space-y-1">
            <div className="text-[8px] opacity-30 uppercase tracking-widest">Active State</div>
            <div className="text-lg font-bold">0x{mValue.toString(16).toUpperCase().padStart(2, '0')}{gValue.toString(16).toUpperCase().padStart(2, '0')}</div>
          </div>
        </div>

        {/* Corner Accents */}
        <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-[#00ff00]" />
        <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-[#00ff00]" />
        <div className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-[#00ff00]" />
        <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-[#00ff00]" />
      </motion.div>
    </div>
  );
};

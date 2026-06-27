import React, { useState, useEffect } from 'react';
import { AlertTriangle, RefreshCcw } from 'lucide-react';

export const isWebGLAvailable = () => {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch (e) {
    return false;
  }
};

export const WebGLFallback = ({ message = "WebGL Context Error" }: { message?: string }) => {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[#050505] text-white p-8 text-center space-y-6">
      <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-full">
        <AlertTriangle className="w-12 h-12 text-red-500" />
      </div>
      
      <div className="space-y-2">
        <h2 className="text-2xl font-black italic uppercase tracking-tighter text-red-500">
          Hardware Acceleration Required
        </h2>
        <p className="text-sm font-mono text-white/40 max-w-md leading-relaxed">
          {message}. VESTA-16 requires WebGL to render high-fidelity 3D visualizations. 
          Please ensure hardware acceleration is enabled in your browser settings.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-lg">
        <div className="p-4 bg-white/5 border border-white/10 rounded-xl text-left space-y-1">
          <div className="text-[10px] text-[#00ff00]/60 uppercase tracking-widest">Diagnostic</div>
          <div className="text-xs font-mono text-white/80">RENDERER: DISABLED</div>
        </div>
        <div className="p-4 bg-white/5 border border-white/10 rounded-xl text-left space-y-1">
          <div className="text-[10px] text-[#00ff00]/60 uppercase tracking-widest">Environment</div>
          <div className="text-xs font-mono text-white/80">SANDBOXED: YES</div>
        </div>
      </div>

      <button 
        onClick={() => window.location.reload()}
        className="flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/10 rounded-full transition-all text-sm font-bold uppercase tracking-widest"
      >
        <RefreshCcw size={16} />
        Retry Connection
      </button>

      <div className="pt-8 text-[10px] font-mono text-white/20 uppercase tracking-[0.3em]">
        VESTA-16 // SYSTEM_ERROR // 0xWEBGL
      </div>
    </div>
  );
};

export const withWebGL = <P extends object>(Component: React.ComponentType<P>) => {
  return (props: P) => {
    const [webglAvailable, setWebglAvailable] = useState<boolean | null>(null);

    useEffect(() => {
      setWebglAvailable(isWebGLAvailable());
    }, []);

    if (webglAvailable === null) return null;
    if (!webglAvailable) return <WebGLFallback />;

    return <Component {...props} />;
  };
};

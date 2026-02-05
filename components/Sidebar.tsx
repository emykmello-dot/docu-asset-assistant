
import React, { useState, useRef } from 'react';

interface SidebarProps {
  onGenerate: (keyword: string, count: number, aspectRatio: string, referenceImage?: string) => void;
  onSourcing: (keyword: string) => void;
  onUpscale: (imageBase64: string) => void;
  isLoading: boolean;
  loadingMsg: string | null;
  styleReferences: string[];
  onRemoveStyle: (index: number) => void;
  hasProKey: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  onGenerate, 
  onSourcing, 
  onUpscale, 
  isLoading, 
  loadingMsg, 
  styleReferences, 
  onRemoveStyle,
  hasProKey
}) => {
  const [keyword, setKeyword] = useState('');
  const [count, setCount] = useState(2);
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const upscaleInputRef = useRef<HTMLInputElement>(null);

  const ratios = [
    { label: 'Cinematic (16:9)', value: '16:9' },
    { label: 'Classic (4:3)', value: '4:3' },
    { label: 'Square (1:1)', value: '1:1' },
    { label: 'Portrait (9:16)', value: '9:16' },
    { label: 'Photo (3:4)', value: '3:4' },
  ];

  const handleStyleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onGenerate(keyword, count, aspectRatio, reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpscaleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpscale(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <aside className="w-80 border-r border-white/5 bg-[#0a0a0a] flex flex-col p-6 shrink-0 overflow-y-auto no-scrollbar">
      <div className="space-y-6">
        <div>
          <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-widest mb-3">Generation Parameter</label>
          <textarea 
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Describe the documentary subject..."
            className="w-full bg-[#141414] border border-white/10 rounded-xl p-4 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:border-blue-500/50 min-h-[80px] resize-none transition-all"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-widest mb-3">Style Memory</label>
          <div className="grid grid-cols-2 gap-2 mb-2">
            {styleReferences.map((ref, idx) => (
              <div key={idx} className="relative group rounded-lg overflow-hidden border border-white/10 aspect-video bg-black shadow-lg">
                <img src={ref} alt={`Style ${idx}`} className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity" />
                <button 
                  onClick={() => onRemoveStyle(idx)}
                  className="absolute top-1 right-1 p-1 bg-black/60 rounded-full text-white hover:bg-red-500 opacity-0 group-hover:opacity-100 transition-all scale-75"
                >
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
            {styleReferences.length < 3 && (
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="aspect-video border border-dashed border-white/10 rounded-lg flex flex-col items-center justify-center gap-1 text-gray-600 hover:border-blue-500/30 hover:text-blue-500 transition-all group bg-[#0d0d0d]"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                <span className="text-[8px] font-bold uppercase tracking-widest">Add Style</span>
              </button>
            )}
          </div>
          <input type="file" ref={fileInputRef} onChange={handleStyleFileChange} className="hidden" accept="image/*" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button 
            disabled={!keyword.trim() || isLoading}
            onClick={() => onGenerate(keyword, count, aspectRatio)}
            className="flex-1 flex flex-col items-center gap-2 p-3 bg-blue-600 rounded-xl hover:bg-blue-500 transition-all disabled:opacity-50"
          >
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <span className="text-[9px] font-bold text-white uppercase tracking-widest">AI RECON</span>
          </button>
          <button 
            disabled={!keyword.trim() || isLoading}
            onClick={() => onSourcing(keyword)}
            className="flex-1 flex flex-col items-center gap-2 p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all disabled:opacity-50"
          >
            <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">SOURCE REAL</span>
          </button>
        </div>

        <div className="space-y-3">
          <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-widest">Batch & Format</label>
          <div className="flex gap-2">
             <select 
              value={aspectRatio}
              onChange={(e) => setAspectRatio(e.target.value)}
              className="flex-1 bg-[#141414] border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500/50 appearance-none cursor-pointer"
            >
              {ratios.map(r => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
            <div className="w-16 bg-[#141414] border border-white/10 rounded-lg flex items-center justify-center text-xs font-bold text-blue-500 mono">
               x{count}
            </div>
          </div>
          <input 
            type="range" min="1" max="4" value={count} 
            onChange={(e) => setCount(parseInt(e.target.value))}
            className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
        </div>

        <div className="pt-4 border-t border-white/5">
          <label className="block text-[11px] font-bold text-indigo-400 uppercase tracking-[0.2em] mb-3">Upscale Lab</label>
          <div 
            onClick={() => !isLoading && upscaleInputRef.current?.click()}
            className={`w-full aspect-[4/3] rounded-xl border-2 border-dashed border-indigo-500/20 bg-indigo-500/5 flex flex-col items-center justify-center p-4 text-center group cursor-pointer hover:border-indigo-500/40 hover:bg-indigo-500/10 transition-all ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <div className="w-10 h-10 bg-indigo-500/10 rounded-full flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
              <svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1M12 12h.01M16 12h.01M8 12h.01M12 16h.01M12 8h.01" />
              </svg>
            </div>
            <span className="text-[10px] font-bold text-indigo-300 uppercase tracking-widest">Neural Upscale</span>
            <span className="text-[8px] text-gray-600 mt-1">Powered by Gemini 2.5 Flash</span>
          </div>
          <input type="file" ref={upscaleInputRef} onChange={handleUpscaleFileChange} className="hidden" accept="image/*" />
        </div>
      </div>

      <div className="mt-auto pt-6">
        {isLoading && (
          <div className="p-4 bg-indigo-950/20 border border-indigo-500/20 rounded-xl">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-ping"></div>
              <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Processing</span>
            </div>
            <p className="text-[11px] text-indigo-200/70 font-medium leading-tight truncate">{loadingMsg}</p>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;

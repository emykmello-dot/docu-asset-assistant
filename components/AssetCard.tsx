
import React, { useState } from 'react';
import { Asset } from '../types';

interface AssetCardProps {
  asset: Asset;
  onUseAsStyle: (image: string) => void;
  onEditAsset: (assetId: string, prompt: string) => void;
}

const AssetCard: React.FC<AssetCardProps> = ({ asset, onUseAsStyle, onEditAsset }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editPrompt, setEditPrompt] = useState('');

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = asset.originalImage;
    link.download = `docu_asset_${asset.id}.png`;
    link.click();
  };

  const submitEdit = () => {
    if (!editPrompt.trim()) return;
    onEditAsset(asset.id, editPrompt);
    setIsEditing(false);
    setEditPrompt('');
  };

  const isPending = asset.status === 'pending';
  const isMaster = asset.keyword.includes("Master");

  return (
    <div className="bg-[#141414] rounded-2xl border border-white/5 overflow-hidden shadow-2xl max-w-4xl mx-auto w-full group">
      <div className="px-6 py-4 bg-white/5 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest border ${
            isMaster 
              ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' 
              : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
          }`}>
            {isMaster ? 'NEURAL MASTER' : 'AI RECONSTRUCTION'}
          </span>
          <h4 className="text-sm font-semibold text-gray-300 truncate max-w-md">“{asset.keyword}”</h4>
        </div>
        <div className="flex items-center gap-3">
          {!isMaster && (
            <button 
              disabled={isPending}
              onClick={() => setIsEditing(!isEditing)}
              className={`flex items-center gap-2 px-3 py-1.5 text-[10px] font-bold rounded-lg transition-all border ${
                isEditing ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-white/5 text-gray-400 border-white/10 hover:bg-white/10'
              }`}
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
              MODIFY
            </button>
          )}
          <button 
            disabled={isPending}
            onClick={() => onUseAsStyle(asset.originalImage)}
            className="flex items-center gap-2 px-3 py-1.5 bg-white/5 hover:bg-white/10 text-gray-400 text-[10px] font-bold rounded-lg transition-all border border-white/10"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
            </svg>
            USE AS STYLE
          </button>
          <button 
            disabled={isPending}
            onClick={handleDownload}
            className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold rounded-lg transition-all shadow-lg shadow-blue-900/20"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            EXPORT
          </button>
        </div>
      </div>

      {isEditing && (
        <div className="px-6 py-4 bg-indigo-950/20 border-b border-white/5 flex gap-3 animate-in fade-in slide-in-from-top-2">
          <input 
            autoFocus
            type="text"
            value={editPrompt}
            onChange={(e) => setEditPrompt(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submitEdit()}
            placeholder="Describe adjustments (e.g. 'make it sunset', 'add a bridge')..."
            className="flex-1 bg-[#0a0a0a] border border-indigo-500/30 rounded-lg px-4 py-2 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:border-indigo-500"
          />
          <button 
            onClick={submitEdit}
            className="px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-lg hover:bg-indigo-500 transition-colors"
          >
            ADJUST
          </button>
        </div>
      )}

      <div className="relative bg-[#0a0a0a] overflow-hidden flex items-center justify-center p-2">
        <img 
          src={asset.originalImage} 
          alt={asset.keyword} 
          className={`w-full h-auto object-contain max-h-[700px] shadow-2xl transition-all duration-700 ${isPending ? 'opacity-40 scale-95 blur-sm' : 'group-hover:scale-[1.01]'}`}
        />
        
        {isPending && (
          <div className="absolute inset-0 flex items-center justify-center">
             <div className="bg-black/60 p-6 rounded-2xl border border-white/10 backdrop-blur-md flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-[0.2em]">Adjusting Perspective</p>
             </div>
          </div>
        )}

        {asset.status === 'error' && (
          <div className="absolute inset-0 bg-red-950/40 backdrop-blur-sm flex items-center justify-center p-6 text-center">
             <div className="bg-black/80 p-4 rounded-xl border border-red-500/30 shadow-2xl">
              <p className="text-red-400 font-bold text-xs mb-1 uppercase tracking-widest">Adjustment Failed</p>
              <p className="text-gray-400 text-[10px]">Contextual link interrupted during modification.</p>
             </div>
          </div>
        )}
      </div>
      
      <div className="px-6 py-3 bg-black/60 border-t border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="flex flex-col">
             <span className="text-[8px] text-gray-600 uppercase tracking-widest font-bold mb-1">Status</span>
             <span className="text-[10px] text-gray-300 mono">{isPending ? 'RE-PROCESSING' : (isMaster ? 'MASTER RECON' : 'STABLE')}</span>
          </div>
          <div className="flex flex-col">
             <span className="text-[8px] text-gray-600 uppercase tracking-widest font-bold mb-1">Processing</span>
             <span className="text-[10px] text-gray-300 mono">Gemini 2.5 Flash</span>
          </div>
          <div className="flex flex-col">
             <span className="text-[8px] text-gray-600 uppercase tracking-widest font-bold mb-1">Format</span>
             <span className="text-[10px] text-blue-500 mono font-bold">{asset.aspectRatio}</span>
          </div>
        </div>
        <div className="text-[9px] text-gray-700 font-bold mono">
          {isMaster ? 'NEURAL MASTER v2.5' : 'D-S ENGINE REv4.2'}
        </div>
      </div>
    </div>
  );
};

export default AssetCard;

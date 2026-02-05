
import React from 'react';
import { Asset } from '../types';
import AssetCard from './AssetCard';

interface GalleryProps {
  assets: Asset[];
  onUseAsStyle: (image: string) => void;
  onEditAsset: (assetId: string, prompt: string) => void;
}

const Gallery: React.FC<GalleryProps> = ({ assets, onUseAsStyle, onEditAsset }) => {
  if (assets.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center">
        <div className="w-20 h-20 mb-6 bg-[#141414] rounded-3xl flex items-center justify-center border border-white/5 shadow-inner">
          <svg className="w-8 h-8 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <h3 className="text-lg font-bold text-gray-400 uppercase tracking-widest">Workspace Ready</h3>
        <p className="text-[11px] text-gray-600 mt-2 max-w-[200px] leading-relaxed">Input parameters or upload style references to begin sourcing assets.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-12 pb-24">
      {assets.map(asset => (
        <AssetCard 
          key={asset.id} 
          asset={asset} 
          onUseAsStyle={onUseAsStyle} 
          onEditAsset={onEditAsset} 
        />
      ))}
    </div>
  );
};

export default Gallery;


import React, { useState, useMemo, useEffect } from 'react';
import { Asset, ProjectTab } from './types';
import * as geminiService from './services/geminiService';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Gallery from './components/Gallery';
import ProjectMenu from './components/ProjectMenu';

const App: React.FC = () => {
  const [tabs, setTabs] = useState<ProjectTab[]>([
    { id: 'initial', name: 'Main Project', assets: [], styleReferences: [] }
  ]);
  const [activeTabId, setActiveTabId] = useState<string>('initial');
  const [loadingMsg, setLoadingMsg] = useState<string | null>(null);
  const [hasProKey, setHasProKey] = useState(false);

  useEffect(() => {
    const checkKey = async () => {
      if (typeof window.aistudio !== 'undefined') {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setHasProKey(hasKey);
      }
    };
    checkKey();
  }, []);

  const activeTab = useMemo(() => 
    tabs.find(t => t.id === activeTabId) || tabs[0], 
  [tabs, activeTabId]);

  const handleAuthorize = async () => {
    if (typeof window.aistudio !== 'undefined') {
      await window.aistudio.openSelectKey();
      setHasProKey(true);
    }
  };

  const handleNewTab = () => {
    const id = Math.random().toString(36).substr(2, 9);
    const newTab: ProjectTab = {
      id,
      name: `Project ${tabs.length + 1}`,
      assets: [],
      styleReferences: []
    };
    setTabs(prev => [...prev, newTab]);
    setActiveTabId(id);
  };

  const handleCloseTab = (id: string) => {
    if (tabs.length === 1) return;
    const newTabs = tabs.filter(t => t.id !== id);
    setTabs(newTabs);
    if (activeTabId === id) {
      setActiveTabId(newTabs[newTabs.length - 1].id);
    }
  };

  const addAssetToActiveTab = (asset: Asset) => {
    setTabs(prev => prev.map(tab => 
      tab.id === activeTabId 
        ? { ...tab, assets: [asset, ...tab.assets] } 
        : tab
    ));
  };

  const updateAssetInActiveTab = (id: string, updates: Partial<Asset>) => {
    setTabs(prev => prev.map(tab => 
      tab.id === activeTabId 
        ? { ...tab, assets: tab.assets.map(a => a.id === id ? { ...a, ...updates } : a) } 
        : tab
    ));
  };

  const handleAddStyleReference = (imageBase64: string) => {
    setTabs(prev => prev.map(tab => 
      tab.id === activeTabId 
        ? { ...tab, styleReferences: [...tab.styleReferences, imageBase64].slice(-3) }
        : tab
    ));
  };

  const handleRemoveStyleReference = (index: number) => {
    setTabs(prev => prev.map(tab => 
      tab.id === activeTabId 
        ? { ...tab, styleReferences: tab.styleReferences.filter((_, i) => i !== index) } 
        : tab
    ));
  };

  const handleGenerate = async (keyword: string, count: number, aspectRatio: string, temporaryReference?: string) => {
    setLoadingMsg(`Analyzing Project Style & Initializing Batch...`);
    
    if (temporaryReference) {
      handleAddStyleReference(temporaryReference);
    }

    try {
      for (let i = 0; i < count; i++) {
        setLoadingMsg(`Reconstructing Asset ${i + 1} of ${count}...`);
        
        const currentStyleRefs = tabs.find(t => t.id === activeTabId)?.styleReferences || [];
        const originalImg = await geminiService.generateAIAsset(keyword, aspectRatio, currentStyleRefs);
        const newId = Math.random().toString(36).substr(2, 9);
        
        const newAsset: Asset = {
          id: newId,
          keyword: count > 1 ? `${keyword} (Variation ${i + 1})` : keyword,
          originalImage: originalImg,
          aspectRatio: aspectRatio,
          status: 'completed',
          timestamp: Date.now()
        };
        
        addAssetToActiveTab(newAsset);
      }
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes('PERMISSION_DENIED')) {
        setLoadingMsg('Permission Denied. Please ensure API access is valid.');
      } else {
        setLoadingMsg('Generation interrupted.');
      }
      setTimeout(() => setLoadingMsg(null), 3000);
    } finally {
      setLoadingMsg(null);
    }
  };

  const handleSourcing = async (keyword: string) => {
    setLoadingMsg(`Querying Global Archives...`);
    try {
      const result = await geminiService.findRealPhotos(keyword);
      alert(`Sourcing Information Found!\n\n${result.text}\n\nCheck logs for official links.`);
      console.log("Sources:", result.sources);
    } catch (err) {
      console.error(err);
      setLoadingMsg('Sourcing failed.');
      setTimeout(() => setLoadingMsg(null), 3000);
    } finally {
      setLoadingMsg(null);
    }
  };

  const handleUpscale = async (imageBase64: string) => {
    setLoadingMsg(`Initializing Neural Upscaler (2.5 Flash)...`);
    try {
      setLoadingMsg(`Reconstructing Textures...`);
      const upscaledImg = await geminiService.upscaleAsset(imageBase64);
      const newId = Math.random().toString(36).substr(2, 9);
      
      const newAsset: Asset = {
        id: newId,
        keyword: "Neural Master Reconstruction",
        originalImage: upscaledImg,
        aspectRatio: "Detected",
        status: 'completed',
        timestamp: Date.now()
      };
      
      addAssetToActiveTab(newAsset);
    } catch (err: any) {
      console.error(err);
      setLoadingMsg('Upscale failed.');
      setTimeout(() => setLoadingMsg(null), 3000);
    } finally {
      setLoadingMsg(null);
    }
  };

  const handleEditAsset = async (assetId: string, prompt: string) => {
    const asset = activeTab.assets.find(a => a.id === assetId);
    if (!asset) return;

    updateAssetInActiveTab(assetId, { status: 'pending' });
    
    try {
      const modifiedImg = await geminiService.editAIAsset(asset.originalImage, prompt, asset.aspectRatio);
      updateAssetInActiveTab(assetId, { 
        originalImage: modifiedImg, 
        status: 'completed',
        keyword: `${asset.keyword} (Modified)`
      });
    } catch (err) {
      console.error(err);
      updateAssetInActiveTab(assetId, { status: 'error' });
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#0a0a0a]">
      <Header hasProKey={hasProKey} onAuthorize={handleAuthorize} />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar 
          onGenerate={handleGenerate} 
          onSourcing={handleSourcing}
          onUpscale={handleUpscale}
          isLoading={!!loadingMsg}
          loadingMsg={loadingMsg}
          styleReferences={activeTab.styleReferences}
          onRemoveStyle={handleRemoveStyleReference}
          hasProKey={hasProKey}
        />
        <div className="flex-1 flex flex-col overflow-hidden bg-[#0f0f0f]">
          <div className="p-4 flex items-center justify-between border-b border-white/5 bg-[#0d0d0d]">
             <ProjectMenu 
              tabs={tabs} 
              activeTabId={activeTabId} 
              onSwitch={setActiveTabId} 
              onNew={handleNewTab} 
              onClose={handleCloseTab}
            />
            <div className="flex items-center gap-4">
               <div className="text-[10px] text-gray-600 font-bold uppercase tracking-[0.2em]">
                {activeTab.styleReferences.length}/3 Style Guides Active
              </div>
              <div className="text-[10px] text-gray-600 font-bold uppercase tracking-[0.2em]">
                {activeTab.assets.length} Assets
              </div>
            </div>
          </div>
          <main className="flex-1 overflow-y-auto p-6 relative">
            <Gallery 
              assets={activeTab.assets} 
              onUseAsStyle={handleAddStyleReference}
              onEditAsset={handleEditAsset}
            />
          </main>
        </div>
      </div>
    </div>
  );
};

export default App;

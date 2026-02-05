
import React, { useState, useRef, useEffect } from 'react';
import { ProjectTab } from '../types';

interface ProjectMenuProps {
  tabs: ProjectTab[];
  activeTabId: string;
  onSwitch: (id: string) => void;
  onNew: () => void;
  onClose: (id: string) => void;
}

const ProjectMenu: React.FC<ProjectMenuProps> = ({ tabs, activeTabId, onSwitch, onNew, onClose }) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const activeTab = tabs.find(t => t.id === activeTabId) || tabs[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 px-4 py-2 bg-[#1a1a1a] border border-white/10 rounded-lg hover:border-blue-500/50 transition-all group"
      >
        <div className="flex flex-col items-start">
          <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest leading-none mb-1">Active Project</span>
          <span className="text-sm font-semibold text-white group-hover:text-blue-400 transition-colors">{activeTab.name}</span>
        </div>
        <svg 
          className={`w-4 h-4 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} 
          fill="none" viewBox="0 0 24 24" stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-64 bg-[#141414] border border-white/10 rounded-xl shadow-2xl z-[100] overflow-hidden">
          <div className="p-2 space-y-1">
            {tabs.map((tab) => (
              <div
                key={tab.id}
                onClick={() => {
                  onSwitch(tab.id);
                  setIsOpen(false);
                }}
                className={`flex items-center justify-between group p-3 rounded-lg cursor-pointer transition-all ${
                  activeTabId === tab.id 
                    ? 'bg-blue-600/10 border border-blue-500/20' 
                    : 'hover:bg-white/5 border border-transparent'
                }`}
              >
                <div className="flex flex-col">
                  <span className={`text-xs font-bold ${activeTabId === tab.id ? 'text-blue-400' : 'text-gray-300'}`}>
                    {tab.name}
                  </span>
                  <span className="text-[9px] text-gray-600">{tab.assets.length} assets</span>
                </div>
                {tabs.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onClose(tab.id);
                    }}
                    className="p-1.5 rounded-md hover:bg-red-500/10 text-gray-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="p-2 bg-black/40 border-t border-white/5">
            <button
              onClick={() => {
                onNew();
                setIsOpen(false);
              }}
              className="w-full flex items-center justify-center gap-2 py-2 text-[11px] font-bold text-blue-500 hover:text-blue-400 uppercase tracking-widest transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
              New Project Workspace
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectMenu;

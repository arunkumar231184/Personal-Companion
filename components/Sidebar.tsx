
import React from 'react';
import { AppView } from '../types';

interface SidebarProps {
  activeView: AppView;
  setActiveView: (view: AppView) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView }) => {
  const navItems = [
    { view: AppView.CHAT, icon: 'fa-comment-dots', label: 'Companion' },
    { view: AppView.IMAGE_STUDIO, icon: 'fa-wand-magic-sparkles', label: 'Image Studio' },
    { view: AppView.TASKS, icon: 'fa-list-check', label: 'Memory & Tasks' },
  ];

  return (
    <aside className="w-20 md:w-64 bg-white border-r border-slate-200 flex flex-col items-center md:items-stretch py-6 transition-all">
      <div className="px-6 mb-10 flex items-center space-x-3">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
          <i className="fas fa-brain text-xl"></i>
        </div>
        <span className="hidden md:block font-bold text-xl tracking-tight text-slate-800">Aura AI</span>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {navItems.map((item) => (
          <button
            key={item.view}
            onClick={() => setActiveView(item.view)}
            className={`w-full flex items-center p-3 rounded-xl transition-all ${
              activeView === item.view
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
            }`}
          >
            <div className="w-6 flex justify-center">
              <i className={`fas ${item.icon} text-lg`}></i>
            </div>
            <span className="hidden md:block ml-3 font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="px-6 mt-auto">
        <div className="p-4 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl text-white hidden md:block">
          <p className="text-xs font-semibold uppercase tracking-wider opacity-80 mb-1">Status</p>
          <p className="text-sm font-medium">Daily Log: Synced</p>
          <div className="mt-3 w-full bg-white/20 h-1.5 rounded-full overflow-hidden">
            <div className="bg-white h-full w-3/4 rounded-full"></div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

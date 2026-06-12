import React from 'react';
import { TabType } from '../types';
import { 
  Home, 
  Binary, 
  Calculator, 
  HelpCircle, 
  Network, 
  Terminal, 
  BookOpen, 
  Cpu, 
  RefreshCw,
  FlaskConical,
  Zap,
  Type
} from 'lucide-react';

interface SidebarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  onResetAll?: () => void;
}

export default function Sidebar({ activeTab, setActiveTab, onResetAll }: SidebarProps) {
  const menuItems = [
    { id: 'overview' as TabType, name: 'Overview', icon: Home, desc: 'Academy Hub' },
    { id: 'parity' as TabType, name: 'Parity Check', icon: FlaskConical, desc: 'Bit level' },
    { id: 'checksum' as TabType, name: 'Checksum', icon: Calculator, desc: 'Complement sum' },
    { id: 'crc' as TabType, name: 'CRC', icon: Network, desc: 'Polynomial div' },
    { id: 'hamming' as TabType, name: 'Hamming Code', icon: Zap, desc: 'Error correction' },
    { id: 'text-simulator' as TabType, name: 'Text Translator', icon: Type, desc: 'ASCII to Binary' },
    { id: 'simulator' as TabType, name: 'Master Lab', icon: Cpu, desc: 'Error Injection' },
  ];

  return (
    <aside className="w-64 bg-slate-50 border-r border-slate-200 h-[calc(100vh-73px)] sticky top-[73px] flex-col justify-between hidden md:flex p-6 font-sans">
      <div className="space-y-6">
        {/* Lab workspace detail */}
        <div className="bg-[#eaedff]/50 border border-[#b4c5ff]/20 p-4 rounded-lg flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold font-sans text-sm shadow-sm select-none">
            U
          </div>
          <div>
            <div className="text-xs font-bold text-slate-900 tracking-tight">Lab Workspace</div>
            <div className="text-[10px] text-slate-500 font-medium">Technical Modern v1.0</div>
          </div>
        </div>

        {/* Menu Navigation */}
        <nav className="flex flex-col gap-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-2 mb-2 select-none">
            MODULES
          </span>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between text-left py-2.5 px-3 rounded-lg transition-all group cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white font-semibold shadow-sm shadow-blue-500/10'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 transition-transform group-hover:scale-110 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-600'}`} />
                  <span className="text-sm font-semibold">{item.name}</span>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-4">
        {/* Reset / New experiment command button */}
        {onResetAll && (
          <button
            onClick={onResetAll}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 px-4 rounded text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm shadow-slate-900/10"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            New Experiment
          </button>
        )}

        {/* Outbound footer tools */}
        <div className="border-t border-slate-200 pt-4 flex flex-col gap-1.5 text-xs text-slate-500">
          <a
            href="#"
            onClick={(e) => { e.preventDefault(); setActiveTab('overview'); }}
            className="flex items-center gap-2 py-1.5 px-2 hover:bg-slate-100 rounded text-slate-600 font-medium hover:text-slate-900 transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5 text-slate-400" />
            Documentation
          </a>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 py-1.5 px-2 hover:bg-slate-100 rounded text-slate-600 font-medium hover:text-slate-900 transition-colors"
          >
            <Terminal className="w-3.5 h-3.5 text-slate-400" />
            GitHub Repository
          </a>
        </div>
      </div>
    </aside>
  );
}

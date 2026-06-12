import React, { useState } from 'react';
import { TabType } from '../types';
import { Shield, Settings, HelpCircle, BookOpen, AlertCircle, X, Check } from 'lucide-react';

interface HeaderProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
}

export default function Header({ activeTab, setActiveTab }: HeaderProps) {
  const [showLearnModal, setShowLearnModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [bitConfigMode, setBitConfigMode] = useState<'8-bit' | '16-bit'>('8-bit');

  const navLinks = [
    { id: 'overview' as TabType, label: 'Overview' },
    { id: 'parity' as TabType, label: 'Parity' },
    { id: 'checksum' as TabType, label: 'Checksum' },
    { id: 'crc' as TabType, label: 'CRC' },
    { id: 'hamming' as TabType, label: 'Hamming' },
    { id: 'text-simulator' as TabType, label: 'Translator' },
    { id: 'simulator' as TabType, label: 'Simulator' },
  ];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50 w-full font-sans">
      <div className="flex justify-between items-center w-full px-6 py-4 max-w-7xl mx-auto">
        <div className="flex items-center gap-8">
          <button 
            onClick={() => setActiveTab('overview')}
            className="text-lg font-black text-blue-600 flex items-center gap-2 font-display bg-transparent border-none cursor-pointer tracking-tight"
          >
            <Shield className="w-5 h-5 fill-current" />
            BitGuard Academy
          </button>
          
          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => {
              const isActive = activeTab === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => setActiveTab(link.id)}
                  className={`text-xs font-semibold py-1 transition-all cursor-pointer relative ${
                    isActive
                      ? 'text-blue-600 font-bold'
                      : 'text-slate-500 hover:text-blue-600'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute bottom-[-18px] left-0 right-0 h-0.5 bg-blue-600 rounded-full"></span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Action controls */}
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowSettingsModal(true)}
            className="p-1.5 hover:bg-slate-100 hover:text-blue-600 rounded-full text-slate-500 transition-colors cursor-pointer"
            title="System Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setShowLearnModal(true)}
            className="p-1.5 hover:bg-slate-100 hover:text-blue-600 rounded-full text-slate-500 transition-colors cursor-pointer"
            title="Help & Info"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
          
          <button
            onClick={() => setShowLearnModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-4 py-2 rounded shadow-sm hover:shadow transition-colors whitespace-nowrap cursor-pointer"
          >
            Learn
          </button>
        </div>
      </div>

      {/* Learn Educational Modal Popup */}
      {showLearnModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full shadow-2xl border border-slate-100 divide-y divide-slate-100 overflow-hidden animate-fade-in font-sans">
            <div className="p-6 flex justify-between items-center bg-slate-50">
              <div className="flex items-center gap-2.5">
                <Shield className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-extrabold text-slate-900">BitGuard Academy: Crash Course</h3>
              </div>
              <button 
                onClick={() => setShowLearnModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 bg-white hover:bg-slate-100 rounded-full border border-slate-200 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[460px] overflow-y-auto">
              <section className="space-y-2">
                <h4 className="text-sm font-bold text-slate-800">Why Error Detection Matters?</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Every electronic cable or packet router handles signals that are subject to physical environmental noise (EMI, heat, magnetic fields). To secure data integrity, modern transceivers append mathematical hashes to ensure received files match exactly!
                </p>
              </section>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                <div className="border border-slate-100 rounded-lg p-3 bg-blue-50/20">
                  <span className="font-bold text-xs text-blue-600">Parity</span>
                  <p className="text-[10px] text-slate-500 leading-tight mt-1">
                    Adds a single bit (Parity bit). Low computing overhead, but completely blind to even-numbered (2-bit, 4-bit) multiple packet slips.
                  </p>
                </div>
                <div className="border border-slate-100 rounded-lg p-3 bg-indigo-50/20">
                  <span className="font-bold text-xs text-indigo-600">Checksum</span>
                  <p className="text-[10px] text-slate-500 leading-tight mt-1">
                    Summates bytes and takes the 1's complement. Effective for larger payloads, but blind to position-swapped data order frames.
                  </p>
                </div>
                <div className="border border-slate-100 rounded-lg p-3 bg-emerald-50/20">
                  <span className="font-bold text-xs text-emerald-600">CRC</span>
                  <p className="text-[10px] text-slate-500 leading-tight mt-1">
                    Treats bitstrings as polynomial coefficients and executes high-speed Modulo-2 division. Highly robust against consecutive bursts and swaps.
                  </p>
                </div>
              </div>

              <section className="space-y-1.5 pt-2">
                <h4 className="text-sm font-bold text-slate-800">How to use this playground?</h4>
                <ol className="list-decimal pl-4 text-xs text-slate-500 space-y-1">
                  <li>Navigate to any parameter check tab.</li>
                  <li>Configure raw user bit strings in input boxes.</li>
                  <li>Click bits inside the transmission pipeline to simulate live channel copper noise!</li>
                  <li>Explore how decoders flag errors, or fallback to false-positives under specific noise constraints.</li>
                </ol>
              </section>
            </div>

            <div className="p-4 bg-slate-50 flex justify-end">
              <button 
                onClick={() => setShowLearnModal(false)}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-5 py-2 rounded shadow-sm hover:shadow transition-colors cursor-pointer"
              >
                Let's Play
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal Dialog */}
      {showSettingsModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden animate-fade-in font-sans">
            <div className="p-5 flex justify-between items-center border-b border-slate-100 bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900">Academy Settings</h3>
              <button 
                onClick={() => setShowSettingsModal(false)}
                className="text-slate-400 p-1 bg-white hover:bg-slate-100 rounded-full border border-slate-200 transition-all cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex justify-between items-center border-b border-slate-50 pb-3">
                <div>
                  <span className="text-xs font-bold text-slate-800">Operational Bit Scale</span>
                  <p className="text-[10px] text-slate-400">Length constraint for input payloads</p>
                </div>
                <div className="flex bg-slate-100 p-0.5 rounded border border-slate-200 text-xs">
                  <button
                    onClick={() => setBitConfigMode('8-bit')}
                    className={`px-3 py-1 rounded font-semibold ${bitConfigMode === '8-bit' ? 'bg-white shadow text-blue-600' : 'text-slate-500 hover:text-slate-900'}`}
                  >
                    8-Bit
                  </button>
                  <button
                    onClick={() => setBitConfigMode('16-bit')}
                    className={`px-3 py-1 rounded font-semibold ${bitConfigMode === '16-bit' ? 'bg-white shadow text-blue-600' : 'text-slate-500 hover:text-slate-900'}`}
                  >
                    16-Bit
                  </button>
                </div>
              </div>

              <div className="flex justify-between items-center pb-2">
                <div>
                  <span className="text-xs font-bold text-slate-800">Visual Grid Assistance</span>
                  <p className="text-[10px] text-slate-400">Adds dotted engineering grid alignments to pages</p>
                </div>
                <div className="flex items-center justify-center w-6 h-6 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200">
                  <Check className="w-4 h-4" />
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-2">
              <button
                onClick={() => setShowSettingsModal(false)}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-5 py-2 rounded transition-colors cursor-pointer"
              >
                Save configurations
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

import React, { useState } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import OverviewTab from './components/OverviewTab';
import ParityTab from './components/ParityTab';
import ChecksumTab from './components/ChecksumTab';
import CrcTab from './components/CrcTab';
import HammingTab from './components/HammingTab';
import TextSimulatorTab from './components/TextSimulatorTab';
import SimulatorTab from './components/SimulatorTab';
import { TabType } from './types';
import { Menu, X, Shield, RefreshCw } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [resetCounter, setResetCounter] = useState(0); // For New Experiment to force refresh active components

  const handleResetAll = () => {
    setResetCounter(prev => prev + 1);
    setActiveTab('overview');
  };

  const renderActiveTabComponent = () => {
    // Render proper tab component based on activeTab
    switch (activeTab) {
      case 'overview':
        return <OverviewTab setActiveTab={setActiveTab} />;
      case 'parity':
        return <ParityTab />;
      case 'checksum':
        return <ChecksumTab />;
      case 'crc':
        return <CrcTab />;
      case 'hamming':
        return <HammingTab />;
      case 'text-simulator':
        return <TextSimulatorTab />;
      case 'simulator':
        return <SimulatorTab />;
      default:
        return <OverviewTab setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="bg-slate-50 text-slate-800 font-sans min-h-screen flex flex-col grid-bg selection:bg-blue-600 selection:text-white">
      
      {/* Universal Desktop Top Header */}
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Universal Mobile Top Header (Adapted from the screenshots and design requirements) */}
      <header className="md:hidden bg-white border-b border-slate-200 p-4 flex justify-between items-center sticky top-0 z-50 shadow-sm">
        <button 
          onClick={() => {
            setActiveTab('overview');
            setMobileMenuOpen(false);
          }}
          className="font-black text-blue-600 flex items-center gap-2 font-display bg-transparent border-none"
        >
          <Shield className="w-5 h-5 fill-current" />
          BitGuard
        </button>
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="text-slate-700 bg-slate-100 hover:bg-slate-200 p-1.5 rounded transition-all cursor-pointer border border-slate-200"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </header>

      {/* Mobile Drawer/Overlay Navigation menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-x-0 top-[57px] bg-white border-b border-slate-200 shadow-xl z-40 p-4 flex flex-col gap-2 font-sans animate-fade-in">
          {[
            { id: 'overview' as TabType, label: 'Overview & Hub' },
            { id: 'parity' as TabType, label: 'Parity Check Module' },
            { id: 'checksum' as TabType, label: 'Checksum Calculation' },
            { id: 'crc' as TabType, label: 'CRC Polynomial Division' },
            { id: 'hamming' as TabType, label: 'Hamming Code (7,4)' },
            { id: 'text-simulator' as TabType, label: 'Text → Binary Simulator' },
            { id: 'simulator' as TabType, label: 'Master lab Simulator' },
          ].map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left font-semibold text-xs py-3 px-4 rounded-lg transition-all ${
                  isActive 
                    ? 'bg-blue-600 text-white font-bold' 
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          
          <button
            onClick={() => {
              handleResetAll();
              setMobileMenuOpen(false);
            }}
            className="w-full mt-3 bg-slate-900 text-white font-semibold text-xs py-3 px-4 rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            New Experiment
          </button>
        </div>
      )}

      {/* Layout Content wrapper */}
      <div className="flex-grow w-full max-w-7xl mx-auto flex flex-col md:flex-row relative">
        
        {/* Desktop Sidebar menu selection */}
        <Sidebar 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          onResetAll={handleResetAll} 
        />

        {/* Central visual workspace stage */}
        <main className="flex-1 p-6 md:p-8 flex flex-col justify-between max-w-5xl mx-auto w-full">
          
          {/* Render Active Component tab inside layout boundaries with explicit key to support New Experiment reset */}
          <div key={resetCounter} className="flex-grow flex flex-col justify-start">
            {renderActiveTabComponent()}
          </div>

          {/* Department Footer Section (as formatted in all mock HTML files) */}
          <footer className="bg-transparent border-t border-slate-200 w-full mt-12 pt-6 pb-2 text-slate-500 font-sans text-xs">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="font-extrabold text-blue-600 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 fill-current" />
                BitGuard Academy
              </div>
              <div className="text-center font-medium">
                © 2024 BitGuard Academy | Computer Science Dept.
              </div>
              <div className="flex gap-4 font-semibold">
                <a href="#" onClick={(e) => { e.preventDefault(); setActiveTab('overview'); }} className="hover:text-blue-600 transition-colors">Academic Rigor</a>
                <a href="#" onClick={(e) => { e.preventDefault(); setActiveTab('simulator'); }} className="hover:text-blue-600 transition-colors">Data Logic</a>
                <a href="#" onClick={(e) => { e.preventDefault(); }} className="hover:text-blue-600 transition-colors">Privacy Policy</a>
              </div>
            </div>
          </footer>

        </main>
      </div>

    </div>
  );
}

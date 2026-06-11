import React, { useState, useEffect } from 'react';
import { TabType } from '../types';
import { Shield, Sparkles, Activity, Calculator, GitBranch, Bug, ArrowRight, BookOpen, Terminal } from 'lucide-react';

interface OverviewTabProps {
  setActiveTab: (tab: TabType) => void;
}

export default function OverviewTab({ setActiveTab }: OverviewTabProps) {
  const [terminalLines, setTerminalLines] = useState<string[]>([
    '> initialize_stream(port=8080)',
    '> checking blocks [1..100]'
  ]);

  useEffect(() => {
    const scripts = [
      '> block_042: parity_check() -> PASSED',
      '> block_043: crc32_check() -> PASSED',
      '> block_044: checksum() -> FAILED [BIT FLIP DETECTED]',
      '> waiting for next frame...',
      '> sync_status: channel signal stable',
      '> block_045: parity_check() -> PASSED',
      '> block_046: crc32_check() -> PASSED'
    ];
    let index = 0;
    const interval = setInterval(() => {
      setTerminalLines(prev => {
        const next = [...prev, scripts[index]];
        if (next.length > 7) next.shift();
        return next;
      });
      index = (index + 1) % scripts.length;
    }, 2800);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col gap-12 w-full animate-fade-in">
      {/* Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center min-h-[500px]">
        <div className="lg:col-span-6 flex flex-col gap-6">
          <div className="bg-[#dbe1ff]/30 text-[#00174b] dark:text-[#b4c5ff] w-fit px-3 py-1.5 rounded font-mono text-xs border border-[#b4c5ff]/40 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse inline-block"></span>
            01010100 01000101 01010011 01010100
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold font-display leading-tight tracking-tight text-slate-900">
            Master <span className="text-blue-600">Data Integrity</span>
          </h1>
          <p className="text-slate-600 text-lg leading-relaxed max-w-lg">
            A technical playground for understanding how digital systems detect and correct errors in data transmission. Explore Parity, Checksums, and CRCs through interactive physical simulations.
          </p>
          <div className="flex flex-wrap gap-4 mt-2">
            <button
              onClick={() => setActiveTab('parity')}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded shadow-sm hover:shadow transition-all flex items-center gap-2 cursor-pointer"
            >
              Start Learning
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setActiveTab('simulator')}
              className="border border-slate-300 text-slate-700 hover:border-blue-600 hover:text-blue-600 font-semibold py-3 px-6 rounded transition-all cursor-pointer"
            >
              View Playground
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 h-[380px] w-full bg-white border border-slate-200 rounded-xl overflow-hidden flex items-center justify-center shadow-sm relative">
          {/* Grid visual background */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:24px_24px] opacity-25"></div>
          
          <div className="relative z-10 w-11/12 h-5/6 bg-slate-50 border border-slate-200 shadow-md rounded-lg flex flex-col p-6 font-sans">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
              <span className="text-sm font-semibold text-slate-500 flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-blue-600" />
                Data Stream Analysis
              </span>
              <span className="font-mono text-xs text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded font-bold">
                VERIFIED
              </span>
            </div>
            
            <div className="flex-grow flex flex-col justify-start gap-2.5 font-mono text-xs md:text-sm text-slate-600">
              {terminalLines.map((line, idx) => {
                let colorClass = "text-slate-600";
                if (line.includes("PASSED")) colorClass = "text-emerald-600 font-semibold";
                if (line.includes("FAILED") || line.includes("BIT FLIP")) colorClass = "text-rose-600 font-bold bg-rose-50 px-1 rounded border border-rose-100";
                if (line.includes("initialize_stream")) colorClass = "text-blue-600";
                
                return (
                  <div key={idx} className={`${colorClass} transition-all duration-300`}>
                    {line}
                  </div>
                );
              })}
              <div className="animate-pulse text-slate-400">&gt; listening...</div>
            </div>
          </div>
        </div>
      </section>

      {/* Detection Protocols Grid */}
      <section className="flex flex-col gap-6 mt-6">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-2xl font-bold text-slate-800">Explore Detection Protocols</h2>
          <p className="text-slate-500 text-sm mt-1">Select an active module below or use the sidebar navigation to deep dive.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 - Parity Check */}
          <div 
            onClick={() => setActiveTab('parity')}
            className="bg-white border border-slate-200 rounded-lg p-6 hover:border-blue-500 hover:shadow-md transition-all group cursor-pointer flex flex-col h-full justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-blue-50 text-blue-600 rounded">
                  <span className="font-sans font-bold text-lg">⊕</span>
                </div>
                <span className="bg-slate-100 text-slate-600 font-mono text-[10px] px-2 py-1 rounded">
                  O(1) Complexity
                </span>
              </div>
              <h3 className="font-semibold text-slate-800 text-lg mb-2">Parity Check</h3>
              <p className="text-slate-500 text-sm leading-relaxed mb-6">
                Simple bit-level checks using modular addition. Perfect for detecting single-bit errors with virtually zero computational overhead.
              </p>
            </div>
            <div className="font-mono text-xs text-slate-500 bg-slate-50 p-3 rounded border border-slate-100 group-hover:bg-blue-50/50 transition-colors">
              b_0 ⊕ b_1 ⊕ ... ⊕ b_7 = P
            </div>
          </div>

          {/* Card 2 - Checksum */}
          <div 
            onClick={() => setActiveTab('checksum')}
            className="bg-white border border-slate-200 rounded-lg p-6 hover:border-blue-500 hover:shadow-md transition-all group cursor-pointer flex flex-col h-full justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-indigo-50 text-indigo-600 rounded">
                  <span className="font-sans font-bold text-lg">Σ</span>
                </div>
                <span className="bg-slate-100 text-slate-600 font-mono text-[10px] px-2 py-1 rounded">
                  O(n) Complexity
                </span>
              </div>
              <h3 className="font-semibold text-slate-800 text-lg mb-2">Checksum</h3>
              <p className="text-slate-500 text-sm leading-relaxed mb-6">
                Summation-based verification of consecutive segments. Relies on 1's complement math to bundle carry bits back into validation.
              </p>
            </div>
            <div className="font-mono text-xs text-slate-500 bg-slate-50 p-3 rounded border border-slate-100 group-hover:bg-blue-50/50 transition-colors">
              Σ(data_words) % 2^k - 1
            </div>
          </div>

          {/* Card 3 - CRC */}
          <div 
            onClick={() => setActiveTab('crc')}
            className="bg-white border border-slate-200 rounded-lg p-6 hover:border-blue-500 hover:shadow-md transition-all group cursor-pointer flex flex-col h-full justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-emerald-50 text-emerald-600 rounded">
                  <span className="font-sans font-bold text-lg">G(x)</span>
                </div>
                <span className="bg-slate-100 text-slate-600 font-mono text-[10px] px-2 py-1 rounded font-medium">
                  Hardware Accel
                </span>
              </div>
              <h3 className="font-semibold text-slate-800 text-lg mb-2">CRC (Polynomial division)</h3>
              <p className="text-slate-500 text-sm leading-relaxed mb-6">
                Advanced polynomial checks that treat blocks of binary numbers as coefficients. Highly effective in detecting burst and sequential errors.
              </p>
            </div>
            <div className="font-mono text-xs text-slate-500 bg-slate-50 p-3 rounded border border-slate-100 group-hover:bg-blue-50/50 transition-colors">
              [D * 2^r] / G(x) = Q(x) + R(x)
            </div>
          </div>
        </div>

        {/* Big CTA for simulator */}
        <div className="bg-slate-800 text-white rounded-xl p-6 md:p-8 flex flex-col md:flex-row gap-6 items-center justify-between mt-4">
          <div className="flex items-center gap-4 text-center md:text-left flex-col md:flex-row">
            <div className="bg-slate-700 p-4 rounded-full text-amber-400">
              <Bug className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-xl font-bold mb-1">Master Lab: Error Injection Simulator</h3>
              <p className="text-slate-300 text-sm max-w-xl">
                The ultimate test. Input a payload and intentionally inject real network interferences (Random noise, Burst errors, or Parity-breakers) to compare how all three protocols react concurrently!
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('simulator')}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-6 rounded transition-colors whitespace-nowrap cursor-pointer"
          >
            Launch Simulator
          </button>
        </div>
      </section>

      {/* The Reality of Noise Banner */}
      <section className="bg-[#eaedff]/40 border border-blue-100 rounded-xl p-6 md:p-8 flex flex-col md:flex-row gap-8 items-center">
        <div className="md:w-1/2 flex flex-col gap-4">
          <h2 className="text-xl font-bold text-slate-900">The Reality of Electronic Noise</h2>
          <p className="text-slate-600 text-sm leading-relaxed">
            In any physical transmission medium—be it coaxial copper cable, fiber optics, or high-frequency radio waves—signals naturally degrade. Electromagnetic interference (EMI), atmospheric noise, and thermal resistance cause bits to randomly toggle between 1s and 0s.
          </p>
          <p className="text-slate-600 text-sm leading-relaxed">
            Without reliable mathematically rigorous validation layers, digital corruption would silently poison database states, causing critical application crashes.
          </p>
          
          <div className="font-mono text-xs bg-[#0F172A] text-slate-300 p-4 rounded mt-2">
            <div><span className="text-blue-400 font-semibold">Sender TX:</span> 101100101010</div>
            <div className="text-rose-400 my-0.5">⚠️ INTERFERENCE DETECTED (EMI Spike)</div>
            <div><span className="text-emerald-400 font-semibold">Receiver RX:</span> 101100<span className="bg-rose-600 text-white font-bold px-1 rounded animate-pulse">0</span>01010</div>
          </div>
        </div>

        <div className="md:w-1/2 h-[260px] w-full bg-white border border-slate-200 rounded-lg p-4 flex flex-col justify-between">
          <div className="text-xs font-semibold font-mono text-slate-500 border-b border-slate-100 pb-2">
            Dynamic Wave Attenuation Plot
          </div>
          <div className="flex-grow flex items-center justify-center relative">
            {/* Ideal Signal (Blue) vs Corrupted Signal (Red) */}
            <svg viewBox="0 0 400 100" width="100%" height="100%" className="overflow-visible">
              {/* Grid Lines */}
              <line x1="0" y1="50" x2="400" y2="50" stroke="#f1f5f9" strokeWidth="1" />
              {/* Ideal Wave */}
              <path
                d="M 0 50 Q 25 10, 50 50 T 100 50 T 150 50 T 200 50 T 250 50 T 300 50 T 350 50 T 400 50"
                fill="none"
                stroke="#3182ce"
                strokeWidth="2.5"
                className="opacity-75"
              />
              {/* Interference Waves */}
              <path
                d="M 0 50 Q 25 15, 50 45 T 100 65 T 150 25 T 200 85 T 250 50 T 300 20 T 350 75 T 400 50"
                fill="none"
                stroke="#e53e3e"
                strokeWidth="1.5"
                strokeDasharray="4,4"
              />
            </svg>
          </div>
          <div className="text-[10px] font-mono font-semibold flex justify-between pt-2 border-t border-slate-100">
            <span className="text-blue-600 flex items-center gap-1">■ Ideal Carrier Wave</span>
            <span className="text-rose-600 flex items-center gap-1">■ Corrupted Phase interference</span>
          </div>
        </div>
      </section>
    </div>
  );
}

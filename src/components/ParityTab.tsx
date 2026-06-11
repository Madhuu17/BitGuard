import React, { useState } from 'react';
import { Shield, Info, AlertTriangle, RefreshCw, Layers, CheckCircle, XCircle } from 'lucide-react';

export default function ParityTab() {
  const [dataPayload, setDataPayload] = useState<number[]>([1, 0, 1, 1, 0, 0, 1, 0]);
  const [isEvenScheme, setIsEvenScheme] = useState<boolean>(true);
  const [transmittedPayload, setTransmittedPayload] = useState<number[]>([1, 0, 1, 1, 0, 0, 1, 0]);
  
  // Calculate parity bit on sender
  const onesCount = dataPayload.filter(b => b === 1).length;
  const calculatedParity = isEvenScheme ? (onesCount % 2 === 0 ? 0 : 1) : (onesCount % 2 === 0 ? 1 : 0);
  
  const [transmittedParity, setTransmittedParity] = useState<number>(calculatedParity);

  // Synchronize or manual reset
  const handleReset = () => {
    setTransmittedPayload([...dataPayload]);
    const cleanOnes = dataPayload.filter(b => b === 1).length;
    const cleanParity = isEvenScheme ? (cleanOnes % 2 === 0 ? 0 : 1) : (cleanOnes % 2 === 0 ? 1 : 0);
    setTransmittedParity(cleanParity);
  };

  // Toggle sender inputs
  const handleToggleInputBit = (index: number) => {
    const next = [...dataPayload];
    next[index] = next[index] === 1 ? 0 : 1;
    setDataPayload(next);
    
    // Automatically reset transmitted payload to keep simulation clean on new input input,
    // or we can intelligently mirror it
    const cleanOnes = next.filter(b => b === 1).length;
    const cleanParity = isEvenScheme ? (cleanOnes % 2 === 0 ? 0 : 1) : (cleanOnes % 2 === 0 ? 1 : 0);
    setTransmittedPayload([...next]);
    setTransmittedParity(cleanParity);
  };

  // Toggle transmitted bits to simulate noise / corruption
  const handleToggleTxBit = (index: number) => {
    const next = [...transmittedPayload];
    next[index] = next[index] === 1 ? 0 : 1;
    setTransmittedPayload(next);
  };

  const handleToggleTxParity = () => {
    setTransmittedParity(prev => (prev === 1 ? 0 : 1));
  };

  // Receiver calculation
  const rxOnesCount = transmittedPayload.filter(b => b === 1).length;
  const expectedRxParity = isEvenScheme ? (rxOnesCount % 2 === 0 ? 0 : 1) : (rxOnesCount % 2 === 0 ? 1 : 0);
  const parityMatches = expectedRxParity === transmittedParity;

  // Let's count actual differences between initial payload + calculared parity VS transmitted versions
  let transmissionErrors = 0;
  for (let i = 0; i < 8; i++) {
    if (dataPayload[i] !== transmittedPayload[i]) transmissionErrors++;
  }
  if (calculatedParity !== transmittedParity) transmissionErrors++;

  // Determine actual state
  let verificationStatus: 'valid' | 'corrupted_detected' | 'false_positive' = 'valid';
  if (transmissionErrors > 0) {
    if (parityMatches) {
      verificationStatus = 'false_positive'; // even-bit errors! Parity thinks it is OK but data changed!
    } else {
      verificationStatus = 'corrupted_detected';
    }
  }

  return (
    <div className="flex flex-col gap-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-2 border-b border-slate-200 pb-4">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Parity Check Module</h1>
        <p className="text-slate-600 text-base max-w-3xl">
          Configure your data frame and select a parity scheme. The system will calculate the parity bit automatically. Simulate channel noise directly by clicking bits in the assembled frame.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Interactive Side (8 Cols) */}
        <div className="lg:col-span-8 flex flex-col gap-8">
          
          {/* Card 1: Configuration */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:border-blue-500 transition-colors duration-300">
            <header className="flex justify-between items-center border-b border-slate-100 pb-3 mb-6">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <span className="p-1 bg-blue-50 text-blue-600 rounded">
                  <Layers className="w-4 h-4" />
                </span>
                Frame Configuration
              </h3>
              <div className="flex items-center gap-1.5 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
                <span className="font-mono text-[10px] font-bold text-emerald-800 uppercase">System Ready</span>
              </div>
            </header>

            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-700">8-Bit Data Payload</span>
                <span className="text-xs text-slate-400 font-mono">Click bits below to toggle initial state</span>
              </div>
              
              {/* Interactive payload boxes */}
              <div className="grid grid-cols-8 gap-2">
                {dataPayload.map((bit, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleToggleInputBit(idx)}
                    className="h-14 flex flex-col items-center justify-center font-mono text-xl font-bold border border-slate-200 rounded bg-slate-50 hover:bg-blue-50 hover:border-blue-400 focus:outline-none transition-all group relative cursor-pointer"
                  >
                    <span>{bit}</span>
                    <span className="text-[9px] font-sans text-slate-400 group-hover:text-blue-500 group-hover:font-semibold">b{idx}</span>
                  </button>
                ))}
              </div>

              {/* Parity Scheme Selector */}
              <div className="flex items-center justify-between mt-4 bg-slate-50 p-4 rounded border border-slate-200">
                <div className="text-sm font-semibold text-slate-800 mr-auto">Parity Scheme</div>
                <div className="flex bg-slate-200 p-0.5 rounded border border-slate-300">
                  <button
                    onClick={() => {
                      setIsEvenScheme(true);
                      handleReset();
                    }}
                    className={`px-4 py-2 rounded text-xs font-bold transition-all cursor-pointer ${
                      isEvenScheme
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Even Parity
                  </button>
                  <button
                    onClick={() => {
                      setIsEvenScheme(false);
                      handleReset();
                    }}
                    className={`px-4 py-2 rounded text-xs font-bold transition-all cursor-pointer ${
                      !isEvenScheme
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Odd Parity
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Card 2: Simulation */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:border-blue-500 transition-colors duration-300 relative overflow-hidden">
            <header className="flex justify-between items-center border-b border-slate-100 pb-3 mb-6">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <Shield className="w-4 h-4 text-blue-600" />
                Transmission Channel Simulation
              </h3>
              <button
                onClick={handleReset}
                className="text-xs text-slate-500 hover:text-blue-600 flex items-center gap-1 bg-slate-100 px-2.5 py-1.5 rounded transition-all cursor-pointer border border-slate-200 hover:bg-slate-50"
              >
                <RefreshCw className="w-3 h-3" />
                Reset Frame
              </button>
            </header>

            <div className="flex flex-col gap-6">
              {/* Assembled frame payload */}
              <div>
                <p className="text-sm font-semibold text-slate-700 mb-3 flex items-center justify-between">
                  <span>Assembled Web Transmission Frame</span>
                  <span className="text-[10px] bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded font-mono text-indigo-700 font-bold uppercase animate-pulse">
                    Click bits below to simulate noise
                  </span>
                </p>

                <div className="flex justify-center items-center gap-2 bg-[#0F172A] p-6 rounded-lg border border-slate-800">
                  {/* Data payload bits */}
                  <div className="flex gap-1">
                    {transmittedPayload.map((bit, idx) => {
                      const isCorrupt = bit !== dataPayload[idx];
                      return (
                        <button
                          key={idx}
                          onClick={() => handleToggleTxBit(idx)}
                          className={`w-10 h-14 flex items-center justify-center font-mono text-lg font-bold border rounded transition-all cursor-pointer ${
                            isCorrupt
                              ? 'bg-rose-950 text-rose-400 border-rose-600 animate-pulse'
                              : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
                          }`}
                        >
                          {bit}
                        </button>
                      );
                    })}
                  </div>

                  {/* Separator */}
                  <div className="h-10 w-px bg-slate-700 mx-2"></div>

                  {/* Parity bit */}
                  <div className="flex flex-col items-center gap-1">
                    <button
                      onClick={handleToggleTxParity}
                      className={`w-12 h-14 flex items-center justify-center font-mono text-lg font-bold border-2 rounded transition-all cursor-pointer shadow-lg ${
                        transmittedParity !== calculatedParity
                          ? 'bg-rose-950 text-rose-400 border-rose-500'
                          : 'bg-blue-900 text-blue-200 border-blue-500'
                      }`}
                    >
                      {transmittedParity}
                    </button>
                    <span className="font-mono text-[9px] font-bold text-blue-400 tracking-wider">P-BIT</span>
                  </div>
                </div>
              </div>

              {/* Console log */}
              <div className="bg-[#0F172A] border border-slate-800 rounded-lg p-5 font-mono text-xs text-slate-300 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-slate-400 border-b border-slate-800 pb-2 mb-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-[8px]">●</span>
                  <span>Receiver Verification Engine Console</span>
                </div>
                <div>&gt; Calculating payload density check...</div>
                <div className="text-emerald-400">
                  &gt; Received 1s Count: {rxOnesCount} ({rxOnesCount % 2 === 0 ? 'Even' : 'Odd'})
                </div>
                <div>
                  &gt; Mode Selected: {isEvenScheme ? 'Even Parity' : 'Odd Parity'} check
                </div>
                <div className="text-indigo-400">
                  &gt; Expected Parity Bit: {expectedRxParity} | Received Parity Bit: {transmittedParity}
                </div>

                <div className="border-t border-slate-800 pt-3 mt-2 flex items-center gap-2 font-bold text-sm">
                  {verificationStatus === 'valid' && (
                    <div className="text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle className="w-4 h-4" />
                      FRAME VERIFIED: PARITY MATCH (OK)
                    </div>
                  )}
                  {verificationStatus === 'corrupted_detected' && (
                    <div className="text-rose-400 flex items-center gap-1.5 bg-rose-950/40 p-2 rounded border border-rose-900/60 w-full">
                      <XCircle className="w-4 h-4" />
                      CORRUPTED: PARITY MISMATCH DETECTED (Error successfully isolated!)
                    </div>
                  )}
                  {verificationStatus === 'false_positive' && (
                    <div className="text-amber-400 flex items-center gap-1.5 bg-amber-950/40 p-2 rounded border border-amber-900/60 w-full animate-pulse">
                      <AlertTriangle className="w-4 h-4" />
                      FALSE POSITIVE: PARITY MATCHES BUT DATA CHANGED (Parity failed to catch even-bit errors!)
                    </div>
                  )}
                </div>
              </div>

            </div>
          </section>

        </div>

        {/* Right Information Sidebar (4 Cols) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <aside className="bg-slate-50 border border-slate-200 rounded-xl p-5 shadow-sm">
            <header className="flex items-center gap-2 mb-4 border-b border-slate-200 pb-2">
              <Info className="w-4 h-4 text-blue-600" />
              <h3 className="text-sm font-bold text-slate-800">Theoretical Context</h3>
            </header>
            <div className="text-slate-600 text-xs space-y-4 leading-relaxed">
              <p>
                A <strong className="text-slate-800">Parity Bit</strong> is a single redundant bit appended to a binary stream to ensure coordinates of 1-bits follow a mathematical modulo parity schema (Either static Even or Odd).
              </p>
              <div className="bg-white p-3 rounded border border-slate-200">
                <p className="font-bold text-blue-600 text-xs mb-1">Even Schema Rule</p>
                <p className="text-slate-500">
                  The parity bit is toggled so the complete frame (payload + parity) count of 1s resolves to an even number.
                </p>
              </div>
              <div className="bg-white p-3 rounded border border-slate-200">
                <p className="font-bold text-slate-700 text-xs mb-1">Odd Schema Rule</p>
                <p className="text-slate-500">
                  The parity bit is toggled so the complete frame count of 1s resolves to an odd number.
                </p>
              </div>
            </div>
          </aside>

          <aside className="bg-rose-50/50 border border-rose-200 rounded-xl p-5 shadow-sm">
            <header className="flex items-center gap-2 mb-4 border-b border-rose-200 pb-2">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              <h3 className="text-sm font-bold text-slate-800">System Limitations</h3>
            </header>
            <div className="text-slate-600 text-xs space-y-3 leading-relaxed">
              <p>
                Though extremely cheap to configure in active silicon routers, simple parities exhibit severe vulnerabilities:
              </p>
              <ul className="list-disc pl-4 space-y-2 text-slate-500">
                <li>
                  <strong className="text-slate-700">Blind to Even-Bit errors:</strong> If exactly 2 or 4 bits are flipped simultaneously, the count stays mathematically clean and parity returns complete success (False Positive).
                </li>
                <li>
                  <strong className="text-slate-700">No self-healing correction:</strong> Parity can isolate if a single error occurred, but cannot compute which exact index broke, requiring expensive packet re-transmission.
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

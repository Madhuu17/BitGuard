import React, { useState, useEffect } from 'react';
import { Layers, CheckCircle, AlertOctagon, RotateCcw, Bolt, HelpCircle } from 'lucide-react';

export default function ChecksumTab() {
  const [segA, setSegA] = useState<string>('10101010');
  const [segB, setSegB] = useState<string>('01010100');

  // For corruption simulation on receiver
  const [rxSegB, setRxSegB] = useState<string>('01010100');
  const [isCorrupted, setIsCorrupted] = useState<boolean>(false);

  // Synchronize rxSegB when user changes segB
  useEffect(() => {
    if (!isCorrupted) {
      setRxSegB(segB);
    }
  }, [segB, isCorrupted]);

  // Input sanitization to guarantee 8-bit binary
  const handleInputChange = (val: string, setter: (v: string) => void) => {
    const clean = val.replace(/[^01]/g, '').slice(0, 8);
    setter(clean);
  };

  // Perform 1's complement sum calculation
  const valA = parseInt(segA || '0', 2);
  const valB = parseInt(segB || '0', 2);
  const rawSum = valA + valB;
  
  // 8-bit overflow (carry) wrapping
  const hasCarry = rawSum > 255;
  const carryBit = hasCarry ? 1 : 0;
  const wrappedSum = hasCarry ? (rawSum & 255) + 1 : rawSum;
  
  // 1's complement isbitwise invert
  const calculatedChecksumVal = (~wrappedSum) & 255;
  const checksumString = calculatedChecksumVal.toString(2).padStart(8, '0');

  // Binary representations for display
  const sumString = (rawSum & 255).toString(2).padStart(8, '0');
  const finalSumBeforeComplementString = wrappedSum.toString(2).padStart(8, '0');

  // Receiver calculation
  // Receiver sums Seg A + RX Seg B + Checksum using 1's complement
  const rxValA = parseInt(segA || '0', 2);
  const rxValB = parseInt(rxSegB || '0', 2);
  const rxChecksumVal = calculatedChecksumVal;

  const totalRxRawSum = rxValA + rxValB + rxChecksumVal;
  // Wrap double carries if needed
  let rxWrapped = totalRxRawSum;
  while (rxWrapped > 255) {
    rxWrapped = (rxWrapped & 255) + (rxWrapped >> 8);
  }
  
  const receiverResultString = rxWrapped.toString(2).padStart(8, '0');
  const isValidReceiver = rxWrapped === 255; // 255 in binary is 11111111 (all 1s)

  // Simulation triggers
  const handleCorrupt = () => {
    // Flip the 4th bit of Segment B
    const bArray = segB.split('');
    const bitToFlipIndex = 3; // 4th index
    if (bArray[bitToFlipIndex]) {
      bArray[bitToFlipIndex] = bArray[bitToFlipIndex] === '1' ? '0' : '1';
    } else {
      bArray[3] = '1';
    }
    setRxSegB(bArray.join(''));
    setIsCorrupted(true);
  };

  const handleReset = () => {
    setRxSegB(segB);
    setIsCorrupted(false);
  };

  return (
    <div className="flex flex-col gap-8 animate-fade-in">
      {/* Header Context */}
      <div className="flex flex-col gap-2 border-b border-slate-200 pb-4">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Checksum Calculation Module</h1>
        <p className="text-slate-600 text-base max-w-3xl">
          Analyze the vertical addition process of two binary segments. Observe how the carry bit wraps around and is added back to form the final checksum via 1's complement arithmetic.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Calculation Engine (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col gap-8">
          
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:border-blue-500 hover:shadow transition-all group">
            <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-3">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Sender Engine</h3>
              <span className="font-mono text-xs bg-slate-100 text-slate-600 py-1 px-2.5 rounded border border-slate-200">
                8-bit Mode
              </span>
            </div>

            {/* Inputs Seg A / Seg B */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-2">
                  Segment A
                </label>
                <input
                  type="text"
                  value={segA}
                  onChange={(e) => handleInputChange(e.target.value, setSegA)}
                  placeholder="e.g. 10101010"
                  className="w-full bg-slate-50 border border-slate-200 rounded p-3 font-mono text-base text-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all placeholder-slate-300"
                />
                <span className="text-[10px] text-slate-400 font-mono mt-1 block">
                  Length: {segA.length}/8 bits
                </span>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-2">
                  Segment B
                </label>
                <input
                  type="text"
                  value={segB}
                  onChange={(e) => handleInputChange(e.target.value, setSegB)}
                  placeholder="e.g. 01010100"
                  className="w-full bg-slate-50 border border-slate-200 rounded p-3 font-mono text-base text-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all placeholder-slate-300"
                />
                <span className="text-[10px] text-slate-400 font-mono mt-1 block">
                  Length: {segB.length}/8 bits
                </span>
              </div>
            </div>

            {/* Calculation visualization terminal */}
            <div className="bg-[#0F172A] rounded-lg p-6 relative overflow-hidden text-slate-100">
              {/* Terminal red yellow green dots */}
              <div className="absolute top-3 right-4 flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-rose-500"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
              </div>

              <h4 className="font-mono text-xs text-slate-500 border-b border-slate-800 pb-2 mb-4 uppercase tracking-wider">
                Addition Pipeline
              </h4>

              <div className="flex flex-col items-end font-mono text-sm space-y-2 pr-6 relative">
                {/* Segment A */}
                <div className="tracking-[0.15em] flex justify-between w-full">
                  <span className="text-slate-500 select-none">Seg A:</span>
                  <span>{segA.padStart(8, '0')}</span>
                </div>
                {/* Segment B */}
                <div className="tracking-[0.15em] flex justify-between w-full border-b border-slate-800 pb-1">
                  <span className="text-slate-500 select-none">+ Seg B:</span>
                  <span>{segB.padStart(8, '0')}</span>
                </div>

                {/* Subtotal with visible carry highlights */}
                <div className="flex items-center justify-between w-full text-blue-300">
                  <span className="text-slate-500 font-sans text-xs flex items-center gap-1">
                    Carry bit wraparound:
                  </span>
                  <div className="flex items-center">
                    <span className="mr-2 text-rose-500 font-bold" title="Carry Bit">
                      {carryBit}
                    </span>
                    <span className="tracking-[0.15em]">{sumString}</span>
                  </div>
                </div>

                {/* Wraparound logic visual row */}
                {hasCarry && (
                  <div className="tracking-[0.15em] flex justify-between w-full text-amber-300 transform scale-95 origin-right">
                    <span className="text-slate-500 font-sans text-xs">Add back carry:</span>
                    <span>+ {carryBit.toString().padStart(8, ' ')}</span>
                  </div>
                )}

                {/* Separator */}
                <div className="w-32 border-b border-slate-700 my-1"></div>

                {/* Sum before complement */}
                <div className="tracking-[0.15em] flex justify-between w-full text-emerald-400 font-semibold">
                  <span className="text-slate-500 font-sans text-xs font-normal">Sum (1's format):</span>
                  <span>{finalSumBeforeComplementString}</span>
                </div>

                {/* Complement calculation */}
                <div className="mt-4 w-full flex justify-between items-center text-indigo-300 border-t border-slate-800 pt-3">
                  <span className="text-xs uppercase tracking-wider text-slate-400">
                    Checksum (Complement):
                  </span>
                  <span className="tracking-[0.15em] font-bold text-base text-yellow-300">
                    {checksumString}
                  </span>
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* Right Column: Receiver Verification (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col gap-8">
          
          <div 
            className={`bg-white border rounded-xl p-6 shadow-sm transition-all duration-300 flex-grow flex flex-col justify-between ${
              isCorrupted ? 'border-rose-300 bg-rose-50/10' : 'border-slate-200 hover:border-blue-500'
            }`}
          >
            <div>
              <header className="flex justify-between items-center mb-6 border-b border-slate-100 pb-3">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Receiver Side</h3>
                
                {isValidReceiver ? (
                  <span className="font-mono text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 py-1 px-2.5 rounded flex items-center gap-1">
                    <CheckCircle className="w-3   h-3 inline" /> Verified
                  </span>
                ) : (
                  <span className="font-mono text-[10px] font-bold bg-rose-100 text-rose-700 border border-rose-200 py-1 px-2.5 rounded flex items-center gap-1">
                    <AlertOctagon className="w-3 h-3 inline" /> Corrupted
                  </span>
                )}
              </header>

              <p className="text-slate-600 text-sm mb-4">
                Summing received segments with the transmitted checksum. The validation must resolve to all 1s (11111111) to be accepted.
              </p>

              {/* Box detail receiver summary */}
              <div className="bg-slate-50 p-4 rounded border border-slate-200 mb-6 font-mono text-xs">
                <div className="flex justify-between text-slate-500 mb-1.5">
                  <span>Seg A:</span> 
                  <span className="text-slate-800 tracking-[0.1em]">{segA.padStart(8, '0')}</span>
                </div>
                <div className="flex justify-between text-slate-500 mb-1.5">
                  <span>Seg B:</span> 
                  <span className={`tracking-[0.1em] font-medium ${isCorrupted ? 'text-rose-600 font-bold' : 'text-slate-800'}`}>
                    {rxSegB.padStart(8, '0')}
                  </span>
                </div>
                <div className="flex justify-between text-blue-600 mb-3 font-semibold">
                  <span>C-Sum:</span> 
                  <span className="tracking-[0.1em]">{checksumString}</span>
                </div>
                <div className="border-b border-slate-200 w-full mb-3"></div>
                
                <div className="flex justify-between text-slate-950 font-bold text-sm">
                  <span>Result Sum:</span>
                  <span className={`tracking-[0.1em] ${isValidReceiver ? 'text-emerald-600' : 'text-rose-500'}`}>
                    {receiverResultString}
                  </span>
                </div>

                <div className={`mt-2 text-right text-[10px] font-bold uppercase tracking-wider ${isValidReceiver ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {isValidReceiver ? 'All 1s = Frame Valid' : 'Incomplete bits = DISCARD'}
                </div>
              </div>
            </div>

            {/* Interaction simulation controls */}
            <div className="pt-4 border-t border-slate-100">
              <h4 className="text-xs font-bold text-slate-700 mb-3 uppercase tracking-wider">
                Simulate Channel Noise
              </h4>
              <div className="flex gap-3">
                <button
                  onClick={handleCorrupt}
                  disabled={isCorrupted}
                  className={`flex-1 flex items-center justify-center gap-1.5 border py-2.5 px-4 rounded text-xs font-bold transition-all ${
                    isCorrupted 
                      ? 'border-slate-200 text-slate-400 bg-slate-50 cursor-not-allowed'
                      : 'border-rose-200 bg-white hover:bg-rose-50 text-rose-600 cursor-pointer shadow-sm'
                  }`}
                >
                  <Bolt className="w-4 h-4" />
                  Corrupt Data
                </button>
                <button
                  onClick={handleReset}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 px-4 rounded text-xs font-bold transition-all flex items-center gap-1 bg-slate-100 cursor-pointer shadow-sm hover:shadow"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Path
                </button>
              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}

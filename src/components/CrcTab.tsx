import React, { useState } from 'react';
import { Play, HelpCircle, CheckCircle, Info, BookOpen, AlertTriangle } from 'lucide-react';

export default function CrcTab() {
  const [dataString, setDataString] = useState<string>('1011001');
  const [generator, setGenerator] = useState<string>('1011');
  const [customGenerator, setCustomGenerator] = useState<string>('');
  const [activeGeneratorType, setActiveGeneratorType] = useState<string>('1011');

  // Multi-step calculation
  const handleDataChange = (val: string) => {
    const clean = val.replace(/[^01]/g, '').slice(0, 16);
    setDataString(clean);
  };

  const handleGeneratorSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setActiveGeneratorType(value);
    if (value !== 'custom') {
      setGenerator(value);
    } else {
      setGenerator(customGenerator || '101');
    }
  };

  const handleCustomGeneratorChange = (val: string) => {
    const clean = val.replace(/[^01]/g, '').slice(0, 9);
    setCustomGenerator(clean);
    setGenerator(clean);
  };

  // CRC mathematical Modulo-2 division calculation
  // Let M = Data String
  // Let G = Generator Polynomial
  // Let r = degree of G = G.length - 1
  const runCrcCalculation = (data: string, gen: string) => {
    if (!data || !gen || gen.length < 2) {
      return {
        paddedData: '',
        fcs: '0',
        finalPayload: '',
        stepsText: 'Invalid data or generator polynomial.',
        receiverVerificationRemainder: 'N/A'
      };
    }

    const r = gen.length - 1;
    const padded = data + '0'.repeat(r);
    
    // Perform Modulo-2 long division
    let temp = padded.split('');
    const genBits = gen.split('').map(Number);
    const steps: string[] = [];

    steps.push(`Padded Dividend (M appended with ${r} zeros): ${padded}`);
    steps.push(`Divisor (Generator G): ${gen}\n`);
    steps.push(`Long Division Steps (XOR Arithmetic):`);

    for (let i = 0; i <= temp.length - gen.length; i++) {
      if (temp[i] === '1') {
        const curWindowPreXor = temp.slice(i, i + gen.length).join('');
        steps.push(`  Step ${i + 1}: Window = ${curWindowPreXor}`);
        steps.push(`          XOR with  ${gen}`);
        
        // XOR bitwise
        for (let j = 0; j < gen.length; j++) {
          temp[i + j] = (Number(temp[i + j]) ^ genBits[j]).toString();
        }
        
        const curWindowPostXor = temp.slice(i, i + gen.length).join('');
        steps.push(`          Yields    ${curWindowPostXor}`);
      } else {
        // If leading bit is 0, we can mention skipping
        // steps.push(`  Step ${i+1}: Leading bit 0, skip XOR`);
      }
    }

    // Remainder is the last r bits
    const remainderArray = temp.slice(temp.length - r);
    const fcs = remainderArray.join('');

    // Combined payload T
    const finalPayload = data + fcs;

    // Verify receiver division
    let rxTemp = finalPayload.split('');
    for (let i = 0; i <= rxTemp.length - gen.length; i++) {
      if (rxTemp[i] === '1') {
        for (let j = 0; j < gen.length; j++) {
          rxTemp[i + j] = (Number(rxTemp[i + j]) ^ genBits[j]).toString();
        }
      }
    }
    const rxRemainderString = rxTemp.slice(rxTemp.length - r).join('');
    const rxRemainderDecimal = parseInt(rxRemainderString || '0', 2);
    const isValidRx = rxRemainderDecimal === 0;

    return {
      paddedData: padded,
      fcs: fcs || '0'.repeat(r),
      finalPayload,
      stepsText: steps.join('\n'),
      receiverVerificationRemainder: rxRemainderString || '0'.repeat(r),
      isValidRx
    };
  };

  const results = runCrcCalculation(dataString, generator);

  return (
    <div className="flex flex-col gap-8 animate-fade-in">
      {/* Header Topic */}
      <div className="flex flex-col gap-2 border-b border-slate-200 pb-4">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Cyclic Redundancy Check (CRC)
        </h1>
        <p className="text-slate-600 text-base max-w-3xl">
          Analyze binary data integrity using advanced polynomial division. Input your bits and select a generator to calculate the redundant Frame Check Sequence (FCS) live.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column Controls (4 Cols) */}
        <div className="lg:col-span-4 flex flex-col gap-8">
          
          {/* Input control block */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:border-blue-500 transition-colors">
            <h3 className="text-lg font-bold border-b border-slate-100 pb-2 mb-4 text-slate-950 flex items-center gap-2">
              <span className="p-1.5 bg-blue-50 text-blue-600 rounded text-xs font-mono font-bold">M</span>
              Configuration
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Binary Data String (M)
                </label>
                <input
                  type="text"
                  value={dataString}
                  onChange={(e) => handleDataChange(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded p-3 font-mono text-base text-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
                  placeholder="e.g. 1011001"
                />
                <span className="text-[10px] text-slate-400 font-mono mt-1 block">
                  Padded word scale: {dataString.length} bits
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Generator Polynomial (G)
                </label>
                <select
                  value={activeGeneratorType}
                  onChange={handleGeneratorSelectChange}
                  className="w-full bg-slate-50 border border-slate-200 rounded p-3 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                >
                  <option value="1011">CRC-3 (1011) - x³ + x + 1</option>
                  <option value="11001">CRC-4 (11001) - x⁴ + x³ + 1</option>
                  <option value="100000111">CRC-8 (100000111) - x⁸ + x² + x + 1</option>
                  <option value="custom">Custom Generator...</option>
                </select>
              </div>

              {activeGeneratorType === 'custom' && (
                <div className="animate-fade-in">
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                    Custom Generator Bitstring
                  </label>
                  <input
                    type="text"
                    value={customGenerator}
                    onChange={(e) => handleCustomGeneratorChange(e.target.value)}
                    className="w-full bg-[#f8fafc] border border-blue-200 rounded p-3 font-mono text-sm text-slate-800 focus:border-blue-500 outline-none"
                    placeholder="e.g. 101"
                  />
                  <span className="text-[10px] text-blue-500 font-mono mt-1 block">
                    Degree r = {generator.length - 1 || 0} bits redundance.
                  </span>
                </div>
              )}
            </div>
          </section>

          {/* Combined transmission frame output visual */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:border-blue-500 transition-colors">
            <h3 className="text-lg font-bold border-b border-slate-100 pb-2 mb-4 text-slate-950">
              Transmission Frame
            </h3>
            <div className="bg-[#0F172A] p-4 rounded-lg border border-slate-800 overflow-x-auto text-slate-100">
              <div className="flex items-center gap-1.5 whitespace-nowrap mb-1">
                <span className="text-[10px] font-bold font-mono text-[#b1c2ff] bg-blue-900/40 px-2 py-0.5 rounded border border-blue-800">
                  DATA
                </span>
                <span className="font-mono text-sm tracking-[0.2em]">{dataString}</span>
                <span className="mx-1 text-slate-700">|</span>
                <span className="text-[10px] font-bold font-mono text-emerald-300 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800">
                  FCS
                </span>
                <span className="font-mono text-sm tracking-[0.2em] text-emerald-400 font-bold">
                  {results.fcs}
                </span>
              </div>
              <div className="mt-4 border-t border-slate-800 pt-2 text-[11px] font-mono text-slate-400">
                Final Sent Payload (T) = {results.finalPayload}
              </div>
              <div className="text-[10px] font-mono text-slate-500 mt-1">
                (Dividend = data + {generator.length - 1} zeros)
              </div>
            </div>
          </section>

        </div>

        {/* Right Column Solver steps & visual (8 Cols) */}
        <div className="lg:col-span-8 flex flex-col gap-8">
          
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:border-blue-500 transition-colors flex-grow flex flex-col justify-between">
            <div>
              <header className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
                <h3 className="text-lg font-bold text-slate-950">
                  Binary Modulo-2 division visualization
                </h3>
                <span className="font-mono text-[10px] bg-slate-100 text-slate-600 px-2.5 py-1 rounded border border-slate-200">
                  G = {generator}
                </span>
              </header>

              {/* Steps display in terminal format */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 font-mono text-xs text-slate-800 leading-relaxed overflow-x-auto max-h-[380px] custom-scrollbar">
                <pre>{results.stepsText}</pre>
                
                <div className="mt-4 pt-3 border-t border-slate-200 flex justify-between items-center text-emerald-700 font-bold">
                  <span>Remainder FCS:</span>
                  <span className="text-base font-extrabold tracking-widest">{results.fcs}</span>
                </div>
              </div>
            </div>

            {/* Split row at bottom for Receiver and educational rules */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 pt-6 border-t border-slate-100">
              
              {/* Receiver Verification Box */}
              <div className="bg-slate-50/50 border border-slate-200 rounded-lg p-4 flex flex-col justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    Receiver Verification
                  </h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed mb-3">
                    Receiver executes the same XOR division with incoming frame <b>T</b>. Remainder must register absolute zero.
                  </p>
                </div>
                
                <div className="bg-[#0F172A] p-3 rounded text-slate-200 font-mono text-xs">
                  <div>T = {results.finalPayload}</div>
                  <div>G = {generator}</div>
                  <div className="border-b border-slate-800 my-1"></div>
                  <div className="text-emerald-400 font-bold">
                    Remainder = {results.receiverVerificationRemainder} (Valid)
                  </div>
                </div>
              </div>

              {/* XOR Educational Detail */}
              <div className="bg-slate-50/50 border border-slate-200 rounded-lg p-4 flex flex-col justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <BookOpen className="w-4 h-4 text-blue-600" />
                    Modulo-2 Logic Block
                  </h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed mb-3">
                    In CRC Modulo-2 math, addition and subtraction are equivalent to Exclusive-OR (XOR) operations. No carry bits occur!
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-center text-[10px] font-mono leading-none">
                  <div className="bg-white border border-slate-200 py-1.5 rounded">0 ⊕ 0 = 0</div>
                  <div className="bg-white border border-slate-200 py-1.5 rounded">0 ⊕ 1 = 1</div>
                  <div className="bg-white border border-slate-200 py-1.5 rounded">1 ⊕ 0 = 1</div>
                  <div className="bg-white border border-slate-200 py-1.5 rounded font-bold">1 ⊕ 1 = 0</div>
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
}

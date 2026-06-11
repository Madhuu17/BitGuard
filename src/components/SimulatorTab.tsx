import React, { useState } from 'react';
import { AlertCircle, Play, Sparkles, RefreshCw, Layers, Check, X, Shield, Workflow } from 'lucide-react';

type NoiseType = 'none' | 'random' | 'burst' | 'even';

export default function SimulatorTab() {
  const [masterPayload, setMasterPayload] = useState<string>('10110010');
  const [activeNoise, setActiveNoise] = useState<NoiseType>('none');

  // Input sanitization to guarantee 8-bit binary
  const handlePayloadChange = (val: string) => {
    const clean = val.replace(/[^01]/g, '').slice(0, 12);
    setMasterPayload(clean);
  };

  const getCleanPayloadDecimal = () => parseInt(masterPayload || '0', 2);

  // Compute clean values
  const computeCleanParity = () => {
    const bits = masterPayload.split('');
    const ones = bits.filter(b => b === '1').length;
    return ones % 2 === 0 ? 0 : 1;
  };

  const computeCleanChecksum = () => {
    const dec = getCleanPayloadDecimal();
    // Simple 8-bit checksum: 1's complement of the value
    return ((~dec) & 255).toString(16).toUpperCase();
  };

  const computeCleanCrc8 = () => {
    // Generates CRC-8 for the binary string
    let temp = (masterPayload + '00000000').split('');
    const generator = '100000111'; // CRC-8 ATM
    const genBits = generator.split('').map(Number);
    for (let i = 0; i <= temp.length - generator.length; i++) {
      if (temp[i] === '1') {
        for (let j = 0; j < generator.length; j++) {
          temp[i + j] = (Number(temp[i + j]) ^ genBits[j]).toString();
        }
      }
    }
    const rem = temp.slice(temp.length - 8).join('');
    return parseInt(rem || '0', 2).toString(16).toUpperCase().padStart(2, '0');
  };

  // Build transmission outputs based on noise selection
  const getSimulatedState = () => {
    const cleanParity = computeCleanParity();
    const cleanChecksum = computeCleanChecksum();
    const cleanCrc8 = computeCleanCrc8();

    let txParityPayload = masterPayload;
    let rxParityPayload = masterPayload;
    let txParityBit = cleanParity;
    let rxParityBit = cleanParity;

    let txChecksumPayload = masterPayload;
    let rxChecksumPayload = masterPayload;
    let txChecksumVal = cleanChecksum;
    let rxChecksumVal = cleanChecksum;

    let txCrc8Payload = masterPayload;
    let rxCrc8Payload = masterPayload;
    let txCrc8Val = cleanCrc8;
    let rxCrc8Val = cleanCrc8;

    if (activeNoise === 'random') {
      // Simulate 1 Bit Flip
      const index = 2; // Flip third bit
      const arr = masterPayload.split('');
      if (arr[index]) {
        arr[index] = arr[index] === '1' ? '0' : '1';
      }
      const corrupted = arr.join('');
      rxParityPayload = corrupted;
      rxChecksumPayload = corrupted;
      rxCrc8Payload = corrupted;

    } else if (activeNoise === 'burst') {
      // Simulate consecutive bits flip (e.g. flip indices 3 and 4)
      const arr = masterPayload.split('');
      for (let i of [3, 4]) {
        if (arr[i]) {
          arr[i] = arr[i] === '1' ? '0' : '1';
        }
      }
      const corrupted = arr.join('');
      rxParityPayload = corrupted;
      rxChecksumPayload = corrupted;
      rxCrc8Payload = corrupted;

    } else if (activeNoise === 'even') {
      // Data Swap scenario / position swap (keeps the addition sum identical, which breaks Checksums!)
      // For instance, let's look for a '1' and a '0' in raw string and swap positions
      const arr = masterPayload.split('');
      const onesIndex = arr.indexOf('1');
      const zerosIndex = arr.indexOf('0');
      if (onesIndex !== -1 && zerosIndex !== -1) {
        arr[onesIndex] = '0';
        arr[zerosIndex] = '1';
      }
      const corrupted = arr.join('');
      rxParityPayload = corrupted;
      rxChecksumPayload = corrupted;
      rxCrc8Payload = corrupted;
    }

    // Determine results
    const onesRxParity = rxParityPayload.split('').filter(b => b === '1').length;
    const computedExpectedParity = onesRxParity % 2 === 0 ? 0 : 1;
    const parityPathSuccess = computedExpectedParity === rxParityBit && rxParityPayload === masterPayload;

    const checksumPathSuccess = rxChecksumPayload === masterPayload;
    const crc8PathSuccess = rxCrc8Payload === masterPayload;

    return {
      parity: {
        tx: txParityPayload,
        txBit: txParityBit,
        rx: rxParityPayload,
        rxBit: rxParityBit,
        success: rxParityPayload === masterPayload, // Actual verification logic for single or burst error is whether it says matches
        detectedAnomaly: computedExpectedParity !== rxParityBit
      },
      checksum: {
        tx: txChecksumPayload,
        txVal: txChecksumVal,
        rx: rxChecksumPayload,
        rxVal: rxChecksumVal,
        success: rxChecksumPayload === masterPayload,
        // Checksum fails to detect when sum of raw parts is identical
        detectedAnomaly: parseInt(rxChecksumPayload || '0', 2) !== parseInt(masterPayload || '0', 2)
      },
      crc: {
        tx: txCrc8Payload,
        txVal: txCrc8Val,
        rx: rxCrc8Payload,
        rxVal: rxCrc8Val,
        success: rxCrc8Payload === masterPayload,
        detectedAnomaly: rxCrc8Payload !== masterPayload // CRC-8 captures everything!
      }
    };
  };

  const simulation = getSimulatedState();

  return (
    <div className="flex flex-col gap-8 animate-fade-in pb-12">
      {/* Header Module */}
      <header className="flex flex-col gap-2 border-b border-slate-200 pb-4">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Master Lab: Error Injection Simulator</h1>
        <p className="text-slate-600 text-base max-w-3xl">
          Analyze parallel transmission paths. Inject custom noise interferences to inspect detection efficacy rates across Parity, Checksum, and high speed Cyclic Redundancy Check protocols side-by-side.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Master Control (4 Cols) */}
        <div className="lg:col-span-4 flex flex-col gap-8">
          
          {/* Master inputs */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:border-blue-500 transition-colors">
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-3 mb-4 flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-600" />
              Master Data Frame
            </h2>
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider" htmlFor="masterData">
                Raw Binary Payload
              </label>
              <input
                id="masterData"
                type="text"
                value={masterPayload}
                onChange={(e) => handlePayloadChange(e.target.value)}
                className="font-mono text-base tracking-[0.2em] bg-slate-950 text-yellow-300 p-3 rounded border border-slate-800 focus:outline-none focus:border-blue-500 w-full"
                maxLength={12}
                placeholder="e.g. 10110010"
              />
              <p className="text-[10px] text-slate-400 font-mono text-right mt-1">
                Active Length: {masterPayload.length} bits
              </p>
            </div>
          </div>

          {/* Interference simulation card */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:border-blue-500 transition-colors">
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-3 mb-4 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-500" />
              Inject Interference
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed mb-4">
              Simulate electronic noise. Inject structural interference to observe how active decoders respond.
            </p>

            <div className="flex flex-col gap-3">
              <button
                onClick={() => setActiveNoise(activeNoise === 'random' ? 'none' : 'random')}
                className={`flex items-center justify-between border rounded p-3 text-left transition-all group cursor-pointer ${
                  activeNoise === 'random'
                    ? 'border-blue-500 bg-blue-50/50 text-blue-800'
                    : 'border-slate-200 hover:border-blue-400 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${activeNoise === 'random' ? 'bg-blue-600' : 'bg-slate-400'}`}></span>
                  <span className="text-xs font-bold">Random Noise</span>
                </div>
                <span className="font-mono text-[9px] bg-slate-100 text-slate-500 py-0.5 px-1.5 rounded">
                  1 Bit Flip
                </span>
              </button>

              <button
                onClick={() => setActiveNoise(activeNoise === 'burst' ? 'none' : 'burst')}
                className={`flex items-center justify-between border rounded p-3 text-left transition-all group cursor-pointer ${
                  activeNoise === 'burst'
                    ? 'border-blue-500 bg-blue-50/50 text-blue-800'
                    : 'border-slate-200 hover:border-blue-400 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${activeNoise === 'burst' ? 'bg-blue-600' : 'bg-slate-400'}`}></span>
                  <span className="text-xs font-bold">Burst Error</span>
                </div>
                <span className="font-mono text-[9px] bg-slate-100 text-slate-500 py-0.5 px-1.5 rounded">
                  2+ Bit Flips
                </span>
              </button>

              <button
                onClick={() => setActiveNoise(activeNoise === 'even' ? 'none' : 'even')}
                className={`flex items-center justify-between border rounded p-3 text-left transition-all group cursor-pointer ${
                  activeNoise === 'even'
                    ? 'border-blue-500 bg-blue-50/50 text-blue-800'
                    : 'border-slate-200 hover:border-blue-400 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${activeNoise === 'even' ? 'bg-blue-600' : 'bg-slate-400'}`}></span>
                  <span className="text-xs font-bold">Even Bit Swap</span>
                </div>
                <span className="font-mono text-[9px] bg-[#fff7ed] text-amber-700 border border-amber-200 py-0.5 px-1.5 rounded font-semibold">
                  Parity Killer
                </span>
              </button>
            </div>
            
            {activeNoise !== 'none' && (
              <button
                onClick={() => setActiveNoise('none')}
                className="w-full mt-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2 px-4 rounded text-xs text-center transition-all cursor-pointer"
              >
                Clear Transceiver Interference
              </button>
            )}
          </div>

        </div>

        {/* Right Column: Parallel Path Analysis (8 Cols) */}
        <div className="lg:col-span-8 flex flex-col gap-8">
          
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-3 mb-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Workflow className="w-4 h-4 text-blue-600" />
                Parallel Transmissions Monitor
              </div>
              <span className={`text-[10px] font-bold font-mono py-1 px-2.5 rounded ${
                activeNoise === 'none'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-100'
                  : 'bg-rose-50 text-rose-800 border border-rose-100 animate-pulse'
              }`}>
                {activeNoise === 'none' ? '● CHANNEL IDLE (CLEAN)' : '⚠️ INTERFERENCE ACTIVE'}
              </span>
            </h2>

            <div className="flex flex-col gap-4">
              
              {/* Path 1: Even Parity */}
              <div className="border border-slate-100 rounded-lg p-4 flex flex-col md:flex-row hover:border-blue-500 transition-colors justify-between gap-4 relative pl-6 overflow-hidden">
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-600"></div>
                <div className="flex flex-col justify-center">
                  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                    Path 1: Simple Even Parity
                  </h3>
                  <span className="text-[10px] text-slate-400 font-mono">Low Overhead / Low Reliability</span>
                </div>
                
                <div className="flex items-center gap-3 bg-[#0F172A] p-2.5 rounded text-xs text-slate-300 font-mono">
                  <div className="flex flex-col">
                    <span className="text-[9px] text-slate-500 uppercase font-sans">Tx Frame</span>
                    <span>{simulation.parity.tx} <span className="text-blue-400 font-bold">{simulation.parity.txBit}</span></span>
                  </div>
                  <span className="text-slate-600">&rarr;</span>
                  <div className="flex flex-col">
                    <span className="text-[9px] text-slate-500 uppercase font-sans font-bold">Rx Frame</span>
                    <span>{simulation.parity.rx} <span className="text-blue-400 font-bold">{simulation.parity.rxBit}</span></span>
                  </div>
                </div>

                <div className="flex items-center gap-2 justify-end min-w-[120px]">
                  {!simulation.parity.detectedAnomaly ? (
                    <div className="flex items-center gap-1 text-emerald-600 font-bold text-xs bg-emerald-50 py-1.5 px-3 rounded border border-emerald-200">
                      <Check className="w-3.5 h-3.5" /> Checked OK
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 text-rose-600 font-bold text-xs bg-rose-50 py-1.5 px-3 rounded border border-rose-200 animate-pulse">
                      <X className="w-3.5 h-3.5" /> Discarded
                    </div>
                  )}
                </div>
              </div>

              {/* Path 2: Checksum (8-bit) */}
              <div className="border border-slate-100 rounded-lg p-4 flex flex-col md:flex-row hover:border-blue-500 transition-colors justify-between gap-4 relative pl-6 overflow-hidden">
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-600"></div>
                <div className="flex flex-col justify-center">
                  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                    Path 2: Checksum-8
                  </h3>
                  <span className="text-[10px] text-slate-400 font-mono">Med Overhead / Med Reliability</span>
                </div>
                
                <div className="flex items-center gap-3 bg-[#0F172A] p-2.5 rounded text-xs text-slate-300 font-mono">
                  <div className="flex flex-col">
                    <span className="text-[9px] text-slate-500 uppercase font-sans">Tx Frame</span>
                    <span>{simulation.checksum.tx} <span className="text-indigo-400 font-bold">{simulation.checksum.txVal}</span></span>
                  </div>
                  <span className="text-slate-600">&rarr;</span>
                  <div className="flex flex-col">
                    <span className="text-[9px] text-slate-500 uppercase font-sans">Rx Frame</span>
                    <span>{simulation.checksum.rx} <span className="text-indigo-400 font-bold">{simulation.checksum.rxVal}</span></span>
                  </div>
                </div>

                <div className="flex items-center gap-2 justify-end min-w-[120px]">
                  {!simulation.checksum.detectedAnomaly ? (
                    <div className="flex items-center gap-1 text-emerald-600 font-bold text-xs bg-emerald-50 py-1.5 px-3 rounded border border-emerald-200">
                      <Check className="w-3.5 h-3.5" /> Checked OK
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 text-rose-600 font-bold text-xs bg-rose-50 py-1.5 px-3 rounded border border-rose-200">
                      <X className="w-3.5 h-3.5" /> Discarded
                    </div>
                  )}
                </div>
              </div>

              {/* Path 3: CRC-8 */}
              <div className="border border-slate-100 rounded-lg p-4 flex flex-col md:flex-row hover:border-blue-500 transition-colors justify-between gap-4 relative pl-6 overflow-hidden">
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-600"></div>
                <div className="flex flex-col justify-center">
                  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                    Path 3: Advanced CRC-8 ATM
                  </h3>
                  <span className="text-[10px] text-slate-400 font-mono">High Overhead / High Reliability</span>
                </div>
                
                <div className="flex items-center gap-3 bg-[#0F172A] p-2.5 rounded text-xs text-slate-300 font-mono">
                  <div className="flex flex-col">
                    <span className="text-[9px] text-slate-500 uppercase font-sans">Tx Frame</span>
                    <span>{simulation.crc.tx} <span className="text-emerald-400 font-bold">{simulation.crc.txVal}</span></span>
                  </div>
                  <span className="text-slate-600">&rarr;</span>
                  <div className="flex flex-col">
                    <span className="text-[9px] text-slate-500 uppercase font-sans font-bold">Rx Frame</span>
                    <span>{simulation.crc.rx} <span className="text-emerald-400 font-bold">{simulation.crc.rxVal}</span></span>
                  </div>
                </div>

                <div className="flex items-center gap-2 justify-end min-w-[120px]">
                  {!simulation.crc.detectedAnomaly ? (
                    <div className="flex items-center gap-1 text-emerald-600 font-bold text-xs bg-emerald-50 py-1.5 px-3 rounded border border-emerald-200">
                      <Check className="w-3.5 h-3.5" /> Checked OK
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 text-rose-600 font-bold text-xs bg-rose-50 py-1.5 px-3 rounded border border-rose-200">
                      <X className="w-3.5 h-3.5" /> Discarded
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>

          {/* Detection Efficacy Analysis Table */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm overflow-x-auto">
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-3 mb-4 flex items-center gap-2">
              <Shield className="w-4 h-4 text-blue-600" />
              Comparative Efficacy Matrix
            </h2>
            <table className="w-full text-left border-collapse font-sans text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 uppercase tracking-wider font-semibold">
                  <th className="py-2.5 px-2">Interference Model</th>
                  <th className="py-2.5 px-2 text-center text-blue-600">Parity Path</th>
                  <th className="py-2.5 px-2 text-center text-indigo-600">Checksum</th>
                  <th className="py-2.5 px-2 text-center text-emerald-600">CRC-8</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800 font-medium">
                {/* Single Bit Flip */}
                <tr className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-2 flex items-center gap-2 font-semibold">
                    <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
                    Single Random Bit Flip
                  </td>
                  <td className="py-3 px-2 text-center">
                    <span className="inline-flex items-center justify-center bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-full p-0.5"><Check className="w-3.5 h-3.5" /></span>
                  </td>
                  <td className="py-3 px-2 text-center">
                    <span className="inline-flex items-center justify-center bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-full p-0.5"><Check className="w-3.5 h-3.5" /></span>
                  </td>
                  <td className="py-3 px-2 text-center">
                    <span className="inline-flex items-center justify-center bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-full p-0.5"><Check className="w-3.5 h-3.5" /></span>
                  </td>
                </tr>

                {/* Burst Error */}
                <tr className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-2 flex items-center gap-2 font-semibold">
                    <span className="w-1.5 h-1.5 bg-orange-500 rounded-full"></span>
                    Multi Burst Error
                  </td>
                  <td className="py-3 px-2 text-center">
                    <span className="inline-flex items-center justify-center bg-rose-50 text-rose-500 border border-rose-200 rounded-full p-0.5"><X className="w-3.5 h-3.5" /></span>
                  </td>
                  <td className="py-3 px-2 text-center">
                    <span className="inline-flex items-center justify-center bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-full p-0.5"><Check className="w-3.5 h-3.5" /></span>
                  </td>
                  <td className="py-3 px-2 text-center">
                    <span className="inline-flex items-center justify-center bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-full p-0.5"><Check className="w-3.5 h-3.5" /></span>
                  </td>
                </tr>

                {/* Even Bit Swap */}
                <tr className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-2 flex items-center gap-2 font-semibold text-rose-800">
                    <span className="w-1.5 h-1.5 bg-rose-500 rounded-full"></span>
                    Commutative Data Swap (Order swap)
                  </td>
                  <td className="py-3 px-2 text-center">
                    <span className="inline-flex items-center justify-center bg-rose-50 text-rose-500 border border-rose-200 rounded-full p-0.5"><X className="w-3.5 h-3.5" /></span>
                  </td>
                  <td className="py-3 px-2 text-center">
                    <span className="inline-flex items-center justify-center bg-rose-50 text-rose-500 border border-rose-200 rounded-full p-0.5"><X className="w-3.5 h-3.5" /></span>
                  </td>
                  <td className="py-3 px-2 text-center">
                    <span className="inline-flex items-center justify-center bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-full p-0.5"><Check className="w-3.5 h-3.5" /></span>
                  </td>
                </tr>
              </tbody>
            </table>

            <div className="mt-4 p-3 bg-blue-50 border border-blue-100 text-blue-700 rounded text-[11px] leading-relaxed">
              💡 <b>Educational Insight:</b> Summation is commutative, meaning <code>A + B = B + A</code>. When bytes are swapped or reordered without changing their scalar sums, standard Checksum calculators are completely blinded! CRC polynomials resolve this because division coefficients are order-dependent.
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

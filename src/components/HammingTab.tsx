import React, { useState } from 'react';
import { Zap, Info, RefreshCw, AlertTriangle, CheckCircle, XCircle, Wrench, ArrowRight } from 'lucide-react';

// ─── Hamming (7,4) Core Logic ─────────────────────────────────────────────────

/**
 * Encode 4 data bits into a 7-bit Hamming codeword.
 * Layout: [p1, p2, d1, p3, d2, d3, d4]  (1-indexed positions)
 */
function hammingEncode(data: number[]): number[] {
  const [d1, d2, d3, d4] = data;
  // Parity bits (even parity)
  const p1 = d1 ^ d2 ^ d4;       // covers positions 1,3,5,7
  const p2 = d1 ^ d3 ^ d4;       // covers positions 2,3,6,7
  const p3 = d2 ^ d3 ^ d4;       // covers positions 4,5,6,7
  // Codeword positions 1–7
  return [p1, p2, d1, p3, d2, d3, d4];
}

/**
 * Check the received 7-bit codeword and return:
 *  - syndrome (0 = no error, 1–7 = bit position with error)
 *  - corrected codeword
 *  - extracted data bits
 */
function hammingDecode(cw: number[]): { syndrome: number; corrected: number[]; data: number[] } {
  const [r1, r2, r3, r4, r5, r6, r7] = cw;
  const s1 = r1 ^ r3 ^ r5 ^ r7;  // parity check 1
  const s2 = r2 ^ r3 ^ r6 ^ r7;  // parity check 2
  const s3 = r4 ^ r5 ^ r6 ^ r7;  // parity check 3
  const syndrome = s1 + s2 * 2 + s3 * 4;  // binary to decimal

  const corrected = [...cw];
  if (syndrome !== 0) {
    corrected[syndrome - 1] = corrected[syndrome - 1] === 0 ? 1 : 0;
  }

  const data = [corrected[2], corrected[4], corrected[5], corrected[6]];
  return { syndrome, corrected, data };
}

// ─── Main Component ──────────────────────────────────────────────────────────

const DEFAULT_DATA: number[] = [1, 0, 1, 1];

export default function HammingTab() {
  const [dataBits, setDataBits] = useState<number[]>([...DEFAULT_DATA]);
  const [step, setStep] = useState<'configure' | 'transmit' | 'decoded'>('configure');
  const [transmitted, setTransmitted] = useState<number[]>([]);
  const [correctedOnce, setCorrectedOnce] = useState(false);

  const codeword = hammingEncode(dataBits);

  // Toggle an input data bit
  const toggleDataBit = (idx: number) => {
    const next = [...dataBits];
    next[idx] = next[idx] === 0 ? 1 : 0;
    setDataBits(next);
    setStep('configure');
    setCorrectedOnce(false);
  };

  // Send: move to transmit stage
  const handleEncode = () => {
    setTransmitted([...codeword]);
    setStep('transmit');
    setCorrectedOnce(false);
  };

  // Toggle a transmitted bit (simulate noise)
  const toggleTransmittedBit = (idx: number) => {
    const next = [...transmitted];
    next[idx] = next[idx] === 0 ? 1 : 0;
    setTransmitted(next);
    setStep('transmit');
    setCorrectedOnce(false);
  };

  // Decode
  const handleDecode = () => {
    setStep('decoded');
    setCorrectedOnce(true);
  };

  const handleReset = () => {
    setDataBits([...DEFAULT_DATA]);
    setTransmitted([]);
    setStep('configure');
    setCorrectedOnce(false);
  };

  const { syndrome, corrected, data: recoveredData } = step === 'decoded'
    ? hammingDecode(transmitted)
    : { syndrome: 0, corrected: [], data: [] };

  const transmitErrors = transmitted.filter((b, i) => b !== codeword[i]).length;
  const parityPositions = [0, 1, 3]; // indices 0-based for P1,P2,P3

  // Label each position in the 7-bit codeword
  const posLabels = ['P1', 'P2', 'D1', 'P3', 'D2', 'D3', 'D4'];

  return (
    <div className="flex flex-col gap-8 animate-fade-in">

      {/* Header */}
      <div className="flex flex-col gap-2 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Hamming Code</h1>
          <span className="bg-violet-100 text-violet-700 text-[10px] font-bold px-2.5 py-1 rounded-full border border-violet-200 uppercase tracking-wider">
            Error Correction
          </span>
        </div>
        <p className="text-slate-600 text-base max-w-3xl">
          Unlike parity, Hamming (7,4) can <strong>detect AND pinpoint</strong> single-bit errors, then
          automatically <strong>self-correct</strong> — no retransmission needed.
        </p>
      </div>

      {/* Step progress indicator */}
      <div className="flex items-center gap-2 font-mono text-xs font-bold">
        {['configure', 'transmit', 'decoded'].map((s, i) => {
          const labels = ['① Configure', '② Transmit', '③ Decode & Correct'];
          const isActive = step === s;
          const isDone = ['configure', 'transmit', 'decoded'].indexOf(step) > i;
          return (
            <React.Fragment key={s}>
              <span className={`px-3 py-1.5 rounded-full border transition-all ${
                isActive ? 'bg-violet-600 text-white border-violet-600 shadow-sm shadow-violet-200' :
                isDone   ? 'bg-emerald-50 text-emerald-700 border-emerald-300' :
                           'bg-slate-100 text-slate-400 border-slate-200'
              }`}>
                {labels[i]}
              </span>
              {i < 2 && <ArrowRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />}
            </React.Fragment>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

        {/* ── Left column ───────────────────────────────────────────────── */}
        <div className="lg:col-span-8 flex flex-col gap-6">

          {/* ── Step 1: Configure data bits ─── */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:border-violet-400 transition-colors duration-300">
            <header className="flex justify-between items-center border-b border-slate-100 pb-3 mb-5">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <span className="p-1 bg-violet-50 text-violet-600 rounded"><Zap className="w-4 h-4" /></span>
                Step 1 — Data Input (4 bits)
              </h3>
              <button
                onClick={handleReset}
                className="text-xs text-slate-500 hover:text-violet-600 flex items-center gap-1 bg-slate-100 px-2.5 py-1.5 rounded transition-all cursor-pointer border border-slate-200 hover:bg-slate-50"
              >
                <RefreshCw className="w-3 h-3" /> Reset
              </button>
            </header>

            <p className="text-xs text-slate-500 mb-4">Click the bits below to change your 4-bit data payload. The encoder will automatically compute 3 parity bits.</p>

            <div className="flex gap-3 justify-center bg-[#0F172A] p-6 rounded-lg border border-slate-800">
              {dataBits.map((bit, idx) => (
                <div key={idx} className="flex flex-col items-center gap-1">
                  <button
                    onClick={() => toggleDataBit(idx)}
                    title="Click to toggle"
                    className="w-11 h-14 flex items-center justify-center font-mono text-xl font-bold border-2 rounded-lg transition-all bg-slate-800 text-slate-100 border-slate-600 hover:bg-slate-700 cursor-pointer hover:scale-105"
                  >
                    {bit}
                  </button>
                  <span className="font-mono text-[9px] font-bold tracking-wider text-slate-400">{`D${idx + 1}`}</span>
                </div>
              ))}
            </div>

            <div className="mt-5 flex justify-between items-center bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div>
                <p className="text-xs font-bold text-slate-700">Encoded Codeword Preview</p>
                <p className="font-mono text-xs text-slate-400 mt-0.5">Hamming(7,4) — 3 parity bits will be added</p>
              </div>
              <div className="flex gap-1">
                {codeword.map((bit, i) => (
                  <span
                    key={i}
                    className={`font-mono font-bold text-sm w-7 h-7 flex items-center justify-center rounded border ${
                      parityPositions.includes(i)
                        ? 'bg-blue-100 text-blue-700 border-blue-300'
                        : 'bg-slate-100 text-slate-700 border-slate-300'
                    }`}
                  >
                    {bit}
                  </span>
                ))}
              </div>
            </div>

            <button
              onClick={handleEncode}
              className="mt-4 w-full bg-violet-600 hover:bg-violet-700 text-white font-bold text-sm py-3 px-6 rounded-lg transition-all cursor-pointer shadow-sm shadow-violet-200 flex items-center justify-center gap-2"
            >
              <Zap className="w-4 h-4" /> Encode & Send to Channel →
            </button>
          </section>

          {/* ── Step 2: Transmission channel ─── */}
          {step !== 'configure' && (
            <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:border-rose-300 transition-colors duration-300">
              <header className="flex justify-between items-center border-b border-slate-100 pb-3 mb-5">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-500" />
                  Step 2 — Transmission Channel (inject errors)
                </h3>
                {transmitErrors > 0 && (
                  <span className="text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full animate-pulse">
                    {transmitErrors} BIT{transmitErrors > 1 ? 'S' : ''} FLIPPED
                  </span>
                )}
              </header>

              <p className="text-xs text-slate-500 mb-4">The 7-bit codeword is traveling through a noisy channel. <strong>Click any bit</strong> to simulate a transmission error. Then hit Decode.</p>

              {/* Codeword in channel */}
              <div className="flex justify-center gap-2 bg-[#0F172A] p-6 rounded-lg border border-slate-800">
                {transmitted.map((bit, i) => {
                  const isFlipped = bit !== codeword[i];
                  const isParity = parityPositions.includes(i);
                  return (
                    <div key={i} className="flex flex-col items-center gap-1">
                      <button
                        onClick={() => toggleTransmittedBit(i)}
                        title="Click to inject error"
                        className={`w-11 h-14 flex items-center justify-center font-mono text-xl font-bold border-2 rounded-lg transition-all cursor-pointer hover:scale-105 ${
                          isFlipped
                            ? 'bg-rose-950 text-rose-400 border-rose-600 animate-pulse'
                            : isParity
                              ? 'bg-blue-900 text-blue-200 border-blue-500'
                              : 'bg-slate-800 text-slate-100 border-slate-600 hover:bg-slate-700'
                        }`}
                      >
                        {bit}
                      </button>
                      <span className={`font-mono text-[9px] font-bold tracking-wider ${
                        isFlipped ? 'text-rose-400' : isParity ? 'text-blue-400' : 'text-slate-400'
                      }`}>{posLabels[i]}</span>
                    </div>
                  );
                })}
              </div>

              {/* Position legend */}
              <div className="mt-3 flex gap-4 justify-center text-[10px] font-medium text-slate-400">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-blue-500 inline-block"/> Parity Bit</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-slate-600 inline-block"/> Data Bit</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-rose-600 inline-block"/> Corrupted</span>
              </div>

              <button
                onClick={handleDecode}
                className="mt-5 w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm py-3 px-6 rounded-lg transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Wrench className="w-4 h-4" /> Decode & Auto-Correct →
              </button>
            </section>
          )}

          {/* ── Step 3: Decode result ─── */}
          {step === 'decoded' && (
            <section className={`bg-white border rounded-xl p-6 shadow-sm transition-colors duration-300 ${
              syndrome === 0 ? 'border-emerald-300 hover:border-emerald-400' : 'border-violet-300 hover:border-violet-400'
            }`}>
              <header className="flex justify-between items-center border-b border-slate-100 pb-3 mb-5">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                  {syndrome === 0
                    ? <CheckCircle className="w-4 h-4 text-emerald-500" />
                    : <Wrench className="w-4 h-4 text-violet-500" />
                  }
                  Step 3 — Receiver Result
                </h3>
                {syndrome !== 0 && (
                  <span className="text-[10px] font-bold text-violet-700 bg-violet-50 border border-violet-200 px-2.5 py-0.5 rounded-full">
                    ERROR AT BIT POSITION {syndrome}
                  </span>
                )}
              </header>

              {/* Console */}
              <div className="bg-[#0F172A] border border-slate-800 rounded-lg p-5 font-mono text-xs text-slate-300 space-y-2 mb-6">
                <div className="flex items-center gap-2 text-slate-400 border-b border-slate-800 pb-2 mb-3">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block"/>
                  <span>Hamming Decoder Engine — Console Output</span>
                </div>
                <div>&gt; Received codeword: [{transmitted.join(', ')}]</div>
                <div className="text-blue-400">&gt; Computing syndrome bits S1, S2, S3...</div>
                <div className={syndrome !== 0 ? 'text-rose-400' : 'text-emerald-400'}>
                  &gt; Syndrome = {syndrome} ({syndrome === 0 ? 'No error detected' : `Error at bit position #${syndrome}`})
                </div>
                {syndrome !== 0 && (
                  <div className="text-violet-400">&gt; Flipping bit {syndrome} → auto-correcting...</div>
                )}
                <div className="text-emerald-400">&gt; Corrected codeword: [{corrected.join(', ')}]</div>
                <div className="text-emerald-400">&gt; Recovered data: [{recoveredData.join(', ')}]</div>
                <div className={`border-t border-slate-800 pt-3 mt-2 flex items-center gap-2 font-bold text-sm ${
                  syndrome === 0 ? 'text-emerald-400' : 'text-violet-400'
                }`}>
                  {syndrome === 0
                    ? <><CheckCircle className="w-4 h-4"/> DATA INTACT — No correction needed</>
                    : <><Wrench className="w-4 h-4"/> SELF-CORRECTED — Bit {syndrome} flipped back automatically!</>
                  }
                </div>
              </div>

              {/* Visual comparison */}
              <div className="grid grid-cols-2 gap-4">
                {/* Received (possibly corrupt) */}
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Received (Possibly Noisy)</p>
                  <div className="flex gap-1.5 flex-wrap">
                    {transmitted.map((bit, i) => {
                      const isFlipped = bit !== codeword[i];
                      return (
                        <div key={i} className="flex flex-col items-center gap-0.5">
                          <span className={`font-mono font-bold text-sm w-8 h-8 flex items-center justify-center rounded border ${
                            isFlipped ? 'bg-rose-100 text-rose-700 border-rose-300' :
                            parityPositions.includes(i) ? 'bg-blue-50 text-blue-700 border-blue-200' :
                            'bg-white text-slate-700 border-slate-200'
                          }`}>{bit}</span>
                          <span className="text-[8px] text-slate-400 font-mono">{posLabels[i]}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Corrected */}
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                  <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider mb-3">After Auto-Correction ✓</p>
                  <div className="flex gap-1.5 flex-wrap">
                    {corrected.map((bit, i) => (
                      <div key={i} className="flex flex-col items-center gap-0.5">
                        <span className={`font-mono font-bold text-sm w-8 h-8 flex items-center justify-center rounded border ${
                          parityPositions.includes(i) ? 'bg-blue-50 text-blue-700 border-blue-200' :
                          'bg-white text-emerald-700 border-emerald-200'
                        }`}>{bit}</span>
                        <span className="text-[8px] text-emerald-500 font-mono">{posLabels[i]}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recovered data vs original data */}
              <div className={`mt-4 p-4 rounded-lg border ${
                recoveredData.join('') === dataBits.join('')
                  ? 'bg-emerald-50 border-emerald-200'
                  : 'bg-amber-50 border-amber-200'
              }`}>
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-600">Original Data Sent:</span>
                  <span className="font-mono tracking-widest text-slate-800">[{dataBits.join(', ')}]</span>
                </div>
                <div className="flex items-center justify-between text-xs font-bold mt-2">
                  <span className="text-slate-600">Recovered Data:</span>
                  <span className={`font-mono tracking-widest ${
                    recoveredData.join('') === dataBits.join('') ? 'text-emerald-700' : 'text-amber-700'
                  }`}>[{recoveredData.join(', ')}]</span>
                </div>
                <div className={`text-xs font-semibold mt-3 flex items-center gap-1.5 ${
                  recoveredData.join('') === dataBits.join('') ? 'text-emerald-700' : 'text-amber-700'
                }`}>
                  {recoveredData.join('') === dataBits.join('')
                    ? <><CheckCircle className="w-3.5 h-3.5"/> Perfect recovery — data matches original exactly!</>
                    : <><XCircle className="w-3.5 h-3.5"/> 2+ bit errors detected — Hamming (7,4) can only correct 1-bit errors.</>
                  }
                </div>
              </div>
            </section>
          )}
        </div>

        {/* ── Right Info Sidebar ─────────────────────────────────────────── */}
        <div className="lg:col-span-4 flex flex-col gap-5">

          {/* Theory card */}
          <aside className="bg-slate-50 border border-slate-200 rounded-xl p-5 shadow-sm">
            <header className="flex items-center gap-2 mb-4 border-b border-slate-200 pb-2">
              <Info className="w-4 h-4 text-violet-600" />
              <h3 className="text-sm font-bold text-slate-800">How Hamming (7,4) Works</h3>
            </header>
            <div className="text-slate-600 text-xs space-y-3 leading-relaxed">
              <p>
                <strong className="text-slate-800">4 data bits</strong> are expanded to a 7-bit codeword by inserting{' '}
                <strong className="text-blue-700">3 parity bits</strong> at positions that are powers of 2 (1, 2, 4).
              </p>
              <div className="bg-white border border-slate-200 rounded p-3 font-mono text-[10px] text-slate-500 leading-5">
                Pos: &nbsp;1 &nbsp;2 &nbsp;3 &nbsp;4 &nbsp;5 &nbsp;6 &nbsp;7<br/>
                Bit: <span className="text-blue-600 font-bold">P1 P2</span> D1 <span className="text-blue-600 font-bold">P3</span> D2 D3 D4
              </div>
              <p>On the receiver side, three <strong className="text-slate-800">syndrome bits</strong> are recalculated. Their binary value (S3 S2 S1) directly points to the corrupted position.</p>
            </div>
          </aside>

          {/* Advantage over parity */}
          <aside className="bg-violet-50/60 border border-violet-200 rounded-xl p-5 shadow-sm">
            <header className="flex items-center gap-2 mb-4 border-b border-violet-200 pb-2">
              <Zap className="w-4 h-4 text-violet-600" />
              <h3 className="text-sm font-bold text-slate-800">Hamming vs Parity</h3>
            </header>
            <div className="space-y-2.5 text-xs">
              {[
                { label: 'Detect 1-bit error', parity: true, hamming: true },
                { label: 'Pinpoint error location', parity: false, hamming: true },
                { label: 'Auto-correct 1-bit error', parity: false, hamming: true },
                { label: 'Detect 2-bit error', parity: false, hamming: true },
                { label: 'Correct 2-bit error', parity: false, hamming: false },
              ].map(row => (
                <div key={row.label} className="flex items-center justify-between">
                  <span className="text-slate-600 font-medium">{row.label}</span>
                  <div className="flex gap-3">
                    <span className={`w-14 text-center font-bold text-[10px] px-1.5 py-0.5 rounded ${row.parity ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-600'}`}>
                      {row.parity ? '✓ Parity' : '✗ Parity'}
                    </span>
                    <span className={`w-16 text-center font-bold text-[10px] px-1.5 py-0.5 rounded ${row.hamming ? 'bg-violet-100 text-violet-700' : 'bg-rose-100 text-rose-600'}`}>
                      {row.hamming ? '✓ Hamming' : '✗ Hamming'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </aside>

          {/* Tip card */}
          <aside className="bg-amber-50/50 border border-amber-200 rounded-xl p-5 shadow-sm">
            <header className="flex items-center gap-2 mb-3 border-b border-amber-200 pb-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <h3 className="text-sm font-bold text-slate-800">Try It Yourself!</h3>
            </header>
            <ol className="text-xs text-slate-600 space-y-2 leading-relaxed list-decimal pl-4">
              <li>Set your 4-bit data in Step 1 and hit <strong>Encode</strong>.</li>
              <li>In Step 2, click <strong>one bit</strong> in the channel to flip it (simulate noise).</li>
              <li>Hit <strong>Decode & Correct</strong> — watch it find and fix the error!</li>
              <li>Try flipping <strong>two bits</strong> to see Hamming's limitation.</li>
            </ol>
          </aside>
        </div>
      </div>
    </div>
  );
}

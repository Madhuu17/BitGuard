import React, { useState, useMemo } from 'react';
import {
  Type, Send, Zap, RefreshCw, AlertTriangle, CheckCircle, XCircle,
  Shuffle, Info, ArrowRight, Binary
} from 'lucide-react';

// ─── Utility: Text ↔ Binary ────────────────────────────────────────────────

function textToBinary(text: string): string {
  return text
    .split('')
    .map(ch => ch.charCodeAt(0).toString(2).padStart(8, '0'))
    .join('');
}

function binaryToText(bin: string): string {
  const chars: string[] = [];
  for (let i = 0; i + 8 <= bin.length; i += 8) {
    const code = parseInt(bin.slice(i, i + 8), 2);
    chars.push(String.fromCharCode(code));
  }
  return chars.join('');
}

// ─── Error detection methods ────────────────────────────────────────────────

function computeParity(bits: string): '0' | '1' {
  const ones = bits.split('').filter(b => b === '1').length;
  return ones % 2 === 0 ? '0' : '1';
}

function computeChecksum(bits: string): string {
  // Split into 8-bit chunks, sum, 1's complement (8-bit)
  let sum = 0;
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    sum += parseInt(bits.slice(i, i + 8), 2);
  }
  sum = sum & 0xff;
  const complement = (~sum & 0xff);
  return complement.toString(2).padStart(8, '0');
}

function crcRemainder(bits: string, gen: string): string {
  const r = gen.length - 1;
  const padded = bits + '0'.repeat(r);
  const temp = padded.split('');
  const genBits = gen.split('').map(Number);
  for (let i = 0; i <= temp.length - gen.length; i++) {
    if (temp[i] === '1') {
      for (let j = 0; j < gen.length; j++) {
        temp[i + j] = (Number(temp[i + j]) ^ genBits[j]).toString();
      }
    }
  }
  return temp.slice(temp.length - r).join('');
}

function verifyChecksum(receivedBits: string, checksum: string): boolean {
  // Re-compute checksum on received data and compare
  return computeChecksum(receivedBits) === checksum;
}

function verifyCrc(receivedBits: string, fcs: string, gen: string): boolean {
  const full = receivedBits + fcs;
  const temp = full.split('');
  const genBits = gen.split('').map(Number);
  for (let i = 0; i <= temp.length - gen.length; i++) {
    if (temp[i] === '1') {
      for (let j = 0; j < gen.length; j++) {
        temp[i + j] = (Number(temp[i + j]) ^ genBits[j]).toString();
      }
    }
  }
  const remainder = temp.slice(temp.length - gen.length + 1).join('');
  return parseInt(remainder, 2) === 0;
}

// ─── Types ──────────────────────────────────────────────────────────────────

type Method = 'parity' | 'checksum' | 'crc';
const CRC_GEN = '1011'; // CRC-3

// ─── Main Component ──────────────────────────────────────────────────────────

export default function TextSimulatorTab() {
  const [inputText, setInputText] = useState('HELLO');
  const [method, setMethod] = useState<Method>('crc');
  const [stage, setStage] = useState<'input' | 'channel' | 'received'>('input');
  const [channelBits, setChannelBits] = useState<string>('');
  const [originalBits, setOriginalBits] = useState<string>('');
  const [integrityTag, setIntegrityTag] = useState<string>('');

  // Computed live from inputText
  const cleanText = inputText.slice(0, 6); // max 6 chars for readability
  const binaryPayload = useMemo(() => textToBinary(cleanText), [cleanText]);

  const charBreakdown = useMemo(() =>
    cleanText.split('').map(ch => ({
      char: ch,
      ascii: ch.charCodeAt(0),
      binary: ch.charCodeAt(0).toString(2).padStart(8, '0'),
    })), [cleanText]);

  // ── Compute the integrity tag for the current method
  const getTag = (bits: string): string => {
    if (method === 'parity')   return computeParity(bits);
    if (method === 'checksum') return computeChecksum(bits);
    return crcRemainder(bits, CRC_GEN);
  };

  // ── Send: capture snapshot and move to channel stage
  const handleSend = () => {
    const bits = textToBinary(cleanText);
    const tag  = getTag(bits);
    setOriginalBits(bits);
    setChannelBits(bits);
    setIntegrityTag(tag);
    setStage('channel');
  };

  // ── Toggle a single bit in the channel
  const toggleBit = (idx: number) => {
    const arr = channelBits.split('');
    arr[idx] = arr[idx] === '0' ? '1' : '0';
    setChannelBits(arr.join(''));
  };

  // ── Inject a random single-bit error
  const injectRandomError = () => {
    if (!channelBits) return;
    const idx = Math.floor(Math.random() * channelBits.length);
    toggleBit(idx);
  };

  // ── Reset all
  const handleReset = () => {
    setStage('input');
    setChannelBits('');
    setOriginalBits('');
    setIntegrityTag('');
  };

  // ── Verification at receiver
  const isVerified = (() => {
    if (stage !== 'received') return false;
    if (method === 'parity')   return computeParity(channelBits) === integrityTag;
    if (method === 'checksum') return verifyChecksum(channelBits, integrityTag);
    return verifyCrc(channelBits, integrityTag, CRC_GEN);
  })();

  // ── Received text (interpret binary back to chars)
  const receivedText = binaryToText(channelBits);
  const flippedCount = channelBits.split('').filter((b, i) => b !== originalBits[i]).length;

  const methodLabels: Record<Method, string> = {
    parity: 'Even Parity',
    checksum: 'Checksum (1\'s Complement)',
    crc: 'CRC-3 (Polynomial 1011)',
  };
  const methodColors: Record<Method, string> = {
    parity: 'bg-blue-600',
    checksum: 'bg-indigo-600',
    crc: 'bg-emerald-600',
  };

  return (
    <div className="flex flex-col gap-8 animate-fade-in">

      {/* ── Header ─────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-2 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Real-World Translator</h1>
          <span className="bg-orange-100 text-orange-700 text-[10px] font-bold px-2.5 py-1 rounded-full border border-orange-200 uppercase tracking-wider">
            Text → Binary
          </span>
        </div>
        <p className="text-slate-600 text-base max-w-3xl">
          Type a real word, watch it convert to <strong>ASCII binary</strong>, apply an error detection scheme,
          then corrupt bits in transit to see your message come out <strong>garbled</strong> at the receiver.
        </p>
      </div>

      {/* ── Step Indicator ─────────────────────────────────────────── */}
      <div className="flex items-center gap-2 font-mono text-xs font-bold flex-wrap">
        {(['input', 'channel', 'received'] as const).map((s, i) => {
          const labels = ['① Type & Encode', '② Noisy Channel', '③ Received'];
          const isActive = stage === s;
          const isDone = (['input', 'channel', 'received'] as const).indexOf(stage) > i;
          return (
            <React.Fragment key={s}>
              <span className={`px-3 py-1.5 rounded-full border transition-all ${
                isActive ? 'bg-orange-500 text-white border-orange-500 shadow-sm shadow-orange-200' :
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

        {/* ── Left column ─────────────────────────────────────────── */}
        <div className="lg:col-span-8 flex flex-col gap-6">

          {/* ── Step 1: Text Input ── */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:border-orange-300 transition-colors duration-300">
            <header className="flex justify-between items-center border-b border-slate-100 pb-3 mb-5">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <span className="p-1 bg-orange-50 text-orange-600 rounded"><Type className="w-4 h-4" /></span>
                Step 1 — Type Your Message
              </h3>
              <button onClick={handleReset} className="text-xs text-slate-500 hover:text-orange-600 flex items-center gap-1 bg-slate-100 px-2.5 py-1.5 rounded transition-all cursor-pointer border border-slate-200 hover:bg-slate-50">
                <RefreshCw className="w-3 h-3" /> Reset
              </button>
            </header>

            <div className="flex flex-col gap-4">
              {/* Text input */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Your message (max 6 characters)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={inputText}
                    onChange={e => { setInputText(e.target.value.slice(0, 6)); setStage('input'); }}
                    maxLength={6}
                    disabled={stage !== 'input'}
                    className="w-full text-2xl font-black font-mono tracking-widest bg-slate-50 border-2 border-slate-200 rounded-xl p-4 text-slate-800 focus:border-orange-400 focus:ring-2 focus:ring-orange-100 outline-none transition-all disabled:opacity-60 disabled:cursor-not-allowed uppercase"
                    placeholder="HELLO"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-400 font-bold">
                    {cleanText.length}/6 chars
                  </span>
                </div>
              </div>

              {/* ASCII breakdown per character */}
              {cleanText.length > 0 && (
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">ASCII → Binary breakdown</p>
                  <div className="flex gap-2 flex-wrap">
                    {charBreakdown.map((item, i) => (
                      <div key={i} className="flex flex-col items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg p-2.5 min-w-[72px]">
                        <span className="text-2xl font-black text-slate-800 font-mono leading-none">{item.char}</span>
                        <span className="text-[9px] text-slate-400 font-mono">ASCII {item.ascii}</span>
                        <span className="font-mono text-[8px] text-orange-600 font-bold tracking-[0.08em] leading-tight text-center break-all">{item.binary}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Full binary string preview */}
              {cleanText.length > 0 && (
                <div className="bg-[#0F172A] rounded-lg border border-slate-800 p-4">
                  <p className="text-[10px] font-mono font-bold text-slate-400 uppercase mb-2 flex items-center gap-1.5">
                    <Binary className="w-3 h-3" /> Full Binary Payload ({binaryPayload.length} bits)
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {charBreakdown.map((item, ci) =>
                      item.binary.split('').map((bit, bi) => (
                        <span
                          key={`${ci}-${bi}`}
                          className={`font-mono text-sm font-bold w-6 h-6 flex items-center justify-center rounded ${
                            bit === '1' ? 'text-orange-400' : 'text-slate-500'
                          }`}
                        >
                          {bit}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* Method selector */}
              <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-lg p-4">
                <div>
                  <p className="text-xs font-bold text-slate-800">Error Detection Method</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Appended to the payload before transmission</p>
                </div>
                <div className="flex bg-slate-200 p-0.5 rounded border border-slate-300 gap-0.5">
                  {(['parity', 'checksum', 'crc'] as Method[]).map(m => (
                    <button
                      key={m}
                      onClick={() => { setMethod(m); setStage('input'); }}
                      disabled={stage !== 'input'}
                      className={`px-3 py-1.5 rounded text-[10px] font-bold transition-all cursor-pointer disabled:cursor-not-allowed ${
                        method === m ? `${methodColors[m]} text-white shadow-sm` : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {m.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Computed tag preview */}
              {cleanText.length > 0 && (
                <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3">
                  <span className="text-xs font-bold text-slate-700">
                    {method === 'parity' ? 'Parity Bit' : method === 'checksum' ? 'Checksum (8 bits)' : 'CRC-3 FCS'}:
                  </span>
                  <span className="font-mono font-black text-emerald-700 tracking-widest text-sm">
                    {getTag(binaryPayload)}
                  </span>
                </div>
              )}

              <button
                onClick={handleSend}
                disabled={cleanText.length === 0}
                className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold text-sm py-3 px-6 rounded-lg transition-all cursor-pointer shadow-sm flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" /> Encode & Transmit →
              </button>
            </div>
          </section>

          {/* ── Step 2: Noisy Channel ── */}
          {stage !== 'input' && (
            <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:border-rose-300 transition-colors duration-300">
              <header className="flex justify-between items-center border-b border-slate-100 pb-3 mb-5">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-500" />
                  Step 2 — Noisy Channel
                </h3>
                <div className="flex items-center gap-2">
                  {flippedCount > 0 && (
                    <span className="text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full animate-pulse">
                      {flippedCount} bit{flippedCount > 1 ? 's' : ''} flipped
                    </span>
                  )}
                  <button
                    onClick={injectRandomError}
                    className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 hover:bg-amber-100 px-2.5 py-1.5 rounded flex items-center gap-1 transition-all cursor-pointer"
                  >
                    <Shuffle className="w-3 h-3" /> Random Noise
                  </button>
                </div>
              </header>

              <p className="text-xs text-slate-500 mb-4">
                The {cleanText.length * 8}-bit payload is traveling through the channel.
                <strong> Click any bit</strong> to flip it, or use "Random Noise" to auto-inject a burst error.
              </p>

              {/* Bit grid, grouped by character (8 bits) */}
              <div className="bg-[#0F172A] rounded-lg border border-slate-800 p-4 flex flex-wrap gap-3">
                {charBreakdown.map((item, ci) => (
                  <div key={ci} className="flex flex-col items-center gap-1.5">
                    <span className="text-[9px] font-bold text-slate-400 font-mono uppercase tracking-wider">'{item.char}'</span>
                    <div className="flex gap-0.5">
                      {item.binary.split('').map((_, bi) => {
                        const globalIdx = ci * 8 + bi;
                        const currentBit = channelBits[globalIdx] ?? item.binary[bi];
                        const isFlipped = currentBit !== originalBits[globalIdx];
                        return (
                          <button
                            key={bi}
                            onClick={() => toggleBit(globalIdx)}
                            title="Click to flip"
                            className={`w-8 h-10 flex items-center justify-center font-mono text-sm font-bold border rounded transition-all cursor-pointer hover:scale-105 ${
                              isFlipped
                                ? 'bg-rose-950 text-rose-400 border-rose-600 animate-pulse'
                                : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
                            }`}
                          >
                            {currentBit}
                          </button>
                        );
                      })}
                    </div>
                    <span className={`text-[9px] font-mono font-bold ${
                      channelBits.slice(ci * 8, ci * 8 + 8) !== originalBits.slice(ci * 8, ci * 8 + 8)
                        ? 'text-rose-400'
                        : 'text-slate-500'
                    }`}>
                      {binaryToText(channelBits.slice(ci * 8, ci * 8 + 8)) || '?'}
                    </span>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setStage('received')}
                className="mt-5 w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm py-3 px-6 rounded-lg transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Zap className="w-4 h-4" /> Deliver to Receiver →
              </button>
            </section>
          )}

          {/* ── Step 3: Received ── */}
          {stage === 'received' && (
            <section className={`bg-white border rounded-xl p-6 shadow-sm transition-colors duration-300 ${
              isVerified ? 'border-emerald-300' : 'border-rose-300'
            }`}>
              <header className="flex justify-between items-center border-b border-slate-100 pb-3 mb-5">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                  {isVerified
                    ? <CheckCircle className="w-4 h-4 text-emerald-500" />
                    : <XCircle className="w-4 h-4 text-rose-500" />
                  }
                  Step 3 — Receiver Output
                </h3>
                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                  isVerified
                    ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                    : 'text-rose-700 bg-rose-50 border-rose-200'
                }`}>
                  {isVerified ? '✓ VERIFIED' : '✗ CORRUPTED'}
                </span>
              </header>

              {/* The dramatic message comparison */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-center">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">📤 Sent</p>
                  <div className="text-5xl font-black font-mono text-slate-800 tracking-widest">{cleanText}</div>
                </div>
                <div className={`border rounded-xl p-5 text-center ${
                  isVerified ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'
                }`}>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">📥 Received</p>
                  <div className={`text-5xl font-black font-mono tracking-widest ${
                    isVerified ? 'text-emerald-700' : 'text-rose-600'
                  }`}>
                    {receivedText || '????'}
                  </div>
                </div>
              </div>

              {/* Verification console */}
              <div className="bg-[#0F172A] border border-slate-800 rounded-lg p-5 font-mono text-xs space-y-1.5">
                <div className="flex items-center gap-2 text-slate-400 border-b border-slate-800 pb-2 mb-3">
                  <span className={`w-2 h-2 rounded-full inline-block ${isVerified ? 'bg-emerald-400' : 'bg-rose-400'}`}/>
                  <span>Receiver Integrity Verifier — {methodLabels[method]}</span>
                </div>
                <div className="text-slate-300">&gt; Original bits: {originalBits.slice(0, 24)}... ({originalBits.length} bits)</div>
                <div className={flippedCount > 0 ? 'text-rose-400' : 'text-slate-300'}>
                  &gt; Received bits: {channelBits.slice(0, 24)}... ({flippedCount} bit{flippedCount !== 1 ? 's' : ''} differ)
                </div>
                <div className="text-blue-400">&gt; Stored integrity tag: {integrityTag}</div>
                <div className={`text-blue-400`}>&gt; Recomputed tag:       {
                  method === 'parity' ? computeParity(channelBits) :
                  method === 'checksum' ? computeChecksum(channelBits) :
                  crcRemainder(channelBits, CRC_GEN)
                }</div>
                <div className={`border-t border-slate-800 pt-3 mt-2 flex items-center gap-2 font-bold text-sm ${
                  isVerified ? 'text-emerald-400' : 'text-rose-400'
                }`}>
                  {isVerified
                    ? <><CheckCircle className="w-4 h-4"/> Tags match — data accepted as valid</>
                    : <><XCircle className="w-4 h-4"/> Tags mismatch — frame rejected (retransmission requested)</>
                  }
                </div>
              </div>

              {/* Character-level damage display */}
              {flippedCount > 0 && (
                <div className="mt-4 p-4 bg-rose-50 border border-rose-200 rounded-lg">
                  <p className="text-xs font-bold text-rose-700 mb-2 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Character-level damage analysis:
                  </p>
                  <div className="flex gap-3 flex-wrap">
                    {charBreakdown.map((item, ci) => {
                      const receivedCharBits = channelBits.slice(ci * 8, ci * 8 + 8);
                      const damaged = receivedCharBits !== item.binary;
                      const receivedChar = binaryToText(receivedCharBits);
                      return (
                        <div key={ci} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold ${
                          damaged ? 'bg-rose-100 border-rose-300 text-rose-800' : 'bg-white border-slate-200 text-slate-600'
                        }`}>
                          <span className="font-mono text-base">{item.char}</span>
                          <ArrowRight className="w-3 h-3 opacity-50" />
                          <span className={`font-mono text-base ${damaged ? 'text-rose-600' : ''}`}>{receivedChar || '?'}</span>
                          {damaged && <span className="text-[9px] font-bold text-rose-500 uppercase">corrupted!</span>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <button
                onClick={handleReset}
                className="mt-5 w-full border-2 border-slate-200 hover:border-orange-400 text-slate-700 hover:text-orange-600 font-bold text-sm py-3 px-6 rounded-lg transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" /> Try Another Message
              </button>
            </section>
          )}
        </div>

        {/* ── Right Sidebar ────────────────────────────────────────── */}
        <div className="lg:col-span-4 flex flex-col gap-5">

          {/* How it works */}
          <aside className="bg-slate-50 border border-slate-200 rounded-xl p-5 shadow-sm">
            <header className="flex items-center gap-2 mb-4 border-b border-slate-200 pb-2">
              <Info className="w-4 h-4 text-orange-500" />
              <h3 className="text-sm font-bold text-slate-800">How ASCII Works</h3>
            </header>
            <div className="text-slate-600 text-xs space-y-3 leading-relaxed">
              <p>Every character on your keyboard has a unique <strong className="text-slate-800">ASCII code</strong> — a number between 0 and 127 that maps to a binary byte.</p>
              <div className="bg-white border border-slate-200 rounded p-3 font-mono text-[10px] space-y-1">
                {[['H', 72, '01001000'], ['E', 69, '01000101'], ['L', 76, '01001100']].map(([ch, code, bin]) => (
                  <div key={ch as string} className="flex justify-between text-slate-500">
                    <span className="text-slate-800 font-bold">'{ch}'</span>
                    <span>→ {code}</span>
                    <span className="text-orange-500">{bin}</span>
                  </div>
                ))}
              </div>
              <p>When a bit flips during transmission, the byte represents a <strong className="text-slate-800">different character</strong>, corrupting the word!</p>
            </div>
          </aside>

          {/* Method comparison */}
          <aside className="bg-orange-50/60 border border-orange-200 rounded-xl p-5 shadow-sm">
            <header className="flex items-center gap-2 mb-4 border-b border-orange-200 pb-2">
              <Zap className="w-4 h-4 text-orange-600" />
              <h3 className="text-sm font-bold text-slate-800">Methods Compared</h3>
            </header>
            <div className="space-y-3 text-xs">
              {([
                { name: 'Parity', id: 'parity', color: 'bg-blue-100 text-blue-700', tag: '1 bit', desc: 'Fastest, lowest overhead. Blind to even-bit errors.' },
                { name: 'Checksum', id: 'checksum', color: 'bg-indigo-100 text-indigo-700', tag: '8 bits', desc: 'Sum of bytes + 1\'s complement. Misses byte-swap errors.' },
                { name: 'CRC-3', id: 'crc', color: 'bg-emerald-100 text-emerald-700', tag: '3 bits', desc: 'Polynomial division. Best burst-error coverage.' },
              ] as const).map(m => (
                <div
                  key={m.id}
                  onClick={() => { if (stage === 'input') setMethod(m.id); }}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    method === m.id
                      ? 'border-orange-400 bg-white'
                      : 'border-transparent bg-white/60 cursor-pointer hover:border-slate-200'
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-slate-800">{m.name}</span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${m.color}`}>{m.tag} overhead</span>
                  </div>
                  <p className="text-slate-500 leading-relaxed">{m.desc}</p>
                </div>
              ))}
            </div>
          </aside>

          {/* Try this tip */}
          <aside className="bg-amber-50/50 border border-amber-200 rounded-xl p-5 shadow-sm">
            <header className="flex items-center gap-2 mb-3 border-b border-amber-200 pb-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <h3 className="text-sm font-bold text-slate-800">Experiments to Try</h3>
            </header>
            <ol className="text-xs text-slate-600 space-y-2 leading-relaxed list-decimal pl-4">
              <li>Type <strong>"HELLO"</strong> → flip a single bit in <strong>'H'</strong> → see how one bit makes it unreadable.</li>
              <li>Use <strong>Parity</strong> mode → flip <strong>2 bits</strong> → watch it give a false "valid" result.</li>
              <li>Switch to <strong>CRC</strong> → same 2-bit flip → see it catch the error!</li>
              <li>Try <strong>"HI"</strong> vs <strong>"BYE"</strong> to see different binary layouts.</li>
            </ol>
          </aside>
        </div>
      </div>
    </div>
  );
}

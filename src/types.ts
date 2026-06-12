export type TabType = 'overview' | 'parity' | 'checksum' | 'crc' | 'hamming' | 'text-simulator' | 'simulator';

export interface Polynomial {
  name: string;
  value: string;
  description: string;
}

export const GENERATOR_POLYNOMIALS: Polynomial[] = [
  { name: 'CRC-3 (1011)', value: '1011', description: 'CRC-3 (x³ + x + 1)' },
  { name: 'CRC-4 (11001)', value: '11001', description: 'CRC-4 (x⁴ + x³ + 1)' },
  { name: 'CRC-8 (100000111)', value: '100000111', description: 'CRC-8 (x⁸ + x² + x + 1)' },
  { name: 'CRC-8 ATM (100000111)', value: '100000111', description: 'CRC-8 (x⁸ + x⁸ + x² + 1)' },
];

export interface ErrorScenario {
  id: string;
  name: string;
  description: string;
  badge: string;
}

export const ERROR_SCENARIOS: ErrorScenario[] = [
  { id: 'single', name: 'Random Noise', description: 'Simulates a standard single-bit transmission flip.', badge: '1 Bit Flip' },
  { id: 'burst', name: 'Burst Error', description: 'Flips consecutive multiple bits simultaneously.', badge: '2+ Bit Flips' },
  { id: 'even', name: 'Even Bit Flip', description: 'Flips exactly 2 bits, creating a vulnerability for simple parity checkers.', badge: 'Parity Killer' },
];

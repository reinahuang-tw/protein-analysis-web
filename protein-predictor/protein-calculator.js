/**
 * Protein property calculations (client-side).
 *
 * Notes:
 * - MW uses average residue masses + H2O.
 * - pI uses a simple net-charge model with a Bjellqvist-like pKa set and binary search.
 * - Hydrophobicity uses Kyte-Doolittle scale, averaged over residues.
 */

const STANDARD_AA = 'ACDEFGHIKLMNPQRSTVWY';

const RESIDUE_MW = {
  A: 71.0788,
  R: 156.1875,
  N: 114.1038,
  D: 115.0886,
  C: 103.1388,
  E: 129.1155,
  Q: 128.1307,
  G: 57.0522,
  H: 137.1411,
  I: 113.1594,
  L: 113.1594,
  K: 128.1741,
  M: 131.1926,
  F: 147.1766,
  P: 97.1167,
  S: 87.0782,
  T: 101.1051,
  W: 186.2132,
  Y: 163.1760,
  V: 99.1326,
};

// pKa set (approximate) for common ionizable groups.
const PKA = {
  Nterm: 8.0,
  Cterm: 3.1,
  D: 4.07,
  E: 4.53,
  C: 9.0,
  Y: 10.46,
  H: 6.04,
  K: 10.54,
  R: 12.48,
};

const KYTE_DOOLITTLE = {
  A: 1.8,
  R: -4.5,
  N: -3.5,
  D: -3.5,
  C: 2.5,
  E: -3.5,
  Q: -3.5,
  G: -0.4,
  H: -3.2,
  I: 4.5,
  L: 3.8,
  K: -3.9,
  M: 1.9,
  F: 2.8,
  P: -1.6,
  S: -0.8,
  T: -0.7,
  W: -0.9,
  Y: -1.3,
  V: 4.2,
};

function normalizeSequence(raw) {
  return raw.replace(/\s/g, '').toUpperCase();
}

function validateSequence(seq) {
  const invalid = [];
  for (const ch of seq) {
    if (!STANDARD_AA.includes(ch) && !invalid.includes(ch)) invalid.push(ch);
  }
  return { valid: invalid.length === 0 && seq.length > 0, invalid, length: seq.length };
}

function molecularWeight(sequence) {
  if (sequence.length === 0) return 0;
  let sum = 18.0153; // H2O for termini
  for (const aa of sequence) {
    const mw = RESIDUE_MW[aa];
    if (mw === undefined) return null;
    sum += mw;
  }
  return sum;
}

function netCharge(sequence, pH) {
  // Fractional charge model.
  let charge = 0;

  // N-terminus (positively charged when protonated)
  charge += 1 / (1 + 10 ** (pH - PKA.Nterm));
  // C-terminus (negatively charged when deprotonated)
  charge -= 1 / (1 + 10 ** (PKA.Cterm - pH));

  for (const aa of sequence) {
    if (aa === 'K') charge += 1 / (1 + 10 ** (pH - PKA.K));
    else if (aa === 'R') charge += 1 / (1 + 10 ** (pH - PKA.R));
    else if (aa === 'H') charge += 1 / (1 + 10 ** (pH - PKA.H));
    else if (aa === 'D') charge -= 1 / (1 + 10 ** (PKA.D - pH));
    else if (aa === 'E') charge -= 1 / (1 + 10 ** (PKA.E - pH));
    else if (aa === 'C') charge -= 1 / (1 + 10 ** (PKA.C - pH));
    else if (aa === 'Y') charge -= 1 / (1 + 10 ** (PKA.Y - pH));
  }

  return charge;
}

function isoelectricPoint(sequence) {
  if (sequence.length === 0) return null;
  let lo = 0;
  let hi = 14;

  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (netCharge(sequence, mid) > 0) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

function averageHydrophobicity(sequence) {
  if (sequence.length === 0) return null;
  let sum = 0;
  for (const aa of sequence) sum += KYTE_DOOLITTLE[aa] ?? 0;
  return sum / sequence.length;
}

function aminoAcidComposition(sequence) {
  const counts = {};
  for (const aa of STANDARD_AA) counts[aa] = 0;
  for (const aa of sequence) {
    if (counts[aa] !== undefined) counts[aa]++;
  }
  const total = sequence.length;
  return STANDARD_AA.split('').map((aa) => ({
    aa,
    count: counts[aa],
    percent: total > 0 ? (counts[aa] / total) * 100 : 0,
  }));
}

function predictProperties(rawSequence) {
  const sequence = normalizeSequence(rawSequence);
  const validation = validateSequence(sequence);

  if (!validation.valid) return { ok: false, validation, sequence };

  return {
    ok: true,
    sequence,
    validation,
    molecularWeight: molecularWeight(sequence),
    pI: isoelectricPoint(sequence),
    hydrophobicity: averageHydrophobicity(sequence),
    composition: aminoAcidComposition(sequence),
  };
}

// Expose for app.js (no module bundler).
window.predictProperties = predictProperties;


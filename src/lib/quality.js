function readSignals() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
  const connection = navigator.connection;
  const saveData = Boolean(connection && connection.saveData);
  const cores = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 4;
  return { reducedMotion, coarsePointer, saveData, cores, memory };
}

function scoreSignals({ cores, memory, coarsePointer }) {
  let score = 0;
  if (cores >= 8) score += 2;
  else if (cores >= 4) score += 1;
  if (memory >= 8) score += 2;
  else if (memory >= 4) score += 1;
  if (!coarsePointer) score += 1;
  return score;
}

export function detectQuality() {
  const signals = readSignals();
  const score = scoreSignals(signals);
  let tier = score >= 4 ? "high" : score >= 2 ? "mid" : "low";
  if (signals.saveData || signals.reducedMotion) tier = "low";
  return { tier, ...signals };
}

let current = null;

export function applyQuality() {
  current = detectQuality();
  const root = document.documentElement;
  root.dataset.quality = current.tier;
  root.dataset.motion = current.reducedMotion ? "reduced" : "full";
  return current;
}

export function getQuality() {
  return current || applyQuality();
}
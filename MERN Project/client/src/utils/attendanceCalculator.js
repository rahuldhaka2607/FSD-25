export function computeAttendanceProjection({
  attended = 0,
  conducted = 0,
  targetPercent = 75,
  futureAttend = 0,
  futureMiss = 0,
}) {
  const safeA = Math.max(0, Number(attended) || 0);
  const safeC = Math.max(safeA, Number(conducted) || 0);
  const target = Math.min(100, Math.max(1, Number(targetPercent) || 75));
  const ratio = target / 100;

  const currentPct = safeC === 0 ? 0 : Number(((safeA / safeC) * 100).toFixed(1));

  let classesNeeded = 0;
  let safeToMiss = 0;
  let canReachTarget = true;

  if (safeC > 0) {
    if (currentPct < target) {
      if (ratio >= 1) {
        canReachTarget = safeA === safeC;
        classesNeeded = canReachTarget ? 0 : null;
      } else {
        classesNeeded = Math.max(0, Math.ceil((ratio * safeC - safeA) / (1 - ratio)));
      }
    } else {
      safeToMiss = Math.max(0, Math.floor((safeA - ratio * safeC) / ratio));
    }
  }

  const afterAttendTotal = safeC + Math.max(0, Number(futureAttend) || 0);
  const afterAttendPct =
    afterAttendTotal === 0
      ? 0
      : Number((((safeA + Math.max(0, Number(futureAttend) || 0)) / afterAttendTotal) * 100).toFixed(1));

  const afterMissTotal = safeC + Math.max(0, Number(futureMiss) || 0);
  const afterMissPct =
    afterMissTotal === 0 ? 0 : Number(((safeA / afterMissTotal) * 100).toFixed(1));

  return {
    attended: safeA,
    conducted: safeC,
    missed: Math.max(0, safeC - safeA),
    currentPct,
    target,
    isOnTrack: safeC === 0 ? true : currentPct >= target,
    classesNeeded,
    safeToMiss,
    canReachTarget,
    afterAttendPct,
    afterMissPct,
  };
}

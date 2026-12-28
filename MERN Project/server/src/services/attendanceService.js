export function calculateAttendanceMetrics({
  attended = 0,
  conducted = 0,
  targetPercent = 75,
}) {
  const safeAttended = Math.max(0, Number(attended) || 0);
  const safeConducted = Math.max(safeAttended, Number(conducted) || 0);
  const target = Math.min(100, Math.max(1, Number(targetPercent) || 75));
  const ratio = target / 100;

  const percentage =
    safeConducted === 0 ? 0 : Number(((safeAttended / safeConducted) * 100).toFixed(1));

  let classesNeeded = 0;
  let safeToMiss = 0;
  let canReachTarget = true;

  if (safeConducted === 0) {
    classesNeeded = 0;
    safeToMiss = 0;
  } else if (percentage < target) {
    if (ratio >= 1) {
      canReachTarget = safeAttended === safeConducted;
      classesNeeded = canReachTarget ? 0 : null;
    } else {
      const numerator = ratio * safeConducted - safeAttended;
      classesNeeded = Math.max(0, Math.ceil(numerator / (1 - ratio)));
    }
  } else {
    safeToMiss = Math.max(0, Math.floor((safeAttended - ratio * safeConducted) / ratio));
  }

  let statusMessage = 'No classes have been recorded yet.';
  if (safeConducted > 0) {
    if (percentage >= target) {
      statusMessage =
        safeToMiss > 0
          ? `You're maintaining a healthy attendance record. You can miss up to ${safeToMiss} ${safeToMiss === 1 ? 'class' : 'classes'} and stay above ${target}%.`
          : `Your attendance is on track at ${percentage}%. Attend the next class to build a buffer above ${target}%.`;
    } else if (canReachTarget && classesNeeded > 0) {
      statusMessage = `Attend the next ${classesNeeded} ${classesNeeded === 1 ? 'class' : 'classes'} to reach your ${target}% attendance goal.`;
    } else {
      statusMessage = `Target of ${target}% cannot be reached mathematically once a class has been missed.`;
    }
  }

  return {
    attended: safeAttended,
    conducted: safeConducted,
    missed: Math.max(0, safeConducted - safeAttended),
    percentage,
    targetPercent: target,
    isOnTrack: safeConducted === 0 ? true : percentage >= target,
    classesNeeded,
    safeToMiss,
    canReachTarget,
    statusMessage,
  };
}

export function buildAttendanceCsv(rows = []) {
  const escape = (val) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const headers = [
    'Student ID',
    'Student Name',
    'Section',
    'Subject Code',
    'Subject Name',
    'Classes Conducted',
    'Attended',
    'Absent',
    'Leave',
    'Percentage (%)',
  ];

  const lines = [headers.map(escape).join(',')];
  for (const row of rows) {
    lines.push(
      [
        row.studentId || '',
        row.studentName || '',
        row.sectionName || '',
        row.subjectCode || '',
        row.subjectName || '',
        row.conducted ?? 0,
        row.attended ?? 0,
        row.absent ?? 0,
        row.leave ?? 0,
        row.percentage ?? 0,
      ]
        .map(escape)
        .join(',')
    );
  }
  return lines.join('\r\n');
}

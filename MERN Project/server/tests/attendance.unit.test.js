import { describe, expect, it } from 'vitest';
import { buildAttendanceCsv, calculateAttendanceMetrics } from '../src/services/attendanceService.js';
import { intervalsOverlap } from '../src/controllers/timetableController.js';

describe('Attendance calculations', () => {
  it('handles zero conducted classes without division by zero', () => {
    const res = calculateAttendanceMetrics({ attended: 0, conducted: 0, targetPercent: 75 });
    expect(res.percentage).toBe(0);
    expect(res.isOnTrack).toBe(true);
    expect(res.classesNeeded).toBe(0);
    expect(res.safeToMiss).toBe(0);
  });

  it('calculates exact additional classes needed when below target', () => {
    // 12 / 20 = 60%. Target 75%: (12 + x)/(20 + x) >= 0.75 => x >= 12
    const res = calculateAttendanceMetrics({ attended: 12, conducted: 20, targetPercent: 75 });
    expect(res.percentage).toBe(60);
    expect(res.isOnTrack).toBe(false);
    expect(res.classesNeeded).toBe(12);
    expect(res.safeToMiss).toBe(0);
  });

  it('calculates classes safe to miss when above target', () => {
    // 18 / 20 = 90%. Target 75%: 18/(20 + y) >= 0.75 => y <= 4
    const res = calculateAttendanceMetrics({ attended: 18, conducted: 20, targetPercent: 75 });
    expect(res.percentage).toBe(90);
    expect(res.isOnTrack).toBe(true);
    expect(res.safeToMiss).toBe(4);
    expect(res.classesNeeded).toBe(0);
  });

  it('handles 100% target edge case gracefully after an absence', () => {
    const res = calculateAttendanceMetrics({ attended: 9, conducted: 10, targetPercent: 100 });
    expect(res.canReachTarget).toBe(false);
    expect(res.classesNeeded).toBeNull();
  });

  it('escapes commas and quotes cleanly in CSV export', () => {
    const csv = buildAttendanceCsv([
      {
        studentId: '2025CSE001',
        studentName: 'Dhaka, Rahul "Test"',
        sectionName: 'CSE-A',
        subjectCode: 'BCS-503',
        subjectName: 'Full Stack Development',
        conducted: 10,
        attended: 9,
        absent: 1,
        leave: 0,
        percentage: 90,
      },
    ]);
    expect(csv).toContain('"Dhaka, Rahul ""Test"""');
    expect(csv).toContain('BCS-503');
  });
});

describe('Timetable interval overlap helper', () => {
  it('detects overlapping time intervals accurately', () => {
    expect(intervalsOverlap('09:00', '09:50', '09:30', '10:20')).toBe(true);
    expect(intervalsOverlap('09:00', '09:50', '09:50', '10:40')).toBe(false);
    expect(intervalsOverlap('11:00', '12:00', '09:00', '10:00')).toBe(false);
  });
});

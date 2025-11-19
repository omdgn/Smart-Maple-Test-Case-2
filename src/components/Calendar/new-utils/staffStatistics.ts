import dayjs from "dayjs";
import type { ScheduleInstance } from "../../../models/schedule";

export type MonthlyStats = {
  month: string; // "Ekim 2025"
  totalShifts: number;
  morningShifts: number;
  nightShifts: number;
  offDays: number;
};

// NEW - Staff'ın ay bazlı istatistiklerini hesapla
export const calculateMonthlyStats = (
  schedule: ScheduleInstance,
  staffId: string | null
): MonthlyStats[] => {
  if (!staffId || !schedule?.assignments) return [];

  const staff = schedule.staffs?.find((s) => s.id === staffId);
  if (!staff) return [];

  // NEW - Staff'ın tüm assignment'larını filtrele
  const staffAssignments = schedule.assignments.filter(
    (assign) => assign.staffId === staffId
  );

  // NEW - Ay bazlı gruplama
  const monthlyMap = new Map<string, MonthlyStats>();

  staffAssignments.forEach((assignment) => {
    const date = dayjs(assignment.shiftStart);
    if (!date.isValid()) return;

    const monthKey = date.format("YYYY-MM");
    const monthLabel = date.format("MMMM YYYY");

    if (!monthlyMap.has(monthKey)) {
      monthlyMap.set(monthKey, {
        month: monthLabel,
        totalShifts: 0,
        morningShifts: 0,
        nightShifts: 0,
        offDays: 0,
      });
    }

    const stats = monthlyMap.get(monthKey)!;
    stats.totalShifts++;

    // NEW - Shift türünü bul
    const shift = schedule.shifts?.find((s) => s.id === assignment.shiftId);
    if (shift?.name === "Morning") {
      stats.morningShifts++;
    } else if (shift?.name === "Night") {
      stats.nightShifts++;
    }
  });

  // NEW - Off days hesapla
  staff.offDays?.forEach((offDay) => {
    const date = dayjs(offDay, "DD.MM.YYYY");
    if (!date.isValid()) return;

    const monthKey = date.format("YYYY-MM");
    const monthLabel = date.format("MMMM YYYY");

    if (!monthlyMap.has(monthKey)) {
      monthlyMap.set(monthKey, {
        month: monthLabel,
        totalShifts: 0,
        morningShifts: 0,
        nightShifts: 0,
        offDays: 0,
      });
    }

    const stats = monthlyMap.get(monthKey)!;
    stats.offDays++;
  });

  // NEW - Map'i array'e çevir ve tarih sırasına göre sırala
  return Array.from(monthlyMap.values()).sort((a, b) => {
    return dayjs(a.month, "MMMM YYYY").diff(dayjs(b.month, "MMMM YYYY"));
  });
};

// NEW - Staff'ın genel istatistiklerini hesapla
export const calculateOverallStats = (
  schedule: ScheduleInstance,
  staffId: string | null
) => {
  if (!staffId || !schedule?.assignments) {
    return {
      totalShifts: 0,
      morningShifts: 0,
      nightShifts: 0,
      totalOffDays: 0,
      pairCount: 0,
    };
  }

  const staff = schedule.staffs?.find((s) => s.id === staffId);
  if (!staff) {
    return {
      totalShifts: 0,
      morningShifts: 0,
      nightShifts: 0,
      totalOffDays: 0,
      pairCount: 0,
    };
  }

  const staffAssignments = schedule.assignments.filter(
    (assign) => assign.staffId === staffId
  );

  let morningCount = 0;
  let nightCount = 0;

  staffAssignments.forEach((assignment) => {
    const shift = schedule.shifts?.find((s) => s.id === assignment.shiftId);
    if (shift?.name === "Morning") morningCount++;
    else if (shift?.name === "Night") nightCount++;
  });

  return {
    totalShifts: staffAssignments.length,
    morningShifts: morningCount,
    nightShifts: nightCount,
    totalOffDays: staff.offDays?.length || 0,
    pairCount: staff.pairList?.length || 0,
  };
};

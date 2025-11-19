/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMemo } from "react";
import type { ScheduleInstance } from "../../../models/schedule";
import { getDatesBetween } from "../new-utils/dateHelpers";

// NEW - Pair günlerini hesapla (her pair için ayrı renk)
export const usePairDates = (
  selectedStaffId: string | null,
  schedule: ScheduleInstance
) => {
  return useMemo(() => {
    if (!selectedStaffId || !schedule?.staffs) return [];

    const selectedStaff = schedule.staffs.find((s) => s.id === selectedStaffId);
    if (!selectedStaff?.pairList || selectedStaff.pairList.length === 0) return [];

    const result: Array<{ date: string; staffId: string; pairIndex: number }> = [];

    selectedStaff.pairList.forEach((pair, index) => {
      const pairDatesRange = getDatesBetween(pair.startDate, pair.endDate);
      pairDatesRange.forEach((date) => {
        result.push({ date, staffId: pair.staffId, pairIndex: index });
      });
    });

    return result;
  }, [selectedStaffId, schedule]);
};

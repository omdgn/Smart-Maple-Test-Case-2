/* eslint-disable @typescript-eslint/no-explicit-any */
import type { ScheduleInstance } from "../../../models/schedule";

// NEW - Shift ID'ye göre shift bilgisini bul
export const getShiftById = (schedule: ScheduleInstance, id: string) => {
  return schedule?.shifts?.find((shift: { id: string }) => id === shift.id);
};

// NEW - Assignment ID'ye göre assignment bilgisini bul
export const getAssignmentById = (schedule: ScheduleInstance, id: string) => {
  return schedule?.assignments?.find((assign) => id === assign.id);
};

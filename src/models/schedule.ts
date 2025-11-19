/* eslint-disable @typescript-eslint/no-explicit-any */

// ============================================================
// Exported Types (for reusability)
// ============================================================
export type Assignment = {
  id: string;
  staffId: string;
  shiftId: string;
  shiftStart: string;
  shiftEnd: string;
  isUpdated: boolean;
};

export type Staff = {
  id: string;
  name: string;
  workhours: any;
  group: string;
  offDays: string[];
  isDepartmentStaff: boolean;
  payRates: {
    weekdayRate: number;
    weekendRate: number;
    holidayRate: number;
  };
  pairList?: Array<{
    staffId: string;
    startDate: string;
    endDate: string;
  }>;
};

export type Shift = {
  id: string;
  shiftStart: string;
  shiftEnd: string;
  isEndFollowingDay: boolean;
  shiftRule: string;
  point: number;
  name: string;
  requiredPersonnel: any;
};

export type Group = {
  id: string;
  name: string;
};

// ============================================================
// Main Schedule Type
// ============================================================
export type ScheduleInstance = {
  scheduleStartDate: string;
  scheduleEndDate: string;
  scheduleId: string;
  name: string;
  approveStatus: "NOT_SUBMITTED" | "PENDING_APPROVAL" | "APPROVED" | "REJECTED";
  rejectReason: string;
  groups: Group[];
  shifts: Shift[];
  staffs: Staff[];
  assignments: Assignment[];
};
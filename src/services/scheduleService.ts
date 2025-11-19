import type { ScheduleInstance, Assignment } from "../models/schedule";
import { storageService } from "./storageService";
import dayjs from "dayjs";

// Simple ID generator (standalone helper, avoids relying on `this`)
const generateId = (): string =>
  `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

// Normalize various date string formats to a Day.js instance (date only)
const parseFlexibleDate = (value: string) => {
  if (!value) return null;

  let d = dayjs(value);
  if (d.isValid()) return d;

  d = dayjs(value, "DD.MM.YYYY", true);
  if (d.isValid()) return d;

  d = dayjs(value, "YYYY-MM-DD", true);
  if (d.isValid()) return d;

  return null;
};

// Ensure scheduleStartDate / scheduleEndDate cover given dates
const ensureScheduleCoversDates = (
  schedule: ScheduleInstance,
  dateStrings: string[]
) => {
  if (!dateStrings.length) return;

  let start = dayjs(schedule.scheduleStartDate);
  let end = dayjs(schedule.scheduleEndDate);

  dateStrings.forEach((raw) => {
    const d = parseFlexibleDate(raw);
    if (!d) return;

    if (!start.isValid() || d.isBefore(start, "day")) {
      start = d.startOf("day");
    }
    if (!end.isValid() || d.isAfter(end, "day")) {
      end = d.endOf("day");
    }
  });

  if (start.isValid()) {
    schedule.scheduleStartDate = start.toISOString();
  }
  if (end.isValid()) {
    schedule.scheduleEndDate = end.toISOString();
  }
};

/**
 * API Response wrapper type
 */
export interface ApiResponse<T> {
  status: boolean;
  message: string;
  code: number;
  data: T;
}

/**
 * Schedule Service
 * Provides CRUD operations for schedule, assignments, and staff
 * Uses LocalStorage as mock backend API
 */
class ScheduleService {
  /**
   * Get full schedule data
   * Simulates: GET /api/schedule/:id
   */
  async getSchedule(): Promise<ApiResponse<ScheduleInstance>> {
    const schedule = await storageService.getSchedule();
    return {
      status: true,
      message: "Schedule retrieved successfully",
      code: 200,
      data: schedule,
    };
  }

  /**
   * Update assignment date (drag & drop)
   * Simulates: PUT /api/assignments/:id
   */
  async updateAssignment(
    assignmentId: string,
    newShiftStart: string,
    newShiftEnd: string
  ): Promise<ApiResponse<Assignment>> {
    const schedule = await storageService.getSchedule();

    // Find and update the assignment
    const assignmentIndex = schedule.assignments.findIndex(
      (a) => a.id === assignmentId
    );

    if (assignmentIndex === -1) {
      throw new Error(`Assignment with id ${assignmentId} not found`);
    }

    const updatedAssignment: Assignment = {
      ...schedule.assignments[assignmentIndex],
      shiftStart: newShiftStart,
      shiftEnd: newShiftEnd,
      isUpdated: true, // Flag for visual feedback
    };

    schedule.assignments[assignmentIndex] = updatedAssignment;

    // Save to storage
    await storageService.updateSchedule(schedule);

    return {
      status: true,
      message: "Assignment updated successfully",
      code: 200,
      data: updatedAssignment,
    };
  }

  /**
   * Create new assignment
   * Simulates: POST /api/assignments
   */
  async createAssignment(
    staffId: string,
    shiftId: string,
    shiftStart: string,
    shiftEnd: string
  ): Promise<ApiResponse<Assignment>> {
    const schedule = await storageService.getSchedule();

    // Create new assignment
    const newAssignment: Assignment = {
      id: generateId(), // Generate ID
      staffId,
      shiftId,
      shiftStart,
      shiftEnd,
      isUpdated: false,
    };

    schedule.assignments.push(newAssignment);

    // Ensure schedule range covers new assignment dates
    ensureScheduleCoversDates(schedule, [shiftStart, shiftEnd]);

    // Save to storage
    await storageService.updateSchedule(schedule);

    return {
      status: true,
      message: "Assignment created successfully",
      code: 201,
      data: newAssignment,
    };
  }

  /**
   * Delete assignment
   * Simulates: DELETE /api/assignments/:id
   */
  async deleteAssignment(assignmentId: string): Promise<ApiResponse<void>> {
    const schedule = await storageService.getSchedule();

    const initialLength = schedule.assignments.length;
    schedule.assignments = schedule.assignments.filter(
      (a) => a.id !== assignmentId
    );

    if (schedule.assignments.length === initialLength) {
      throw new Error(`Assignment with id ${assignmentId} not found`);
    }

    // Save to storage
    await storageService.updateSchedule(schedule);

    return {
      status: true,
      message: "Assignment deleted successfully",
      code: 200,
      data: undefined,
    };
  }

  /**
   * Update staff off days
   * Simulates: PUT /api/staff/:id/off-days
   */
  async updateStaffOffDays(
    staffId: string,
    offDays: string[]
  ): Promise<ApiResponse<ScheduleInstance>> {
    const schedule = await storageService.getSchedule();

    const staffIndex = schedule.staffs.findIndex((s) => s.id === staffId);

    if (staffIndex === -1) {
      throw new Error(`Staff with id ${staffId} not found`);
    }

    schedule.staffs[staffIndex].offDays = offDays;

    // Ensure schedule range covers all off days for this staff
    ensureScheduleCoversDates(schedule, offDays);

    // Save to storage
    await storageService.updateSchedule(schedule);

    return {
      status: true,
      message: "Staff off days updated successfully",
      code: 200,
      data: schedule,
    };
  }

  /**
   * Update staff pair list
   * Simulates: PUT /api/staff/:id/pairs
   */
  async updateStaffPairs(
    staffId: string,
    pairList: Array<{ staffId: string; startDate: string; endDate: string }>
  ): Promise<ApiResponse<ScheduleInstance>> {
    const schedule = await storageService.getSchedule();

    const staffIndex = schedule.staffs.findIndex((s) => s.id === staffId);

    if (staffIndex === -1) {
      throw new Error(`Staff with id ${staffId} not found`);
    }

    schedule.staffs[staffIndex].pairList = pairList;

    // Ensure schedule range covers all pair date ranges
    const pairDates: string[] = [];
    pairList.forEach((p) => {
      pairDates.push(p.startDate, p.endDate);
    });
    ensureScheduleCoversDates(schedule, pairDates);

    // Save to storage
    await storageService.updateSchedule(schedule);

    return {
      status: true,
      message: "Staff pairs updated successfully",
      code: 200,
      data: schedule,
    };
  }

  /**
   * Bulk update assignments (for complex operations)
   * Simulates: PUT /api/assignments/bulk
   */
  async bulkUpdateAssignments(
    assignments: Assignment[]
  ): Promise<ApiResponse<Assignment[]>> {
    const schedule = await storageService.getSchedule();

    // Update each assignment
    assignments.forEach((updatedAssignment) => {
      const index = schedule.assignments.findIndex(
        (a) => a.id === updatedAssignment.id
      );
      if (index !== -1) {
        schedule.assignments[index] = updatedAssignment;
      }
    });

    // Save to storage
    await storageService.updateSchedule(schedule);

    return {
      status: true,
      message: `${assignments.length} assignments updated successfully`,
      code: 200,
      data: assignments,
    };
  }

}

// Export singleton instance
export const scheduleService = new ScheduleService();

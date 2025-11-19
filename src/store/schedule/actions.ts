import { createAction } from 'redux-actions';

import types from './types';
import type { Assignment, ScheduleInstance } from '../../models/schedule';
import type { Callbacks } from '../../utils/types';

// ============================================================
// Fetch Schedule
// ============================================================
export const fetchSchedule = createAction(types.FETCH_SCHEDULE);
export const fetchScheduleSuccess = createAction(types.FETCH_SCHEDULE_SUCCESS);
export const fetchScheduleFailed = createAction(types.FETCH_SCHEDULE_FAILED);

// ============================================================
// Update Assignment (Drag & Drop) - With API call
// ============================================================
// Optimistic update (UI immediate feedback)
export const updateAssignmentDate = createAction(
  types.UPDATE_ASSIGNMENT_DATE,
  (assignmentId: string, newShiftStart: string, newShiftEnd: string) => ({
    assignmentId,
    newShiftStart,
    newShiftEnd,
  })
);

// API request
export const updateAssignmentDateRequest = createAction(
  types.UPDATE_ASSIGNMENT_DATE_REQUEST,
  (assignmentId: string, newShiftStart: string, newShiftEnd: string, callbacks?: Callbacks) => ({
    assignmentId,
    newShiftStart,
    newShiftEnd,
    callbacks,
  })
);

// API success
export const updateAssignmentDateSuccess = createAction(
  types.UPDATE_ASSIGNMENT_DATE_SUCCESS,
  (assignment: Assignment) => assignment
);

// API failed
export const updateAssignmentDateFailed = createAction(
  types.UPDATE_ASSIGNMENT_DATE_FAILED,
  (error: unknown) => error
);

// Rollback on error
export const updateAssignmentRollback = createAction(
  types.UPDATE_ASSIGNMENT_ROLLBACK,
  (assignmentId: string, originalShiftStart: string, originalShiftEnd: string) => ({
    assignmentId,
    originalShiftStart,
    originalShiftEnd,
  })
);

// ============================================================
// Create Assignment
// ============================================================
export const createAssignmentRequest = createAction(
  types.CREATE_ASSIGNMENT_REQUEST,
  (payload: {
    staffId: string;
    shiftId: string;
    shiftStart: string;
    shiftEnd: string;
    callbacks?: Callbacks;
  }) => payload
);

export const createAssignmentSuccess = createAction(
  types.CREATE_ASSIGNMENT_SUCCESS,
  (assignment: Assignment) => assignment
);

export const createAssignmentFailed = createAction(
  types.CREATE_ASSIGNMENT_FAILED,
  (error: unknown) => error
);

// ============================================================
// Delete Assignment
// ============================================================
export const deleteAssignmentRequest = createAction(
  types.DELETE_ASSIGNMENT_REQUEST,
  (payload: { assignmentId: string; callbacks?: Callbacks }) => payload
);

export const deleteAssignmentSuccess = createAction(
  types.DELETE_ASSIGNMENT_SUCCESS,
  (assignmentId: string) => assignmentId
);

export const deleteAssignmentFailed = createAction(
  types.DELETE_ASSIGNMENT_FAILED,
  (error: unknown) => error
);

// ============================================================
// Update Staff Off Days
// ============================================================
export const updateStaffOffDaysRequest = createAction(
  types.UPDATE_STAFF_OFF_DAYS_REQUEST,
  (payload: { staffId: string; offDays: string[]; callbacks?: Callbacks }) =>
    payload
);

export const updateStaffOffDaysSuccess = createAction(
  types.UPDATE_STAFF_OFF_DAYS_SUCCESS,
  (schedule: ScheduleInstance) => schedule
);

export const updateStaffOffDaysFailed = createAction(
  types.UPDATE_STAFF_OFF_DAYS_FAILED,
  (error: unknown) => error
);

// ============================================================
// Update Staff Pairs
// ============================================================
export const updateStaffPairsRequest = createAction(
  types.UPDATE_STAFF_PAIRS_REQUEST,
  (payload: {
    staffId: string;
    pairList: Array<{ staffId: string; startDate: string; endDate: string }>;
    callbacks?: Callbacks;
  }) => payload
);

export const updateStaffPairsSuccess = createAction(
  types.UPDATE_STAFF_PAIRS_SUCCESS,
  (schedule: ScheduleInstance) => schedule
);

export const updateStaffPairsFailed = createAction(
  types.UPDATE_STAFF_PAIRS_FAILED,
  (error: unknown) => error
);

/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Action } from 'redux-actions';

import { handleActions } from 'redux-actions';

import types from './types';

import type { ErrorBE } from '../../utils/types';
import type { ScheduleInstance } from '../../models/schedule';
import dayjs from 'dayjs';

export interface ScheduleState {
  errors: ErrorBE;
  loading: boolean;
  schedule: ScheduleInstance;
}

const initialState: ScheduleState = {
  loading: false,
  errors: {},
  schedule: {} as ScheduleInstance,
};

const scheduleReducer: any = {
  // ============================================================
  // Fetch Schedule
  // ============================================================
  [types.FETCH_SCHEDULE_SUCCESS]: (
    state: ScheduleState,
    { payload }: Action<typeof state.schedule>
  ): ScheduleState => ({
    ...state,
    loading: false,
    errors: {},
    schedule: payload,
  }),

  [types.FETCH_SCHEDULE_FAILED]: (
    state: ScheduleState,
    { payload }: Action<typeof state.errors>
  ): ScheduleState => ({
    ...state,
    loading: false,
    errors: payload,
  }),

  // ============================================================
  // Update Assignment (Optimistic + Rollback)
  // ============================================================
  [types.UPDATE_ASSIGNMENT_DATE]: (
    state: ScheduleState,
    { payload }: Action<{ assignmentId: string; newShiftStart: string; newShiftEnd: string }>
  ): ScheduleState => {
    const updatedAssignments = state.schedule.assignments.map((assignment) =>
      assignment.id === payload.assignmentId
        ? {
            ...assignment,
            shiftStart: payload.newShiftStart,
            shiftEnd: payload.newShiftEnd,
            isUpdated: true,
          }
        : assignment
    );

    return {
      ...state,
      schedule: {
        ...state.schedule,
        assignments: updatedAssignments,
      },
    };
  },

  [types.UPDATE_ASSIGNMENT_DATE_SUCCESS]: (
    state: ScheduleState
  ): ScheduleState => ({
    ...state,
    loading: false,
    errors: {},
  }),

  [types.UPDATE_ASSIGNMENT_DATE_FAILED]: (
    state: ScheduleState,
    { payload }: Action<typeof state.errors>
  ): ScheduleState => ({
    ...state,
    loading: false,
    errors: payload,
  }),

  [types.UPDATE_ASSIGNMENT_ROLLBACK]: (
    state: ScheduleState,
    { payload }: Action<{ assignmentId: string; originalShiftStart: string; originalShiftEnd: string }>
  ): ScheduleState => {
    const rolledBackAssignments = state.schedule.assignments.map((assignment) =>
      assignment.id === payload.assignmentId
        ? {
            ...assignment,
            shiftStart: payload.originalShiftStart,
            shiftEnd: payload.originalShiftEnd,
            isUpdated: false,
          }
        : assignment
    );

    return {
      ...state,
      schedule: {
        ...state.schedule,
        assignments: rolledBackAssignments,
      },
    };
  },

  // ============================================================
  // Create Assignment
  // ============================================================
  [types.CREATE_ASSIGNMENT_SUCCESS]: (
    state: ScheduleState,
    { payload }: Action<{ shiftStart: string; shiftEnd: string } & any>
  ): ScheduleState => {
    const currentStart = dayjs(state.schedule.scheduleStartDate);
    const currentEnd = dayjs(state.schedule.scheduleEndDate);

    const assignmentStart = dayjs(payload.shiftStart);
    const assignmentEnd = dayjs(payload.shiftEnd);

    let newStart = currentStart;
    let newEnd = currentEnd;

    if (assignmentStart.isValid() && (!currentStart.isValid() || assignmentStart.isBefore(currentStart, 'day'))) {
      newStart = assignmentStart.startOf('day');
    }

    if (assignmentEnd.isValid() && (!currentEnd.isValid() || assignmentEnd.isAfter(currentEnd, 'day'))) {
      newEnd = assignmentEnd.endOf('day');
    }

    return {
      ...state,
      loading: false,
      errors: {},
      schedule: {
        ...state.schedule,
        scheduleStartDate: newStart.isValid() ? newStart.toISOString() : state.schedule.scheduleStartDate,
        scheduleEndDate: newEnd.isValid() ? newEnd.toISOString() : state.schedule.scheduleEndDate,
        assignments: [...state.schedule.assignments, payload as any],
      },
    };
  },

  [types.CREATE_ASSIGNMENT_FAILED]: (
    state: ScheduleState,
    { payload }: Action<typeof state.errors>
  ): ScheduleState => ({
    ...state,
    loading: false,
    errors: payload,
  }),

  // ============================================================
  // Delete Assignment
  // ============================================================
  [types.DELETE_ASSIGNMENT_SUCCESS]: (
    state: ScheduleState,
    { payload }: Action<string>
  ): ScheduleState => ({
    ...state,
    loading: false,
    errors: {},
    schedule: {
      ...state.schedule,
      assignments: state.schedule.assignments.filter((a) => a.id !== payload),
    },
  }),

  [types.DELETE_ASSIGNMENT_FAILED]: (
    state: ScheduleState,
    { payload }: Action<typeof state.errors>
  ): ScheduleState => ({
    ...state,
    loading: false,
    errors: payload,
  }),

  // ============================================================
  // Update Staff Off Days
  // ============================================================
  [types.UPDATE_STAFF_OFF_DAYS_SUCCESS]: (
    state: ScheduleState,
    { payload }: Action<ScheduleInstance>
  ): ScheduleState => ({
    ...state,
    loading: false,
    errors: {},
    schedule: payload,
  }),

  [types.UPDATE_STAFF_OFF_DAYS_FAILED]: (
    state: ScheduleState,
    { payload }: Action<typeof state.errors>
  ): ScheduleState => ({
    ...state,
    loading: false,
    errors: payload,
  }),

  // ============================================================
  // Update Staff Pairs
  // ============================================================
  [types.UPDATE_STAFF_PAIRS_SUCCESS]: (
    state: ScheduleState,
    { payload }: Action<ScheduleInstance>
  ): ScheduleState => ({
    ...state,
    loading: false,
    errors: {},
    schedule: payload,
  }),

  [types.UPDATE_STAFF_PAIRS_FAILED]: (
    state: ScheduleState,
    { payload }: Action<typeof state.errors>
  ): ScheduleState => ({
    ...state,
    loading: false,
    errors: payload,
  }),
};

export default handleActions(scheduleReducer, initialState) as any;

/* eslint-disable @typescript-eslint/no-unused-expressions */
import type { Action } from 'redux-actions';

import { put, takeEvery, call } from 'redux-saga/effects';

import types from './types';
import Logger from '../../utils/logger';
import * as actions from './actions';
import { updateProgress } from '../ui/actions';

import type { Callbacks } from '../../utils/types';
import { scheduleService, createServiceError } from '../../services';

// ============================================================
// Fetch Schedule
// ============================================================
function* asyncFetchSchedule({
  payload: { onSuccess, onError } = {},
}: Action<Callbacks>) {
  yield put(updateProgress());
  try {
    // Call service layer (LocalStorage API)
    const response: Awaited<ReturnType<typeof scheduleService.getSchedule>> =
      yield call(scheduleService.getSchedule);

    yield put(actions.fetchScheduleSuccess(response.data));

    onSuccess && onSuccess(response);
  } catch (err) {
    Logger.error(err);
    const error = createServiceError(err, 'Fetch Schedule');
    onError && onError(error);

    yield put(actions.fetchScheduleFailed());
  } finally {
    yield put(updateProgress(false));
  }
}

// ============================================================
// Update Assignment (Drag & Drop with optimistic update)
// ============================================================
function* asyncUpdateAssignment({
  payload: { assignmentId, newShiftStart, newShiftEnd, callbacks },
}: Action<{
  assignmentId: string;
  newShiftStart: string;
  newShiftEnd: string;
  callbacks?: Callbacks;
}>) {
  yield put(updateProgress());

  try {
    // Call service layer
    const response: Awaited<ReturnType<typeof scheduleService.updateAssignment>> =
      yield call(
        scheduleService.updateAssignment,
        assignmentId,
        newShiftStart,
        newShiftEnd
      );

    yield put(actions.updateAssignmentDateSuccess(response.data));

    callbacks?.onSuccess && callbacks.onSuccess(response);
  } catch (err) {
    Logger.error(err);
    const error = createServiceError(err, 'Update Assignment');

    yield put(actions.updateAssignmentDateFailed(error));
    callbacks?.onError && callbacks.onError(error);

    // Note: Rollback is handled in the drag handler component
  } finally {
    yield put(updateProgress(false));
  }
}

// ============================================================
// Create Assignment
// ============================================================
function* asyncCreateAssignment({
  payload: { staffId, shiftId, shiftStart, shiftEnd, callbacks },
}: Action<{
  staffId: string;
  shiftId: string;
  shiftStart: string;
  shiftEnd: string;
  callbacks?: Callbacks;
}>) {
  yield put(updateProgress());

  try {
    const response: Awaited<ReturnType<typeof scheduleService.createAssignment>> =
      yield call(
        scheduleService.createAssignment,
        staffId,
        shiftId,
        shiftStart,
        shiftEnd
      );

    yield put(actions.createAssignmentSuccess(response.data));

    callbacks?.onSuccess && callbacks.onSuccess(response);
  } catch (err) {
    Logger.error(err);
    const error = createServiceError(err, 'Create Assignment');

    yield put(actions.createAssignmentFailed(error));
    callbacks?.onError && callbacks.onError(error);
  } finally {
    yield put(updateProgress(false));
  }
}

// ============================================================
// Delete Assignment
// ============================================================
function* asyncDeleteAssignment({
  payload: { assignmentId, callbacks },
}: Action<{
  assignmentId: string;
  callbacks?: Callbacks;
}>) {
  yield put(updateProgress());

  try {
    yield call(scheduleService.deleteAssignment, assignmentId);

    yield put(actions.deleteAssignmentSuccess(assignmentId));

    callbacks?.onSuccess && callbacks.onSuccess({ assignmentId });
  } catch (err) {
    Logger.error(err);
    const error = createServiceError(err, 'Delete Assignment');

    yield put(actions.deleteAssignmentFailed(error));
    callbacks?.onError && callbacks.onError(error);
  } finally {
    yield put(updateProgress(false));
  }
}

// ============================================================
// Update Staff Off Days
// ============================================================
function* asyncUpdateStaffOffDays({
  payload: { staffId, offDays, callbacks },
}: Action<{
  staffId: string;
  offDays: string[];
  callbacks?: Callbacks;
}>) {
  yield put(updateProgress());

  try {
    const response: Awaited<ReturnType<typeof scheduleService.updateStaffOffDays>> =
      yield call(scheduleService.updateStaffOffDays, staffId, offDays);

    yield put(actions.updateStaffOffDaysSuccess(response.data));

    callbacks?.onSuccess && callbacks.onSuccess(response);
  } catch (err) {
    Logger.error(err);
    const error = createServiceError(err, 'Update Staff Off Days');

    yield put(actions.updateStaffOffDaysFailed(error));
    callbacks?.onError && callbacks.onError(error);
  } finally {
    yield put(updateProgress(false));
  }
}

// ============================================================
// Update Staff Pairs
// ============================================================
function* asyncUpdateStaffPairs({
  payload: { staffId, pairList, callbacks },
}: Action<{
  staffId: string;
  pairList: Array<{ staffId: string; startDate: string; endDate: string }>;
  callbacks?: Callbacks;
}>) {
  yield put(updateProgress());

  try {
    const response: Awaited<ReturnType<typeof scheduleService.updateStaffPairs>> =
      yield call(scheduleService.updateStaffPairs, staffId, pairList);

    yield put(actions.updateStaffPairsSuccess(response.data));

    callbacks?.onSuccess && callbacks.onSuccess(response);
  } catch (err) {
    Logger.error(err);
    const error = createServiceError(err, 'Update Staff Pairs');

    yield put(actions.updateStaffPairsFailed(error));
    callbacks?.onError && callbacks.onError(error);
  } finally {
    yield put(updateProgress(false));
  }
}

// ============================================================
// Register Sagas
// ============================================================
const scheduleSagas = [
  takeEvery(types.FETCH_SCHEDULE, asyncFetchSchedule),
  takeEvery(types.UPDATE_ASSIGNMENT_DATE_REQUEST, asyncUpdateAssignment),
  takeEvery(types.CREATE_ASSIGNMENT_REQUEST, asyncCreateAssignment),
  takeEvery(types.DELETE_ASSIGNMENT_REQUEST, asyncDeleteAssignment),
  takeEvery(types.UPDATE_STAFF_OFF_DAYS_REQUEST, asyncUpdateStaffOffDays),
  takeEvery(types.UPDATE_STAFF_PAIRS_REQUEST, asyncUpdateStaffPairs),
];

export default scheduleSagas;

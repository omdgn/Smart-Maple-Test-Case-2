/* eslint-disable @typescript-eslint/no-explicit-any */
import dayjs from 'dayjs';
import type { EventDropArg } from '@fullcalendar/core';
import {
  updateAssignmentDate,
  updateAssignmentDateRequest,
  updateAssignmentRollback,
} from '../../store/schedule/actions';
import { showSuccess, showError } from '../../utils/toast';

// ISO formatı normalize et (API typo'ları için)
const normalizeISODate = (dateStr: string): string => {
  if (!dateStr) return dateStr;
  // T0XX: formatını TXX: yap (017 → 17)
  return dateStr.replace(/T0(\d{2}):/, 'T$1:');
};

/**
 * Event drag & drop handler with optimistic update
 *
 * Flow:
 * 1. User drags event → UI updates immediately (optimistic)
 * 2. API call starts in background
 * 3. If API succeeds → Keep the update
 * 4. If API fails → Rollback to original state + show error
 */
export const createEventDropHandler = (dispatch: any) => {
  return (info: EventDropArg) => {
    const { event, revert } = info;

    try {
      // Get new and old dates
      const newDate = dayjs(event.start);
      const oldDate = dayjs(info.oldEvent.start);

      // Calculate day difference
      const dayDiff = newDate.diff(oldDate, 'day');

      // Get old assignment dates
      const oldShiftStart = info.oldEvent.extendedProps.shiftStart;
      const oldShiftEnd = info.oldEvent.extendedProps.shiftEnd;

      // Normalize ISO format
      const normalizedShiftStart = normalizeISODate(oldShiftStart);
      const normalizedShiftEnd = normalizeISODate(oldShiftEnd);

      // Calculate new dates (keep time, change day)
      const newShiftStart = dayjs(normalizedShiftStart)
        .add(dayDiff, 'day')
        .toISOString();
      const newShiftEnd = dayjs(normalizedShiftEnd)
        .add(dayDiff, 'day')
        .toISOString();

      // ============================================================
      // OPTIMISTIC UPDATE PATTERN
      // ============================================================

      // 1. Update UI immediately (optimistic)
      dispatch(updateAssignmentDate(event.id, newShiftStart, newShiftEnd));

      // 2. Make API call in background
      const callbacks = {
        onSuccess: () => {
          // Success - show confirmation
          showSuccess('Vardiya başarıyla güncellendi!');
          console.log('✅ Assignment updated successfully');
        },
        onError: (error: any) => {
          // Error - rollback UI to original state
          console.error('❌ Failed to update assignment:', error);

          // Rollback Redux state
          dispatch(
            updateAssignmentRollback(
              event.id,
              normalizedShiftStart,
              normalizedShiftEnd
            )
          );

          // Rollback calendar UI
          revert();

          // Show error notification
          const errorMessage = error?.message || 'Vardiya güncellenemedi!';
          showError(errorMessage);
        },
      };

      // Call with explicit type cast (redux-actions runtime supports this)
      dispatch(
        (updateAssignmentDateRequest as any)(
          event.id,
          newShiftStart,
          newShiftEnd,
          callbacks
        )
      );
    } catch (error) {
      console.error('Error updating event date:', error);
      // Revert on unexpected error
      revert();
    }
  };
};

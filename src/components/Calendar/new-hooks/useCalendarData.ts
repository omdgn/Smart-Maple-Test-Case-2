/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState, useMemo } from "react";
import dayjs from "dayjs";
import type { EventInput } from "@fullcalendar/core/index.js";
import type { ScheduleInstance } from "../../../models/schedule";
import { getValidDates, getDatesBetween } from "../new-utils/dateHelpers";
import { generateStaffBasedEvents } from "../new-utils/eventGenerator";

// NEW - Calendar data yönetimi için custom hook
export const useCalendarData = (
  schedule: ScheduleInstance,
  selectedStaffId: string | null
) => {
  const [events, setEvents] = useState<EventInput[]>([]);
  const [highlightedDates, setHighlightedDates] = useState<string[]>([]);

  // NEW - Valid dates cache (useMemo ile, dayCellContent'te her gün için çağrılmasın)
  const validDatesArray = useMemo(() => {
    return getValidDates(schedule?.scheduleStartDate, schedule?.scheduleEndDate);
  }, [schedule]);

  // NEW - Calendar event'lerini oluştur
  const generateCalendar = () => {
    if (!selectedStaffId) return;

    const works = generateStaffBasedEvents(schedule, selectedStaffId);

    const offDays = schedule?.staffs?.find(
      (staff) => staff.id === selectedStaffId
    )?.offDays;

    const dates = getDatesBetween(
      dayjs(schedule.scheduleStartDate).format("DD.MM.YYYY"),
      dayjs(schedule.scheduleEndDate).format("DD.MM.YYYY")
    );

    let highlighted: string[] = [];

    dates.forEach((date) => {
      const transformedDate = dayjs(date, "DD-MM-YYYY").format("DD.MM.YYYY");
      if (offDays?.includes(transformedDate)) highlighted.push(date);
    });

    setHighlightedDates(highlighted);
    setEvents(works);
  };

  useEffect(() => {
    if (!schedule?.scheduleStartDate || !selectedStaffId) return;
    generateCalendar();
  }, [selectedStaffId, schedule]);

  return {
    events,
    highlightedDates,
    validDatesArray,
  };
};

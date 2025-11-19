import dayjs from "dayjs";
import type { EventInput } from "@fullcalendar/core/index.js";
import type { ScheduleInstance } from "../../../models/schedule";
import { normalizeISODate, getValidDates } from "./dateHelpers";
import { getShiftById, getAssignmentById } from "./scheduleHelpers";

// Staff color classes defined in profileCalendar.scss (bg-one, bg-two, ...)
const STAFF_COLOR_CLASSES = [
  "bg-one",
  "bg-two",
  "bg-three",
  "bg-four",
  "bg-five",
  "bg-six",
  "bg-seven",
  "bg-eight",
  "bg-nine",
  "bg-ten",
  "bg-eleven",
  "bg-twelve",
  "bg-thirteen",
  "bg-fourteen",
  "bg-fifteen",
  "bg-sixteen",
  "bg-seventeen",
  "bg-eighteen",
  "bg-nineteen",
  "bg-twenty",
  "bg-twenty-one",
  "bg-twenty-two",
  "bg-twenty-three",
  "bg-twenty-four",
  "bg-twenty-five",
  "bg-twenty-six",
  "bg-twenty-seven",
  "bg-twenty-eight",
  "bg-twenty-nine",
  "bg-thirty",
  "bg-thirty-one",
  "bg-thirty-two",
  "bg-thirty-three",
  "bg-thirty-four",
  "bg-thirty-five",
  "bg-thirty-six",
  "bg-thirty-seven",
  "bg-thirty-eight",
  "bg-thirty-nine",
  "bg-forty",
] as const;

// NEW - Staff bazlı calendar event'leri oluştur
export const generateStaffBasedEvents = (
  schedule: ScheduleInstance,
  selectedStaffId: string | null
): EventInput[] => {
  const works: EventInput[] = [];

  if (!selectedStaffId) return works;

  const filteredAssignments = schedule?.assignments?.filter(
    (assign) => assign.staffId === selectedStaffId
  ) || [];

  for (let i = 0; i < filteredAssignments.length; i++) {
    const assignment = filteredAssignments[i];

    // NEW - ISO formatı normalize et (API typo'ları için)
    const normalizedShiftStart = normalizeISODate(assignment?.shiftStart);

    // NEW - Tarih parse defensive, invalid ISO formatları düzelt
    const parsedDate = dayjs.utc(normalizedShiftStart);

    // NEW - Invalid date kontrolü, skip et
    if (!parsedDate.isValid()) {
      console.warn(`Invalid date for assignment ${assignment?.id}:`, assignment?.shiftStart);
      continue;
    }

    const assignmentDate = parsedDate.format("YYYY-MM-DD");
    const validDatesArray = getValidDates(schedule?.scheduleStartDate, schedule?.scheduleEndDate);
    const isValidDate = validDatesArray.includes(assignmentDate);

    const shift = getShiftById(schedule, assignment?.shiftId);

    // NEW - Shift yoksa event oluşturma (title undefined olur)
    if (!shift?.name) {
      console.warn(`Shift not found for assignment ${assignment?.id}`);
      continue;
    }

    // NEW - Staff bilgisini bul (popup için)
    const staff = schedule?.staffs?.find((s) => s.id === assignment?.staffId);

    // Determine staff color class based on index
    const staffIndex = schedule?.staffs?.findIndex(
      (s) => s.id === assignment?.staffId
    );
    const colorClass =
      staffIndex !== undefined &&
      staffIndex !== -1 &&
      STAFF_COLOR_CLASSES.length > 0
        ? STAFF_COLOR_CLASSES[staffIndex % STAFF_COLOR_CLASSES.length]
        : "";

    const work = {
      id: assignment?.id,
      title: shift.name,
      duration: "01:00",
      date: assignmentDate,
      staffId: assignment?.staffId,
      shiftId: assignment?.shiftId,
      extendedProps: {
        staffName: staff?.name,
        shiftName: shift.name,
        // Assignment date range (full ISO strings) - used for drag & drop logic
        shiftStart: assignment?.shiftStart,
        shiftEnd: assignment?.shiftEnd,
        // Shift definition times (HH:mm) - used for UI display
        shiftDisplayStart: shift.shiftStart,
        shiftDisplayEnd: shift.shiftEnd,
        assignmentDate: parsedDate.format("DD.MM.YYYY"),
      },
      className: `event ${shift.name === "Morning" ? "event-morning" : "event-night"} ${
        getAssignmentById(schedule, assignment?.id)?.isUpdated ? "highlight" : ""
      } ${!isValidDate ? "invalid-date" : ""} ${colorClass}`,
    };
    works.push(work);
  }

  return works;
};

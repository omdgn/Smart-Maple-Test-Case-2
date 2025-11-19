import dayjs from "dayjs";

// NEW - ISO date string normalize (017:30 → 17:30 gibi typo'ları düzelt)
export const normalizeISODate = (dateStr: string): string => {
  if (!dateStr) return dateStr;
  // NEW - T0XX: formatını TXX: yap (017 → 17)
  return dateStr.replace(/T0(\d{2}):/, 'T$1:');
};

// NEW - İki tarih arasındaki tüm günleri döndür
export const getDatesBetween = (startDate: string, endDate: string): string[] => {
  const dates: string[] = [];
  let current = dayjs(startDate, "DD.MM.YYYY", true);
  const end = dayjs(endDate, "DD.MM.YYYY", true);

  if (!current.isValid() || !end.isValid()) return [];

  while (current.isBefore(end, 'day') || current.isSame(end, 'day')) {
    dates.push(current.format("DD-MM-YYYY"));
    current = current.add(1, 'day');
  }

  return dates;
};

// NEW - Schedule'ın geçerli tarih aralığını döndür
export const getValidDates = (scheduleStartDate?: string, scheduleEndDate?: string): string[] => {
  const dates: string[] = [];
  if (!scheduleStartDate || !scheduleEndDate) {
    return dates;
  }

  let currentDate = dayjs(scheduleStartDate);
  while (
    currentDate.isBefore(scheduleEndDate) ||
    currentDate.isSame(scheduleEndDate)
  ) {
    dates.push(currentDate.format("YYYY-MM-DD"));
    currentDate = currentDate.add(1, "day");
  }

  return dates;
};

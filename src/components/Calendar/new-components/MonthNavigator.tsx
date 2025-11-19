
import { useState, useRef, useEffect } from "react";
import dayjs from "dayjs";

type MonthNavigatorProps = {
  currentDate: Date;
  scheduleStartDate: string;
  scheduleEndDate: string;
  onMonthChange: (date: Date) => void;
  onToday: () => void;
};

// NEW - Month navigator component (dropdown + navigation + today button)
export const MonthNavigator = ({
  currentDate,
  scheduleStartDate,
  scheduleEndDate,
  onMonthChange,
  onToday,
}: MonthNavigatorProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // NEW - Generate available months (2025 + 2026 ayları)
  const getAvailableMonths = () => {
    const months: Array<{ date: Date; label: string; key: string; disabled?: boolean }> = [];

    // Schedule start ve end tarihleri
    const scheduleStart = dayjs(scheduleStartDate).startOf("month");
    const scheduleEnd = dayjs(scheduleEndDate).startOf("month");

    // 2025 Ocak'tan başlayıp 2026 Aralık'a kadar tüm ayları ekle
    const start = dayjs("2025-01-01").startOf("month");
    const end = dayjs("2026-12-31").startOf("month");

    let current = start;

    while (current.isBefore(end) || current.isSame(end, "month")) {
      // Schedule aralığı dışındaki ayları disabled yaptık.
      const isDisabled = current.isBefore(scheduleStart) || current.isAfter(scheduleEnd);

      months.push({
        date: current.toDate(),
        label: current.format("MMMM YYYY"),
        key: current.format("YYYY-MM"),
        disabled: isDisabled,
      });
      current = current.add(1, "month");
    }

    return months;
  };

  const availableMonths = getAvailableMonths();
  const currentMonth = dayjs(currentDate);
  const currentLabel = currentMonth.format("MMMM YYYY");

  // NEW - Today date
  const today = dayjs();

  // NEW - Check if we can navigate prev/next
  const canGoPrev = currentMonth.isAfter(dayjs(scheduleStartDate).startOf("month"));
  const canGoNext = currentMonth.isBefore(dayjs(scheduleEndDate).startOf("month"));

  // NEW - Click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handlePrev = () => {
    if (canGoPrev) {
      onMonthChange(currentMonth.subtract(1, "month").toDate());
    }
  };

  const handleNext = () => {
    if (canGoNext) {
      onMonthChange(currentMonth.add(1, "month").toDate());
    }
  };

  return (
    <div className="flex items-center gap-2">
      {/* NEW - Previous Button */}
      <button
        onClick={handlePrev}
        disabled={!canGoPrev}
        className="w-9 h-9 flex items-center justify-center rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white transition-colors"
        aria-label="Önceki ay"
      >
        <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      {/* NEW - Month Dropdown */}
      <div ref={dropdownRef} className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="min-w-[180px] flex items-center justify-between gap-3 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:border-[#19979c] focus:outline-none focus:ring-2 focus:ring-[#19979c] focus:border-transparent transition-all"
        >
          <div className="flex items-center gap-2">
            <svg
              className="w-5 h-5 text-gray-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <span className="text-sm font-medium text-gray-700 capitalize">{currentLabel}</span>
          </div>
          <svg
            className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${
              isOpen ? "transform rotate-180" : ""
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {/* NEW - Dropdown Menu */}
        {isOpen && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-80 overflow-y-auto">
            <div className="py-1">
              {availableMonths.map((month) => {
                const isSelected = month.key === currentMonth.format("YYYY-MM");
                const isDisabled = month.disabled || false;

                return (
                  <button
                    key={month.key}
                    onClick={() => {
                      if (!isDisabled) {
                        onMonthChange(month.date);
                        setIsOpen(false);
                      }
                    }}
                    disabled={isDisabled}
                    className={`w-full flex items-center justify-between px-4 py-2.5 transition-colors ${
                      isDisabled
                        ? "opacity-40 cursor-not-allowed"
                        : "hover:bg-gray-50 cursor-pointer"
                    } ${isSelected ? "bg-[#19979c]/5" : ""}`}
                  >
                    <span
                      className={`text-sm font-medium capitalize ${
                        isSelected ? "text-[#19979c]" : isDisabled ? "text-gray-400" : "text-gray-700"
                      }`}
                    >
                      {month.label}
                    </span>
                    {isSelected && !isDisabled && (
                      <svg
                        className="w-5 h-5 text-[#19979c]"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* NEW - Next Button */}
      <button
        onClick={handleNext}
        disabled={!canGoNext}
        className="w-9 h-9 flex items-center justify-center rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white transition-colors"
        aria-label="Sonraki ay"
      >
        <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* NEW - Today Button - Bugünün tarihini her zaman gösterir ve tıklanabilir */}
      <button
        onClick={onToday}
        className="ml-2 px-4 py-2 bg-[#19979c] text-white text-sm font-medium rounded-lg hover:bg-[#157e82] focus:outline-none focus:ring-2 focus:ring-[#19979c] focus:ring-offset-2 transition-colors flex items-center gap-2"
        title={`Bugüne git: ${today.format('DD MMMM YYYY')}`}
      >
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
        <span>Bugün ({today.format('DD MMM')})</span>
      </button>
    </div>
  );
};

/* eslint-disable @typescript-eslint/no-explicit-any */

import { useEffect, useRef, useState } from "react";

import type { ScheduleInstance } from "../../models/schedule";
import type { UserInstance } from "../../models/user";

import FullCalendar from "@fullcalendar/react";

import interactionPlugin from "@fullcalendar/interaction";
import dayGridPlugin from "@fullcalendar/daygrid";

import "../profileCalendar.scss";

import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import customParseFormat from "dayjs/plugin/customParseFormat";

import EventDetailModal from "./new-EventDetailModal";

// NEW - Redux hooks ve drag handler import
import { useDispatch } from "react-redux";
import { createEventDropHandler } from "./new-eventDragHandlers";

// NEW - Custom hooks
import { useCalendarData } from "./new-hooks/useCalendarData";
import { usePairDates } from "./new-hooks/usePairDates";

// NEW - Components
import { RenderEventContent } from "./new-components/RenderEventContent";
import { StaffDetailSidebar } from "./new-components/StaffDetailSidebar";
import { StaffDropdown } from "./new-components/StaffDropdown";
import { MonthNavigator } from "./new-components/MonthNavigator";

dayjs.extend(utc);
dayjs.extend(isSameOrBefore);
dayjs.extend(customParseFormat);

type CalendarContainerProps = {
  schedule: ScheduleInstance;
  auth: UserInstance;
};

const CalendarContainer = ({ schedule, auth }: CalendarContainerProps) => {
  const calendarRef = useRef<FullCalendar>(null);

  const [selectedStaffId, setSelectedStaffId] = useState<string | null>(null);
  // NEW - Modal state: seçili event bilgisi
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  // NEW - Sidebar state: açık/kapalı durumu (desktop'ta açık, mobilde kapalı başlar)
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  // NEW - Current month state (for month navigator)
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());

  // NEW - Redux dispatch ve event drop handler
  const dispatch = useDispatch();
  const handleEventDrop = createEventDropHandler(dispatch);

  // NEW - İlk mount tracking (takvim navigation'ı sadece ilk yüklemede olsun)
  const isInitialMount = useRef(true);

  // NEW - Custom hooks ile data yönetimi
  const { events, highlightedDates, validDatesArray } = useCalendarData(schedule, selectedStaffId);
  const pairDatesWithStaff = usePairDates(selectedStaffId, schedule);

  const getPlugins = () => {
    const plugins = [dayGridPlugin];
    plugins.push(interactionPlugin);
    return plugins;
  };

  useEffect(() => {
    if (!schedule?.scheduleStartDate) return; // NEW - Schedule yoksa calisma

    // NEW - SADECE ilk mount'ta çalışsın (event drag sonrası schedule güncellenince tekrar tetiklenmesin)
    if (isInitialMount.current) {
      // NEW - İlk staff'ı seç
      const firstStaffId = schedule?.staffs?.[0]?.id;
      setSelectedStaffId(firstStaffId);
      isInitialMount.current = false;
    }
  }, [schedule]);

  // NEW - Event click handler: modal aç
  const handleEventClick = (clickInfo: any) => {
    const { event } = clickInfo;
    setSelectedEvent({
      title: event.title,
      ...event.extendedProps,
    });
  };

  // NEW - Modal kapat
  const closeModal = () => {
    setSelectedEvent(null);
  };

  // NEW - Title update effect (staff değişiminde de çalışsın)
  // NEDEN? datesSet sadece görünüm değişiminde tetiklenir, staff değişiminde değil
  useEffect(() => {
    if (!schedule?.scheduleStartDate) return;

    // NEW - requestAnimationFrame ile ertele, FullCalendar render bitsin
    requestAnimationFrame(() => {
      const titleEl = document.querySelector(".fc-toolbar-title") as HTMLElement | null;

      if (titleEl && calendarRef.current) {
        const api = calendarRef.current.getApi();
        const centerDate = api.getDate();
        const viewMonth = dayjs(centerDate).startOf("month");
        const todayMonth = dayjs().startOf("month");
        const monthDiff = viewMonth.diff(todayMonth, "month");

        let statusLabel = "";
        if (monthDiff < 0) {
          statusLabel = " (Geçmiş ay)";
        } else if (monthDiff > 0) {
          statusLabel = " (Gelecek ay)";
        }

        titleEl.textContent = `${dayjs(centerDate).format("MMMM YYYY")}${statusLabel}`;
      }
    });
  }, [selectedStaffId, schedule]); // Staff veya schedule değişince güncelle

  // NEW - Staff seçildiğinde sidebar'ı aç (farklı staff seçildiğinde)
  const handleStaffSelect = (staffId: string) => {
    const isDifferentStaff = staffId !== selectedStaffId;
    setSelectedStaffId(staffId);
    // Farklı bir staff seçildiğinde sidebar'ı aç
    if (isDifferentStaff) {
      setIsSidebarOpen(true);
    }
  };

  // NEW - Toggle sidebar (hamburger menu için)
  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  // NEW - Month change handler
  const handleMonthChange = (date: Date) => {
    setCurrentMonth(date);
    const api = calendarRef.current?.getApi();
    if (api) {
      api.gotoDate(date);
    }
  };

  // NEW - Today button handler
  const handleToday = () => {
    const today = new Date();
    setCurrentMonth(today);
    const api = calendarRef.current?.getApi();
    if (api) {
      api.gotoDate(today);
    }
  };

  return (
    <div className="calendar-section">
      <div className="staff-calendar-container">
        {/* NEW - Staff Detail Sidebar */}
        <StaffDetailSidebar
          schedule={schedule}
          staffId={selectedStaffId}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        {/* NEW - Main Content */}
        <div className="flex-1 flex flex-col min-w-0">
        {/* NEW - Toolbar: Staff Selector + Month Navigator */}
        <div className="bg-white border-b border-gray-200 p-4">
          <div className="flex flex-wrap items-center gap-4">
            {/* NEW - Hamburger Menu Button (Desktop'ta sidebar toggle) */}
            <button
              onClick={toggleSidebar}
              className="lg:flex hidden items-center justify-center w-10 h-10 rounded-lg hover:bg-gray-100 transition-colors text-gray-700"
              aria-label="Toggle Sidebar"
            >
              {isSidebarOpen ? (
                // Close icon
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M11 19l-7-7 7-7m8 14l-7-7 7-7"
                  />
                </svg>
              ) : (
                // Open icon
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13 5l7 7-7 7M5 5l7 7-7 7"
                  />
                </svg>
              )}
            </button>

            {/* NEW - Staff Dropdown */}
            <StaffDropdown
              staffs={schedule?.staffs || []}
              selectedStaffId={selectedStaffId}
              onStaffSelect={handleStaffSelect}
            />

            {/* NEW - Month Navigator with Today Button */}
            {schedule?.scheduleStartDate && schedule?.scheduleEndDate && (
              <MonthNavigator
                currentDate={currentMonth}
                scheduleStartDate={schedule.scheduleStartDate}
                scheduleEndDate={schedule.scheduleEndDate}
                onMonthChange={handleMonthChange}
                onToday={handleToday}
              />
            )}
          </div>
        </div>

        {/* NEW - Calendar */}
        <div className="calendar-wrapper">
          <FullCalendar
          ref={calendarRef}
          locale={auth.language}
          plugins={getPlugins()}
          headerToolbar={false}
          contentHeight={400}
          handleWindowResize={true}
          selectable={true}
          editable={true}
          eventOverlap={true}
          eventDurationEditable={false}
          initialView="dayGridMonth"
          events={events}
          firstDay={1}
          dayMaxEventRows={4}
          fixedWeekCount={true}
          showNonCurrentDates={true}
          eventContent={(eventInfo: any) => (
            <RenderEventContent eventInfo={eventInfo} />
          )}
          eventClick={handleEventClick}
          eventDrop={handleEventDrop}
          dayCellContent={({ date }) => {
            const found = validDatesArray.includes(dayjs(date).format("YYYY-MM-DD"));
            const isHighlighted = highlightedDates.includes(dayjs(date).format("DD-MM-YYYY"));

            const formattedDate = dayjs(date).format("DD-MM-YYYY");
            const pairDataList = pairDatesWithStaff.filter((p) => p.date === formattedDate);

            const pairClasses = pairDataList.length === 1
              ? `highlightedPair-${pairDataList[0].pairIndex}-bottom` // Tek pair: sadece bottom
              : pairDataList.slice(0, 2).map((p, idx) =>
                  `highlightedPair-${p.pairIndex}-${idx === 0 ? 'top' : 'bottom'}`
                ).join(' '); // Çoklu: top + bottom

            return (
              <div
                className={`${found ? "" : "date-range-disabled"} ${
                  isHighlighted ? "highlighted-date-orange" : ""
                } ${pairClasses}`}
              >
                {dayjs(date).date()}
              </div>
            );
          }}
        />
        </div>
        </div>

        {/* NEW - Event detail modal component */}
        <EventDetailModal event={selectedEvent} onClose={closeModal} />
      </div>
    </div>
  );
};

export default CalendarContainer;

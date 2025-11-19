import { useState } from "react";
import type { ScheduleInstance } from "../../../models/schedule";
import { calculateMonthlyStats, calculateOverallStats } from "../new-utils/staffStatistics";
import { AssignmentModal } from "./AssignmentModal";
import { OffDaysPanel } from "./OffDaysPanel";
import { PairsModal } from "./PairsModal";

type StaffDetailSidebarProps = {
  schedule: ScheduleInstance;
  staffId: string | null;
  isOpen: boolean;
  onClose: () => void;
};

// NEW - Staff detay sidebar component
export const StaffDetailSidebar = ({
  schedule,
  staffId,
  isOpen,
  onClose,
}: StaffDetailSidebarProps) => {
  // NEW - Modal states
  const [isAssignmentModalOpen, setIsAssignmentModalOpen] = useState(false);
  const [isOffDaysModalOpen, setIsOffDaysModalOpen] = useState(false);
  const [isPairsModalOpen, setIsPairsModalOpen] = useState(false);

  // NEW - Staff yoksa hiçbir şey gösterme
  if (!staffId) return null;

  const staff = schedule?.staffs?.find((s) => s.id === staffId);
  if (!staff) return null;

  const monthlyStats = calculateMonthlyStats(schedule, staffId);
  const overallStats = calculateOverallStats(schedule, staffId);

  // Get staff assignments
  const staffAssignments = schedule?.assignments?.filter((a) => a.staffId === staffId) || [];

  // NEW - Staff'ın baş harflerini al (avatar için)
  const getInitials = (name: string) => {
    const parts = name.split(" ");
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  // NEW - Avatar rengi (staff id'sine göre deterministic)
  const getAvatarColor = (id: string) => {
    const colors = [
      "bg-blue-500",
      "bg-green-500",
      "bg-purple-500",
      "bg-pink-500",
      "bg-indigo-500",
      "bg-teal-500",
    ];
    const index = id.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[index % colors.length];
  };

  return (
    <>
      {/* NEW - Overlay (sadece mobilde görünür) */}
      <div
        className={`fixed inset-0 bg-black/20 z-40 lg:hidden transition-opacity duration-200 ${
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />

      {/* NEW - Sidebar / Modal */}
      <div
        className={`staff-detail-sidebar fixed lg:relative top-0 left-0 h-screen lg:h-auto lg:max-h-[500px] bg-white/95 border border-gray-200 rounded-2xl shadow-xl z-50 lg:z-auto transition-all duration-300 ease-in-out flex flex-col lg:flex-shrink-0 overflow-hidden ${
          isOpen
            ? "w-full lg:w-[320px] translate-x-0"
            : "w-0 -translate-x-full lg:w-0 lg:translate-x-0 lg:border-none"
        }`}
      >
        {/* NEW - Header (kapatma butonu her zaman görünür) */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50 flex-shrink-0">
          <h3 className="text-lg font-semibold text-gray-800">Personel Detayı</h3>
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onClose();
            }}
            type="button"
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-200 transition-colors text-gray-600 cursor-pointer lg:hidden"
            aria-label="Kapat"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>

        {/* NEW - Scrollable content */}
        <div
          className="overflow-y-auto overflow-x-hidden flex-1 p-4 space-y-4"
          style={{ maxHeight: "calc(100vh - 73px)" }}
        >
          {/* NEW - Staff Card */}
          <div className="bg-gradient-to-br from-[#19979c] to-[#157e82] rounded-lg p-4 text-white shadow-md">
            <div className="flex items-center gap-3 mb-3">
              {/* NEW - Avatar */}
              <div
                className={`w-12 h-12 rounded-full ${getAvatarColor(
                  staff.id
                )} flex items-center justify-center text-white font-bold text-sm shadow-md`}
              >
                {getInitials(staff.name)}
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-base capitalize">{staff.name}</h4>
                <p className="text-xs text-white/80">ID: {staff.id.slice(0, 8)}...</p>
              </div>
            </div>
          </div>

          {/* NEW - Genel İstatistikler */}
          <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
            <h5 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 text-[#19979c]"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
              </svg>
              Genel Özet
            </h5>
            <div className="space-y-2">
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-xs text-gray-600">Toplam Vardiya</span>
                <span className="text-sm font-semibold text-gray-800">
                  {overallStats.totalShifts}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-xs text-gray-600 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-gradient-to-r from-yellow-300 to-orange-500"></span>
                  Sabah Vardiyası
                </span>
                <span className="text-sm font-semibold text-gray-800">
                  {overallStats.morningShifts}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-xs text-gray-600 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-gradient-to-r from-slate-800 to-blue-700"></span>
                  Gece Vardiyası
                </span>
                <span className="text-sm font-semibold text-gray-800">
                  {overallStats.nightShifts}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-xs text-gray-600">İzin Günleri</span>
                <span className="text-sm font-semibold text-orange-600">
                  {overallStats.totalOffDays}
                </span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-xs text-gray-600">Pair Sayısı</span>
                <span className="text-sm font-semibold text-gray-800">
                  {overallStats.pairCount}
                </span>
              </div>
            </div>
          </div>

          {/* NEW - Quick Actions */}
          <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
            <h5 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 text-[#19979c]"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z"
                  clipRule="evenodd"
                />
              </svg>
              Hızlı İşlemler
            </h5>
            <div className="space-y-2">
              <button
                onClick={() => setIsAssignmentModalOpen(true)}
                className="w-full flex items-center justify-between px-3 py-2 bg-[#19979c] hover:bg-[#157e82] text-white rounded-lg transition-colors text-sm"
              >
                <span className="flex items-center gap-2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Vardiya Ekle
                </span>
              </button>

              <button
                onClick={() => setIsOffDaysModalOpen(true)}
                className="w-full flex items-center justify-between px-3 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-colors text-sm"
              >
                <span className="flex items-center gap-2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"
                      clipRule="evenodd"
                    />
                  </svg>
                  İzin Günlerini Yönet
                </span>
              </button>

              <button
                onClick={() => setIsPairsModalOpen(true)}
                className="w-full flex items-center justify-between px-3 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg transition-colors text-sm"
              >
                <span className="flex items-center gap-2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" />
                  </svg>
                  Eşleşmeleri Yönet
                </span>
              </button>
            </div>
          </div>

          {/* NEW - Pair Bilgileri */}
          {staff.pairList && staff.pairList.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
              <h5 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 text-[#19979c]"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" />
                </svg>
                Çalışma Arkadaşları
              </h5>
              <div className="space-y-2">
                {staff.pairList.map((pair, index) => {
                  // NEW - Pair staff bilgisini bul
                  const pairStaff = schedule?.staffs?.find((s) => s.id === pair.staffId);
                  const pairColors = [
                    "bg-green-500",
                    "bg-red-500",
                    "bg-blue-500",
                    "bg-purple-500",
                    "bg-pink-500",
                  ];
                  const pairColor = pairColors[index % pairColors.length];

                  return (
                    <div
                      key={index}
                      className="flex items-center gap-3 p-2 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                    >
                      {/* NEW - Pair color indicator */}
                      <div className={`w-1 h-10 ${pairColor} rounded-full`}></div>

                      {/* NEW - Pair info */}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-gray-800 truncate capitalize">
                          {pairStaff?.name || "Bilinmeyen"}
                        </p>
                        <p className="text-[10px] text-gray-500">
                          {pair.startDate} - {pair.endDate}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* NEW - Aylık İstatistikler */}
          <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
            <h5 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 text-[#19979c]"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"
                  clipRule="evenodd"
                />
              </svg>
              Aylık Dağılım
            </h5>
            <div className="space-y-3">
              {monthlyStats.length === 0 ? (
                <p className="text-xs text-gray-500 text-center py-4">
                  Henüz vardiya bulunmuyor
                </p>
              ) : (
                monthlyStats.map((stat, index) => (
                  <div
                    key={index}
                    className="border border-gray-100 rounded-lg p-3 hover:border-[#19979c] transition-colors"
                  >
                    <div className="flex justify-between items-center mb-2">
                      <h6 className="text-xs font-semibold text-gray-700 capitalize">
                        {stat.month}
                      </h6>
                      <span className="text-xs font-bold text-[#19979c]">
                        {stat.totalShifts} vardiya
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded px-2 py-1.5">
                        <p className="text-[10px] text-gray-600 mb-0.5">Sabah</p>
                        <p className="text-xs font-semibold text-gray-800">
                          {stat.morningShifts}
                        </p>
                      </div>
                      <div className="bg-gradient-to-br from-slate-50 to-blue-50 rounded px-2 py-1.5">
                        <p className="text-[10px] text-gray-600 mb-0.5">Gece</p>
                        <p className="text-xs font-semibold text-gray-800">
                          {stat.nightShifts}
                        </p>
                      </div>
                      <div className="bg-orange-50 rounded px-2 py-1.5">
                        <p className="text-[10px] text-gray-600 mb-0.5">İzin</p>
                        <p className="text-xs font-semibold text-orange-600">
                          {stat.offDays}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* NEW - CRUD Modals */}
        <AssignmentModal
          isOpen={isAssignmentModalOpen}
          onClose={() => setIsAssignmentModalOpen(false)}
          staffId={staffId}
          staffName={staff.name}
          shifts={schedule?.shifts || []}
          existingAssignments={staffAssignments}
           offDays={staff.offDays || []}
          mode="create"
        />

        <OffDaysPanel
          isOpen={isOffDaysModalOpen}
          onClose={() => setIsOffDaysModalOpen(false)}
          staffId={staffId}
          staffName={staff.name}
          offDays={staff.offDays || []}
          scheduleStartDate={schedule?.scheduleStartDate || ""}
          scheduleEndDate={schedule?.scheduleEndDate || ""}
          existingAssignments={staffAssignments}
        />

        <PairsModal
          isOpen={isPairsModalOpen}
          onClose={() => setIsPairsModalOpen(false)}
          staffId={staffId}
          staffName={staff.name}
          pairList={staff.pairList || []}
          allStaffs={schedule?.staffs || []}
          scheduleStartDate={schedule?.scheduleStartDate || ""}
          scheduleEndDate={schedule?.scheduleEndDate || ""}
        />
      </div>
    </>
  );
};

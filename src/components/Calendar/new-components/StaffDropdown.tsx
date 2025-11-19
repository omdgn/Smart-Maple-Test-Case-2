/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useRef, useEffect } from "react";

type StaffDropdownProps = {
  staffs: any[];
  selectedStaffId: string | null;
  onStaffSelect: (staffId: string) => void;
};

// NEW - Staff dropdown component
export const StaffDropdown = ({
  staffs,
  selectedStaffId,
  onStaffSelect,
}: StaffDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedStaff = staffs.find((s) => s.id === selectedStaffId);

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

  // NEW - Avatar color (consistent with sidebar)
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

  // NEW - Get initials
  const getInitials = (name: string) => {
    const parts = name.split(" ");
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <div ref={dropdownRef} className="relative">
      {/* NEW - Dropdown Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full min-w-[240px] flex items-center justify-between gap-3 px-4 py-2.5 bg-white border border-gray-300 rounded-lg hover:border-[#19979c] focus:outline-none focus:ring-2 focus:ring-[#19979c] focus:border-transparent transition-all"
      >
        <div className="flex items-center gap-3 flex-1 min-w-0">
          {selectedStaff ? (
            <>
              {/* NEW - Avatar */}
              <div
                className={`w-8 h-8 rounded-full ${getAvatarColor(
                  selectedStaff.id
                )} flex items-center justify-center text-white font-bold text-xs flex-shrink-0`}
              >
                {getInitials(selectedStaff.name)}
              </div>
              {/* NEW - Name */}
              <span className="text-sm font-medium text-gray-700 truncate capitalize">
                {selectedStaff.name}
              </span>
            </>
          ) : (
            <span className="text-sm text-gray-500">Personel Seçin</span>
          )}
        </div>
        {/* NEW - Chevron Icon */}
        <svg
          className={`w-5 h-5 text-gray-400 transition-transform duration-200 flex-shrink-0 ${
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
          {staffs.length === 0 ? (
            <div className="px-4 py-3 text-sm text-gray-500 text-center">
              Personel bulunamadı
            </div>
          ) : (
            <div className="py-1">
              {staffs.map((staff) => (
                <button
                  key={staff.id}
                  onClick={() => {
                    onStaffSelect(staff.id);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors ${
                    staff.id === selectedStaffId ? "bg-[#19979c]/5" : ""
                  }`}
                >
                  {/* NEW - Avatar */}
                  <div
                    className={`w-8 h-8 rounded-full ${getAvatarColor(
                      staff.id
                    )} flex items-center justify-center text-white font-bold text-xs flex-shrink-0`}
                  >
                    {getInitials(staff.name)}
                  </div>
                  {/* NEW - Name */}
                  <span
                    className={`text-sm font-medium flex-1 text-left truncate capitalize ${
                      staff.id === selectedStaffId ? "text-[#19979c]" : "text-gray-700"
                    }`}
                  >
                    {staff.name}
                  </span>
                  {/* NEW - Check icon for selected */}
                  {staff.id === selectedStaffId && (
                    <svg
                      className="w-5 h-5 text-[#19979c] flex-shrink-0"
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
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

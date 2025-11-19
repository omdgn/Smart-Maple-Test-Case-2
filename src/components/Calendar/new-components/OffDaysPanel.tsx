import { useState } from "react";
import { createPortal } from "react-dom";
import { useDispatch } from "react-redux";
import dayjs from "dayjs";
import { updateStaffOffDaysRequest } from "../../../store/schedule/actions";
import { showSuccess, showError } from "../../../utils/toast";
import type { Assignment } from "../../../models/schedule";

type OffDaysPanelProps = {
  isOpen: boolean;
  onClose: () => void;
  staffId: string;
  staffName: string;
  offDays: string[]; // ["01.11.2025", "02.11.2025"]
  scheduleStartDate: string;
  scheduleEndDate: string;
  existingAssignments?: Assignment[];
};

export const OffDaysPanel = ({
  isOpen,
  onClose,
  staffId,
  staffName,
  offDays,
  scheduleStartDate,
  scheduleEndDate,
  existingAssignments = [],
}: OffDaysPanelProps) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const dispatch = useDispatch<any>();
  const [selectedDates, setSelectedDates] = useState<string[]>(offDays);
  const [newDate, setNewDate] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleAddDate = () => {
    if (!newDate) {
      showError("Lütfen bir tarih seçin");
      return;
    }

    const formattedDate = dayjs(newDate).format("DD.MM.YYYY");

    // Var olan vardiya kontrolü (aynı güne izin eklenmesin)
    const hasAssignmentOnDay = existingAssignments.some((a) => {
      const start = dayjs(a.shiftStart).format("DD.MM.YYYY");
      return start === formattedDate;
    });

    if (hasAssignmentOnDay) {
      showError("Bu günde vardiya var, önce vardiyayı kaldırın.");
      return;
    }

    // Check if date is already in the list
    if (selectedDates.includes(formattedDate)) {
      showError("Bu tarih zaten eklenmiş");
      return;
    }

    setSelectedDates([...selectedDates, formattedDate]);
    setNewDate("");
  };

  const handleRemoveDate = (dateToRemove: string) => {
    setSelectedDates(selectedDates.filter((d) => d !== dateToRemove));
  };

  const handleSave = () => {
    setIsLoading(true);

    dispatch(
      updateStaffOffDaysRequest({
        staffId,
        offDays: selectedDates,
        callbacks: {
          onSuccess: () => {
            showSuccess("İzin günleri başarıyla güncellendi!");
            setIsLoading(false);
            onClose();
          },
          onError: (error: unknown) => {
            let message = "İzin günleri güncellenemedi!";
            if (typeof error === "string") {
              message = error;
            } else if (
              typeof error === "object" &&
              error !== null &&
              "message" in error &&
              typeof (error as { message?: unknown }).message === "string"
            ) {
              message = (error as { message: string }).message;
            }
            showError(message);
            setIsLoading(false);
          },
        },
      })
    );
  };

  const formatDateForInput = (date: string) => {
    // DD.MM.YYYY -> YYYY-MM-DD
    if (!date) return "";
    const [day, month, year] = date.split(".");
    return `${year}-${month}-${day}`;
  };

  const sortedDates = [...selectedDates].sort((a, b) => {
    const dateA = dayjs(a, "DD.MM.YYYY");
    const dateB = dayjs(b, "DD.MM.YYYY");
    return dateA.isBefore(dateB) ? -1 : 1;
  });

  return createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content offdays-panel"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="modal-header">
          <h2 className="modal-title">İzin Günleri Yönetimi</h2>
          <button className="modal-close" onClick={onClose}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Staff Info */}
        <div className="staff-info-section">
          <div className="staff-info-label">Personel:</div>
          <div className="staff-info-name">{staffName}</div>
        </div>

        {/* Add New Date */}
        <div className="add-date-section">
          <div className="form-row">
            <div className="form-group flex-1">
              <label className="form-label">Yeni İzin Günü Ekle</label>
              <input
                type="date"
                className="form-input"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                min={formatDateForInput(scheduleStartDate)}
                max={formatDateForInput(scheduleEndDate)}
                disabled={isLoading}
              />
            </div>
            <button
              className="btn-secondary"
              onClick={handleAddDate}
              disabled={isLoading || !newDate}
              style={{ alignSelf: "flex-end" }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                  clipRule="evenodd"
                />
              </svg>
              Ekle
            </button>
          </div>
        </div>

        {/* Off Days List */}
        <div className="offdays-list">
          <div className="offdays-list-header">
            <span>İzin Günleri ({sortedDates.length})</span>
          </div>
          {sortedDates.length === 0 ? (
            <div className="empty-state">
              Henüz izin günü eklenmemiş.
            </div>
          ) : (
            <div className="offdays-items">
              {sortedDates.map((date) => {
                const dayName = dayjs(date, "DD.MM.YYYY").format("dddd");
                return (
                  <div key={date} className="offday-item">
                    <div className="offday-info">
                      <div className="offday-date">{date}</div>
                      <div className="offday-day">{dayName}</div>
                    </div>
                    <button
                      className="btn-remove"
                      onClick={() => handleRemoveDate(date)}
                      disabled={isLoading}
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
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="modal-footer">
          <button
            className="btn-outline"
            onClick={onClose}
            disabled={isLoading}
          >
            İptal
          </button>
          <button
            className="btn-primary"
            onClick={handleSave}
            disabled={isLoading}
          >
            {isLoading ? "Kaydediliyor..." : "Kaydet"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

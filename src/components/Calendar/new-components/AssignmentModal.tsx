import { useState } from "react";
import { createPortal } from "react-dom";
import { useDispatch } from "react-redux";
import dayjs from "dayjs";
import { createAssignmentRequest, deleteAssignmentRequest } from "../../../store/schedule/actions";
import type { Assignment, Shift } from "../../../models/schedule";
import { showSuccess, showError } from "../../../utils/toast";

type AssignmentModalProps = {
  isOpen: boolean;
  onClose: () => void;
  staffId: string;
  staffName: string;
  shifts: Shift[];
  existingAssignments?: Assignment[];
  mode: "create" | "view";
  selectedDate?: string; // DD.MM.YYYY format
  offDays?: string[];
};

export const AssignmentModal = ({
  isOpen,
  onClose,
  staffId,
  staffName,
  shifts,
  existingAssignments = [],
  mode,
  selectedDate,
  offDays = [],
}: AssignmentModalProps) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const dispatch = useDispatch<any>();
  const [selectedShiftId, setSelectedShiftId] = useState<string>("");
  const [selectedDates, setSelectedDates] = useState<string[]>(
    selectedDate ? [selectedDate] : []
  );
  const [newDate, setNewDate] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleCreate = () => {
    if (!selectedShiftId || selectedDates.length === 0) {
      showError("Lütfen vardiya ve en az bir tarih seçin");
      return;
    }

    setIsLoading(true);

    selectedDates.forEach((dateStr, index) => {
      const parsed = dayjs(dateStr, "DD.MM.YYYY", true);
      if (!parsed.isValid()) {
        return;
      }
      const dateISO = parsed.format("YYYY-MM-DD");
      const isLast = index === selectedDates.length - 1;

      dispatch(
        createAssignmentRequest({
          staffId,
          shiftId: selectedShiftId,
          shiftStart: dateISO,
          shiftEnd: dateISO,
          callbacks: isLast
            ? {
                onSuccess: () => {
                  showSuccess("Vardiya(lar) başarıyla eklendi!");
                  setIsLoading(false);
                  onClose();
                },
                onError: (error: unknown) => {
                  let message = "Vardiya eklenemedi!";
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
              }
            : undefined,
        })
      );
    });
  };

  const handleDelete = (assignmentId: string) => {
    if (!confirm("Bu vardiyayı silmek istediğinize emin misiniz?")) {
      return;
    }

    setIsLoading(true);

    dispatch(
      deleteAssignmentRequest({
        assignmentId,
        callbacks: {
          onSuccess: () => {
            showSuccess("Vardiya başarıyla silindi!");
            setIsLoading(false);
          },
          onError: (error: unknown) => {
            let message = "Vardiya silinemedi!";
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

  const handleAddDate = () => {
    if (!newDate) {
      showError("Lütfen bir tarih seçin");
      return;
    }

    const formatted = dayjs(newDate).format("DD.MM.YYYY");

    // Off day kontrolü
    if (offDays.includes(formatted)) {
      showError("Bu gün izin günü, vardiya ekleyemezsiniz. Önce izin kaydını kaldırın.");
      return;
    }

    // Var olan vardiya kontrolü
    const hasAssignmentOnDay = existingAssignments.some((a) => {
      const start = dayjs(a.shiftStart).format("DD.MM.YYYY");
      return start === formatted;
    });

    if (hasAssignmentOnDay) {
      showError("Bu günde zaten bir vardiya var.");
      return;
    }

    if (selectedDates.includes(formatted)) {
      showError("Bu tarih zaten eklenmiş");
      return;
    }

    setSelectedDates([...selectedDates, formatted]);
    setNewDate("");
  };

  const handleRemoveDate = (dateToRemove: string) => {
    setSelectedDates(selectedDates.filter((d) => d !== dateToRemove));
  };

  return createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content assignment-modal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="modal-header">
          <h2 className="modal-title">
            {mode === "create" ? "Yeni Vardiya Ekle" : "Vardiyalar"}
          </h2>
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

        {/* Create Form */}
        {mode === "create" && (
          <div className="assignment-form">
            <div className="form-group">
              <label className="form-label">Vardiya Seç</label>
              <select
                className="form-select"
                value={selectedShiftId}
                onChange={(e) => setSelectedShiftId(e.target.value)}
                disabled={isLoading}
              >
                <option value="">Vardiya seçin...</option>
                {shifts.map((shift) => (
                  <option key={shift.id} value={shift.id}>
                    {shift.name} ({shift.shiftStart} - {shift.shiftEnd})
                  </option>
                ))}
              </select>
            </div>

            {/* Date selection (one or multiple days) */}
            <div className="form-group">
              <label className="form-label">Vardiya Günleri</label>
              <div className="form-row">
                <div className="form-group">
                  <input
                    type="date"
                    className="form-input"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    disabled={isLoading}
                  />
                </div>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleAddDate}
                  disabled={isLoading || !newDate}
                >
                  Gün Ekle
                </button>
              </div>
              {selectedDates.length > 0 && (
                <div className="offdays-items" style={{ marginTop: "0.75rem" }}>
                  {selectedDates.map((date) => (
                    <div key={date} className="offday-item">
                      <div className="offday-info">
                        <div className="offday-date">{date}</div>
                      </div>
                      <button
                        type="button"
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
                  ))}
                </div>
              )}
            </div>

            <button
              className="btn-primary"
              onClick={handleCreate}
              disabled={isLoading}
            >
              {isLoading ? "Ekleniyor..." : "Vardiya Ekle"}
            </button>
          </div>
        )}

        {/* View Assignments */}
        {mode === "view" && (
          <div className="assignments-list">
            {existingAssignments.length === 0 ? (
              <div className="empty-state">Henüz vardiya eklenmemiş.</div>
            ) : (
              existingAssignments.map((assignment) => {
                const shift = shifts.find((s) => s.id === assignment.shiftId);
                return (
                  <div key={assignment.id} className="assignment-item">
                    <div className="assignment-info">
                      <div className="assignment-name">
                        {shift?.name || "Bilinmeyen Vardiya"}
                      </div>
                      <div className="assignment-time">
                        {shift?.shiftStart} - {shift?.shiftEnd}
                      </div>
                      <div className="assignment-dates">
                        {assignment.shiftStart} - {assignment.shiftEnd}
                      </div>
                    </div>
                    <button
                      className="btn-delete"
                      onClick={() => handleDelete(assignment.id)}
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
                          d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                          clipRule="evenodd"
                        />
                      </svg>
                      Sil
                    </button>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};

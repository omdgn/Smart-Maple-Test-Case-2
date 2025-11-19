import { useState } from "react";
import { createPortal } from "react-dom";
import { useDispatch } from "react-redux";
import dayjs from "dayjs";
import { updateStaffPairsRequest } from "../../../store/schedule/actions";
import type { Staff } from "../../../models/schedule";
import { showSuccess, showError } from "../../../utils/toast";

type PairEntry = {
  staffId: string;
  startDate: string;
  endDate: string;
};

type PairsModalProps = {
  isOpen: boolean;
  onClose: () => void;
  staffId: string;
  staffName: string;
  pairList: PairEntry[];
  allStaffs: Staff[];
  scheduleStartDate: string;
  scheduleEndDate: string;
};

export const PairsModal = ({
  isOpen,
  onClose,
  staffId,
  staffName,
  pairList,
  allStaffs,
  scheduleStartDate,
  scheduleEndDate,
}: PairsModalProps) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const dispatch = useDispatch<any>();
  const [pairs, setPairs] = useState<PairEntry[]>(pairList);
  const [selectedPairStaffId, setSelectedPairStaffId] = useState<string>("");
  const [pairStartDate, setPairStartDate] = useState<string>("");
  const [pairEndDate, setPairEndDate] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);

  if (!isOpen) return null;

  // Exclude current staff from pair options
  const availableStaffs = allStaffs.filter((s) => s.id !== staffId);

  const handleAddPair = () => {
    if (!selectedPairStaffId || !pairStartDate || !pairEndDate) {
      showError("Lütfen tüm alanları doldurun");
      return;
    }

    const formattedStart = dayjs(pairStartDate).format("DD.MM.YYYY");
    const formattedEnd = dayjs(pairEndDate).format("DD.MM.YYYY");

    // Check date range validity
    if (dayjs(pairStartDate).isAfter(dayjs(pairEndDate))) {
      showError("Başlangıç tarihi bitiş tarihinden sonra olamaz");
      return;
    }

    const newPair: PairEntry = {
      staffId: selectedPairStaffId,
      startDate: formattedStart,
      endDate: formattedEnd,
    };

    setPairs([...pairs, newPair]);
    setSelectedPairStaffId("");
    setPairStartDate("");
    setPairEndDate("");
  };

  const handleRemovePair = (index: number) => {
    setPairs(pairs.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    setIsLoading(true);

    dispatch(
      updateStaffPairsRequest({
        staffId,
        pairList: pairs,
        callbacks: {
          onSuccess: () => {
            showSuccess("Eşleşmeler başarıyla güncellendi!");
            setIsLoading(false);
            onClose();
          },
          onError: (error: unknown) => {
            let message = "Eşleşmeler güncellenemedi!";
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

  const getStaffName = (staffId: string) => {
    const staff = allStaffs.find((s) => s.id === staffId);
    return staff?.name || "Bilinmeyen Personel";
  };

  return createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content pairs-modal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="modal-header">
          <h2 className="modal-title">Eşleşme Yönetimi</h2>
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

        {/* Add New Pair */}
        <div className="add-pair-section">
          <h3 className="section-title">Yeni Eşleşme Ekle</h3>

          <div className="form-group">
            <label className="form-label">Eşleşecek Personel</label>
            <select
              className="form-select"
              value={selectedPairStaffId}
              onChange={(e) => setSelectedPairStaffId(e.target.value)}
              disabled={isLoading}
            >
              <option value="">Personel seçin...</option>
              {availableStaffs.map((staff) => (
                <option key={staff.id} value={staff.id}>
                  {staff.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Başlangıç Tarihi</label>
              <input
                type="date"
                className="form-input"
                value={pairStartDate}
                onChange={(e) => setPairStartDate(e.target.value)}
                min={formatDateForInput(scheduleStartDate)}
                max={formatDateForInput(scheduleEndDate)}
                disabled={isLoading}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Bitiş Tarihi</label>
              <input
                type="date"
                className="form-input"
                value={pairEndDate}
                onChange={(e) => setPairEndDate(e.target.value)}
                min={formatDateForInput(scheduleStartDate)}
                max={formatDateForInput(scheduleEndDate)}
                disabled={isLoading}
              />
            </div>
          </div>

          <button
            className="btn-secondary"
            onClick={handleAddPair}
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
                d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                clipRule="evenodd"
              />
            </svg>
            Eşleşme Ekle
          </button>
        </div>

        {/* Pairs List */}
        <div className="pairs-list">
          <div className="pairs-list-header">
            <span>Mevcut Eşleşmeler ({pairs.length})</span>
          </div>
          {pairs.length === 0 ? (
            <div className="empty-state">
              Henüz eşleşme eklenmemiş.
            </div>
          ) : (
            <div className="pairs-items">
              {pairs.map((pair, index) => (
                <div key={index} className="pair-item">
                  <div className="pair-info">
                    <div className="pair-staff-name">
                      {getStaffName(pair.staffId)}
                    </div>
                    <div className="pair-dates">
                      {pair.startDate} - {pair.endDate}
                    </div>
                  </div>
                  <button
                    className="btn-remove"
                    onClick={() => handleRemovePair(index)}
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

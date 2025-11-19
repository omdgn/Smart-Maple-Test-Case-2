// NEW - Event modal için tip tanımı
type EventDetailModalProps = {
  event: {
    staffName?: string;
    shiftName?: string;
    assignmentDate?: string;
    shiftStart?: string;
    shiftEnd?: string;
    shiftDisplayStart?: string;
    shiftDisplayEnd?: string;
  } | null;
  onClose: () => void;
};

// NEW - Event detay modal component (Tailwind styling)
const EventDetailModal = ({ event, onClose }: EventDetailModalProps) => {
  // NEW - Event yoksa hiçbir şey render etme
  if (!event) return null;

  return (
    // NEW - Overlay: fixed, backdrop blur, click to close
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[1000]"
      onClick={onClose}
    >
      {/* NEW - Modal content: propagation durdur */}
      <div
        className="bg-white rounded-xl shadow-xl max-w-md w-[90%] max-h-[80vh] overflow-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* NEW - Header */}
        <div className="flex justify-between items-center p-5 border-b border-gray-200">
          <h3 className="text-xl font-semibold text-[#19979c]">Event Detayları</h3>
          <button
            className="text-gray-600 hover:text-[#19979c] text-3xl w-8 h-8 flex items-center justify-center transition-colors"
            onClick={onClose}
            aria-label="Kapat"
          >
            ×
          </button>
        </div>

        {/* NEW - Body: field list */}
        <div className="p-5">
          <div className="flex justify-between py-3 border-b border-gray-100">
            <strong className="text-gray-800 font-semibold">Personel:</strong>
            <span className="text-gray-600">{event.staffName || "-"}</span>
          </div>
          <div className="flex justify-between py-3 border-b border-gray-100">
            <strong className="text-gray-800 font-semibold">Vardiya:</strong>
            <span className="text-gray-600">{event.shiftName || "-"}</span>
          </div>
          <div className="flex justify-between py-3 border-b border-gray-100">
            <strong className="text-gray-800 font-semibold">Tarih:</strong>
            <span className="text-gray-600">{event.assignmentDate || "-"}</span>
          </div>
          <div className="flex justify-between py-3 border-b border-gray-100">
            <strong className="text-gray-800 font-semibold">Başlangıç:</strong>
            <span className="text-gray-600">
              {event.shiftDisplayStart || event.shiftStart || "-"}
            </span>
          </div>
          <div className="flex justify-between py-3">
            <strong className="text-gray-800 font-semibold">Bitiş:</strong>
            <span className="text-gray-600">
              {event.shiftDisplayEnd || event.shiftEnd || "-"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetailModal;

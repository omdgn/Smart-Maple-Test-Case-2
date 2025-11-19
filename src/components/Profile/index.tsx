import { useMemo } from "react";
import type { UserInstance } from "../../models/user";
import AuthSession from "../../utils/session";
import "../profileCalendar.scss";
import '../../index.css'

type ProfileCardProps = {
    profile: UserInstance;
};

const ProfileCard = ({ profile }: ProfileCardProps) => {
  // NEW - useMemo ile optimize, sadece profile değişince hesapla
  const displayData = useMemo(() => {
    const hasProfile = !!profile?.id;

    return {
      // NEW - localStorage'dan fallback, boş ise null
      name: profile?.name || AuthSession.getName() || null,
      email: profile?.email || AuthSession.getEmail() || "",
      role: profile?.role || AuthSession.getRoles()?.toString() || null,
      isLoading: !hasProfile
    };
  }, [profile]);

  return (
    <div className="profile-section">
      <div className="profile-info">
        <h2>
          {/* NEW - Loading state için conditional render */}
          {displayData.isLoading && !displayData.name
            ? "Yükleniyor..."
            : `Welcome, ${displayData.name || "User"}`}
        </h2>
        <p>{displayData.email}</p>
        {displayData.role ? (
          <p>{displayData.role}</p>
        ) : (
          <p className="error-text">
            {displayData.isLoading ? "Yükleniyor..." : "Rol bilgisi bulunamadı"}
          </p>
        )}
      </div>
    </div>
  );
};

export default ProfileCard;

import { useState } from "react";
import { UserRound } from "lucide-react";

function initialFor(name) {
  const initial = name?.trim().charAt(0);

  return initial ? initial.toLocaleUpperCase() : "A";
}

export default function AdministratorAvatar({
  alt,
  className = "size-10",
  administrator,
  decorative = false,
}) {
  const photoUrl = administrator?.profile_photo_url;
  const fallbackLabel = alt ?? administrator?.name ?? "Administrator";

  if (photoUrl) {
    return <ProfileImage alt={fallbackLabel} className={className} decorative={decorative} key={photoUrl} photoUrl={photoUrl} />;
  }

  return (
    <span
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : fallbackLabel}
      className={`grid ${className} shrink-0 place-items-center rounded-full bg-brand-primary/10 text-sm font-extrabold text-brand-primary`}
      role={decorative ? undefined : "img"}
    >
      {administrator?.name ? initialFor(administrator.name) : <UserRound aria-hidden="true" className="size-1/2" />}
    </span>
  );
}

function ProfileImage({ alt, className, decorative, photoUrl }) {
  const [canShowPhoto, setCanShowPhoto] = useState(true);

  if (!canShowPhoto) {
    return <AdministratorAvatar alt={alt} className={className} decorative={decorative} administrator={{ name: alt }} />;
  }

  return (
    <span className={`${className} block shrink-0 overflow-hidden rounded-full border border-border bg-surface-muted`}>
      <img
        alt={decorative ? "" : alt}
        className="size-full object-contain"
        onError={() => setCanShowPhoto(false)}
        src={photoUrl}
      />
    </span>
  );
}

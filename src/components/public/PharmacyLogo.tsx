interface PharmacyLogoProps {
  logoUrl: string | null;
  name: string;
  size?: "sm" | "md" | "lg";
}

const SIZE_CLASSES = {
  sm: "h-9 w-9",
  md: "h-11 w-11",
  lg: "h-14 w-14",
};

export function PharmacyLogo({ logoUrl, name, size = "md" }: PharmacyLogoProps) {
  const box = SIZE_CLASSES[size];

  if (logoUrl) {
    return (
      <div
        className={`${box} shrink-0 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-white p-1 flex items-center justify-center`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoUrl}
          alt={`${name} logo`}
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${box} shrink-0 rounded-xl bg-[var(--brand)] text-white flex items-center justify-center shadow-xs`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-[58%] w-[58%]"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3z" />
      </svg>
    </div>
  );
}

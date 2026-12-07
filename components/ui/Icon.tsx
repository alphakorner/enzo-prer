import { AK_ICONS } from "./ak-icons";
/** Icône AK Design (bibliothèque Alpha Korner) */
export default function Icon({ name, size = 22, className }: { name: string; size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
      dangerouslySetInnerHTML={{ __html: AK_ICONS[name] ?? "" }}
    />
  );
}

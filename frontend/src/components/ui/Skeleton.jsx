export default function Skeleton({ className }) {
  return (
    <span
      aria-hidden="true"
      className={`ui-skeleton block overflow-hidden rounded-md bg-[#dbe2f0] ${className ?? ""}`}
    />
  );
}

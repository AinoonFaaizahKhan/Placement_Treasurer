/**
 * FrequencyBadge — shows how often a problem appears across placement drives.
 *
 * Props:
 *   label  – "High" | "Medium" | "Low"
 *   count  – raw numeric count (optional, shown in tooltip)
 *   size   – "sm" (inline table) | "md" (header)  default "sm"
 */
export default function FrequencyBadge({ label, count, size = "sm" }) {
  if (!label) return null;

  const config = {
    High: {
      classes: "badge-freq-high",
      icon: "🔥",
      tooltip: `Asked in ${count ?? "5+"} drives — very frequent`,
    },
    Medium: {
      classes: "badge-freq-medium",
      icon: "📊",
      tooltip: `Asked in ${count ?? "2-4"} drives — moderately frequent`,
    },
    Low: {
      classes: "badge-freq-low",
      icon: "📌",
      tooltip: `Asked in ${count ?? "1"} drive — rare`,
    },
  };

  const c = config[label] || config.Low;
  const sizeClasses =
    size === "md"
      ? "px-3 py-1 text-xs gap-1.5"
      : "px-2 py-0.5 text-[10px] gap-1";

  return (
    <span
      className={`${c.classes} ${sizeClasses}`}
      title={c.tooltip}
    >
      <span className="freq-badge-icon">{c.icon}</span>
      {label}
    </span>
  );
}

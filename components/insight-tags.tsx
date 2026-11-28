type InsightTagsProps = {
  tags: string[];
  className?: string;
  size?: "sm" | "md";
};

export function InsightTags({
  tags,
  className = "",
  size = "sm",
}: InsightTagsProps) {
  if (tags.length === 0) return null;

  const sizeClass =
    size === "md"
      ? "text-sm font-semibold uppercase tracking-wide"
      : "text-xs font-semibold uppercase tracking-wide";

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {tags.map((tag) => (
        <span
          key={tag}
          className={`inline-flex rounded-full border border-lumi-red/20 bg-lumi-red/6 px-2.5 py-1 text-lumi-red ${sizeClass}`}
        >
          {tag}
        </span>
      ))}
    </div>
  );
}

export function formatInsightTagsLine(tags: string[], readTime: string) {
  if (tags.length === 0) return readTime;
  return `${tags.join(" · ")} · ${readTime}`;
}

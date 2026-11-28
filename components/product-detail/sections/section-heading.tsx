import { type SectionHeadingProps } from "../types";

export function SectionHeading({
  eyebrow,
  title,
  body,
  align = "left",
}: SectionHeadingProps) {
  return (
    <div
      className={
        align === "center"
          ? "mx-auto max-w-3xl text-center"
          : "max-w-3xl text-left"
      }
    >
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-lumi-red">
        {eyebrow}
      </p>
      <h2 className="mt-3 text-2xl font-semibold tracking-normal text-ink sm:text-3xl lg:text-4xl">
        {title}
      </h2>
      {body ? (
        <p className="mt-4 text-sm leading-7 text-ink/64 sm:text-base">
          {body}
        </p>
      ) : null}
    </div>
  );
}

import Image from "next/image";

type LumiLogoProps = {
  priority?: boolean;
  className?: string;
  darkBackground?: boolean;
};

export function LumiLogo({
  priority = false,
  className = "h-16 w-56",
  darkBackground = false,
}: LumiLogoProps) {
  return (
    <span
      className={`lumi-logo-crop ${className} ${darkBackground ? "rounded-md bg-white" : ""}`}
    >
      <Image
        src="/Lumi-compass-log logo.png"
        alt="Lumi Compass"
        width={500}
        height={380}
        priority={priority}
        className="absolute left-1/2 top-1/2  h-auto w-[7rem]"
      />
    </span>
  );
}

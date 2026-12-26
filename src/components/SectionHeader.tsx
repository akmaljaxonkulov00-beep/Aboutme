interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  centered?: boolean;
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  centered = false,
}: SectionHeaderProps) {
  return (
    <div className={`space-y-4 ${centered ? "text-center mx-auto max-w-2xl" : "max-w-3xl"}`}>
      {eyebrow && (
        <p className="text-[11px] uppercase tracking-[0.32em] text-[#c9a24b] font-medium">
          {eyebrow}
        </p>
      )}
      <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight text-[#f5f2eb] leading-[1.08]">
        {title}
      </h1>
      {subtitle && (
        <p className="text-base sm:text-lg text-[#9e998d] leading-relaxed">
          {subtitle}
        </p>
      )}
      <div
        className={`h-px w-20 bg-gradient-to-r from-[#c9a24b] to-transparent pt-0 ${
          centered ? "mx-auto via-[#c9a24b] from-transparent" : ""
        }`}
      />
    </div>
  );
}

import { Boxes, Headset, ShieldCheck } from "lucide-react";
import { getTranslations } from "next-intl/server";

const focusAreas = [
  { key: "operations", icon: Boxes },
  { key: "access", icon: ShieldCheck },
  { key: "support", icon: Headset },
] as const;

export async function AboutHeroPanel() {
  const t = await getTranslations("AboutPage.heroPanel");

  return (
    <section
      aria-labelledby="company-profile-title"
      className="mt-6 rounded-2xl border border-black/8 bg-white px-5 pt-5 shadow-soft sm:mt-9 sm:px-7 sm:pt-6"
    >
      <h2 id="company-profile-title" className="text-2xl font-semibold tracking-tight text-ink">
        {t("title")}
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink/68">{t("body")}</p>

      <ul role="list" className="mt-4 grid divide-y divide-black/8 border-t border-black/8 sm:mt-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {focusAreas.map(({ key, icon: Icon }) => (
          <li key={key} className="py-3.5 sm:px-4 sm:py-5 sm:first:ps-0 sm:last:pe-0 lg:px-6">
            <h3 className="flex items-center gap-2.5 font-semibold text-ink">
              <Icon className="size-5 shrink-0 text-lumi-red" aria-hidden="true" />
              {t(`areas.${key}.title`)}
            </h3>
            <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-ink/68">{t(`areas.${key}.body`)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

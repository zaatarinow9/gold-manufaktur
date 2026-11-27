import { useTranslations } from "next-intl";

type Fineness = {
  hallmark: string;
  karat: string;
  note: string;
  tag?: string;
  title: string;
};

type HistoryItem = { era: string; text: string; title: string };

type GoldColour = { alloy: string; name: string };

// Fixed per hallmark, so the swatches stay the same in every language.
const colourSwatches = [
  "linear-gradient(135deg, #f6dc8c, #c9a35a 55%, #8d6a33)",
  "linear-gradient(135deg, #f3c3a6, #c98a6a 55%, #8a5240)",
  "linear-gradient(135deg, #f4f1ea, #c9c4b8 55%, #8e8a80)",
];

/**
 * A short guide to gold: what the hallmark numbers mean, which fineness is
 * used for what, and where gold jewellery comes from. Purely static, so it
 * costs the page nothing beyond its text.
 */
export function GoldGuideSection() {
  const t = useTranslations("Home.goldGuide");
  const fineness = t.raw("fineness.items") as Fineness[];
  const history = t.raw("history.items") as HistoryItem[];
  const colours = t.raw("colours.items") as GoldColour[];

  return (
    <section className="section-shell border-t border-[var(--border)]" aria-labelledby="home-gold-guide-title">
      <div className="container-shell">
        <div className="content-shell">
          <div className="max-w-3xl">
            <p className="eyebrow">{t("eyebrow")}</p>
            <h2 id="home-gold-guide-title" className="section-title mt-3 text-foreground">
              {t("title")}
            </h2>
            <p className="section-copy mt-5 text-[1.0625rem]">{t("intro")}</p>
          </div>

          {/* Fineness: one row per hallmark, the bar shows the share of pure gold. */}
          <div className="mt-14 grid gap-10 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-16">
            {/* Stays in view on wide screens while the list of finenesses scrolls past. */}
            <div className="lg:sticky lg:top-28 lg:self-start">
              <h3 className="section-heading text-foreground">{t("fineness.title")}</h3>
              <p className="section-copy mt-4">{t("fineness.description")}</p>

              <div className="luxury-panel mt-8 p-5 sm:p-6">
                <p className="text-sm font-medium text-gold-soft">{t("fineness.formulaLabel")}</p>
                <p className="mt-3 font-display text-lg font-semibold text-foreground" dir="ltr">
                  {t("fineness.formula")}
                </p>
                <p className="mt-3 text-[0.9375rem] leading-7 text-muted">{t("fineness.formulaNote")}</p>
              </div>
            </div>

            <ol className="border-t border-[var(--border)]">
              {fineness.map((item) => {
                const purity = Number(item.hallmark) / 10;

                return (
                  <li
                    key={item.hallmark}
                    className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-5 gap-y-2 border-b border-[var(--border)] py-5 sm:grid-cols-[5.5rem_minmax(0,1fr)]"
                  >
                    <div className="row-span-2" dir="ltr">
                      <p className="font-display text-2xl font-semibold leading-none text-gold-soft sm:text-[1.75rem]">
                        {item.hallmark}
                      </p>
                      <p className="mt-1.5 text-sm font-medium text-muted">{item.karat}</p>
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h4 className="font-semibold text-foreground">{item.title}</h4>
                        {item.tag ? (
                          <span className="rounded-full border border-[var(--border-strong)] px-2.5 py-0.5 text-xs font-medium text-gold-soft">
                            {item.tag}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 text-[0.9375rem] leading-7 text-muted">{item.note}</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div
                        className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]"
                        role="img"
                        aria-label={t("fineness.purityLabel", { value: purity.toLocaleString("en", { maximumFractionDigits: 1 }) })}
                      >
                        <div
                          className="h-full rounded-full bg-[linear-gradient(90deg,var(--gold-deep),var(--gold-soft))]"
                          style={{ inlineSize: `${purity}%` }}
                        />
                      </div>
                      <span className="w-14 text-end text-sm tabular-nums text-text-soft" dir="ltr">
                        {purity.toLocaleString("en", { maximumFractionDigits: 1 })}%
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* History: a short timeline from the first worked gold to the hallmark. */}
          <div className="mt-20">
            <h3 className="section-heading text-foreground">{t("history.title")}</h3>
            <p className="section-copy mt-4 max-w-2xl">{t("history.description")}</p>

            <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
              {history.map((item) => (
                <li key={item.title} className="relative border-t border-[var(--border-strong)] pt-5">
                  <span
                    aria-hidden="true"
                    className="absolute -top-[5px] start-0 h-2.5 w-2.5 rounded-full bg-gold shadow-[0_0_0_4px_var(--background)]"
                  />
                  <p className="text-sm font-semibold text-gold-soft">{item.era}</p>
                  <h4 className="mt-2 font-semibold text-foreground">{item.title}</h4>
                  <p className="mt-2 text-[0.9375rem] leading-7 text-muted">{item.text}</p>
                </li>
              ))}
            </ol>
          </div>

          {/* Colours: why jewellery gold is an alloy. */}
          <div className="mt-20 grid gap-10 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-16">
            <div>
              <h3 className="section-heading text-foreground">{t("colours.title")}</h3>
              <p className="section-copy mt-4">{t("colours.description")}</p>
            </div>

            <ul className="grid gap-4 sm:grid-cols-3">
              {colours.map((colour, index) => (
                <li key={colour.name} className="luxury-panel overflow-hidden">
                  <div aria-hidden="true" className="h-20" style={{ background: colourSwatches[index] }} />
                  <div className="p-5">
                    <p className="font-semibold text-foreground">{colour.name}</p>
                    <p className="mt-1.5 text-[0.9375rem] leading-7 text-muted">{colour.alloy}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-12 max-w-3xl text-sm leading-6 text-text-soft">{t("footnote")}</p>
        </div>
      </div>
    </section>
  );
}

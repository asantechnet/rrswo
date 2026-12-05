import { CheckCircle2 } from "lucide-react";
import { servicesContent } from "../content/servicesContent";
import { serviceIcons } from "../components/services/serviceIcons";

export default function ServicesPage({ locale }) {
  const content = servicesContent[locale] ?? servicesContent.en;

  return (
    <main>
      <section className="bg-white px-5 py-16 pb-20 sm:px-8 sm:py-20 sm:pb-24 lg:py-24 lg:pb-28 xl:pb-24">
        <div className="mx-auto max-w-7xl space-y-[26px] sm:space-y-5 lg:space-y-7">
          {content.services.map((service, index) => {
            const Icon = serviceIcons[service.icon];
            const reverse = index % 2 === 1;

            return (
              <article className="grid overflow-hidden rounded-xl border border-border bg-white shadow-card lg:grid-cols-[8.5rem_1fr_0.85fr]" key={service.icon}>
                <div className="flex min-h-28 items-center justify-between bg-brand-primary px-6 py-5 text-white lg:min-h-full lg:flex-col lg:items-start lg:justify-between lg:px-7 lg:py-8">
                  <Icon aria-hidden="true" className="size-8" strokeWidth={1.6} />
                  <span className="font-heading text-3xl font-extrabold text-white/55">0{index + 1}</span>
                </div>
                <div className={`p-6 sm:p-8 lg:p-10 ${reverse ? "lg:order-3" : ""}`}>
                  <h2 className="font-heading text-h3 font-bold text-ink">{service.title}</h2>
                  <p className="mt-4 max-w-2xl text-base leading-8 text-muted sm:text-lg">{service.description}</p>
                </div>
                <div className={`flex items-center bg-brand-secondary/10 p-6 sm:p-8 lg:p-10 ${reverse ? "lg:order-2" : ""}`}>
                  <div>
                    <p className="text-sm font-bold uppercase tracking-[0.12em] text-brand-primary">{content.outcomeLabel}</p>
                    <p className="mt-3 flex gap-2 text-base font-semibold leading-7 text-ink"><CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-brand-secondary" />{service.outcome}</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

    </main>
  );
}

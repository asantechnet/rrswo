import { useState } from "react";
import { CircleHelp, HeartHandshake } from "lucide-react";
import { serviceIcons } from "./serviceIcons";
import { servicesContent } from "../../content/servicesContent";
import useServices from "../../content/useServices";
import { ServiceSkeletons, ServiceState } from "./ServiceStates";
import { serviceStateMessages } from "./serviceStateMessages";
import { displayedServices, serviceNumber } from "./serviceDisplay";

export default function ServicesSection({ locale }) {
  const [expanded, setExpanded] = useState(false);
  const content = servicesContent[locale] ?? servicesContent.en;
  const { data, loading, error, retry } = useServices(locale);
  const messages = serviceStateMessages[locale] ?? serviceStateMessages.en;

  return (
    <section id="services" aria-labelledby="services-overview-title" className="scroll-mt-[4.75rem] lg:scroll-mt-[5.5rem] overflow-hidden bg-surface-muted px-5 py-18 sm:px-8 sm:py-24 lg:py-30">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="flex items-center justify-center gap-2 text-sm font-bold uppercase tracking-[0.14em] text-brand-secondary"><HeartHandshake aria-hidden="true" className="size-5" strokeWidth={2} />{content.homeEyebrow}</p>
          <h2 id="services-overview-title" className="mt-4 font-heading text-h2 font-extrabold leading-[1.2] tracking-tight text-brand-primary">
            {content.homeTitle}
          </h2>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-6">
          {loading ? <ServiceSkeletons label={messages.loading} /> : error || !data.length ? <ServiceState error={error} retry={retry} messages={messages} /> : displayedServices(data, !expanded).map((service, index) => {
            const Icon = serviceIcons[service.icon] || CircleHelp;

            return (
              <article
                className="group relative overflow-hidden rounded-xl border border-border bg-white p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:border-brand-secondary/40 hover:shadow-[0_1rem_2.5rem_var(--brand-primary-shadow-13)] sm:p-7"
                key={service.id}
              >
                <span className="absolute end-5 top-4 font-heading text-5xl font-extrabold leading-none text-brand-primary/[0.055] sm:end-6 sm:top-5">{serviceNumber(index)}</span>
                <div className="grid size-12 place-items-center rounded-lg bg-brand-primary text-white shadow-lg shadow-brand-primary/15 transition-colors duration-300 group-hover:bg-brand-secondary">
                  <Icon aria-hidden="true" className="size-6" strokeWidth={1.8} />
                </div>
                {service.translation ? <><h3 className="mt-7 font-heading text-h4 font-bold text-ink">{service.translation.title}</h3>
                <p className="mt-3 text-base leading-7 text-muted">{service.translation.description}</p></> : <p className="mt-7 text-base leading-7 text-muted">{messages.missing}</p>}
              </article>
            );
          })}
        </div>
        {!loading && !error && data.length > 6 && !expanded && <div className="mt-10 flex justify-center"><button type="button" className="rounded-md bg-brand-primary px-6 py-3 font-bold text-white transition hover:bg-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary" onClick={() => setExpanded(true)}>{content.seeMore}</button></div>}
      </div>
    </section>
  );
}

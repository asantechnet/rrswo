import { aboutPageContent } from "../content/aboutPageContent";
import { assetUrl } from "../config/site";

function AboutRow({ image, imageAlt, title, paragraphs, imageFirst = false, headingLevel = "h2" }) {
  const Heading = headingLevel;

  return (
    <section className="px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
      <div className="mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-12 lg:gap-12">
        <div
          className={`flex items-center justify-center lg:col-span-6 ${
            imageFirst ? "order-1" : "order-1 lg:order-2"
          }`}
        >
          <img
            src={image}
            alt={imageAlt}
            className="h-64 w-full max-w-lg rounded-xl object-cover shadow-card sm:h-96 lg:h-[400px] lg:max-w-none"
          />
        </div>
        <div
          className={`space-y-4 text-center lg:col-span-6 lg:space-y-6 lg:text-start ${
            imageFirst ? "order-2" : "order-2 lg:order-1"
          }`}
        >
          <Heading className="font-heading text-2xl font-extrabold leading-tight tracking-tight text-brand-primary sm:text-3xl lg:text-4xl">
            {title}
          </Heading>
          <div className="space-y-4 text-justify text-base leading-8 text-muted sm:text-lg">
            {paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function AboutPage({ locale }) {
  const content = aboutPageContent[locale];

  return (
    <main className="bg-white pb-20 pt-4 sm:pb-24 lg:pb-28 lg:pt-10 xl:pb-16">
      <AboutRow image={assetUrl("media/about-us-1.jpg")} {...content.overview} />
      <AboutRow image={assetUrl("media/about-us-2.png")} imageFirst {...content.approach} />
    </main>
  );
}

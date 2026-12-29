import { ServicesAccordion } from "@/components/services-accordion";
import { services, servicesHeading } from "@/content/services";

export function Services() {
  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="py-16 md:py-24"
    >
      <h2
        id="services-heading"
        data-reveal
        className="mb-8 ml-auto w-fit px-5 text-right text-title uppercase sm:px-8 lg:mr-[4vw] lg:px-0"
      >
        {servicesHeading.map((line) => (
          <span key={line} className="heading-gradient -mb-[0.1em] block">
            {line}{" "}
          </span>
        ))}
      </h2>
      <ServicesAccordion services={services} />
    </section>
  );
}

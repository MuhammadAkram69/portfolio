import { socials } from "@/content/contact";
import { services } from "@/content/services";
import { hero, site, siteUrl } from "@/content/site";

const data = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: siteUrl,
  mainEntity: {
    "@type": "Person",
    name: site.name,
    jobTitle: site.role,
    description: site.description,
    url: siteUrl,
    image: `${siteUrl}${hero.portrait.src}`,
    homeLocation: { "@type": "Place", name: site.location },
    knowsAbout: services.map(({ title }) => title),
    // Without the "#..." part, which only tracks Toptal referrals.
    sameAs: socials.map(({ href }) => href.split("#")[0]),
  },
};

/** Tells search engines who the page is about. Not visible on the page. */
export function StructuredData() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

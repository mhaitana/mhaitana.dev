import { getExperiences, profile } from "@/lib/data";

/** Rendered in the page HTML so crawlers and link previews can read it without JavaScript. */
export function StructuredData() {
  const [currentRole] = getExperiences();
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": "https://mhaitana.dev/#person",
        name: profile.name,
        jobTitle: profile.role,
        url: "https://mhaitana.dev",
        email: `mailto:${profile.email}`,
        sameAs: [profile.github, profile.linkedin],
        address: { "@type": "PostalAddress", addressLocality: "Melbourne", addressCountry: "AU" },
        worksFor: { "@type": "Organization", name: currentRole.company },
      },
      {
        "@type": "WebSite",
        name: profile.name,
        url: "https://mhaitana.dev",
        author: { "@id": "https://mhaitana.dev/#person" },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, "\\u003c") }}
    />
  );
}

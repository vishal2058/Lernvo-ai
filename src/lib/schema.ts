import type { Course } from "./courses";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, TAGLINE } from "./site";

export const OG_IMAGE = { url: `${SITE_URL}/opengraph-image`, width: 1200, height: 630, alt: "Lernvo AI" };

export const ORG_ID = `${SITE_URL}/#organization`;

type Contact = { email: string; phone: string; linkedin: string; instagram: string; youtube: string };
export const organizationOf = (contact: Contact) => {
  // Social pages from the admin panel. They tell Google which profiles belong to this company.
  const SOCIAL = [contact.linkedin, contact.instagram, contact.youtube].filter(Boolean);
  return {
  "@type": ["Organization", "EducationalOrganization"],
  "@id": ORG_ID,
  name: SITE_NAME,
  alternateName: ["LernvoAI", "Lernvo"],
  url: SITE_URL,
  email: contact.email,
  address: { "@type": "PostalAddress", addressLocality: "Pune", addressRegion: "Maharashtra", addressCountry: "IN" },
  ...(contact.phone ? { telephone: contact.phone } : {}),
  ...(SOCIAL.length ? { sameAs: SOCIAL } : {}),
  logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png`, width: 512, height: 512 },
  slogan: TAGLINE,
  description: SITE_DESCRIPTION,
  areaServed: [{ "@type": "City", name: "Pune" }, { "@type": "Country", name: "India" }],
  knowsAbout: ["Agentic AI", "Generative AI", "Machine Learning", "Neural Networks", "Python Programming"],
  };
};

export const website = {
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: SITE_NAME,
  alternateName: ["LernvoAI", "Lernvo", "lernvoai.com"],
  url: SITE_URL,
  inLanguage: "en-IN",
  publisher: { "@id": ORG_ID },
};

export function courseDescription(c: Course) {
  const kind = c.group === "Languages" ? "programming language" : c.group;
  return `Learn ${c.name} online with Lernvo AI. This ${c.level.toLowerCase()} ${kind} course covers ${c.topics
    .map((t) => t.toLowerCase())
    .join(", ")}, with hands-on practice, real projects and a personal AI tutor.`;
}

export function courseList(courses: Course[]) {
  return {
    "@type": "ItemList",
    name: "Lernvo AI courses",
    numberOfItems: courses.length,
    itemListElement: courses.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${SITE_URL}/courses/${c.id}`,
      name: `${c.name} Course`,
    })),
  };
}

export function faqPage(items: string[][]) {
  return {
    "@type": "FAQPage",
    mainEntity: items.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
}

export function breadcrumbs(items: [name: string, path: string][]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE_URL}${path}` })),
  };
}

/**
 * Global site configuration.
 * Placeholder contact details and social links live here so they can be
 * replaced in one place before launch.
 */
export const site = {
  name: "COSMIDEX",
  tagline: "Engineering what's next.",
  description:
    "COSMIDEX is an independent technology company engineering digital experiences, intelligent software, and products that move businesses forward.",
  // Production origin. Absolute URLs in metadata (og:image, canonical, sitemap)
  // are built from it, so it must match the deployed domain. The host redirects
  // the bare domain to www, so www is the address search engines should index.
  url: "https://www.cosmidexstudio.com",
  email: "info@cosmidexstudio.com",
  nav: [
    { label: "Home", href: "/#top", id: "top" },
    { label: "Services", href: "/#services", id: "services" },
    { label: "Work", href: "/#work", id: "work" },
    { label: "About", href: "/#about", id: "about" },
    { label: "Contact", href: "/#contact", id: "contact" },
  ],
  // TODO: replace with real profiles
  socials: [
    { label: "LinkedIn", href: "https://www.linkedin.com/" },
    { label: "GitHub", href: "https://github.com/" },
    { label: "X", href: "https://x.com/" },
    { label: "Dribbble", href: "https://dribbble.com/" },
  ],
} as const;

export type NavItem = (typeof site.nav)[number];

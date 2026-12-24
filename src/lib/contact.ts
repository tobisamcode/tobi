/* Contact details shown in the site footer (SiteFooter.vue). */

export interface ContactLink {
  label: string;
  href: string;
}

export const email = 'oadesokan.tobi@gmail.com';

export const socials: ContactLink[] = [
  { label: 'GitHub', href: 'https://github.com/tobisamcode' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/tobiadesokan/' },
  { label: 'X', href: 'https://x.com/tobisam100' },
];

/** Set to a URL (e.g. '/resume.pdf' or a Drive link) to show a Resume link. */
export const resume: string | null = null;

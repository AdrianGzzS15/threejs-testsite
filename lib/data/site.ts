/** Site-wide navigation and footer content shared by every page. */

export interface NavLink {
  label: string;
  href: string;
}

export interface FooterColumn {
  heading: string;
  links: NavLink[];
}

export const primaryNav: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "Explore", href: "/explore" },
  { label: "Programs", href: "/programs" },
  { label: "Exercises", href: "/exercises" },
  { label: "My Progress", href: "/progress" },
];

export const authLinks = {
  signIn: { label: "Sign in", href: "/signin" },
  startFree: { label: "Start free", href: "/signup" },
};

export const workoutsLink: NavLink = { label: "My workouts", href: "/workouts" };


export const footerColumns: FooterColumn[] = [
  {
    heading: "TRAIN",
    links: [
      { label: "Programs", href: "/programs" },
      { label: "Exercises", href: "/exercises" },
      { label: "Explore", href: "/explore" },
    ],
  },
  {
    heading: "ACCOUNT",
    links: [
      { label: "My Progress", href: "/progress" },
      workoutsLink,
      { label: "Membership", href: "/membership" },
      { label: "Help center", href: "/help" },
    ],
  },
  {
    heading: "COMPANY",
    links: [
      { label: "About", href: "/about" },
      { label: "Coaches", href: "/coaches" },
      { label: "Careers", href: "/careers" },
    ],
  },
];

export const compactFooterLinks: NavLink[] = [
  { label: "Programs", href: "/programs" },
  { label: "Exercises", href: "/exercises" },
  { label: "My Progress", href: "/progress" },
  { label: "Help center", href: "/help" },
  { label: "About", href: "/about" },
];

export const legalLinks: NavLink[] = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Accessibility", href: "/accessibility" },
];

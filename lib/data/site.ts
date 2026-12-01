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
  signIn: { label: "Sign in", href: "/sign-in" },
  startFree: { label: "Start free", href: "/start" },
};

/** Content pages reached from Explore; the Explore nav item stays active on them (§I). */
export const exploreSections = ["/sessions", "/guides", "/coaches"];

export const workoutsLink: NavLink = { label: "My workouts", href: "/workouts" };

/** The signed-in avatar menu. "Sign out" is a button, so it isn't here. */
export const accountLinks: NavLink[] = [
  { label: "My Progress", href: "/progress" },
  workoutsLink,
];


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
    ],
  },
  {
    heading: "COMPANY",
    links: [
      { label: "About", href: "/about" },
      { label: "Coaches", href: "/explore#coach-title" },
    ],
  },
];

export const compactFooterLinks: NavLink[] = [
  { label: "Programs", href: "/programs" },
  { label: "Exercises", href: "/exercises" },
  { label: "My Progress", href: "/progress" },
  { label: "About", href: "/about" },
];

export const legalLinks: NavLink[] = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Accessibility", href: "/accessibility" },
];

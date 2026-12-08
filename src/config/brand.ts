export const BRAND_CONFIG = {
  name: "RC MAN KARNATAKA",
  shortName: "RC MAN",
  region: "KARNATAKA",
  tagline: "Small Machines. Big Adventures.",
  description:
    "Specialist remote-control car destination showcasing performance monster trucks, off-road buggies, drift builds, track racers, rock crawlers, stunt rigs, rally cars, and RC construction toys.",
  colors: {
    racingBlack: "#111111",
    deepBlack: "#080808",
    racingRed: "#E52B20",
    electricOrange: "#FF8500",
    warmWhite: "#F5F2EC",
    pureWhite: "#FFFFFF",
    mutedGrey: "#929292",
  },
  logo: {
    src: "/brand/rc-man-karnataka-logo.jpg",
    alt: "RC Man Karnataka Official Logo",
    hasOfficialImageFile: true,
  },
  social: {
    instagramUrl: "https://www.instagram.com/rc_man_karnataka_/",
    instagramHandle: "@rc_man_karnataka_",
  },
  contact: {
    phoneHref: "tel:+917899141518",
    phoneDisplay: "+91 78991 41518",
    emailDisplay: "rczonekarnataka@gmail.com",
    locationDisplay: "Karnataka, India",
  },
  navigation: [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/shop" },
    { label: "Collections", href: "/collections" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
} as const;

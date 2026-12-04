/**
 * Pictures on the left of the login and register cards (portrait, 1024 × 1536).
 * Their plain dark lower third is where the brand, headline and perks sit.
 * A page whose picture is null uses the login picture; if both are null, a drawn illustration shows.
 */
type AuthImage = { src: string; alt: string } | null;

export const AUTH_IMAGES: { login: AuthImage; register: AuthImage } = {
  login: {
    src: "/auth/login.webp",
    alt: "Illustrated student in a teal hoodie studying at a laptop, with video lesson cards floating beside him",
  },
  register: {
    src: "/auth/register.webp",
    alt: "Illustrated student on a bean bag writing notes and reading a tablet, with bookmark, rating, upload and badge cards beside him",
  },
};

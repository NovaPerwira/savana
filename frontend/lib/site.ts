// TODO: replace with the real Savana WhatsApp number (international format, no "+").
export const WHATSAPP_NUMBER = "6281234567890";

export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Hi Savana Spa & Salon, I would like to book a treatment.",
)}`;

export const ADDRESS =
  "Jl. Jungutbatu, Jungutbatu, Kec. Nusa Penida, Kabupaten Klungkung, Bali 80771.";

/** Google Maps directions to a place. The footer map builds it from the address held in the CMS. */
export const directionsFor = (destination: string) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;

export const DIRECTIONS_URL = directionsFor("Savana Spa & Salon, Jungutbatu, Nusa Lembongan");

// Top navigation. "Treatments" is a dropdown that opens the three service pages.
export const TREATMENT_LINKS = [
  { label: "Salon & Beauty", href: "/salon-beauty" },
  { label: "Spa Treatments", href: "/spa-treatments" },
  { label: "Kids Treatments", href: "/family-kids" },
] as const;

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Sanctuary", href: "/about" },
  { label: "Blog", href: "/blog" },
] as const;

export const FOOTER_LINKS = [
  { label: "Home", href: "/" },
  ...TREATMENT_LINKS,
  { label: "Sanctuary", href: "/about" },
  { label: "Blog", href: "/blog" },
] as const;

export const SOCIAL_LINKS = [
  { label: "Instagram", icon: "/figma/icon-instagram.svg", href: "https://instagram.com", w: 32, h: 32 },
  { label: "Facebook", icon: "/figma/icon-facebook.svg", href: "https://facebook.com", w: 32, h: 32 },
  { label: "YouTube", icon: "/figma/icon-youtube.svg", href: "https://youtube.com", w: 26.6667, h: 21.3333 },
  { label: "TikTok", icon: "/figma/icon-tiktok.svg", href: "https://tiktok.com", w: 26.6681, h: 26.6677 },
  { label: "Tripadvisor", icon: "/figma/icon-tripadvisor.svg", href: "https://tripadvisor.com", w: 31.1413, h: 21.6733 },
] as const;

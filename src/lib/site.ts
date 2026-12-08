export const SITE = {
  name: "CottonFusion",
  tagline: "Your design, beautifully printed.",
  description:
    "Custom printing on organic t-shirts, hoodies, sweatshirts, joggers and fabric by the yard. Printed to order in Florida.",
  email: "hello@cottonfusion.com",
  location: "Printed to order in Florida",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
} as const;

export const NAV = [
  { href: "/#products", label: "Shop" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#faq", label: "FAQ" },
] as const;

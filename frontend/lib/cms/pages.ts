/**
 * The CMS organised the way the website is built: one entry per page, each page split into the sections
 * a visitor sees from top to bottom. Page names and section order follow the website (the navbar says
 * "Sanctuary", so the CMS page is "Sanctuary"). A section lists the resources (see resources.ts) that
 * hold its content. A resource may appear on several pages when the website reuses it (e.g. the
 * "Visit Savana" banner closes Home, Sanctuary and every treatments page).
 */

export type Section = {
  key: string;
  label: string;
  /** Shown above the section's editors. */
  hint: string;
  /** Keys from RESOURCES, in the order they are edited. */
  resources: string[];
  /** A purpose-built editor shown instead of the plain lists of `resources` (which stay reachable under /cms/r/). */
  editor?: "menu";
};

export type Page = {
  key: string;
  label: string;
  icon: string;
  /** Where the page is on the website. */
  path: string;
  sections: Section[];
};

export const PAGES: Page[] = [
  {
    key: "home",
    label: "Home",
    icon: "⌂",
    path: "/",
    sections: [
      {
        key: "hero",
        label: "Hero & review line",
        hint: "The big photo, headline and buttons, the promo card, and the review line (#1 Most Reviewed) with its customer count and star rating.",
        resources: ["home/hero", "about/rating"],
      },
      {
        key: "marquee",
        label: "Marquee & offers heading",
        hint: "The scrolling text under the hero, and the heading above the offer card further down.",
        resources: ["home/promos-section"],
      },
      {
        key: "treatments",
        label: "Treatments by need",
        hint: "“Treatment by Your Needs”: the heading, the chips, and the service cards under each chip.",
        resources: ["home/services-section", "services/needs", "services/services"],
      },
      {
        key: "offer",
        label: "Offer card",
        hint: "The primary active promo is the offer card (also shown on the treatments pages).",
        resources: ["promotions"],
      },
      { key: "visit", label: "Visit call-to-action", hint: "“Visit Savana in Nusa Lembongan” block with its two buttons.", resources: ["home/call-to-action"] },
      { key: "gallery", label: "Photo strip", hint: "The sliding photo strip under the call-to-action.", resources: ["home/gallery"] },
    ],
  },
  {
    key: "about",
    label: "Sanctuary",
    icon: "◇",
    path: "/about",
    sections: [
      {
        key: "hero",
        label: "Hero & rating",
        hint: "Top of the Sanctuary page: title, description, booking button, and the customer count / Google rating.",
        resources: ["about/hero", "about/rating"],
      },
      { key: "philosophy", label: "Philosophy", hint: "Title and quote.", resources: ["about/philosophy"] },
      {
        key: "highlights",
        label: "More Than Just a Spa",
        hint: "The accordion (shown twice: beside the photo strip and beside the tree illustration), the photo strip, and the tree tags.",
        resources: ["about/highlights", "about/highlight-items", "about/strip-images", "about/tree-hotspots"],
      },
      { key: "team", label: "Team", hint: "Team heading, description and photos.", resources: ["about/team", "about/team-members"] },
      { key: "space", label: "Space", hint: "Space heading and its photos.", resources: ["about/place", "about/place-items"] },
      { key: "gallery", label: "Gallery", hint: "Gallery heading. Photos come from the media library (tick “gallery”).", resources: ["about/gallery"] },
      {
        key: "banner",
        label: "Visit banner",
        hint: "The closing “Visit Savana” banner. It is the same block as the Home call-to-action.",
        resources: ["home/call-to-action"],
      },
    ],
  },
  {
    key: "service-pages",
    label: "Treatments",
    icon: "◉",
    path: "/salon-beauty · /spa-treatments · /family-kids",
    sections: [
      {
        key: "heroes",
        label: "Page heroes",
        hint: "One hero per treatments page (Salon & Beauty, Spa Treatments, Kids Treatments). The page slug decides which page it belongs to.",
        resources: ["salon/hero"],
      },
      {
        key: "services",
        label: "Categories & services",
        hint: "A page lists the services of its category: the category of the hero's main service. Services with an icon form the highlight list under the hero.",
        resources: ["services/categories", "services/services"],
      },
      { key: "menu", label: "Menu heading", hint: "Heading of the price menu on each page, and the note under a category without prices.", resources: ["salon/menu"] },
      {
        key: "treatments",
        label: "Treatments & prices",
        hint: "The price menu: pick a service, then add its treatments and their price lines (duration and price).",
        resources: ["salon/details", "salon/variants"],
        editor: "menu",
      },
      {
        key: "closing",
        label: "Offer & visit banner",
        hint: "Every treatments page ends with the offer card and the “Visit Savana” banner. Both are shared with Home.",
        resources: ["promotions", "home/call-to-action"],
      },
    ],
  },
  {
    key: "blog",
    label: "Blog",
    icon: "▤",
    path: "/blog",
    sections: [
      {
        key: "hero",
        label: "Hero",
        hint: "Top of the Blog page, and the “back” link shown on each article.",
        resources: ["blog/hero"],
      },
      { key: "latest", label: "Latest article", hint: "Featured story at the top of the page.", resources: ["blog/latest"] },
      { key: "articles-section", label: "Articles heading", hint: "Heading above the article grid.", resources: ["blog/articles-section"] },
      {
        key: "articles",
        label: "Articles",
        hint: "Articles. Only published articles with a date that has passed appear on the site.",
        resources: ["blog/articles"],
      },
    ],
  },
  {
    key: "site",
    label: "Header & footer",
    icon: "⚙",
    path: "every page",
    sections: [
      {
        key: "navbar",
        label: "Header (navbar)",
        hint: "Logo, menu items (an item with a parent sits in its dropdown) and the booking button. The footer “Menu” links are built from these items.",
        resources: ["site/navbars", "site/navigation-items", "site/buttons"],
      },
      {
        key: "contact",
        label: "Footer",
        hint: "Address, opening hours, map picture and social icons in the footer. The map links to Google Maps directions to this address.",
        resources: ["site/info", "site/social-links"],
      },
      { key: "seo", label: "SEO & share previews", hint: "Title, description and share image of each page.", resources: ["site/seo"] },
    ],
  },
];

/**
 * Sections a visitor can lose without the page breaking: the CMS shows a "Hide section" switch for them and the
 * website skips the block while it is hidden (the content stays saved). Heroes and the header/footer cannot be hidden.
 * Keys are `<page>:<section>`; the website checks the same keys (see getHiddenSections in lib/api.ts).
 */
export const HIDEABLE_SECTIONS = new Set([
  "home:marquee",
  "home:treatments",
  "home:offer",
  "home:visit",
  "home:gallery",
  "about:philosophy",
  "about:highlights",
  "about:team",
  "about:space",
  "about:gallery",
  "about:banner",
  "service-pages:closing",
  "blog:latest",
]);

/**
 * Photo sliders the admin can switch off: the website then shows the same photos as a still grid. Keyed by the
 * `<page>:<section>` that edits the photos; the value is the slider's key. "Off" is saved in the same table as
 * hidden sections, under the page `slider` (see `sliderId`), so a slider is on until someone switches it off.
 */
export const SLIDERS: Record<string, string> = {
  "home:gallery": "home-gallery",
  "about:highlights": "about-strip",
};

/** The id the website checks in `getHiddenSections()` to know a slider is off, e.g. `slider:home-gallery`. */
export const sliderId = (sliderKey: string) => `slider:${sliderKey}`;

export const sectionId = (pageKey: string, sectionKey: string) => `${pageKey}:${sectionKey}`;

export const findPage = (key: string) => PAGES.find((p) => p.key === key);

/** The first page and section that edit a resource: where its breadcrumb and save bar point. */
export function locate(resourceKey: string): { page: Page; section: Section } | null {
  for (const page of PAGES) {
    const section = page.sections.find((s) => s.resources.includes(resourceKey));
    if (section) return { page, section };
  }
  return null;
}

/**
 * Resources that hold one block of content on the site (a single hero, a single heading...). Their
 * editor opens straight away instead of a list with an Edit button. A list with more than one row
 * falls back to the normal list.
 */
export const SINGLE_ROW_KEYS = new Set([
  "home/hero",
  "home/services-section",
  "home/promos-section",
  "home/call-to-action",
  "about/hero",
  "about/rating",
  "about/philosophy",
  "about/team",
  "about/place",
  "about/gallery",
  "blog/hero",
  "blog/latest",
  "blog/articles-section",
  "site/info",
  "site/navbars",
]);

/**
 * Every CMS table the admin can edit. Field names and endpoints come from the DTOs of
 * backendrbi/apps/savana-api (which follow the Notion page "Savana Documentation").
 * `ref` points at another resource whose rows fill a dropdown; `media` opens the media picker.
 */

/** `tags` is a list of strings (article categories): shown in lists, edited by the article editor. */
export type FieldType = "text" | "textarea" | "number" | "bool" | "time" | "datetime" | "media" | "ref" | "select" | "password" | "tags";

export type Field = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  help?: string;
  /** For `ref`: key of the resource that provides the options. */
  ref?: string;
  /** For `ref`: row field shown in the dropdown (default `name`, then `title`, then `label`). */
  refLabel?: string;
  /** For `select`. */
  options?: string[];
  default?: string | number | boolean;
};

export type Resource = {
  key: string;
  group: string;
  label: string;
  /** Where the content appears on the website, shown above the list. */
  hint: string;
  endpoint: string;
  fields: Field[];
  /** Fields shown as table columns (default: the first four simple fields). */
  columns?: string[];
};

const t = (name: string, label: string, required = true, help?: string): Field => ({ name, label, type: "text", required, help });
const area = (name: string, label: string, required = true, help?: string): Field => ({ name, label, type: "textarea", required, help });
const num = (name: string, label: string, required = false, help?: string): Field => ({ name, label, type: "number", required, help });
const bool = (name: string, label: string, def = true): Field => ({ name, label, type: "bool", default: def });
const media = (name: string, label: string, required = false): Field => ({ name, label, type: "media", required });
const ref = (name: string, label: string, to: string, required = false, refLabel?: string): Field => ({ name, label, type: "ref", ref: to, required, refLabel });
const order = num("sort_order", "Order", false, "Smaller numbers come first.");

export const RESOURCES: Resource[] = [
  // ---- Home ----
  {
    key: "home/hero", group: "Home", label: "Hero", endpoint: "admin/home/hero",
    hint: "The big photo and headline at the top of the Home page. Only the newest active hero is shown.",
    fields: [
      t("title_top", "Title (plain part)"), t("title_highlight", "Title (script part)"), area("description", "Description"),
      t("review_rank", "Review rank", true, "e.g. #1"), t("review_title", "Review title", true, "e.g. Most Reviewed Spa & Salon"), t("review_subtitle", "Review subtitle", true, "e.g. in Nusa Lembongan"),
      media("background_image_id", "Background photo", true), media("badge_image_id", "Promo card photo"), ref("primary_button_id", "Primary button", "site/buttons"),
      ref("secondary_button_id", "Secondary button", "site/buttons"), t("badge_title", "Promo card title"), t("badge_subtitle", "Promo card text"),
      bool("is_active", "Active"),
    ],
    columns: ["title_top", "title_highlight", "background_image_id", "is_active"],
  },
  {
    key: "home/services-section", group: "Home", label: "Treatments heading", endpoint: "admin/home/services",
    hint: "Heading of the “Treatment by Your Needs” section.", fields: [t("title", "Heading")],
  },
  {
    key: "home/promos-section", group: "Home", label: "Offers heading & marquee", endpoint: "admin/home/promo",
    hint: "Heading of the offers section and the scrolling text under the hero.",
    fields: [t("title", "Offers heading"), t("marquee_text", "Marquee text", false)],
  },
  {
    key: "home/call-to-action", group: "Home", label: "Visit call-to-action", endpoint: "admin/home/call-to-action",
    hint: "“Visit Savana in Nusa Lembongan” block. Press Enter in the title for a line break; the word Savana is shown in script.",
    fields: [area("title", "Title"), ref("primary_button_id", "Primary button", "site/buttons"), ref("secondary_button_id", "Secondary button", "site/buttons")],
  },
  {
    key: "home/gallery", group: "Home", label: "Photo strip", endpoint: "admin/home/gallery",
    hint: "The sliding photo strip under the call-to-action. Section id must stay home_gallery.",
    fields: [media("image_id", "Photo", true), order, bool("is_active", "Active")],
    columns: ["image_id", "sort_order", "is_active"],
  },

  // ---- Services & prices ----
  {
    key: "services/needs", group: "Services & prices", label: "Needs (chips)", endpoint: "admin/services/needs",
    hint: "The chips of “Treatment by Your Needs” on Home.", fields: [t("name", "Name"), order, bool("is_active", "Active")],
  },
  {
    key: "services/categories", group: "Services & prices", label: "Categories", endpoint: "admin/services/categories",
    hint: "Groups the services of a treatments page (Spa Treatments, Salon & Beauty, Kids Treatments). A page lists the services of the category of its hero's main service.",
    fields: [t("name", "Name"), order],
    columns: ["name", "sort_order"],
  },
  {
    key: "services/services", group: "Services & prices", label: "Services", endpoint: "admin/services",
    hint: "Service cards on Home (grouped by need) and menu groups on the treatments pages (grouped by category). The icon appears in the page's highlight list.",
    fields: [
      t("name", "Name"), ref("need_id", "Need (Home chip)", "services/needs"), ref("category_id", "Category (treatments page)", "services/categories"),
      media("asset_img", "Card photo"), media("icon", "Icon (svg)"), t("target_url", "Card link", false, "e.g. /spa-treatments"), order, bool("is_active", "Active"),
    ],
    columns: ["name", "need_id", "category_id", "is_active"],
  },
  {
    key: "salon/hero", group: "Services & prices", label: "Service pages", endpoint: "admin/salon/hero",
    hint: "One row per service page. The page lists every service in the category of the service chosen here.",
    fields: [
      t("title", "Page title"), t("page_slug", "Page slug", true, "salon-beauty, spa-treatments or family-kids"),
      ref("service_id", "Main service", "services/services", true), media("background_image", "Hero photo"), t("highlight_label", "Highlight label", false),
    ],
    columns: ["title", "page_slug", "service_id", "background_image"],
  },
  {
    key: "salon/menu", group: "Services & prices", label: "Menu heading", endpoint: "admin/salon/treatment-menu",
    hint: "Heading of the price menu, and the note shown under a category that has no prices yet.", fields: [t("title", "Heading"), t("empty_note", "Empty note", true), t("empty_link_label", "Link text in the note", true, "e.g. Message us on WhatsApp")],
  },
  {
    key: "salon/details", group: "Services & prices", label: "Treatments", endpoint: "admin/salon/service-details",
    hint: "Treatments listed under a service in the price menu.",
    fields: [ref("service_id", "Service", "services/services", true), t("name", "Treatment name"), order, bool("is_active", "Active")],
  },
  {
    key: "salon/variants", group: "Services & prices", label: "Prices", endpoint: "admin/salon/service-detail-variants",
    hint: "Duration and price lines of a treatment, e.g. 60 min / 195K.",
    fields: [
      ref("service_detail_id", "Treatment", "salon/details", true), t("duration_label", "Duration", false, "Minutes (60) or text (30 Min)"), t("duration_price", "Price", true, "e.g. 195K"),
      t("label", "Label", false, "e.g. foot and hand"), order, bool("is_active", "Active"),
    ],
    columns: ["service_detail_id", "duration_label", "duration_price", "is_active"],
  },

  // ---- Offers ----
  {
    key: "promotions", group: "Offers", label: "Promos", endpoint: "admin/promotions",
    hint: "The offer banner. The promo marked primary is the one shown on Home and the service pages.",
    fields: [
      t("title", "Title"), t("highlight_text", "Big text", false, "e.g. 20% OFF"), t("badge_text", "Badge", false), t("sub_title", "Subtitle", false),
      area("description", "Description", false), media("asset_img", "Background photo"), ref("primary_button_id", "Button", "site/buttons"),
      t("file_promo", "PDF file path", false), bool("is_primary", "Primary", false), bool("is_active", "Active"),
    ],
    columns: ["title", "highlight_text", "is_primary", "is_active"],
  },

  // ---- About ----
  {
    key: "about/hero", group: "Sanctuary", label: "Hero", endpoint: "admin/about/hero",
    hint: "Top of the Sanctuary page.", fields: [t("title", "Title"), area("description", "Description"), t("cta_label", "Button label", true, "e.g. Book via WhatsApp"), media("asset_id", "Background photo")],
  },
  {
    key: "about/rating", group: "Sanctuary", label: "Rating", endpoint: "admin/about/rating",
    hint: "Customer count and Google rating, shown on Home and Sanctuary.",
    fields: [t("stat_social_proof", "Customers", true, "e.g. 600+ Satisfied Customers"), t("rating_score", "Rating text", true, "e.g. Rated 4.8/5 on Google"), num("rating_stars", "Stars (1-5)")],
  },
  {
    key: "about/philosophy", group: "Sanctuary", label: "Philosophy", endpoint: "admin/about/philosophies",
    hint: "Quote box. A new line starts a new paragraph.", fields: [t("title", "Title"), area("quote", "Quote"), bool("is_active", "Active")],
  },
  {
    key: "about/highlights", group: "Sanctuary", label: "Highlight groups", endpoint: "admin/about/highlights",
    hint: "Heading of the “More Than Just a Spa” accordion, and its tree illustration.", fields: [t("title", "Heading"), media("tree_image_id", "Tree illustration"), order, bool("is_active", "Active")],
  },
  {
    key: "about/strip-images", group: "Sanctuary", label: "Photo strip", endpoint: "admin/about/strip-images",
    hint: "The three photos beside the “More Than Just a Spa” accordion. Photos show in the order set here.",
    fields: [media("image_id", "Photo", true), t("object_position", "Crop position", false, "e.g. 50% 90%. Leave empty for the centre."), order, bool("is_active", "Active")],
    columns: ["image_id", "object_position", "sort_order", "is_active"],
  },
  {
    key: "about/tree-hotspots", group: "Sanctuary", label: "Tree tags", endpoint: "admin/about/tree-hotspots",
    hint: "Labelled tags on the tree illustration. Tags with a description open when visitors click or hover them.",
    fields: [
      t("label", "Label"), area("description", "Description", false),
      num("left_percent", "Left (%)", true, "0 = left edge, 100 = right edge."), num("top_percent", "Top (%)", true, "0 = top, 100 = bottom."),
      order, bool("is_active", "Active"),
    ],
    columns: ["label", "left_percent", "top_percent", "is_active"],
  },
  {
    key: "about/highlight-items", group: "Sanctuary", label: "Highlight items", endpoint: "admin/about/highlight-items",
    hint: "Accordion rows.",
    fields: [ref("highlight_id", "Group", "about/highlights", true, "title"), t("title", "Title"), area("description", "Text"), bool("is_default_open", "Open by default", false), order, bool("is_active", "Active")],
  },
  {
    key: "about/team", group: "Sanctuary", label: "Team heading", endpoint: "admin/about/team",
    hint: "Heading and text of the team section.", fields: [t("title", "Heading"), area("description", "Text")],
  },
  {
    key: "about/team-members", group: "Sanctuary", label: "Team photos", endpoint: "admin/about/team-members",
    hint: "Team photos in the team section. The name is the photo's description for screen readers.",
    fields: [ref("team_id", "Team", "about/team", true, "title"), media("asset_id", "Photo", true), t("name", "Name", false), order, bool("is_active", "Active")],
    columns: ["name", "asset_id", "sort_order", "is_active"],
  },
  {
    key: "about/place", group: "Sanctuary", label: "Space heading", endpoint: "admin/about/place",
    hint: "Heading of “A Space to Feel at Ease”.", fields: [t("title", "Heading")],
  },
  {
    key: "about/place-items", group: "Sanctuary", label: "Space photos", endpoint: "admin/about/place-items",
    hint: "The three photos (first is the tall one).",
    fields: [ref("place_id", "Section", "about/place", true, "title"), t("title", "Label"), t("sub_title", "Tagline", false), media("asset_img", "Photo"), order, bool("is_active", "Active")],
    columns: ["title", "sub_title", "asset_img", "sort_order"],
  },
  {
    key: "about/gallery", group: "Sanctuary", label: "Gallery heading", endpoint: "admin/about/gallery",
    hint: "Heading of the gallery. Photos come from the Media library: tick “show in gallery” and set a tag.", fields: [t("title", "Heading"), bool("is_active", "Active")],
  },

  // ---- Blog ----
  {
    key: "blog/hero", group: "Blog", label: "Hero", endpoint: "admin/blog/hero",
    hint: "Title block at the top of the Blog page.", fields: [t("title", "Title"), area("description", "Description"), t("back_label", "Back link on articles", true, "e.g. ← Back to the blog")],
  },
  {
    key: "blog/latest", group: "Blog", label: "Latest heading", endpoint: "admin/blog/latest-article",
    hint: "Heading above the featured (newest) article.", fields: [t("title", "Heading"), area("description", "Text")],
  },
  {
    key: "blog/articles-section", group: "Blog", label: "Articles heading", endpoint: "admin/blog/articles-section",
    hint: "Heading above the article grid.", fields: [t("title", "Heading")],
  },
  {
    key: "blog/articles", group: "Blog", label: "Articles", endpoint: "admin/blog/articles",
    hint: "Only published articles whose publish date has passed are shown. The featured article (or the newest one) leads the page. Articles open in the article editor.",
    // The article editor (ArticleEditor.tsx) has its own form with every field of the article; these fields are the list and its search.
    fields: [
      t("title", "Title"), t("slug", "Slug", true, "unique, e.g. my-first-post"), area("excerpt", "Excerpt"),
      media("thumbnail_image_id", "Thumbnail"), t("author_name", "Author", false),
      { name: "categories", label: "Category", type: "tags" },
      { name: "status", label: "Status", type: "select", options: ["draft", "published", "archived"], default: "draft" },
      { name: "published_at", label: "Publish date", type: "datetime" },
      bool("featured", "Featured", false),
      num("views", "Reads"),
    ],
    columns: ["title", "categories", "published_at", "status", "featured", "views"],
  },

  // ---- Site-wide ----
  {
    key: "site/navbars", group: "Site", label: "Navbar", endpoint: "admin/navigation/navbars",
    hint: "The menu bar. The active navbar is shown; its button is the booking button.",
    fields: [t("name", "Name"), media("logo_image_id", "Logo"), ref("cta_button_id", "Booking button", "site/buttons"), bool("is_active", "Active")],
  },
  {
    key: "site/navigation-items", group: "Site", label: "Menu items", endpoint: "admin/navigation/items",
    hint: "Menu links. Give an item a parent to put it in that item's dropdown.",
    fields: [
      ref("navbar_id", "Navbar", "site/navbars", true), ref("parent_id", "Parent item (dropdown)", "site/navigation-items", false, "label"),
      t("label", "Label"), t("footer_label", "Footer label", false, "Shown in the footer menu instead of the label. Leave empty to use the same text."),
      t("url", "Link"), bool("open_in_new_tab", "Open in new tab", false), order, bool("is_active", "Active"),
    ],
    columns: ["label", "url", "parent_id", "sort_order", "is_active"],
  },
  {
    key: "site/buttons", group: "Site", label: "Buttons", endpoint: "admin/buttons",
    hint: "Reusable buttons (booking, directions, ...) picked by the other sections.",
    fields: [
      t("name", "Internal name"), t("default_label", "Label"), t("url", "Link"),
      bool("open_new_tab", "Open in new tab", false), bool("is_active", "Active"),
    ],
    columns: ["name", "default_label", "url", "is_active"],
  },
  {
    key: "site/social-links", group: "Site", label: "Social links", endpoint: "admin/social-links",
    hint: "Social icons in the footer.",
    fields: [t("social_media", "Network"), t("url", "Link"), media("asset_icon", "Icon (svg)"), order],
    columns: ["social_media", "url", "asset_icon", "sort_order"],
  },
  {
    key: "site/info", group: "Site", label: "Address & hours", endpoint: "admin/savana-info",
    hint: "Address, opening hours and map picture shown in the footer.", fields: [t("address", "Address"), t("hours_label", "Opening hours label", true, "e.g. Open Daily"), t("menu_title", "Footer menu heading", true, "e.g. Menu"), { name: "time_open", label: "Opens", type: "time", required: true }, { name: "time_close", label: "Closes", type: "time", required: true }, media("map_image_id", "Map picture")],
  },
  {
    key: "site/seo", group: "Site", label: "SEO & share previews", endpoint: "admin/seo-pages",
    hint: "Title, description and share image of each page, used by search engines and social previews. A page without a row keeps its built-in title.",
    fields: [
      { name: "page_key", label: "Page", type: "select", required: true, options: ["home", "about", "blog", "salon-beauty", "spa-treatments", "family-kids"] },
      t("title", "Title"), area("description", "Description"), media("share_image_id", "Share image"),
    ],
    columns: ["page_key", "title"],
  },

  // Users are managed in center-cms (one login for every brand), not here.
];

export const findResource = (key: string) => RESOURCES.find((r) => r.key === key);

export const GROUPS = [...new Set(RESOURCES.map((r) => r.group))];

import { createClient } from './client.js';

// Fills the CMS with the copy that is currently hardcoded in the website (VPS/savana).
// Safe to re-run: it does nothing once home_hero has a row. Prices are the Figma placeholders
// (60 min / 195K), and the WhatsApp number is the website's placeholder until the real one is set.
const prisma = createClient();

const WHATSAPP = 'https://wa.me/6281234567890?text=Hi%20Savana%20Spa%20%26%20Salon%2C%20I%20would%20like%20to%20book%20a%20treatment.';
const V2 = '/figma/v2';

async function main() {
  if ((await prisma.homeHero.count()) > 0) {
    console.log('Seed skipped: home_hero already has data.');
    return;
  }

  const asset = (file_path: string, alt_text: string, extra: { tag?: string; show_in_gallery?: boolean } = {}) =>
    prisma.mediaAsset.create({ data: { file_path, alt_text, ...extra } });
  const button = (name: string, default_label: string, url: string, category: string, open_new_tab = false) =>
    prisma.button.create({ data: { name, default_label, url, category, open_new_tab } });

  // Buttons
  const waBooking = await button('WA Booking Utama', 'Book via WhatsApp', WHATSAPP, 'primary', true);
  const waNavbar = await button('WA Booking Navbar', 'Book Your Session', WHATSAPP, 'primary', true);
  const explore = await button('Link Treatments', 'Explore Treatments', '#treatments', 'secondary');
  const claim = await button('Claim Promo', 'Claim Now', WHATSAPP, 'primary', true);
  const waNow = await button('WA Book Now', 'Book Now via WhatsApp', WHATSAPP, 'primary', true);
  const directions = await button(
    'Get Directions',
    'Get Directions',
    'https://www.google.com/maps/dir/?api=1&destination=Savana%20Spa%20%26%20Salon%2C%20Jungutbatu%2C%20Nusa%20Lembongan',
    'secondary',
    true,
  );

  // Media
  const heroImg = await asset(`${V2}/home-hero.jpg`, 'Savana spa treatment room');
  const logo = await asset('/figma/logo-savana-horizontal.png', 'Savana Spa & Salon logo');
  const promoImg = await asset('/figma/offer-bg.jpg', 'Special offer background');

  // Navbar (the Treatments item is the dropdown of the three service pages)
  const navbar = await prisma.navbar.create({
    data: { name: 'Main navbar', logo_image_id: logo.id, cta_button_id: waNavbar.id },
  });
  const nav = (label: string, url: string, sort_order: number, extra: { parent_id?: number; has_dropdown?: boolean; footer_label?: string } = {}) =>
    prisma.navigationItem.create({ data: { navbar_id: navbar.id, label, url, sort_order, ...extra } });
  await nav('Home', '/', 1);
  const treatments = await nav('Treatments', '#treatments', 2, { has_dropdown: true });
  await nav('Salon & Beauty', '/salon-beauty', 1, { parent_id: treatments.id });
  await nav('Spa Treatments', '/spa-treatments', 2, { parent_id: treatments.id });
  await nav('Kids Treatments', '/family-kids', 3, { parent_id: treatments.id });
  await nav('Sanctuary', '/about', 3, { footer_label: 'About' });
  await nav('Blog', '/blog', 4);

  // Site-wide info
  await prisma.savanaInfo.create({
    data: {
      address: 'Jl. Jungutbatu, Jungutbatu, Kec. Nusa Penida, Kabupaten Klungkung, Bali 80771.',
      time_open: new Date('1970-01-01T08:00:00Z'),
      time_close: new Date('1970-01-01T22:00:00Z'),
    },
  });
  const socials: [string, string][] = [
    ['Instagram', 'https://instagram.com'],
    ['Facebook', 'https://facebook.com'],
    ['YouTube', 'https://youtube.com'],
    ['TikTok', 'https://tiktok.com'],
    ['Tripadvisor', 'https://tripadvisor.com'],
  ];
  for (const [i, [social_media, url]] of socials.entries()) {
    const icon = await asset(`/figma/icon-${social_media.toLowerCase()}.svg`, `${social_media} icon`, { tag: 'icon' });
    await prisma.socialLink.create({ data: { social_media, url, asset_icon: icon.id, sort_order: i + 1 } });
  }

  // Home
  await prisma.homeHero.create({
    data: {
      background_image_id: heroImg.id,
      primary_button_id: waBooking.id,
      secondary_button_id: explore.id,
      title_top: 'An Island Escape for',
      title_highlight: 'Body, Mind & Soul',
      description:
        'Discover your all-in-one island wellness and beauty retreat in the heart of Jungut Batu, Nusa Lembongan, combining traditional Balinese treatments, modern salon services, and rejuvenating experiences for every island adventure.',
      badge_title: 'For First-Time Visitors',
      badge_subtitle: 'Get 20% OFF on Your First Treatment',
    },
  });
  await prisma.homeServicesSection.create({ data: { title: 'Treatment by Your Needs' } });
  await prisma.homePromosSection.create({ data: { title: 'Special Packages & Offers', marquee_text: 'Diskon 15%' } });
  await prisma.homeCallToAction.create({
    data: { title: 'Visit Savana in\nNusa Lembongan', primary_button_id: waNow.id, secondary_button_id: directions.id },
  });
  await prisma.promo.create({
    data: {
      title: 'Enjoy 20% OFF',
      badge_text: 'Special Offer',
      sub_title: 'on your first spa or salon treatment.',
      description: 'Take a moment to unwind, refresh, and feel your best with our relaxing treatments.',
      highlight_text: '20% OFF',
      is_primary: true,
      primary_button_id: claim.id,
      asset_img: promoImg.id,
    },
  });
  for (const [i, n] of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].entries()) {
    const image = await asset(`/figma/gallery-${n}.jpg`, `Savana gallery ${n}`, { tag: 'ambience' });
    await prisma.sectionGalleryImage.create({ data: { section_id: 'home_gallery', image_id: image.id, sort_order: i + 1 } });
  }

  // Services: category -> service (card + service page group) -> detail -> price variants
  const categories = {
    spa: await prisma.serviceCategory.create({ data: { name: 'Spa Treatments', sort_order: 1 } }),
    salon: await prisma.serviceCategory.create({ data: { name: 'Salon & Beauty', sort_order: 2 } }),
    kids: await prisma.serviceCategory.create({ data: { name: 'Kids Treatments', sort_order: 3 } }),
  };
  const needs = {
    relaxation: await prisma.need.create({ data: { name: 'Deep Relaxation & Muscle Relief', sort_order: 1 } }),
    body: await prisma.need.create({ data: { name: 'Body & Personal Care', sort_order: 2 } }),
    beauty: await prisma.need.create({ data: { name: 'Beauty & Hair Care', sort_order: 3 } }),
    island: await prisma.need.create({ data: { name: 'Island Style & Vacation Ready', sort_order: 4 } }),
    kids: await prisma.need.create({ data: { name: 'Kids Spa Treatments', sort_order: 5 } }),
  };

  type Svc = { icon?: string; name: string; cat: keyof typeof categories; need: keyof typeof needs; img: string; url: string; items: string[]; prices: number };
  const catalogue: Svc[] = [
    { icon: 'icon-massage', name: 'Body Massage', cat: 'spa', need: 'relaxation', img: 'svc-body-massage', url: '/spa-treatments', prices: 2, items: ['Balinese Massage', 'Deep Tissue Massage', 'Aromatherapy Massage', 'Warm Stone Massage', 'Aloe Vera Massage', 'Warm Coconut Oil Massage'] },
    { icon: 'icon-clock-sparkle', name: 'Short Treatment', cat: 'spa', need: 'relaxation', img: 'svc-short-treatment', url: '/spa-treatments', prices: 2, items: [] },
    { icon: 'icon-face-scrub', name: 'Scrub and Mask', cat: 'salon', need: 'body', img: 'svc-scrub-mask', url: '/salon-beauty', prices: 2, items: ['Body Scrub', 'Body Mask', 'Body Mask and Scrub', 'Foot Scrub'] },
    { icon: 'icon-fingernail', name: 'Manicure & Pedicure', cat: 'salon', need: 'body', img: 'svc-manicure-pedicure', url: '/salon-beauty', prices: 2, items: [] },
    { name: 'Eye & Brow Treatment', cat: 'salon', need: 'body', img: 'svc-eye-brow', url: '/salon-beauty', prices: 2, items: [] },
    { icon: 'icon-hair-dryer', name: 'Hair Treatment', cat: 'salon', need: 'beauty', img: 'svc-hair-treatment', url: '/salon-beauty', prices: 2, items: [] },
    { name: 'Waxing Menu', cat: 'salon', need: 'island', img: 'svc-waxing', url: '/salon-beauty', prices: 2, items: [] },
    { icon: 'icon-facial', name: 'Beauty Facial', cat: 'salon', need: 'beauty', img: 'svc-beauty-facial', url: '/salon-beauty', prices: 2, items: [] },
    { name: 'Hair Braiding', cat: 'salon', need: 'island', img: 'svc-hair-braiding', url: '/salon-beauty', prices: 2, items: [] },
    { icon: 'icon-fingernail', name: 'Kids Nail', cat: 'kids', need: 'kids', img: 'svc-kids-nail', url: '/family-kids', prices: 1, items: ['Kids Nail Polish / Kids Nail Art', 'Kids Manicure', 'Kids Pedicure'] },
    { icon: 'icon-massage', name: 'Kids Massage', cat: 'kids', need: 'kids', img: 'svc-kids-massage', url: '/family-kids', prices: 1, items: [] },
    { icon: 'icon-face-scrub', name: 'Kids Scrub', cat: 'kids', need: 'kids', img: 'svc-kids-scrub', url: '/family-kids', prices: 1, items: [] },
  ];
  const services: Record<string, number> = {};
  for (const [i, s] of catalogue.entries()) {
    const image = await asset(`${V2}/${s.img}.jpg`, s.name);
    const icon = s.icon ? await asset(`${V2}/${s.icon}.svg`, `${s.name} icon`, { tag: 'icon' }) : null;
    const service = await prisma.service.create({
      data: { icon: icon?.id, name: s.name, category_id: categories[s.cat].id, need_id: needs[s.need].id, asset_img: image.id, target_url: s.url, sort_order: i + 1 },
    });
    services[s.name] = service.id;
    for (const [j, name] of s.items.entries()) {
      const detail = await prisma.serviceDetail.create({ data: { service_id: service.id, name, sort_order: j + 1 } });
      for (let k = 0; k < s.prices; k++) {
        await prisma.serviceDetailVariant.create({
          data: { service_detail_id: detail.id, duration_label: '60', duration_price: '195K', sort_order: k + 1 },
        });
      }
    }
  }

  // Service pages (hero per page; the page lists every service of the hero service's category)
  await prisma.treatmentMenu.create({ data: { title: 'Our Menus' } });
  const heroes: [string, string, string, string][] = [
    ['salon-beauty', 'Scrub and Mask', 'Hair, Nails & Beauty Treatments', 'hero-salon'],
    ['spa-treatments', 'Body Massage', 'Signature Spa & Body Treatments', 'hero-spa'],
    ['family-kids', 'Kids Nail', 'Kids Special Treatments', 'svc-kids-scrub'],
  ];
  for (const [page_slug, service, title, img] of heroes) {
    const bg = await asset(`${V2}/${img}.jpg`, title);
    await prisma.salonHero.create({
      data: { page_slug, title, service_id: services[service], background_image: bg.id, highlight_label: 'Service Highlight:' },
    });
  }

  // About
  const aboutImg = await asset('/figma/offer-bg.jpg', 'Savana about hero background');
  await prisma.aboutHero.create({
    data: {
      asset_id: aboutImg.id,
      title: 'Our Story & Sanctuary',
      description:
        'Savana Spa & Salon is a premium wellness and beauty destination in Jungut Batu, Nusa Lembongan, offering relaxing massages and beauty treatments in a tropical island setting.',
    },
  });
  await prisma.ratingScore.create({
    data: { stat_social_proof: '600+ Satisfied Customers', rating_score: 'Rated 4.9/5 on Google', rating_stars: 5 },
  });
  await prisma.aboutPhilosophy.create({
    data: {
      title: 'Our Philosophy: Harmony & Total Renewal',
      quote:
        '“True wellness begins when the body, mind, and soul find their balance.\nAt Savana, we blend the wisdom of Balinese traditions with modern care to create moments of genuine renewal.”',
    },
  });
  const highlight = await prisma.aboutHighlight.create({ data: { title: 'More Than Just a Spa' } });
  const concepts: [string, string][] = [
    ['Integrated Concept', 'Seamlessly combining full spa therapies and modern salon care under one roof.'],
    ['Tropical Recovery', "Specialized after-sun body recovery treatments designed to soothe skin after exploring the island's beaches."],
    ['Island-Style Grooming', 'From haircuts and styling to island hair braiding, everything you need to look vacation-ready.'],
    ['Family-Friendly', 'Thoughtfully curated treatments for all ages, ensuring a welcoming space for solo adventurers, couples, and families.'],
  ];
  for (const [i, [title, description]] of concepts.entries()) {
    await prisma.aboutHighlightItem.create({
      data: { highlight_id: highlight.id, title, description, is_default_open: i === 0, sort_order: i + 1 },
    });
  }
  const team = await prisma.aboutTeam.create({
    data: {
      title: 'The People Behind Your Experience',
      description:
        'Our team consists of professional therapists, stylists, and wellness experts trained to meet international hospitality and tourism standards.',
    },
  });
  for (const [i, n] of [1, 2, 3, 4, 5, 6].entries()) {
    const member = await asset(`/figma/about/team-${n}.jpg`, `Savana team member ${n}`);
    // The design shows five people; the sixth photo stays saved but hidden.
    await prisma.aboutTeamMember.create({ data: { team_id: team.id, asset_id: member.id, sort_order: i + 1, is_active: n <= 5 } });
  }
  // "More Than Just a Spa" photo strip
  for (const [i, [file, alt]] of ([
    ['v2/about-strip-1', 'Foot ritual with flowers'],
    ['v2/about-strip-2', 'Traditional batik sleeve'],
    ['about/gallery-3', 'Foot massage'],
    ['about/gallery-5', 'Hot stone bowl'],
    ['about/gallery-6', 'Hot stone massage'],
    ['about/gallery-7', 'Hands during a treatment'],
  ] as const).entries()) {
    const img = await asset(`/figma/${file}.jpg`, alt, { tag: 'strip' });
    await prisma.aboutStripImage.create({ data: { image_id: img.id, sort_order: i + 1 } });
  }
  const place = await prisma.aboutPlace.create({ data: { title: 'A Space to Feel at Ease' } });
  for (const [i, [title, sub_title, file]] of ([
    ['Personal & Couple Spa Rooms', 'Tranquil. Warm. Authentic', 'space-3'],
    ['Salon & Styling Lounge', 'Modern. Bright. Elegant', 'space-2'],
    ['Relaxation & Lounge Station', 'Cozy. Relaxing. Versatile.', 'space-1'],
  ] as const).entries()) {
    const img = await asset(`/figma/about/${file}.jpg`, title);
    await prisma.placeItem.create({ data: { place_id: place.id, title, sub_title, asset_img: img.id, sort_order: i + 1 } });
  }
  await prisma.aboutGallery.create({ data: { title: 'Savana Gallery' } });
  // Order and tags follow the design (filters: All / Hair & Beauty / Wellness / Ambience); the grid lists photos by id.
  for (const [file, alt, tag] of [
    ['gallery-1', 'Savana gallery 1', 'hair & beauty'],
    ['gallery-2', 'Savana gallery 2', 'hair & beauty'],
    ['gallery-3', 'Savana gallery 3', 'wellness'],
    ['gallery-4', 'Savana gallery 4', 'ambience'],
    ['space-2', 'Salon and styling lounge', 'hair & beauty'],
    ['gallery-5', 'Savana gallery 5', 'wellness'],
    ['gallery-6', 'Savana gallery 6', 'wellness'],
    ['gallery-7', 'Savana gallery 7', 'wellness'],
  ] as const) {
    await asset(`/figma/about/${file}.jpg`, alt, { tag, show_in_gallery: true });
  }

  // Blog
  await prisma.blogHero.create({
    data: {
      title: 'Blog & Updates',
      description: 'Discover stories, tips, and inspiration for your wellness, beauty, and relaxation journey.',
    },
  });
  await prisma.blogLatestArticle.create({ data: {
      title: 'Explore Our Latest Insights',
      description: 'From beauty tips to wellness rituals, discover fresh ideas to help you look good and feel great',
    }, });
  await prisma.blogArticlesSection.create({ data: { title: 'Discover More' } });
  const posts: [string, string, string, string, string][] = [
    ['Chic and Practical: Elevate Your Bali Holiday Look with Hair Braiding', 'Hair braiding is more than just a style—it is the ultimate blend of fashion and convenience for any tropical getaway.', 'blog-featured', '2026-11-11', 'hair-braiding-bali-holiday-look'],
    ['Why Your Body Deserves a Spa Day', 'Discover how taking time for a spa treatment can help release tension.', 'svc-short-treatment', '2026-11-09', 'why-your-body-deserves-a-spa-day'],
    ['How to Care for Your Skin After a Day at the Beach', 'Learn simple ways to soothe, hydrate, and refresh sun-exposed skin.', 'blog-3', '2026-11-07', 'skin-care-after-the-beach'],
    ['Discover the Benefits of Traditional Balinese Massage', 'Explore the traditional techniques behind Balinese massage and how this relaxing ritual helps.', 'blog-4', '2026-11-05', 'benefits-of-balinese-massage'],
    ['Little Details, Big Difference: Your Guide to Nail Care', 'From a refreshing manicure to a relaxing pedicure, discover how simple nail care makes a difference.', 'svc-manicure-pedicure', '2026-11-02', 'guide-to-nail-care'],
    ['Make Wellness Part of Your Island Escape', 'An island getaway is more than exploring beaches. Find out how adding wellness helps.', 'blog-6', '2026-10-30', 'wellness-island-escape'],
    ['Simple Ways to Refresh Your Skin While Travelling', 'Travelling can leave your skin feeling tired. Discover easy skincare habits.', 'blog-7', '2026-10-28', 'refresh-your-skin-while-travelling'],
  ];
  for (const [title, excerpt, img, date, slug] of posts) {
    const thumb = await asset(`${V2}/${img}.jpg`, title);
    await prisma.artikel.create({
      data: {
        title, excerpt, slug, thumbnail_image_id: thumb.id, status: 'published',
        published_at: new Date(`${date}T00:00:00Z`), author_name: 'Savana Team', reading_time_min: 4,
        content: excerpt,
      },
    });
  }

  console.log('Seed complete.');
}

try {
  await main();
} finally {
  await prisma.$disconnect();
}

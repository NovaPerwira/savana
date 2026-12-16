import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { mintToken } from './keys.js';

// Covers what the Bakul-parity work added: the article editor, hidden sections, link validation and upload checks.
let app: INestApplication;

beforeAll(async () => {
  const { AppModule } = await import('../src/app.module.js');
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  app = moduleRef.createNestApplication();
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  await app.init();
});

afterAll(async () => {
  await app.close();
});

const http = () => request(app.getHttpServer());
const bearer = () => ({ Authorization: `Bearer ${mintToken()}` });

// A 1x1 PNG, the smallest valid image.
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');

describe('article editor', () => {
  const articles: number[] = [];
  const media: number[] = [];

  afterAll(async () => {
    for (const id of articles) await http().delete(`/admin/blog/articles/${id}`).set(bearer());
    for (const id of media) await http().delete(`/admin/media-assets/${id}`).set(bearer());
  });

  it('creates an article with clean blocks, taxonomy, slug and reading time', async () => {
    const asset = await http().post('/admin/media-assets').set(bearer()).send({ file_path: '/figma/e2e-cover.jpg', alt_text: 'cover' }).expect(201);
    media.push(asset.body.id);

    const created = await http()
      .post('/admin/blog/articles')
      .set(bearer())
      .send({
        title: 'E2E Élevate Your Look',
        excerpt: 'Short summary',
        status: 'published',
        featured: true,
        author_name: 'Tester',
        categories: ['Wellness', 'Wellness', ' Beauty '],
        tags: ['spa', 'bali'],
        reading_time_min: null,
        thumbnail_image_id: asset.body.id,
        social_image_id: asset.body.id,
        robots_index: false,
        blocks: [
          { type: 'lead', text: 'Opening statement' },
          { type: 'rich_text', html: '<p>Hello <strong>world</strong><script>alert(1)</script> <a href="javascript:alert(1)">bad</a></p>' },
          { type: 'heading', text: '' },
          { type: 'image', image_id: asset.body.id, alt: 'Block alt', caption: 'Cap', width: 'wide' },
          { type: 'image', image_id: null },
          { type: 'list', items: ['one', ' ', 'two'] },
          { type: 'nonsense', text: 'x' },
        ],
      })
      .expect(201);
    articles.push(created.body.id);

    expect(created.body.slug).toBe('e2e-elevate-your-look');
    expect(created.body.blocks.map((b: { type: string }) => b.type)).toEqual(['lead', 'rich_text', 'image', 'list']);
    expect(JSON.stringify(created.body.blocks)).not.toMatch(/<script|javascript:/);
    expect(created.body.categories).toEqual(['Wellness', 'Beauty']);
    expect(created.body.content).toContain('Opening statement');
    expect(created.body.reading_time_min).toBeGreaterThanOrEqual(1);
    expect(created.body.published_at).toBeTruthy();
  });

  it('keeps slugs unique and locks the slug after publication', async () => {
    const [firstId] = articles;
    const second = await http().post('/admin/blog/articles').set(bearer()).send({ title: 'E2E Élevate Your Look', excerpt: 'x', status: 'draft' }).expect(201);
    articles.push(second.body.id);
    expect(second.body.slug).toBe('e2e-elevate-your-look-2');

    const renamed = await http().patch(`/admin/blog/articles/${firstId}`).set(bearer()).send({ slug: 'changed-after-publish' }).expect(200);
    expect(renamed.body.slug).toBe('e2e-elevate-your-look');
    const draft = await http().patch(`/admin/blog/articles/${second.body.id}`).set(bearer()).send({ slug: 'E2E Draft Slug' }).expect(200);
    expect(draft.body.slug).toBe('e2e-draft-slug');
  });

  it('shows visitors the image path and SEO fields, and hides drafts', async () => {
    const pub = await http().get('/blog/articles/slug/e2e-elevate-your-look').expect(200);
    expect(pub.body.blocks.find((b: { type: string }) => b.type === 'image').image.file_path).toBe('/figma/e2e-cover.jpg');
    expect(pub.body.social_image).toBeTruthy();
    expect(pub.body.robots_index).toBe(false);
    await http().get('/blog/articles/slug/e2e-draft-slug').expect(404);
  });

  it('puts the featured article first on /blog', async () => {
    const blog = await http().get('/blog').expect(200);
    expect(blog.body.latest_article.article.slug).toBe('e2e-elevate-your-look');
    expect(blog.body.articles.items.some((a: { slug: string }) => a.slug === 'e2e-elevate-your-look')).toBe(false);
  });

  it('counts reads for people, ignores crawlers, brakes floods and leaves updated_at alone', async () => {
    const id = articles[0];
    const before = (await http().get(`/admin/blog/articles/${id}`).set(bearer())).body;
    await http().post('/blog/articles/slug/e2e-elevate-your-look/view').set('User-Agent', 'Mozilla/5.0').expect(204);
    await http().post('/blog/articles/slug/e2e-elevate-your-look/view').set('User-Agent', 'Googlebot/2.1').expect(204);
    const after = (await http().get(`/admin/blog/articles/${id}`).set(bearer())).body;
    expect(after.views).toBe(before.views + 1);
    expect(after.updated_at).toBe(before.updated_at);

    for (let i = 0; i < 40; i++) await http().post('/blog/articles/slug/e2e-elevate-your-look/view').set('User-Agent', 'Mozilla/5.0');
    const flooded = (await http().get(`/admin/blog/articles/${id}`).set(bearer())).body;
    expect(flooded.views - before.views).toBeLessThanOrEqual(20);
  });

  it('lists taxonomy for editors only, and validates the canonical URL', async () => {
    const tax = await http().get('/admin/blog/taxonomy').set(bearer()).expect(200);
    expect(tax.body.categories).toContain('Wellness');
    expect(tax.body.tags).toContain('spa');
    expect(tax.body.authors).toContain('Tester');
    await http().get('/admin/blog/taxonomy').expect(401);
    await http().post('/admin/blog/articles').set(bearer()).send({ title: 'bad', excerpt: '', canonical_url: 'javascript:alert(1)' }).expect(400);
  });

  it('tells where a photo is used', async () => {
    const usage = await http().get('/admin/media-assets/usage').set(bearer()).expect(200);
    const places = (usage.body[media[0]] ?? []).map((p: { place: string }) => p.place);
    expect(places).toEqual(expect.arrayContaining(['Article thumbnail', 'Article share image']));
    await http().get('/admin/media-assets/usage').expect(401);
  });
});

describe('hidden sections', () => {
  it('hides and shows a section, publicly readable, switchable only by admins', async () => {
    await http().post('/admin/sections/home/offer/visibility').send({ hidden: true }).expect(401);

    const hidden = await http().post('/admin/sections/home/offer/visibility').set(bearer()).send({ hidden: true }).expect(201);
    expect(hidden.body).toContain('home:offer');
    expect((await http().get('/sections/hidden').expect(200)).body).toContain('home:offer');

    const shown = await http().post('/admin/sections/home/offer/visibility').set(bearer()).send({ hidden: false }).expect(201);
    expect(shown.body).not.toContain('home:offer');
    expect((await http().get('/sections/hidden').expect(200)).body).not.toContain('home:offer');
  });

  it('rejects odd keys and bodies', async () => {
    await http().post('/admin/sections/Ho me/offer/visibility').set(bearer()).send({ hidden: true }).expect(400);
    await http().post('/admin/sections/home/offer/visibility').set(bearer()).send({ hidden: 'yes' }).expect(400);
  });
});

describe('link validation', () => {
  const button = (url: string) => http().post('/admin/buttons').set(bearer()).send({ name: 'e2e link', default_label: 'x', url });

  it.each(['javascript:alert(1)', '//evil.example/x', 'data:text/html,hi', 'ftp://x'])('rejects %s', async (url) => {
    await button(url).expect(400);
  });

  it.each(['/about', '#treatments', 'https://wa.me/6281234567890?text=Hi', 'mailto:a@b.co', 'tel:+62812'])('accepts %s', async (url) => {
    const res = await button(url).expect(201);
    await http().delete(`/admin/buttons/${res.body.id}`).set(bearer()).expect(200);
  });
});

describe('uploads', () => {
  const upload = (content: Buffer, filename: string) => http().post('/admin/media-assets/upload').set(bearer()).attach('file', content, filename);
  const onDisk = (filePath: string) => existsSync(join(process.env.UPLOADS_DIR ?? '', filePath.replace('/storage/', '')));

  it('accepts a real image and removes the file again when the photo is deleted', async () => {
    const res = await upload(PNG, 'e2e.png').expect(201);
    expect(onDisk(res.body.file_path)).toBe(true);
    await http().delete(`/admin/media-assets/${res.body.id}`).set(bearer()).expect(200);
    expect(onDisk(res.body.file_path)).toBe(false);
  });

  it('refuses files whose content is not what the extension says', async () => {
    await upload(Buffer.from('<html><script>alert(1)</script></html>'), 'fake.png').expect(400);
    await upload(Buffer.from('not a pdf at all'), 'fake.pdf').expect(400);
    await upload(PNG, 'notes.txt').expect(400);
  });

  it('refuses an SVG that holds script, accepts a plain one', async () => {
    await upload(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'), 'bad.svg').expect(400);
    await upload(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><rect onload="x()" width="1" height="1"/></svg>'), 'bad2.svg').expect(400);
    const ok = await upload(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"><rect width="1" height="1"/></svg>'), 'ok.svg').expect(201);
    await http().delete(`/admin/media-assets/${ok.body.id}`).set(bearer()).expect(200);
  });
});

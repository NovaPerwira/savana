import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

/** "Hide section" in the CMS: a hidden section keeps its content, the website just skips the block. */
@Injectable()
export class SectionsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Ids of the hidden sections as `<page>:<section>` (e.g. `home:offer`). */
  async hidden(): Promise<string[]> {
    const rows = await this.prisma.hiddenSection.findMany({ orderBy: [{ page_key: 'asc' }, { section_key: 'asc' }] });
    return rows.map((r) => `${r.page_key}:${r.section_key}`);
  }

  /** Hides or shows one section and returns the new list of hidden sections. */
  async setHidden(pageKey: string, sectionKey: string, hidden: boolean): Promise<string[]> {
    const where = { page_key_section_key: { page_key: pageKey, section_key: sectionKey } };
    if (hidden) {
      await this.prisma.hiddenSection.upsert({ where, update: {}, create: { page_key: pageKey, section_key: sectionKey } });
    } else {
      await this.prisma.hiddenSection.deleteMany({ where: { page_key: pageKey, section_key: sectionKey } });
    }
    return this.hidden();
  }
}

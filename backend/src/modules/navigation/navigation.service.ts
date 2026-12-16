import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

/** The active navbar with its menu as a tree (top-level items, dropdown children inside). */
@Injectable()
export class NavigationService {
  constructor(private readonly prisma: PrismaService) {}

  async active() {
    const navbar = await this.prisma.navbar.findFirst({
      where: { is_active: true },
      orderBy: { id: 'asc' },
      include: {
        logo_image: true,
        cta_button: true,
        navigation_items_by_navbar: {
          where: { is_active: true },
          orderBy: [{ sort_order: 'asc' }, { id: 'asc' }],
        },
      },
    });
    if (!navbar) return null;

    const { navigation_items_by_navbar: items, ...rest } = navbar;
    const menu = items
      .filter((item) => item.parent_id === null)
      .map((item) => ({ ...item, children: items.filter((child) => child.parent_id === item.id) }));
    return { ...rest, items: menu };
  }
}

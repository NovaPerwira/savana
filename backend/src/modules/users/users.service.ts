import { Injectable, NotFoundException, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { appConfig } from '../../config/app.config.js';
import type { UpdateUserDto } from './dto/update-user.dto.js';

export type CenterUserRow = { id: number; email: string; name: string; created_at: string };

/**
 * Admins of Savana CMS. The accounts live in center-cms; this service reads them (and renames them)
 * through center-cms's API, forwarding the caller's own token as proof of access.
 */
@Injectable()
export class UsersService {
  private async call<T>(authorization: string, path: string, init: RequestInit = {}): Promise<T> {
    const config = appConfig();
    let res: Response;
    try {
      res = await fetch(`${config.centerCmsUrl}/api/brands/${config.brand}/users${path}`, {
        ...init,
        headers: { ...(init.body ? { 'content-type': 'application/json' } : {}), authorization },
      });
    } catch {
      throw new ServiceUnavailableException('Center CMS is not reachable');
    }
    if (res.status === 401) throw new UnauthorizedException();
    if (res.status === 404) throw new NotFoundException('User not found');
    if (!res.ok) throw new ServiceUnavailableException('Center CMS rejected the request');
    return (await res.json()) as T;
  }

  findAll(authorization: string) {
    return this.call<CenterUserRow[]>(authorization, '');
  }

  async findOne(authorization: string, id: number) {
    const user = (await this.findAll(authorization)).find((u) => u.id === id);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  update(authorization: string, id: number, dto: UpdateUserDto) {
    return this.call<CenterUserRow>(authorization, `/${id}`, { method: 'PATCH', body: JSON.stringify(dto) });
  }
}

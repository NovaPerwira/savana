import { ForbiddenException, HttpException, HttpStatus, Injectable, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { appConfig } from '../../config/app.config.js';
import type { LoginDto } from './dto/login.dto.js';

type TokenResponse = { access_token: string; user: { id: number; email: string; name: string } };

/**
 * Savana stores no passwords. A login is checked by center-cms, which answers with a token for
 * this brand; the same token the portal issues, verified here by `JwtStrategy` with the public key.
 */
@Injectable()
export class AuthService {
  async login(dto: LoginDto): Promise<TokenResponse> {
    const config = appConfig();
    let res: Response;
    try {
      res = await fetch(`${config.centerCmsUrl}/api/token`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: dto.email, password: dto.password, brand: config.brand }),
      });
    } catch {
      throw new ServiceUnavailableException('Center CMS is not reachable');
    }

    if (res.status === 401) throw new UnauthorizedException('Invalid email or password');
    if (res.status === 403) throw new ForbiddenException('This account has no access to Savana CMS');
    // center-cms blocks repeated wrong passwords for a minute; pass its message (with the wait time) on.
    if (res.status === 429) {
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      throw new HttpException(body.error ?? 'Too many failed attempts', HttpStatus.TOO_MANY_REQUESTS);
    }
    if (!res.ok) throw new ServiceUnavailableException('Center CMS could not sign you in');
    return (await res.json()) as TokenResponse;
  }
}

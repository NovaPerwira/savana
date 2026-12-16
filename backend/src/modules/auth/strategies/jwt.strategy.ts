import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { appConfig } from '../../../config/app.config.js';

/** Claims of the token center-cms signs for a brand (see center-cms/lib/session.ts). */
export type CenterTokenPayload = { sub: string; email: string; name?: string; brands?: string[] };

/**
 * Admin routes accept only tokens issued by center-cms for this brand. Savana has no password or
 * user table of its own: the signature (public key), issuer, audience and the `brands` claim are the check.
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    const config = appConfig();
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.centerPublicKey(),
      algorithms: ['RS256'],
      issuer: 'center-cms',
      audience: config.brand,
    });
  }

  validate(payload: CenterTokenPayload) {
    if (!payload.brands?.includes(appConfig().brand)) throw new UnauthorizedException('No access to this CMS');
    return { id: payload.sub, email: payload.email, name: payload.name ?? '', brands: payload.brands };
  }
}

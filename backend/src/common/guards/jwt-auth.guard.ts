import { type ExecutionContext, Injectable, Logger } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Local-testing switch: `AUTH_DISABLED=true` lets every admin request through without a token.
 * It is ignored when NODE_ENV is `production`, so it cannot be left on by accident in a deployment.
 */
const authDisabled = process.env.AUTH_DISABLED === 'true' && process.env.NODE_ENV !== 'production';
if (authDisabled) new Logger('JwtAuthGuard').warn('AUTH_DISABLED=true: admin routes are OPEN, anyone who can reach this port can edit the CMS.');

/** Protects every `admin/*` route; the token comes from `POST /auth/login`. */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  override canActivate(context: ExecutionContext) {
    if (!authDisabled) return super.canActivate(context);
    const req = context.switchToHttp().getRequest<{ user?: unknown }>();
    req.user ??= { id: '0', email: 'dev@local', name: 'Local test (login off)', brands: ['savana'] };
    return true;
  }
}

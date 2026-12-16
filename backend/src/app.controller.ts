import { Controller, Get } from '@nestjs/common';

/** Landing and health routes, so opening the API's base URL shows what is available. */
@Controller()
export class AppController {
  @Get()
  index() {
    return {
      name: 'Savana CMS API',
      status: 'ok',
      public: {
        home: '/home',
        about: '/about',
        blog: '/blog',
        navigation: '/navigation',
        'service pages': ['/salon/pages', '/salon/pages/salon-beauty', '/salon/pages/spa-treatments', '/salon/pages/family-kids'],
        services: '/services',
        needs: '/services/needs',
        promotions: '/promotions',
        'savana info': '/savana-info',
        'social links': '/social-links',
        buttons: '/buttons',
        'media assets': '/media-assets',
      },
      admin: {
        login: 'POST /auth/login',
        me: 'GET /auth/me (Bearer token)',
        resources: 'GET|POST|PATCH|DELETE /admin/... (Bearer token), e.g. /admin/home/hero, /admin/users',
        upload: 'POST /admin/media-assets/upload (multipart field "file")',
        panel: 'http://localhost:3101',
      },
    };
  }

  @Get('health')
  health() {
    return { status: 'ok' };
  }
}

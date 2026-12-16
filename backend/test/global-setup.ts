import { execSync } from 'node:child_process';

/** Brings the throwaway test database up to date once, before any spec runs. Never touches savana_cms. */
export default function setup() {
  execSync('npx prisma migrate deploy', {
    stdio: 'inherit',
    env: { ...process.env, DATABASE_URL: 'mysql://root@127.0.0.1:3306/savana_cms_test' },
  });
}

import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { publicKeyB64 } from './keys.js';

// Runs before each spec file, ahead of any app import: the app reads its settings from the environment.
process.env.DATABASE_URL = 'mysql://root@127.0.0.1:3306/savana_cms_test';
process.env.CENTER_CMS_PUBLIC_KEY_B64 = publicKeyB64;
// Nothing listens here, so login and the user list report "Center CMS is not reachable".
process.env.CENTER_CMS_URL = 'http://127.0.0.1:1';
process.env.UPLOADS_DIR = mkdtempSync(join(tmpdir(), 'savana-e2e-uploads-'));

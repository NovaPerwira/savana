// Must be the first import of main.ts: ES modules evaluate imports before the importing file's
// own body, and AuthModule reads JWT_SECRET while it is being imported.
try {
  process.loadEnvFile('.env');
} catch (error) {
  if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
}

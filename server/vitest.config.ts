import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: {
    environment: 'node',
    testTimeout: 60000,
    hookTimeout: 120000,
    env: { NODE_ENV: 'test', JWT_SECRET: 'test-secret-test-secret-test-secret', ADMIN_EMAIL: 'admin@test.local', ADMIN_PASSWORD: 'TestPassword123', UPLOAD_DIR: './.test-uploads' },
  },
});

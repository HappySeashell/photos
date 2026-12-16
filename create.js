// Backwards-compatible entry point. Prefer `pnpm run album:update`.
import('./scripts/generate-album.mjs').catch(error => {
  console.error(error);
  process.exitCode = 1;
});

// Entry program for the make.fun boost-posts bounty (Node 22, standard library
// only). The entry itself is the four X posts listed in POSTS.json at this
// repository's root; this program only hands that list to the grader by
// copying POSTS.json into the output directory, then exits 0.
//
// The grader mounts the repository at /bot and collects output from /output.
// Run it by hand with:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Where the repository is mounted, and where the grader collects output.
const repoDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
const source = join(repoDir, 'POSTS.json');
const target = join(outDir, 'POSTS.json');
try {
  copyFileSync(source, target);
  // Confirm the copy actually landed: an empty output would leave the
  // grader with nothing to read, so fail loudly instead.
  if (statSync(target).size === 0) {
    console.error(`Copied POSTS.json to ${target} but it is empty.`);
    process.exit(1);
  }
} catch (error) {
  const reason = error instanceof Error ? error.message : String(error);
  console.error(`Could not copy POSTS.json out of ${repoDir}: ${reason}`);
  process.exit(1);
}

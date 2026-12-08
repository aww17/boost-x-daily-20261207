// Entry program for the make.fun boost-posts bounty (Node 22, standard library
// only). The entry itself is the four X posts listed in POSTS.json at this
// repository's root; this program only hands that list to the grader by
// copying POSTS.json into the output directory, then exits 0.
//
// The grader mounts the repository at /bot and collects output from /output.
// Run it by hand with:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Where the repository is mounted, and where the grader collects output.
const repoDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
const source = join(repoDir, 'POSTS.json');
const target = join(outDir, 'POSTS.json');

// Validate the list before handing it to the grader: a malformed
// POSTS.json (bad JSON, no posts array, or a bad post address) would
// otherwise be copied silently and the grader would read garbage.
const postPattern = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
let posts;
try {
  posts = JSON.parse(readFileSync(source, 'utf8')).posts;
} catch (error) {
  const reason = error instanceof Error ? error.message : String(error);
  console.error(`POSTS.json does not parse: ${reason}`);
  process.exit(1);
}
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  console.error(
    `POSTS.json must list 1 to 4 posts, found ${Array.isArray(posts) ? posts.length : 'no posts array'}.`,
  );
  process.exit(1);
}
for (const post of posts) {
  if (typeof post !== 'string' || !postPattern.test(post)) {
    console.error(`POSTS.json has a bad post address: ${String(post)}`);
    process.exit(1);
  }
}

try {
  copyFileSync(source, target);
  // Confirm the copy actually landed: an empty output would leave the
  // grader with nothing to read, so fail loudly instead.
  if (statSync(target).size === 0) {
    console.error(`Copied POSTS.json to ${target} but it is empty.`);
    process.exit(1);
  }
  console.log(`Handed ${posts.length} posts to the grader.`);
} catch (error) {
  const reason = error instanceof Error ? error.message : String(error);
  console.error(`Could not copy POSTS.json out of ${repoDir}: ${reason}`);
  process.exit(1);
}

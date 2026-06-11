/**
 * Seed Firestore videos + quizzes from bundled seed data.
 *
 * Prerequisites:
 *   npm install firebase-admin --save-dev
 *   export GOOGLE_APPLICATION_CREDENTIALS=path/to/serviceAccount.json
 *   export FIREBASE_PROJECT_ID=your_project_id
 *
 * Usage:
 *   node scripts/seedFirestore.mjs
 */
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectId = process.env.FIREBASE_PROJECT_ID;

if (!projectId) {
  console.error('Set FIREBASE_PROJECT_ID to your Firebase project id.');
  process.exit(1);
}

const { initializeApp, cert } = await import('firebase-admin/app');
const { getFirestore } = await import('firebase-admin/firestore');

initializeApp({
  credential: cert(process.env.GOOGLE_APPLICATION_CREDENTIALS),
  projectId,
});

const db = getFirestore();

// Inline minimal seed — mirrors src/data/seedVideos.ts
const videos = JSON.parse(
  readFileSync(join(__dirname, '../firebase/seed-videos.json'), 'utf8'),
);
const quizzes = JSON.parse(
  readFileSync(join(__dirname, '../firebase/seed-quizzes.json'), 'utf8'),
);

async function seedCollection(name, items) {
  const batch = db.batch();
  for (const item of items) {
    const { id, ...data } = item;
    batch.set(db.collection(name).doc(id), data);
  }
  await batch.commit();
  console.log(`Seeded ${items.length} documents into ${name}`);
}

await seedCollection('videos', videos);
await seedCollection('quizzes', quizzes);
console.log('Done.');

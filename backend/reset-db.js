require('dotenv').config();
const mongoose = require('mongoose');
const { initializeApp, getApps, cert } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');

const COLLECTIONS = ['users', 'businesses', 'meals', 'orders', 'payments', 'reviews'];

function initFirebase() {
  if (getApps().length > 0) return;
  const { FIREBASE_PROJECT_ID, FIREBASE_PRIVATE_KEY, FIREBASE_CLIENT_EMAIL } = process.env;
  initializeApp({
    credential: cert({
      projectId: FIREBASE_PROJECT_ID,
      privateKey: FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      clientEmail: FIREBASE_CLIENT_EMAIL,
    }),
  });
}

async function deleteAllFirebaseUsers() {
  const auth = getAuth();
  let deleted = 0;
  let nextPageToken;
  do {
    const result = await auth.listUsers(1000, nextPageToken);
    if (result.users.length > 0) {
      const uids = result.users.map(u => u.uid);
      await auth.deleteUsers(uids);
      deleted += uids.length;
    }
    nextPageToken = result.pageToken;
  } while (nextPageToken);
  return deleted;
}

async function reset() {
  // Clear MongoDB
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');
  for (const name of COLLECTIONS) {
    const result = await mongoose.connection.collection(name).deleteMany({});
    console.log(`  ${name}: deleted ${result.deletedCount} documents`);
  }
  await mongoose.disconnect();
  console.log('MongoDB cleared.\n');

  // Clear Firebase Auth
  console.log('Deleting Firebase Auth accounts...');
  try {
    initFirebase();
    const count = await deleteAllFirebaseUsers();
    console.log(`  firebase auth: deleted ${count} users`);
    console.log('\nDone. Everything cleared — run "node seed-admin.js" next.');
  } catch (err) {
    console.warn('\n  Firebase deletion failed (no internet or network blocked).');
    console.warn('  MongoDB is cleared but Firebase accounts still exist.');
    console.warn('\n  To delete Firebase accounts manually:');
    console.warn('  1. Go to https://console.firebase.google.com/');
    console.warn('  2. Select project "ordercam-dev"');
    console.warn('  3. Go to Authentication > Users');
    console.warn('  4. Select all users > Delete');
    console.warn('\n  Then run "node seed-admin.js" to recreate the admin account.');
  }
}

reset().catch(err => { console.error(err); process.exit(1); });

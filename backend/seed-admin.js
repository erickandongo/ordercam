require('dotenv').config();
const https = require('https');
const mongoose = require('mongoose');
const User = require('./src/models/User');

const FIREBASE_API_KEY = 'AIzaSyChAtnr8iG0LCG9HTze0CXDJnYr34QQ19U';
const ADMIN_EMAIL      = 'admin@ordercam.com';
const ADMIN_PASSWORD   = 'Admin1234!';
const ADMIN_FIRST      = 'Admin';
const ADMIN_LAST       = 'OrderCam';

function firebaseRequest(path, body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const options = {
      hostname: 'identitytoolkit.googleapis.com',
      path: `/v1/accounts:${path}?key=${FIREBASE_API_KEY}`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) },
    };
    const req = https.request(options, res => {
      let raw = '';
      res.on('data', chunk => { raw += chunk; });
      res.on('end', () => {
        const json = JSON.parse(raw);
        if (json.error) reject(new Error(json.error.message));
        else resolve(json);
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

async function getOrCreateFirebaseUser() {
  // Try to create the user
  try {
    const result = await firebaseRequest('signUp', {
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      returnSecureToken: true,
    });
    console.log('Created new Firebase user');
    return result.localId;
  } catch (err) {
    if (err.message !== 'EMAIL_EXISTS') throw err;
  }

  // User already exists — sign in to get their UID
  console.log('Firebase user already exists, signing in to get UID...');
  const result = await firebaseRequest('signInWithPassword', {
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    returnSecureToken: true,
  });
  return result.localId;
}

async function seedAdmin() {
  const uid = await getOrCreateFirebaseUser();

  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  const existing = await User.findOne({ firebaseUid: uid });
  if (existing) {
    existing.role = 'admin';
    await existing.save();
    console.log('Updated existing user to admin role');
  } else {
    await User.create({
      firebaseUid: uid,
      email: ADMIN_EMAIL,
      firstName: ADMIN_FIRST,
      lastName: ADMIN_LAST,
      phoneNumber: '',
      role: 'admin',
    });
    console.log('Created admin user in MongoDB');
  }

  await mongoose.disconnect();
  console.log('\nAdmin account ready:');
  console.log(`  Email:    ${ADMIN_EMAIL}`);
  console.log(`  Password: ${ADMIN_PASSWORD}`);
}

seedAdmin().catch(err => { console.error('Error:', err.message); process.exit(1); });

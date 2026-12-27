
import crypto from 'node:crypto';
import {
  initializeApp,
  applicationDefault,
} from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import {
  getFirestore,
  FieldValue,
} from 'firebase-admin/firestore';

const projectId = 'east-travel-28a30';
const ownerEmail = 'traveleast380@gmail.com';
const ownerName = 'East Travel';

const app = initializeApp({
  credential: applicationDefault(),
  projectId,
});

const auth = getAuth(app);
const db = getFirestore(app);
const lockRef = db.doc('_bootstrap_locks/primary_owner');
const runId = crypto.randomUUID();

let lockAcquired = false;
let completed = false;
let user = null;

async function main() {
  await db.runTransaction(async (tx) => {
    const lock = await tx.get(lockRef);
    const owners = await tx.get(
      db.collection('staff_users')
        .where('role', '==', 'owner')
        .limit(1)
    );

    if (lock.exists) throw new Error('Bootstrap lock exists. Manual review required.');
    if (!owners.empty) throw new Error('An owner already exists.');

    tx.create(lockRef, {
      runId,
      status: 'in_progress',
      ownerEmail,
      projectId,
      createdAt: FieldValue.serverTimestamp(),
    });
  });

  lockAcquired = true;

  try {
    try {
      user = await auth.getUserByEmail(ownerEmail);
    } catch (error) {
      if (error.code !== 'auth/user-not-found') throw error;
    }

    if (user?.disabled) throw new Error('Owner Auth account is disabled.');

    if (!user) {
      user = await auth.createUser({
        email: ownerEmail,
        displayName: ownerName,
        emailVerified: false,
        disabled: false,
      });
    }

    const ownerRef = db.doc(`staff_users/${user.uid}`);

    await db.runTransaction(async (tx) => {
      const lock = await tx.get(lockRef);
      const profile = await tx.get(ownerRef);
      const owners = await tx.get(
        db.collection('staff_users')
          .where('role', '==', 'owner')
          .limit(1)
      );

      if (!lock.exists || lock.data()?.runId !== runId) {
        throw new Error('Bootstrap lock ownership was lost.');
      }

      if (profile.exists || !owners.empty) {
        throw new Error('An owner profile already exists.');
      }

      tx.create(ownerRef, {
        fullName: ownerName,
        email: ownerEmail,
        role: 'owner',
        department: 'الإدارة العامة',
        active: true,
        permissions: {
          bookings: true,
          customers: true,
          offers: true,
          visas: true,
          reports: true,
          settings: true,
          hotels: true,
          flights: true,
          finance: true,
          staff: true,
          inquiries: true,
        },
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });

      tx.update(lockRef, {
        status: 'completed',
        ownerUid: user.uid,
        completedAt: FieldValue.serverTimestamp(),
      });
    });

    completed = true;
    console.log('OWNER_CREATED');
    console.log(`Email: ${ownerEmail}`);
    console.log(`UID: ${user.uid}`);
    console.log('Set the password using Firebase password reset.');
  } finally {
    if (lockAcquired && !completed) {
      await db.runTransaction(async (tx) => {
        const lock = await tx.get(lockRef);
        if (lock.exists && lock.data()?.runId === runId) {
          tx.update(lockRef, {
            status: 'needs_manual_review',
            updatedAt: FieldValue.serverTimestamp(),
          });
        }
      });
    }
  }
}

main().catch((error) => {
  console.error('OWNER_BOOTSTRAP_FAILED:', error.message);
  process.exitCode = 1;
});

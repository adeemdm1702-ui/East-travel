
import process from 'node:process';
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

async function main() {
  let user;

  await db.runTransaction(async (tx) => {
    const lock = await tx.get(lockRef);
    const owners = await tx.get(
      db.collection('staff_users')
        .where('role', '==', 'owner')
        .limit(1)
    );

    if (lock.exists) {
      throw new Error('Bootstrap lock already exists. Stop for manual review.');
    }

    if (!owners.empty) {
      throw new Error('An owner already exists. No changes made.');
    }

    tx.create(lockRef, {
      status: 'in_progress',
      ownerEmail,
      projectId,
      createdAt: FieldValue.serverTimestamp(),
    });
  });

  try {
    try {
      user = await auth.getUserByEmail(ownerEmail);
    } catch (error) {
      if (error.code !== 'auth/user-not-found') throw error;
    }

    if (user?.disabled) {
      throw new Error('The existing Auth account is disabled.');
    }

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

      if (!lock.exists || lock.data()?.status !== 'in_progress') {
        throw new Error('Bootstrap lock is missing or changed.');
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

    console.log('OWNER_CREATED');
    console.log(`Email: ${ownerEmail}`);
    console.log('Use Firebase password reset to set the login password.');
  } catch (error) {
    await lockRef.set({
      status: 'needs_manual_review',
      error: String(error.message).slice(0, 300),
      updatedAt: FieldValue.serverTimestamp(),
    }, { merge: true });

    throw error;
  }
}

main().catch((error) => {
  console.error('OWNER_BOOTSTRAP_FAILED:', error.message);
  process.exitCode = 1;
});

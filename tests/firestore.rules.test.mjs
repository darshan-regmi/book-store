// Run with `pnpm test:rules` (Firestore emulator; needs the Firebase CLI and Java).
import { readFileSync } from 'node:fs';
import { after, before, beforeEach, describe, test } from 'node:test';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  addDoc, collection, deleteDoc, doc, getDoc, getDocs, orderBy, query,
  serverTimestamp, setDoc, updateDoc, where,
} from 'firebase/firestore';

let env;

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-book-store',
    firestore: { rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8') },
  });
});

after(() => env.cleanup());

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'users/alice'), profile('alice'));
    await setDoc(doc(db, 'users/root'), { ...profile('root'), role: 'admin' });
    await setDoc(doc(db, 'books/b1'), { title: 'B', price: 5, createdAt: new Date() });
    await setDoc(doc(db, 'orders/o1'), { userId: 'alice', status: 'completed', createdAt: new Date() });
  });
});

const email = (uid) => `${uid}@example.com`;
const profile = (uid) => ({ displayName: null, email: email(uid), createdAt: new Date(), role: 'user' });
const as = (uid) => env.authenticatedContext(uid, { email: email(uid) }).firestore();
const anon = () => env.unauthenticatedContext().firestore();
const order = (userId) => ({ userId, status: 'completed', total: 5, createdAt: serverTimestamp() });
const ownOrders = (db, userId) =>
  getDocs(query(collection(db, 'orders'), where('userId', '==', userId), orderBy('createdAt', 'desc')));

describe('users', () => {
  test('a new user can create and read their own profile', async () => {
    await assertSucceeds(setDoc(doc(as('bob'), 'users/bob'), profile('bob')));
    await assertSucceeds(getDoc(doc(as('bob'), 'users/bob')));
  });

  test('a first sign-in can check for a profile that does not exist yet', async () => {
    await assertSucceeds(getDoc(doc(as('bob'), 'users/bob')));
  });

  test('denied: creating a profile with another role, no role, or extra fields', async () => {
    const ref = doc(as('bob'), 'users/bob');
    const { role, ...noRole } = profile('bob');
    await assertFails(setDoc(ref, { ...profile('bob'), role: 'admin' }));
    await assertFails(setDoc(ref, noRole));
    await assertFails(setDoc(ref, { ...profile('bob'), isAdmin: true }));
    await assertFails(setDoc(ref, { ...profile('bob'), email: email('alice') }));
  });

  test('denied: changing or removing a role, or deleting the profile', async () => {
    const ref = doc(as('alice'), 'users/alice');
    await assertFails(updateDoc(ref, { role: 'admin' }));
    await assertFails(setDoc(ref, { ...profile('alice'), role: 'admin' }));
    await assertFails(setDoc(ref, { role: 'admin' }, { merge: true }));
    await assertFails(updateDoc(ref, { displayName: 'x' }));
    await assertFails(deleteDoc(ref));
  });

  test('denied: reading or creating someone else’s profile', async () => {
    await assertFails(getDoc(doc(as('bob'), 'users/alice')));
    await assertFails(getDoc(doc(anon(), 'users/alice')));
    await assertFails(getDocs(collection(as('alice'), 'users')));
    await assertFails(setDoc(doc(as('bob'), 'users/carol'), profile('bob')));
    await assertFails(setDoc(doc(anon(), 'users/carol'), profile('carol')));
  });

  test('an admin can list users', async () => {
    await assertSucceeds(getDocs(collection(as('root'), 'users')));
  });
});

describe('books', () => {
  test('anyone can read', async () => {
    await assertSucceeds(getDoc(doc(anon(), 'books/b1')));
    await assertSucceeds(getDocs(query(collection(anon(), 'books'), orderBy('createdAt', 'desc'))));
  });

  test('denied: writes by visitors and ordinary users', async () => {
    for (const db of [anon(), as('alice'), as('no-profile')]) {
      await assertFails(addDoc(collection(db, 'books'), { title: 'x' }));
      await assertFails(updateDoc(doc(db, 'books/b1'), { price: 0 }));
      await assertFails(deleteDoc(doc(db, 'books/b1')));
    }
  });

  test('an admin can add, edit and delete', async () => {
    const db = as('root');
    await assertSucceeds(addDoc(collection(db, 'books'), { title: 'x', createdAt: serverTimestamp() }));
    await assertSucceeds(updateDoc(doc(db, 'books/b1'), { price: 6 }));
    await assertSucceeds(deleteDoc(doc(db, 'books/b1')));
  });
});

describe('orders', () => {
  test('a user can read their own orders, an admin all of them', async () => {
    await assertSucceeds(getDoc(doc(as('alice'), 'orders/o1')));
    await assertSucceeds(ownOrders(as('alice'), 'alice'));
    await assertSucceeds(getDocs(query(collection(as('root'), 'orders'), orderBy('createdAt', 'desc'))));
  });

  test('denied: reading someone else’s orders', async () => {
    await assertFails(getDoc(doc(as('bob'), 'orders/o1')));
    await assertFails(getDoc(doc(anon(), 'orders/o1')));
    await assertFails(ownOrders(as('bob'), 'alice'));
    await assertFails(getDocs(collection(as('alice'), 'orders')));
  });

  test('denied: any client creating an order', async () => {
    await assertFails(addDoc(collection(anon(), 'orders'), order('alice')));
    await assertFails(addDoc(collection(as('alice'), 'orders'), order('alice')));
    await assertFails(addDoc(collection(as('alice'), 'orders'), { ...order('alice'), status: 'pending' }));
    await assertFails(addDoc(collection(as('root'), 'orders'), order('root')));
  });

  test('denied: changing or deleting an order', async () => {
    for (const db of [as('alice'), as('root')]) {
      await assertFails(updateDoc(doc(db, 'orders/o1'), { total: 0 }));
      await assertFails(deleteDoc(doc(db, 'orders/o1')));
    }
  });
});

test('denied: collections the app does not use', async () => {
  await assertFails(setDoc(doc(as('root'), 'other/x'), { a: 1 }));
  await assertFails(getDoc(doc(anon(), 'other/x')));
});

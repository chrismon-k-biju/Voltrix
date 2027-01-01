import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase';

function stripUndefined(obj) {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined)
  );
}

export const firebaseService = {
  isReady: () => Boolean(isFirebaseConfigured && db),

  subscribeCollection(colName, onData, onError) {
    if (!db) return () => {};
    const ref = collection(db, colName);
    return onSnapshot(
      ref,
      (snap) => {
        const list = snap.docs.map((d) => ({ _id: d.id, id: d.id, ...d.data() }));
        onData(list);
      },
      (err) => {
        console.error(`Firestore subscribe error (${colName}):`, err);
        if (onError) onError(err);
      }
    );
  },

  subscribeDoc(colName, docId, onData, onError) {
    if (!db) return () => {};
    const ref = doc(db, colName, docId);
    return onSnapshot(
      ref,
      (snap) => {
        onData(snap.exists() ? { _id: snap.id, id: snap.id, ...snap.data() } : null);
      },
      (err) => {
        console.error(`Firestore doc subscribe error (${colName}/${docId}):`, err);
        if (onError) onError(err);
      }
    );
  },

  async getDocById(colName, docId) {
    if (!db) return null;
    const snap = await getDoc(doc(db, colName, docId));
    return snap.exists() ? { _id: snap.id, id: snap.id, ...snap.data() } : null;
  },

  async createItem(colName, data, customId = null) {
    if (!db) throw new Error('Firebase is not configured.');
    const clean = stripUndefined({ ...data });
    delete clean._id;
    delete clean.id;

    if (customId) {
      await setDoc(doc(db, colName, customId), clean, { merge: true });
      return { _id: customId, id: customId, ...clean };
    }
    const created = await addDoc(collection(db, colName), clean);
    return { _id: created.id, id: created.id, ...clean };
  },

  async setItem(colName, docId, data) {
    if (!db) throw new Error('Firebase is not configured.');
    const clean = stripUndefined({ ...data });
    delete clean._id;
    delete clean.id;
    await setDoc(doc(db, colName, docId), clean, { merge: true });
    return { _id: docId, id: docId, ...clean };
  },

  async updateItem(colName, docId, updates) {
    if (!db) throw new Error('Firebase is not configured.');
    const clean = stripUndefined({ ...updates });
    delete clean._id;
    delete clean.id;
    await updateDoc(doc(db, colName, docId), clean);
    return { _id: docId, id: docId, ...clean };
  },

  async deleteItem(colName, docId) {
    if (!db) throw new Error('Firebase is not configured.');
    await deleteDoc(doc(db, colName, docId));
  },

  async seedIfEmpty({ turfs = [], offers = [], settings = null }) {
    if (!db) return;
    const turfsSnap = await getDocs(collection(db, 'turfs'));
    if (turfsSnap.empty && turfs.length > 0) {
      await Promise.all(turfs.map((t) => this.createItem('turfs', t, t._id)));
    }
    const offersSnap = await getDocs(collection(db, 'offers'));
    if (offersSnap.empty && offers.length > 0) {
      await Promise.all(offers.map((o) => this.createItem('offers', o, o.id)));
    }
    if (settings) {
      const settingsSnap = await getDoc(doc(db, 'settings', 'platform'));
      if (!settingsSnap.exists()) {
        await this.setItem('settings', 'platform', settings);
      }
    }
  }
};

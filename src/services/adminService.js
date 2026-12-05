import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  writeBatch,
} from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

export async function loginAdmin(email, password) {
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  const adminSnap = await getDoc(doc(db, 'admins', credential.user.uid));
  if (!adminSnap.exists()) {
    await signOut(auth);
    throw new Error('Tu cuenta no tiene permisos de administrador.');
  }
  return credential.user;
}

export async function logoutAdmin() {
  await signOut(auth);
}

export function subscribeAdminAuth(callback) {
  return onAuthStateChanged(auth, async (user) => {
    if (!user) {
      callback(null);
      return;
    }
    try {
      const adminSnap = await getDoc(doc(db, 'admins', user.uid));
      callback(adminSnap.exists() ? user : null);
    } catch {
      callback(null);
    }
  });
}

export async function fetchAdminDashboardData() {
  const [regsSnap, paymentsSnap, passesSnap] = await Promise.all([
    getDocs(query(collection(db, 'registrations'), orderBy('createdAt', 'desc'))),
    getDocs(query(collection(db, 'paymentSubmissions'), orderBy('createdAt', 'desc'))),
    getDocs(collection(db, 'boothPasses')),
  ]);

  const registrations = regsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  const payments = paymentsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  const passes = passesSnap.docs.map((d) => ({ passToken: d.id, ...d.data() }));

  return { registrations, payments, passes };
}

function clampFurnitureCount(value) {
  const num = Math.trunc(Number(value) || 0);
  return Math.max(0, Math.min(10, num));
}

function normalizeCanopyMode(value) {
  return value === 'completo' ? 'completo' : 'compartido';
}

export async function updateRegistrationLogistics({
  registrationId,
  passToken,
  canopyMode,
  requestedTables,
  requestedChairs,
}) {
  const batch = writeBatch(db);
  const logisticsFields = {
    ...(canopyMode !== undefined && { canopyMode: normalizeCanopyMode(canopyMode) }),
    ...(requestedTables !== undefined && {
      requestedTables: clampFurnitureCount(requestedTables),
    }),
    ...(requestedChairs !== undefined && {
      requestedChairs: clampFurnitureCount(requestedChairs),
    }),
  };

  if (Object.keys(logisticsFields).length === 0) return;

  batch.update(doc(db, 'registrations', registrationId), logisticsFields);
  if (passToken) {
    batch.update(doc(db, 'boothPasses', passToken), logisticsFields);
  }

  await batch.commit();
}

export async function updateRegistrationFurniture({
  registrationId,
  passToken,
  requestedTables,
  requestedChairs,
}) {
  return updateRegistrationLogistics({
    registrationId,
    passToken,
    requestedTables,
    requestedChairs,
  });
}

export async function updateRegistrationStatus({
  registrationId,
  passToken,
  nextStatus,
  assignedCanopy = '',
  assignedSpot = '',
  adminNote = '',
  submissionId = '',
  submissionStatus = '',
  canopyMode,
  requestedTables,
  requestedChairs,
}) {
  const batch = writeBatch(db);
  const logisticsFields = {
    ...(canopyMode !== undefined && { canopyMode: normalizeCanopyMode(canopyMode) }),
    ...(requestedTables !== undefined && {
      requestedTables: clampFurnitureCount(requestedTables),
    }),
    ...(requestedChairs !== undefined && {
      requestedChairs: clampFurnitureCount(requestedChairs),
    }),
  };

  const regRef = doc(db, 'registrations', registrationId);
  batch.update(regRef, {
    status: nextStatus,
    assignedCanopy: assignedCanopy.trim(),
    assignedSpot: assignedSpot.trim(),
    adminNote: adminNote.trim(),
    ...logisticsFields,
  });

  if (passToken) {
    const passRef = doc(db, 'boothPasses', passToken);
    batch.update(passRef, {
      status: nextStatus,
      assignedCanopy: assignedCanopy.trim(),
      assignedSpot: assignedSpot.trim(),
      adminNote: adminNote.trim(),
      ...logisticsFields,
    });
  }

  if (submissionId && submissionStatus) {
    const subRef = doc(db, 'paymentSubmissions', submissionId);
    batch.update(subRef, { status: submissionStatus });
  }

  await batch.commit();
}

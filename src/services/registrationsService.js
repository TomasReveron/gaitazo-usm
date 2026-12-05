import {
  collection,
  doc,
  getCountFromServer,
  getDoc,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../lib/firebase';

const TOKEN_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';

function clampFurnitureCount(value) {
  const num = Math.trunc(Number(value) || 0);
  return Math.max(0, Math.min(10, num));
}

function normalizeCanopyMode(value) {
  return value === 'completo' ? 'completo' : 'compartido';
}

function generatePassToken(length = 24) {
  const bytes = new Uint8Array(length);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => TOKEN_ALPHABET[b % TOKEN_ALPHABET.length]).join('');
}

export async function submitRegistration(values) {
  const passToken = generatePassToken(24);
  const regRef = doc(collection(db, 'registrations'));
  const passRef = doc(db, 'boothPasses', passToken);
  const now = serverTimestamp();

  const registrationPayload = {
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    cedula: values.cedula.trim(),
    whatsapp: values.whatsapp.trim(),
    brandName: values.brandName.trim(),
    category: values.category,
    products: values.products.trim(),
    tableWidthCm: Number(values.tableWidthCm),
    tableDepthCm: Number(values.tableDepthCm),
    equipment: values.equipment.trim(),
    needsElectricity: Boolean(values.needsElectricity),
    electricityDetails: values.needsElectricity ? values.electricityDetails.trim() : '',
    foodPrepMode: values.foodPrepMode || 'no_aplica',
    canopyMode: normalizeCanopyMode(values.canopyMode),
    requestedTables: clampFurnitureCount(values.requestedTables),
    requestedChairs: clampFurnitureCount(values.requestedChairs),
    status: 'recibida',
    passToken,
    assignedCanopy: '',
    assignedSpot: '',
    adminNote: '',
    createdAt: now,
  };

  const passPayload = {
    registrationId: regRef.id,
    brandName: registrationPayload.brandName,
    category: registrationPayload.category,
    tableWidthCm: registrationPayload.tableWidthCm,
    tableDepthCm: registrationPayload.tableDepthCm,
    needsElectricity: registrationPayload.needsElectricity,
    canopyMode: registrationPayload.canopyMode,
    requestedTables: registrationPayload.requestedTables,
    requestedChairs: registrationPayload.requestedChairs,
    status: 'recibida',
    assignedCanopy: '',
    assignedSpot: '',
    adminNote: '',
    createdAt: now,
  };

  const batch = writeBatch(db);
  batch.set(regRef, registrationPayload);
  batch.set(passRef, passPayload);
  await batch.commit();

  return { id: regRef.id, ...registrationPayload };
}

export const MAX_BOOTH_SPOTS = 20;

export async function getRemainingSpots() {
  const q = query(
    collection(db, 'boothPasses'),
    where('status', '==', 'pago_verificado')
  );
  const snapshot = await getCountFromServer(q);
  const confirmedCount = snapshot.data().count;
  return Math.max(0, MAX_BOOTH_SPOTS - confirmedCount);
}

export async function getBoothPassByToken(passToken) {
  const cleanToken = (passToken || '').trim();
  if (!cleanToken) return null;

  const snap = await getDoc(doc(db, 'boothPasses', cleanToken));
  if (!snap.exists()) return null;

  return { passToken: snap.id, ...snap.data() };
}

export async function submitPaymentForPass({
  passToken,
  registrationId,
  brandName,
  bank,
  referenceNumber,
  amountBs,
  payerPhone,
  receiptDataUrl,
  canopyMode = 'compartido',
  extraTables = 0,
  extraChairs = 0,
  totalUsd,
}) {
  const submissionRef = doc(collection(db, 'paymentSubmissions'));
  const passRef = doc(db, 'boothPasses', passToken);
  const parsedTotalUsd = Number(totalUsd);

  const submissionPayload = {
    registrationId: registrationId.trim(),
    brandName: brandName.trim(),
    paymentMethod: 'pago_movil',
    bank: bank.trim(),
    referenceNumber: referenceNumber.trim(),
    amountBs: Number(amountBs),
    payerPhone: payerPhone.trim(),
    receiptDataUrl,
    canopyMode: normalizeCanopyMode(canopyMode),
    extraTables: clampFurnitureCount(extraTables),
    extraChairs: clampFurnitureCount(extraChairs),
    ...(Number.isFinite(parsedTotalUsd) && parsedTotalUsd > 0 ? { totalUsd: parsedTotalUsd } : {}),
    status: 'pendiente',
    createdAt: serverTimestamp(),
  };

  const batch = writeBatch(db);
  batch.set(submissionRef, submissionPayload);
  batch.update(passRef, { status: 'pago_en_revision' });
  await batch.commit();

  return { id: submissionRef.id, ...submissionPayload };
}

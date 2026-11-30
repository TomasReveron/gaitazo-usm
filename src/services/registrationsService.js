import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';

export async function submitRegistration(values) {
  const payload = {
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
    foodPrepMode: values.category === 'comida' ? values.foodPrepMode : 'no_aplica',
    status: 'recibida',
    createdAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, 'registrations'), payload);
  return { id: docRef.id, ...payload };
}

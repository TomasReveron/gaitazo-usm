export async function compressReceiptImage(file) {
  if (!file || !file.type.startsWith('image/')) {
    throw new Error('Selecciona una imagen válida (JPG, PNG o WebP).');
  }

  if (file.size > 12 * 1024 * 1024) {
    throw new Error('La imagen es demasiado pesada (máximo 12 MB).');
  }

  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('El archivo no es una imagen válida.'));
    el.src = dataUrl;
  });

  const maxDim = 1000;
  let { width, height } = img;
  if (width > maxDim || height > maxDim) {
    if (width >= height) {
      height = Math.round((height * maxDim) / width);
      width = maxDim;
    } else {
      width = Math.round((width * maxDim) / height);
      height = maxDim;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  let compressed = canvas.toDataURL('image/jpeg', 0.74);
  if (compressed.length > 360000) {
    compressed = canvas.toDataURL('image/jpeg', 0.56);
  }
  if (compressed.length > 440000) {
    throw new Error('No pudimos comprimir lo suficiente el capture. Intenta con una imagen más ligera.');
  }

  return compressed;
}

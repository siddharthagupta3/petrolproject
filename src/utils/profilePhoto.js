export const PHOTO_CONSTRAINTS = {
  maxSizeBytes: 5 * 1024 * 1024,
  maxDimension: 512,
  acceptedTypes: ['image/jpeg', 'image/png', 'image/webp'],
  acceptedExtensions: '.jpg, .jpeg, .png, .webp',
};

export function validateImageFile(file) {
  if (!file) return 'No file selected.';
  if (!PHOTO_CONSTRAINTS.acceptedTypes.includes(file.type)) {
    return 'Please upload a JPG, PNG, or WebP image.';
  }
  if (file.size > PHOTO_CONSTRAINTS.maxSizeBytes) {
    return 'Image must be smaller than 5 MB.';
  }
  return null;
}

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read this image file.'));
    };
    img.src = url;
  });
}

/** Resize and compress for localStorage-friendly profile storage */
export async function processProfilePhoto(file) {
  const validationError = validateImageFile(file);
  if (validationError) throw new Error(validationError);

  const img = await loadImageFromFile(file);
  const { maxDimension } = PHOTO_CONSTRAINTS;

  let { width, height } = img;
  if (width > maxDimension || height > maxDimension) {
    const ratio = Math.min(maxDimension / width, maxDimension / height);
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, width, height);

  const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
  return {
    dataUrl,
    width,
    height,
    sizeLabel: formatBytes(Math.round((dataUrl.length * 3) / 4)),
  };
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

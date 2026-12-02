export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export function validateImageFile(file) {
  if (!file) {
    return { valid: false, error: 'Please select an image file to upload.' };
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: 'Unsupported file format. Please upload a JPG, JPEG, PNG, or WebP image.',
    };
  }
  if (file.size <= 0) {
    return { valid: false, error: 'The selected file appears to be empty.' };
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return {
      valid: false,
      error: 'Image size exceeds the 10 MB limit. Please choose a smaller image.',
    };
  }
  return { valid: true, error: null };
}

export function validateSoilInputs({ ph, nitrogen, phosphorus, potassium, organicCarbon }) {
  const errors = {};
  const phNum = Number(ph);
  const nNum = Number(nitrogen);
  const pNum = Number(phosphorus);
  const kNum = Number(potassium);

  if (ph === '' || Number.isNaN(phNum) || phNum < 0 || phNum > 14) {
    errors.ph = 'Soil pH must be a valid number between 0.0 and 14.0.';
  }
  if (nitrogen === '' || Number.isNaN(nNum) || nNum < 0 || nNum > 2000) {
    errors.nitrogen = 'Nitrogen (N) must be between 0 and 2000 kg/ha.';
  }
  if (phosphorus === '' || Number.isNaN(pNum) || pNum < 0 || pNum > 1000) {
    errors.phosphorus = 'Phosphorus (P) must be between 0 and 1000 kg/ha.';
  }
  if (potassium === '' || Number.isNaN(kNum) || kNum < 0 || kNum > 2000) {
    errors.potassium = 'Potassium (K) must be between 0 and 2000 kg/ha.';
  }
  if (organicCarbon !== '' && organicCarbon !== undefined && organicCarbon !== null) {
    const ocNum = Number(organicCarbon);
    if (Number.isNaN(ocNum) || ocNum < 0 || ocNum > 15) {
      errors.organicCarbon = 'Organic carbon must be between 0% and 15%.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateIrrigationInputs({ area, temperature }) {
  const errors = {};
  const areaNum = Number(area);
  if (area === '' || Number.isNaN(areaNum) || areaNum <= 0 || areaNum > 100000) {
    errors.area = 'Farm area must be greater than 0 and up to 100,000.';
  }
  if (temperature !== '' && temperature !== undefined && temperature !== null) {
    const tempNum = Number(temperature);
    if (Number.isNaN(tempNum) || tempNum < -10 || tempNum > 60) {
      errors.temperature = 'Temperature assumption must be between -10°C and 60°C.';
    }
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

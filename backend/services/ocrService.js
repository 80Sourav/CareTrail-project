import Tesseract from 'tesseract.js';

export const extractTextFromImage = async (bytes) => {
  try {
    const result = await Tesseract.recognize(bytes, 'eng');
    const text = result.data?.text?.trim();
    return text && text.length >= 5 ? text : '';
  } catch {
    console.warn('[CareTrail] OCR could not read the uploaded file');
    return '';
  }
};

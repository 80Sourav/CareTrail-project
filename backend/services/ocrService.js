import Tesseract from 'tesseract.js';
import path from 'path';

export const extractTextFromImage = async (filePath) => {
  // Keep PDFs accessible as documents. Tesseract.js only reads image inputs.
  if (path.extname(filePath).toLowerCase() === '.pdf') return '';
  try {
    const result = await Tesseract.recognize(path.resolve(filePath), 'eng');
    const text = result.data?.text?.trim();
    return text && text.length >= 5 ? text : '';
  } catch {
    console.warn('[CareTrail] OCR could not read the uploaded file');
    return '';
  }
};

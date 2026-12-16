import Tesseract from 'tesseract.js';
import english from '@tesseract.js-data/eng';

export const extractTextFromImage = async (buffer, fileType) => {
  if (fileType === 'application/pdf') return '';
  try {
    const result = await Tesseract.recognize(buffer, 'eng', {
      langPath: english.langPath,
      cacheMethod: 'none',
      // Handle rejected recognition jobs below instead of throwing in the worker callback.
      errorHandler: () => {},
    });
    const text = result.data?.text?.trim();
    return text && text.length >= 5 ? text : '';
  } catch {
    console.warn('[CareTrail] OCR could not read the uploaded file');
    return '';
  }
};

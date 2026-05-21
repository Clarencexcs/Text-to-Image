import Tesseract from 'tesseract.js';
import { cleanExtractedText } from '../utils/textCleaner';

export const extractTextFromImage = async (imageFile, onProgress) => {
  try {
    const result = await Tesseract.recognize(
      imageFile,
      'eng',
      {
        logger: (m) => {
          if (onProgress) {
            onProgress(m);
          }
        },
        tessedit_pageseg_mode: Tesseract.PSM.AUTO,
        tessedit_ocr_engine_mode: Tesseract.OEM.DEFAULT,
        preserve_interword_spaces: '1'
      }
    );
    return {
      original: result.data.text,
      cleaned: cleanExtractedText(result.data.text, result.data.words),
      lines: result.data.lines,
      words: result.data.words
    };
  } catch (error) {
    console.error('OCR Error:', error);
    throw error;
  }
};

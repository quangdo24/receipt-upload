import Tesseract from 'tesseract.js';

export type OcrProgress = {
  status: string;
  progress: number;
};

export async function runOcr(
  image: File | string,
  onProgress?: (p: OcrProgress) => void,
): Promise<string> {
  const result = await Tesseract.recognize(image, 'eng', {
    logger: (m) => {
      if (onProgress) {
        onProgress({ status: m.status, progress: m.progress ?? 0 });
      }
    },
  });
  return result.data.text;
}

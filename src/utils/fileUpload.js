export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
export const MAX_IMAGE_SIZE = 4 * 1024 * 1024;
export const MAX_PDF_SIZE = 10 * 1024 * 1024;

export function validateImage(file) {
  if (!file) return "Please select an image.";
  if (!IMAGE_TYPES.includes(file.type)) return "Choose a JPG, PNG, WEBP, or GIF image.";
  if (file.size > MAX_IMAGE_SIZE) return "Image must be 4 MB or smaller.";
  return "";
}

export function validatePdf(file) {
  if (!file) return "Please select a PDF.";
  if (!file.name.toLowerCase().endsWith(".pdf") || (file.type && file.type !== "application/pdf")) {
    return "Choose a PDF file.";
  }
  if (file.size > MAX_PDF_SIZE) return "PDF must be 10 MB or smaller.";
  return "";
}

export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read the selected file."));
    reader.readAsDataURL(file);
  });
}

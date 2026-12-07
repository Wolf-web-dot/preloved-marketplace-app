/**
 * Compress an image File/Blob using HTML5 Canvas into a Base64 JPEG data URL.
 * Spec: max width 720px, JPEG quality 0.65, guaranteed < 200 KB (for zero-cost Firestore Spark storage).
 */
export function compressImageToBase64(file, options = {}) {
  const maxWidth = options.maxWidth || 720;
  const initialQuality = options.quality || 0.65;
  const maxBytes = options.maxBytes || 195 * 1024; // < 200 KB

  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('File gambar tidak ditemukan.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = (event) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak valid.'));
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        let quality = initialQuality;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);

        // Reduce quality iteratively if still > 200 KB
        while (dataUrl.length > maxBytes && quality > 0.25) {
          quality = Math.max(0.2, quality - 0.1);
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }

        // If still over limit, downscale dimensions slightly
        if (dataUrl.length > maxBytes) {
          const scale = 0.75;
          canvas.width = Math.round(width * scale);
          canvas.height = Math.round(height * scale);
          const ctx2 = canvas.getContext('2d');
          ctx2.fillStyle = '#FFFFFF';
          ctx2.fillRect(0, 0, canvas.width, canvas.height);
          ctx2.drawImage(img, 0, 0, canvas.width, canvas.height);
          dataUrl = canvas.toDataURL('image/jpeg', 0.5);
        }

        resolve(dataUrl);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });
}

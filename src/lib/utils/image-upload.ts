export interface CompressedUploadResult {
  url: string;
  originalBytes: number;
  compressedBytes: number;
  fileName: string;
}

/**
 * Compresses and resizes any image file into WebP format in the browser
 * before uploading to /api/admin/upload (which stores it in Supabase Storage).
 */
export async function compressAndUploadWebP(
  file: File,
  options: { maxWidth?: number; maxHeight?: number; quality?: number } = {}
): Promise<CompressedUploadResult> {
  const maxWidth = options.maxWidth ?? 1400;
  const maxHeight = options.maxHeight ?? 1400;
  const quality = options.quality ?? 0.82;

  let uploadFile: File = file;
  const originalBytes = file.size;

  if (file.type !== 'image/svg+xml') {
    const webpBlob = await convertFileToWebPBlob(file, maxWidth, maxHeight, quality);
    const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '-') || 'image';
    uploadFile = new File([webpBlob], `${baseName}.webp`, { type: 'image/webp' });
  }

  const formData = new FormData();
  formData.append('file', uploadFile);

  const res = await fetch('/api/admin/upload', {
    method: 'POST',
    body: formData,
  });

  const data = await res.json();
  if (!res.ok || !data.url) {
    throw new Error(data.error || 'Image upload failed');
  }

  return {
    url: data.url as string,
    originalBytes,
    compressedBytes: uploadFile.size,
    fileName: uploadFile.name,
  };
}

function convertFileToWebPBlob(
  file: File,
  maxWidth: number,
  maxHeight: number,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        let { width, height } = img;
        const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
        width = Math.max(1, Math.round(width * ratio));
        height = Math.max(1, Math.round(height * ratio));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error('Canvas context unavailable'));
          return;
        }

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(objectUrl);
            if (!blob) {
              reject(new Error('WebP compression failed'));
              return;
            }
            resolve(blob);
          },
          'image/webp',
          quality
        );
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read the selected image file'));
    };

    img.src = objectUrl;
  });
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

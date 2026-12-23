/**
 * Helper utilitas untuk kompresi foto profil dan dokumen santri
 * agar muat dan cepat di localStorage serta sinkronisasi Google Sheet.
 */

const MAX_RAW_IMAGE_BYTES = 10 * 1024 * 1024

export async function compressImageToDataUrl(
  file: File,
  maxWidth = 360,
  maxHeight = 360,
  quality = 0.82,
): Promise<string> {
  if (file.type === "image/svg+xml") {
    throw new Error("Format SVG tidak didukung. Gunakan JPG, PNG, atau WebP.")
  }
  if (file.size > MAX_RAW_IMAGE_BYTES) {
    throw new Error("Ukuran gambar maksimal 10 MB sebelum kompresi.")
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error("Gagal membaca file gambar"))
    reader.onload = (e) => {
      const img = new Image()
      img.onerror = () => reject(new Error("Gagal memuat gambar"))
      img.onload = () => {
        const scale = Math.min(
          maxWidth / Math.max(1, img.width),
          maxHeight / Math.max(1, img.height),
          1,
        )
        const width = Math.max(1, Math.round(img.width * scale))
        const height = Math.max(1, Math.round(img.height * scale))

        const canvas = document.createElement("canvas")
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext("2d")
        if (!ctx) {
          resolve(String(e.target?.result))
          return
        }
        // Latar putih mencegah area transparan PNG berubah menjadi hitam pada JPEG
        ctx.fillStyle = "#ffffff"
        ctx.fillRect(0, 0, width, height)
        ctx.drawImage(img, 0, 0, width, height)
        const dataUrl = canvas.toDataURL("image/jpeg", quality)
        resolve(dataUrl)
      }
      img.src = String(e.target?.result)
    }
    reader.readAsDataURL(file)
  })
}

export async function readDocumentFileToDataUrl(file: File): Promise<{
  name: string
  size: string
  url: string
  uploadedAt: string
}> {
  return new Promise((resolve, reject) => {
    // Jika gambar dokumen raster, kompres agar hemat memori
    if (file.type.startsWith("image/") && file.type !== "image/svg+xml") {
      compressImageToDataUrl(file, 900, 900, 0.8)
        .then((url) => {
          resolve({
            name: file.name,
            size: `${Math.round((url.length * 0.75) / 1024)} KB`,
            url,
            uploadedAt: new Date().toLocaleDateString("id-ID", {
              day: "numeric",
              month: "short",
              year: "numeric",
            }),
          })
        })
        .catch(reject)
      return
    }

    // Jika PDF atau lainnya, batasi 2MB
    if (file.size > 2 * 1024 * 1024) {
      reject(new Error("Ukuran berkas maksimal 2MB untuk penyimpanan internal."))
      return
    }

    const reader = new FileReader()
    reader.onerror = () => reject(new Error("Gagal membaca file dokumen"))
    reader.onload = () => {
      resolve({
        name: file.name,
        size: `${Math.round(file.size / 1024)} KB`,
        url: String(reader.result),
        uploadedAt: new Date().toLocaleDateString("id-ID", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
      })
    }
    reader.readAsDataURL(file)
  })
}


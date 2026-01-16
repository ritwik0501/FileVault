const API_BASE = "http://localhost:5000";

export async function uploadFile(formDataOrFile, onProgress, signal) {
  // Extract file and password from the formData wrapper used in the UI
  // Note: We need the raw file for slicing, so we'll expect the UI to pass the file object if we change the signature, 
  // but to keep compatibility with the existing UI call `formData.append("file", file)`, we'll parse it out or change the UI.
  // EASIER: Let's assume the UI creates the formdata. actually, for chunking, we need the raw file.
  // Let's modify the signature to accept (file, password, onProgress, signal).
  // But wait, the previous code passed FormData. Let's fix the UI first or handle it here.
  // Accessing formData.get('file') works.
  
  const file = formDataOrFile.get("file");
  const password = formDataOrFile.get("password");

  const CHUNK_SIZE = 5 * 1024 * 1024; // 5MB
  const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
  const uploadId = crypto.randomUUID(); // valid in secure contexts (localhost calls are usually secure-ish enough for checking, or use date)
  
  // Custom uuid fallback if crypto.randomUUID is not available
  const uid = self.crypto && self.crypto.randomUUID ? self.crypto.randomUUID() : Date.now().toString();

  for (let i = 0; i < totalChunks; i++) {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');

    const start = i * CHUNK_SIZE;
    const end = Math.min(file.size, start + CHUNK_SIZE);
    const chunk = file.slice(start, end);

    const chunkFormData = new FormData();
    chunkFormData.append("chunk", chunk);

    // Upload chunk
    await new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      // Pass metadata in URL query to ensure it's available before Multer processes the file
      xhr.open("POST", `${API_BASE}/files/upload-chunk?uploadId=${uid}&chunkIndex=${i}`);
      
      xhr.onload = () => {
        if (xhr.status === 200) resolve();
        else reject(new Error("Chunk upload failed"));
      };
      xhr.onerror = () => reject(new Error("Network error"));
      
      xhr.send(chunkFormData);
    });

    // Report progress
    if (onProgress) {
        // Calculate per-chunk progress? or simpler: (chunksUploaded / total)
        // detailed bytes: (i * CHUNK_SIZE + chunk.size) / file.size
        const uploadedBytes = (i * CHUNK_SIZE) + chunk.size;
        const percent = Math.min(100, (uploadedBytes / file.size) * 100);
        onProgress(percent);
    }
  }

  // Complete
  const completeRes = await fetch(`${API_BASE}/files/upload-complete`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      uploadId: uid,
      fileName: file.name,
      totalChunks,
      password
    })
  });

  if (!completeRes.ok) throw new Error("File merge failed");
  return completeRes.json();
}

export async function downloadFile(token, password) {
  let url = `${API_BASE}/files/download/${token}`;
  if (password) {
    url += `?password=${encodeURIComponent(password)}`;
  }

  window.location.href = url;
}

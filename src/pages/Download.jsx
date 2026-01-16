import { useState } from "react";
import "./Download.css";

export default function Download() {
  const [link, setLink] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function extractToken(url) {
    try {
      const parsed = new URL(url);
      const parts = parsed.pathname.split("/");
      return parts[parts.length - 1];
    } catch {
      return null;
    }
  }

  function handleDownload() {
    setError("");

    if (!link) {
      setError("⚠ Please paste a secure download link.");
      return;
    }

    const token = extractToken(link);

    if (!token) {
      setError("❌ Invalid or corrupted download link.");
      return;
    }

    let downloadUrl = `http://localhost:5000/files/download/${token}`;

    if (password) {
      downloadUrl += `?password=${encodeURIComponent(password)}`;
    }

    window.location.href = downloadUrl;
  }

  return (
    <div className="neo-root">
      <div className="neo-card">
        <h1 className="neo-title">FILEVAULT</h1>
        <p className="neo-subtitle">
          Encrypted Retrieval Portal
        </p>

        <div className="neo-input-group">
          <input
            type="text"
            placeholder="Paste secure download link"
            value={link}
            onChange={(e) => setLink(e.target.value)}
          />
        </div>

        <div className="neo-input-group">
          <input
            type="password"
            placeholder="Decryption password (if required)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button className="neo-btn" onClick={handleDownload}>
          INITIATE RETRIEVAL
        </button>

        {error && <div className="neo-error">{error}</div>}

        <div className="neo-footer">
          End-to-End Encrypted • Zero Knowledge Architecture
        </div>
      </div>
    </div>
  );
}

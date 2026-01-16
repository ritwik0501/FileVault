import { useState, useRef } from "react";
import { uploadFile } from "../api/files";
import "./Upload.css";

export default function Upload() {
  const [file, setFile] = useState(null);
  const [password, setPassword] = useState("");
  const [link, setLink] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  
  const abortControllerRef = useRef(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLink("");
    setProgress(0);
    
    if (!file) {
      setError("Please select a file first.");
      return;
    }

    setLoading(true);
    abortControllerRef.current = new AbortController();

    const formData = new FormData();
    formData.append("file", file);
    if (password) formData.append("password", password);

    try {
      const res = await uploadFile(
        formData, 
        (percent) => setProgress(Math.round(percent)), 
        abortControllerRef.current.signal
      );
      setLink(res.downloadLink);
    } catch (err) {
      if (err.name === 'AbortError') {
        setError("Upload cancelled.");
      } else {
        setError(err.message || "Upload failed. Please try again.");
      }
    } finally {
      setLoading(false);
      abortControllerRef.current = null;
    }
  }

  function handleCancel() {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  }

  return (
    <div className="fv-root">
      <main className="fv-shell">
        <section className="fv-panel">
          <header className="fv-header">
            <h1 className="fv-logo">
              File<span>Vault</span>
            </h1>
            <p className="fv-subtitle">
              Secure. Encrypted. Futuristic.
            </p>
          </header>

          <form onSubmit={handleSubmit} className="fv-form">
            <label className={`fv-file-input ${loading ? 'disabled' : ''}`}>
              <input
                type="file"
                disabled={loading}
                onChange={(e) => setFile(e.target.files[0])}
              />
              <div className="fv-icon-upload">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--primary-neon)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
              </div>
              <div>
                <strong>{file ? file.name : "Drop file to encrypt"}</strong>
                <span style={{display: "block", marginTop: "4px"}}>or browse device (Max 1GB)</span>
              </div>
            </label>

            <input
              type="password"
              placeholder="Set access password (optional)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="fv-input"
              disabled={loading}
            />

            {loading ? (
              <div className="fv-progress-container">
                <div className="fv-progress-labels">
                  <span>Encrypting & Uploading...</span>
                  <span>{progress}%</span>
                </div>
                <div className="fv-progress-bar-bg">
                  <div 
                    className="fv-progress-bar-fill"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <button type="button" className="fv-cancel-btn" onClick={handleCancel}>
                  CANCEL UPLOAD
                </button>
              </div>
            ) : (
              <button className="fv-btn">
                Generate Secure Link
              </button>
            )}
          </form>

          {error && <p className="fv-error">{error}</p>}

          {link && (
            <div className="fv-result">
              <p className="fv-result-title">Encrypted Link Ready</p>
              <div className="fv-link-row">
                <a href={link} target="_blank" rel="noreferrer">
                  {link}
                </a>
                <button
                  type="button"
                  className="fv-copy-btn"
                  onClick={() => navigator.clipboard.writeText(link)}
                >
                  COPY
                </button>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

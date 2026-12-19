import React, { useState, useEffect, useRef } from "react";
import {
  FileText,
  Image,
  Film,
  Upload,
  Download,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
  Plus,
  HardDrive,
  ArrowUpRight,
  FileImage,
  FileVideo,
} from "lucide-react";
import API from "../../api";

export default function FilesSection() {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [previewFile, setPreviewFile] = useState(null);
  const [zoomScale, setZoomScale] = useState(1);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    loadVaultFiles();
  }, []);

  useEffect(() => {
    const syncPreviewFromURL = () => {
      const params = new URLSearchParams(window.location.search);
      const fileIdFromUrl = params.get("preview");

      if (fileIdFromUrl && files.length > 0) {
        const foundFile = files.find((f) => f._id === fileIdFromUrl);
        if (foundFile) {
          setPreviewFile(foundFile);
          return;
        }
      }
      setPreviewFile(null);
    };

    syncPreviewFromURL();

    window.addEventListener("popstate", syncPreviewFromURL);
    return () => window.removeEventListener("popstate", syncPreviewFromURL);
  }, [files]);

  const loadVaultFiles = async () => {
    try {
      const res = await API.get("/files");
      setFiles(res.data.filter((f) => f.fileType !== "code"));
    } catch (err) {
      console.error(err);
    }
  };

  const handleFileChange = async (e) => {
    const selectedFiles = Array.from(e.target.files);
    if (selectedFiles.length === 0) return;
    setUploading(true);

    const formData = new FormData();
    selectedFiles.forEach((file) => {
      formData.append("files", file);
    });

    try {
      const res = await API.post("/files/upload?origin=vault", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setFiles((prevFiles) => [...res.data, ...prevFiles]);
      setUploading(false);
    } catch (err) {
      console.error("❌ FILE UPLOAD ERROR:", err.message);
      setUploading(false);
    }
  };

  const requestDelete = (id, e) => {
    if (e) e.stopPropagation();
    const file = files.find((f) => f._id === id);
    setDeleteConfirm({ id, name: file?.name || "this file" });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await API.delete(`/files/${deleteConfirm.id}`);
      setFiles(files.filter((f) => f._id !== deleteConfirm.id));
      if (previewFile?._id === deleteConfirm.id) {
        handleClosePreview();
      }
    } catch (err) {
      console.error(err);
    }
    setDeleteConfirm(null);
  };

  const cancelDelete = () => {
    setDeleteConfirm(null);
  };

  const handleDownload = async (e, fileId, fileName) => {
    e.stopPropagation();
    try {
      const response = await API.get(`/files/download/${fileId}`, {
        responseType: "blob",
      });

      const blobUrl = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      try {
        const token = localStorage.getItem("mvault_token");
        const baseUrl = API.defaults.baseURL || "http://localhost:5000/api";
        const fallbackUrl = `${baseUrl}/files/download/${fileId}?token=${token}`;
        window.open(fallbackUrl, "_self");
      } catch (fallbackErr) {
        alert("Unable to process download stream.");
      }
    }
  };

  const handleOpenPreview = (file) => {
    const url = new URL(window.location.href);
    url.searchParams.set("preview", file._id);
    window.history.pushState({}, "", url);

    setPreviewFile(file);
    setZoomScale(1);
  };

  const handleClosePreview = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete("preview");
    window.history.replaceState({}, "", url);
    setPreviewFile(null);
    setZoomScale(1);
  };

  const isPdfFile = (file) => {
    if (!file) return false;
    return (
      file.name?.toLowerCase().endsWith(".pdf") ||
      file.fileUrl?.toLowerCase().includes(".pdf")
    );
  };

  const totalSize = files.reduce((sum, file) => sum + (file.size || 0), 0);
  const formatSize = (bytes) => bytes >= 1024 * 1024 * 1024
    ? `${(bytes / 1024 / 1024 / 1024).toFixed(1)} GB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

  return (
    <div className="files-view">
      <div className="page-heading">
        <div>
          <h1 className="page-title">Your vault</h1>
          <div className="page-count"><strong>{files.length}</strong> {files.length === 1 ? "item" : "items"}<span style={{ margin: "0 2px", opacity: .5 }}>·</span>{formatSize(totalSize)} stored</div>
        </div>
        <input
          type="file"
          ref={fileInputRef}
          id="file-upload"
          className="hidden"
          multiple
          onChange={handleFileChange}
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="primary-action"
          disabled={uploading}
        >
          {uploading ? <><span className="upload-spinner" /> Uploading…</> : <><Plus size={15} strokeWidth={2.3} /> Add files</>}
        </button>
      </div>

      {files.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-inner">
            <span className="empty-icon"><HardDrive size={20} strokeWidth={1.7} /></span>
            <h3>Your vault is ready</h3>
            <p>Bring your photos and documents together. Your files stay private and easy to find.</p>
            <button onClick={() => fileInputRef.current?.click()} className="secondary-action" style={{ marginTop: 18 }}><Plus size={14} /> Add your first files</button>
          </div>
        </div>
      ) : (
      <div className="card-grid">
        {files.map((f) => (
          <div
            key={f._id}
            onClick={() => handleOpenPreview(f)}
            className="premium-card file-card group cursor-pointer"
          >
            <div className={`file-art file-art-${f.fileType}`}>
              {f.fileType === "photos" ? <FileImage size={23} strokeWidth={1.5} /> : f.fileType === "videos" ? <FileVideo size={23} strokeWidth={1.5} /> : <FileText size={23} strokeWidth={1.5} />}
              <span className="file-art-fold" />
            </div>
            <div className="file-card-copy"><span className="file-kind">{f.fileType === "photos" ? "IMAGE" : f.fileType === "videos" ? "VIDEO" : "DOCUMENT"}</span><h2 title={f.name}>{f.name}</h2><p>{formatSize(f.size || 0)}</p></div>
            <div className="file-card-actions"><button onClick={(e) => requestDelete(f._id, e)} aria-label={`Delete ${f.name}`} className="note-delete"><Trash2 size={14} /></button><ArrowUpRight className="note-open" size={15} /></div>
          </div>
        ))}
      </div>
      )}

      {previewFile && (
        <div
          onClick={() => {
            if (previewFile.fileType === "photos") handleClosePreview();
          }}
          className="fixed inset-0 bg-black/95 backdrop-blur-md z-50 flex flex-col p-4 animate-fadeIn"
        >
          <div className="absolute top-4 inset-x-4 flex justify-between items-center z-50 pointer-events-none">
            <span className="text-xs font-mono text-text-muted bg-bg-card/70 px-3 py-1.5 border border-white/5 rounded-xl truncate max-w-[40%] pointer-events-auto">
              {previewFile.name}
            </span>
            <div className="flex items-center gap-3 pointer-events-auto">
              <button
                onClick={(e) =>
                  handleDownload(e, previewFile._id, previewFile.name)
                }
                className="p-2.5 bg-white/5 text-white rounded-xl text-xs flex items-center gap-1.5 hover:bg-white/10 cursor-pointer border border-white/5"
              >
                <Download className="w-3.5 h-3.5" /> Save
              </button>
              <button
                onClick={handleClosePreview}
                className="p-2.5 bg-white/5 text-text-muted hover:text-white rounded-xl cursor-pointer border border-white/5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            className={`w-full max-w-7xl h-[85vh] mx-auto mt-16 relative p-2 overflow-auto custom-scrollbar flex justify-center ${
              zoomScale > 1 ? "items-start" : "items-center"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {previewFile.fileType === "photos" && (
              <img
                src={previewFile.fileUrl}
                alt={previewFile.name}
                onWheel={(e) => {
                  e.preventDefault();
                  const factor = e.deltaY < 0 ? 0.25 : -0.25;
                  setZoomScale((prev) =>
                    Math.max(1, Math.min(prev + factor, 4)),
                  );
                }}
                className={`rounded-xl shadow-2xl select-none transition-all duration-150 ease-out shrink-0 ${
                  zoomScale > 1 ? "my-16" : "my-0"
                }`}
                style={{
                  width: zoomScale > 1 ? `${zoomScale * 50}%` : "auto",
                  maxWidth: zoomScale > 1 ? "none" : "100%",
                  maxHeight: zoomScale > 1 ? "none" : "72vh",
                  objectFit: "contain",
                  cursor: zoomScale > 1 ? "zoom-out" : "zoom-in",
                }}
                onClick={() => {
                  if (zoomScale > 1) setZoomScale(1);
                  else setZoomScale(2);
                }}
              />
            )}

            {previewFile.fileType === "videos" && (
              <div className="w-full h-full flex items-center justify-center">
                <video
                  src={previewFile.fileUrl}
                  controls
                  autoPlay
                  className="max-w-full max-h-[72vh] rounded-xl shadow-2xl"
                />
              </div>
            )}
            {(previewFile.fileType === "document" ||
              isPdfFile(previewFile)) && (
              <div className="w-full h-full flex items-center justify-center relative z-10">
                <iframe
                  src={`https://docs.google.com/viewer?url=${encodeURIComponent(previewFile.fileUrl)}&embedded=true`}
                  title={previewFile.name}
                  className="w-[92vw] md:w-[80vw] h-[74vh] bg-[#1E222B] rounded-2xl shadow-2xl border border-white/5"
                />
              </div>
            )}
          </div>
        </div>
      )}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[60] flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-bg-card border border-white/[0.06] rounded-2xl p-6 max-w-sm w-full shadow-2xl space-y-5">
            <div className="space-y-2">
              <h3 className="text-base font-semibold text-text-bright">Delete File</h3>
              <p className="text-sm text-text-muted leading-relaxed">
                Are you sure you want to delete{" "}
                <span className="text-text-bright font-medium">"{deleteConfirm.name}"</span>?
                This action cannot be undone.
              </p>
            </div>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={cancelDelete}
                className="px-4 py-2 text-xs font-medium text-text-muted bg-bg-surface border border-white/[0.06] rounded-xl hover:bg-bg-base hover:text-text-bright transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 text-xs font-semibold text-white bg-red-500/80 border border-red-500/30 rounded-xl hover:bg-red-500 transition-all cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

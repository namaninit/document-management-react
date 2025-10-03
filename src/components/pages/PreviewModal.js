import React from "react";

export default function PreviewModal({ show, onClose, fileUrl, fileType, fileName }) {
  if (!show) return null;

  const isPdf = fileType && fileType.toLowerCase().includes("pdf");
  const isImage = fileType && fileType.toLowerCase().startsWith("image/");

  return (
    <div style={modalStyle}>
      <div className="card" style={{ width: "90%", maxHeight: "90%", overflow: "auto" }}>
        <div className="card-header d-flex justify-content-between align-items-center">
          <strong>Preview - {fileName}</strong>
          <button className="btn btn-sm btn-outline-secondary" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="card-body d-flex justify-content-center">
          {isPdf && (
            // Use embed for PDF
            <embed src={fileUrl} type="application/pdf" width="100%" height="600px" />
          )}
          {isImage && <img src={fileUrl} alt={fileName} style={{ maxWidth: "100%" }} />}
          {!isPdf && !isImage && <div>Preview not supported for this file type.</div>}
        </div>
      </div>
    </div>
  );
}

const modalStyle = {
  position: "fixed",
  top: 0,
  left: 0,
  zIndex: 1050,
  width: "100%",
  height: "100%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "rgba(0,0,0,0.5)",
};

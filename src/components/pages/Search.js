import React, { useState } from "react";
import { searchDocumentEntry, documentTags, downloadFileByUrl } from "../services/apiService";
import TagInput from "../pages/TagInput";
import PreviewModal from "../pages/PreviewModal";

/**
 * Search page:
 * - category dropdowns
 * - tags input
 * - from & to date
 * - displays results with preview / download / download all (zip simulated)
 *
 * Note: Backend search returns result structure — adjust mapping if needed.
 */
export default function Search() {
  const [majorHead, setMajorHead] = useState("");
  const [minorHead, setMinorHead] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [tags, setTags] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewData, setPreviewData] = useState({ fileUrl: "", fileType: "", fileName: "" });

  const fetchSuggestions = async (term) => {
    try {
      const res = await documentTags(term);
      const data = res?.data || [];
      return Array.isArray(data) ? data : [];
    } catch (err) {
      return [];
    }
  };

  const handleSearch = async () => {
    setLoading(true);
    try {
      const payload = {
        major_head: majorHead,
        minor_head: minorHead,
        from_date: fromDate,
        to_date: toDate,
        tags: tags,
        uploaded_by: "",
        start: 0,
        length: 50,
        filterId: "",
        search: { value: "" },
      };
      const res = await searchDocumentEntry(payload);
      const data = res?.data || [];
      // Expecting array of documents; adjust if response wrapped
      setResults(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      console.error(err);
      alert("Search failed");
    } finally {
      setLoading(false);
    }
  };

  const handlePreview = (doc) => {
    // doc structure depends on backend; assume doc has file_url, file_type, file_name
    const fileUrl = doc.file_url || doc.document_url || doc.url;
    const fileType = doc.file_type || doc.file_mime || "";
    const fileName = doc.file_name || doc.document_name || "file";
    if (!fileUrl) {
      alert("No preview available for this item");
      return;
    }
    setPreviewData({ fileUrl, fileType, fileName });
    setPreviewOpen(true);
  };

  const handleDownload = async (doc) => {
    // If doc contains direct URL, fetch blob. Otherwise, if API supports download endpoint, call it.
    try {
      const fileUrl = doc.file_url || doc.document_url || doc.url;
      if (!fileUrl) {
        alert("No download URL provided");
        return;
      }
      const blob = await downloadFileByUrl(fileUrl);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = doc.file_name || "download";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("Download failed");
    }
  };

  const handleDownloadAll = async () => {
    // If backend supports zip, call the endpoint. Else, we simulate zipping by downloading individually.
    if (!results.length) {
      alert("No files to download");
      return;
    }
    if (!window.confirm("Download all files one by one?")) return;
    for (const r of results) {
      // small delay to avoid blocking
      // eslint-disable-next-line no-await-in-loop
      await new Promise((res) => setTimeout(res, 300));
      // try download each
      // eslint-disable-next-line no-await-in-loop
      await handleDownload(r);
    }
  };

  return (
    <div>
      <h3>Search Documents</h3>
      <div className="card p-3 mb-4">
        <div className="row g-3">
          <div className="col-md-3">
            <label className="form-label">Category (major_head)</label>
            <select className="form-select" value={majorHead} onChange={(e) => setMajorHead(e.target.value)}>
              <option value="">All</option>
              <option value="Personal">Personal</option>
              <option value="Professional">Professional</option>
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label">Name / Dept (minor_head)</label>
            <input className="form-control" value={minorHead} onChange={(e) => setMinorHead(e.target.value)} placeholder="optional" />
          </div>
          <div className="col-md-3">
            <label className="form-label">From</label>
            <input type="date" className="form-control" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
          </div>
          <div className="col-md-3">
            <label className="form-label">To</label>
            <input type="date" className="form-control" value={toDate} onChange={(e) => setToDate(e.target.value)} />
          </div>

          <div className="col-12">
            <label className="form-label">Tags</label>
            <TagInput initialTags={tags} onChange={(arr) => setTags(arr)} fetchSuggestions={fetchSuggestions} />
          </div>

          <div className="col-12 text-end">
            <button className="btn btn-primary" onClick={handleSearch} disabled={loading}>
              {loading ? "Searching..." : "Search"}
            </button>
            <button className="btn btn-outline-secondary ms-2" onClick={handleDownloadAll}>
              Download All
            </button>
          </div>
        </div>
      </div>

      <div>
        <h5>Results ({results.length})</h5>
        {!results.length && <div className="text-muted">No results</div>}
        <div className="row">
          {results.map((r, idx) => (
            <div className="col-md-4 mb-3" key={idx}>
              <div className="card h-100">
                <div className="card-body d-flex flex-column">
                  <h6 className="card-title">{r.document_name || r.file_name || `Document ${idx + 1}`}</h6>
                  <p className="card-text small mb-2">Category: {r.major_head || "—"}</p>
                  <p className="card-text small mb-2">Sub: {r.minor_head || "—"}</p>
                  <p className="card-text small mb-2">Date: {r.document_date || r.upload_date || "—"}</p>

                  <div className="mt-auto d-flex gap-2">
                    <button className="btn btn-sm btn-outline-primary" onClick={() => handlePreview(r)}>
                      Preview
                    </button>
                    <button className="btn btn-sm btn-outline-success" onClick={() => handleDownload(r)}>
                      Download
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <PreviewModal
        show={previewOpen}
        onClose={() => setPreviewOpen(false)}
        fileUrl={previewData.fileUrl}
        fileType={previewData.fileType}
        fileName={previewData.fileName}
      />
    </div>
  );
}

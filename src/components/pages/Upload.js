import React, { useEffect, useState } from "react";
import { saveDocumentEntry, documentTags } from "../services/apiService";
import TagInput from "../pages/TagInput";

const PERSONAL_NAMES = ["John", "Tom", "Emily", "Nitin"];
const PROFESSIONAL_DEPARTMENTS = ["Accounts", "HR", "IT", "Finance", "Work Order"];

export default function Upload() {
  const [documentDate, setDocumentDate] = useState("");
  const [majorHead, setMajorHead] = useState("Personal");
  const [minorHead, setMinorHead] = useState("");
  const [minorOptions, setMinorOptions] = useState(PERSONAL_NAMES);
  const [tags, setTags] = useState([]);
  const [remarks, setRemarks] = useState("");
  const [file, setFile] = useState(null);
  const [availableTags, setAvailableTags] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (majorHead === "Personal") setMinorOptions(PERSONAL_NAMES);
    else setMinorOptions(PROFESSIONAL_DEPARTMENTS);
    setMinorHead("");
  }, [majorHead]);

  useEffect(() => {
    // fetch existing tags from API
    const fetchTags = async () => {
      try {
        const res = await documentTags("");
        const data = res?.data || [];
        // Some APIs return array or object; normalize to [{tag_name: '...'}]
        const list = Array.isArray(data)
          ? data.map((t) => (t.tag_name ? t : { tag_name: t }))
          : [];
        setAvailableTags(list);
      } catch (err) {
        console.error("fetch tags error", err);
        setAvailableTags([]);
      }
    };
    fetchTags();
  }, []);

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const allowed = ["application/pdf", "image/png", "image/jpeg", "image/jpg"];
    if (!allowed.includes(f.type)) {
      alert("Only PDF and images are allowed");
      e.target.value = null;
      return;
    }
    setFile(f);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      alert("Please select a file");
      return;
    }
    if (!minorHead) {
      alert("Select second dropdown value");
      return;
    }
    setLoading(true);
    try {
      const payloadData = {
        major_head: majorHead,
        minor_head: minorHead,
        document_date: documentDate || new Date().toLocaleDateString("en-GB"),
        document_remarks: remarks,
        tags: tags || [],
        user_id: localStorage.getItem("dms_mobile") || "unknown",
      };
      const fd = new FormData();
      fd.append("file", file);
      fd.append("data", JSON.stringify(payloadData));

      const res = await saveDocumentEntry(fd);
      alert("Upload success");
      // reset form
      setDocumentDate("");
      setMajorHead("Personal");
      setTags([]);
      setRemarks("");
      setFile(null);
    } catch (err) {
      console.error(err);
      alert("Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 800 }} className="mx-auto">
      <h3>Upload Document</h3>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">Document Date</label>
          <input
            type="date"
            className="form-control"
            value={documentDate}
            onChange={(e) => setDocumentDate(e.target.value)}
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Category (major_head)</label>
          <select
            className="form-select"
            value={majorHead}
            onChange={(e) => setMajorHead(e.target.value)}
          >
            <option value="Personal">Personal</option>
            <option value="Professional">Professional</option>
          </select>
        </div>

        <div className="mb-3">
          <label className="form-label">Name / Department (minor_head)</label>
          <select
            className="form-select"
            value={minorHead}
            onChange={(e) => setMinorHead(e.target.value)}
          >
            <option value="">Select</option>
            {minorOptions.map((m, i) => (
              <option value={m} key={i}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-3">
          <label className="form-label">Tags</label>
          <TagInput
            initialTags={tags}
            onChange={(arr) => setTags(arr)}
            fetchSuggestions={() => availableTags}
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Remarks</label>
          <textarea
            className="form-control"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
          />
        </div>

        <div className="mb-3">
          <label className="form-label">File (PDF, PNG, JPG)</label>
          <input type="file" className="form-control" onChange={handleFileChange} />
          {file && <small className="text-muted">Selected: {file.name}</small>}
        </div>

        <button className="btn btn-primary" disabled={loading}>
          {loading ? "Uploading..." : "Upload"}
        </button>
      </form>
    </div>
  );
}

import React, { useState, useEffect } from "react";

/**
 * Simple tag input component:
 * - shows existing tags (prop initialTags) as chips
 * - allows typing and pressing Enter or comma to add
 * - calls onChange with array of { tag_name: '...' }
 */
export default function TagInput({ initialTags = [], onChange, fetchSuggestions = () => [] }) {
  const [tags, setTags] = useState(initialTags || []);
  const [text, setText] = useState("");
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    setTags(initialTags || []);
  }, [initialTags]);

  useEffect(() => {
    const s = fetchSuggestions("");
    if (s && Array.isArray(s)) setSuggestions(s);
  }, [fetchSuggestions]);

  const addTag = (value) => {
    const val = value.trim();
    if (!val) return;
    if (!tags.some((t) => t.tag_name.toLowerCase() === val.toLowerCase())) {
      const newTags = [...tags, { tag_name: val }];
      setTags(newTags);
      onChange && onChange(newTags);
    }
    setText("");
  };

  const removeTag = (index) => {
    const newTags = tags.filter((_, i) => i !== index);
    setTags(newTags);
    onChange && onChange(newTags);
  };

  const handleKey = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(text);
    }
  };

  return (
    <div>
      <div className="mb-2">
        {tags.map((t, idx) => (
          <span key={idx} className="badge bg-primary me-2">
            {t.tag_name}{" "}
            <button
              type="button"
              className="btn-close btn-close-white btn-sm ms-2"
              aria-label="remove"
              onClick={() => removeTag(idx)}
            />
          </span>
        ))}
      </div>

      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKey}
        placeholder="Type tag and press Enter"
        className="form-control"
      />
      {suggestions.length > 0 && (
        <div className="mt-2">
          <small>Suggestions: </small>
          {suggestions.slice(0, 8).map((s, i) => (
            <button
              key={i}
              className="btn btn-sm btn-outline-secondary me-2 mt-1"
              onClick={() => addTag(s.tag_name || s)}
              type="button"
            >
              {s.tag_name || s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

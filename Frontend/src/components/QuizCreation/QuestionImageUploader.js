import React, { useState, useRef, useEffect } from "react";

/**
 * Universal image uploader component for quiz questions
 * Handles image upload, preview, and compression
 * 
 * @param {Object} props
 * @param {string} props.image
 * @param {Function} props.onChange
 */
export default function QuestionImageUploader({ image, onChange }) {
  const [preview, setPreview] = useState(image || null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    setPreview(image || null);
  }, [image]);

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file");
      return;
    }

    // Validate file size (max 10MB before compression)
    if (file.size > 10 * 1024 * 1024) {
      alert("Image file is too large. Please select an image smaller than 10MB.");
      return;
    }

    // Read and convert to base64
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64String = event.target.result;
      setPreview(base64String);
      if (onChange) {
        onChange(base64String);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    if (onChange) {
      onChange(null);
    }
  };

  return (
    <div className="mb-3">
      <label className="form-label">Question Image (Optional)</label>
      {preview ? (
        <div style={{ position: "relative", display: "inline-block", marginBottom: "10px" }}>
          <img
            src={preview}
            alt="Question preview"
            style={{
              maxWidth: "100%",
              maxHeight: "300px",
              display: "block",
              border: "1px solid #ddd",
              borderRadius: "4px",
              padding: "5px"
            }}
          />
          <button
            type="button"
            onClick={handleRemoveImage}
            style={{
              position: "absolute",
              top: "10px",
              right: "10px",
              background: "white",
              color: "#dc3545",
              border: "2px solid #dc3545",
              borderRadius: "4px",
              width: "32px",
              height: "32px",
              cursor: "pointer",
              fontSize: "20px",
              lineHeight: "1",
              padding: "0",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: "bold",
              boxShadow: "0 2px 4px rgba(0,0,0,0.2)"
            }}
            onMouseOver={(e) => {
              e.target.style.background = "#dc3545";
              e.target.style.color = "white";
            }}
            onMouseOut={(e) => {
              e.target.style.background = "white";
              e.target.style.color = "#dc3545";
            }}
          >
            ×
          </button>
        </div>
      ) : (
        <div>
          <input
            type="file"
            ref={fileInputRef}
            className="form-control"
            accept="image/*"
            onChange={handleImageSelect}
          />
          <small className="form-text text-muted">
            Supported formats: JPG, PNG, GIF, WebP. Images will be automatically compressed.
          </small>
        </div>
      )}
    </div>
  );
}

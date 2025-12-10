import React, { useState, useEffect } from "react";
import QuestionImageUploader from "./QuestionImageUploader";

const WriteInBuilder = ({ data, onChange }) => {
  const [question, setQuestion] = useState(data?.question || "");
  const [image, setImage] = useState(data?.image || null);

  // Update state when data prop changes
  useEffect(() => {
    if (data) {
      setQuestion(data.question || "");
      setImage(data.image || null);
    }
  }, [data]);

  const handleChange = (e) => {
    const newQuestion = e.target.value;
    setQuestion(newQuestion);
    if (onChange) {
      onChange({ ...data, question: newQuestion, image });
    }
  };

  const handleImageChange = (newImage) => {
    setImage(newImage);
    if (onChange) {
      onChange({ ...data, question, image: newImage });
    }
  };

  return (
    <div>
      <div className="mb-3">
        <h5>Write In Question</h5>
        <label className="form-label">Question:</label>
        <input
          type="text"
          className="form-control"
          placeholder="Enter your question (optional if image is uploaded)"
          value={question}
          onChange={handleChange}
          required={!image}
        />
      </div>
      <QuestionImageUploader image={image} onChange={handleImageChange} />
    </div>
  );
};

export default WriteInBuilder;

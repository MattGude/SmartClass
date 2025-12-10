import React, { useState, useEffect } from "react";
import QuestionImageUploader from "./QuestionImageUploader";

export default function MultipleChoiceBuilder({ data, onChange }) {
  const [componentId] = useState(() => `mc-${Date.now()}-${Math.random()}`);
  const [question, setQuestion] = useState(data?.question || "");
  const [options, setOptions] = useState(
    data?.options?.length > 0 ? data.options : ["", ""]
  ); // start with two options
  const [optionExplanations, setOptionExplanations] = useState(
    data?.optionExplanations?.length > 0 ? data.optionExplanations : ["", ""]
  );
  const [correctAnswer, setCorrectAnswer] = useState(
    data?.correctAnswer !== undefined && data?.correctAnswer !== null
      ? parseInt(data.correctAnswer)
      : null
  );
  const [image, setImage] = useState(data?.image || null);

  // Update state when data prop changes
  useEffect(() => {
    if (data) {
      setQuestion(data.question || "");
      const loadedOptions = data.options?.length > 0 ? data.options : ["", ""];
      setOptions(loadedOptions);
      
      // Ensure explanations array matches options length
      const loadedExplanations = data.optionExplanations || [];
      const explanations = loadedOptions.map((_, idx) => loadedExplanations[idx] || "");
      setOptionExplanations(explanations);
      
      setCorrectAnswer(
        data.correctAnswer !== undefined && data.correctAnswer !== null
          ? parseInt(data.correctAnswer)
          : null
      );
      setImage(data.image || null);
    }
  }, [data]);

  const handleQuestionChange = (e) => {
    const newQuestion = e.target.value;
    setQuestion(newQuestion);
    if (onChange) {
      onChange({ ...data, question: newQuestion, options, optionExplanations, correctAnswer, image });
    }
  };

  // Update an option
  const handleOptionChange = (index, value) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
    if (onChange) {
      onChange({ ...data, question, options: newOptions, optionExplanations, correctAnswer, image });
    }
  };

  const handleExplanationChange = (index, value) => {
    const newExplanations = [...optionExplanations];
    newExplanations[index] = value;
    setOptionExplanations(newExplanations);
    if (onChange) {
      onChange({ ...data, question, options, optionExplanations: newExplanations, correctAnswer, image });
    }
  };

  const handleCorrectAnswerChange = (index) => {
    setCorrectAnswer(index);
    if (onChange) {
      onChange({ ...data, question, options, optionExplanations, correctAnswer: index, image });
    }
  };

  // Add a new empty option
  const addOption = () => {
    const newOptions = [...options, ""];
    const newExplanations = [...optionExplanations, ""];
    setOptions(newOptions);
    setOptionExplanations(newExplanations);
    if (onChange) {
      onChange({ ...data, question, options: newOptions, optionExplanations: newExplanations, correctAnswer, image });
    }
  };

  const handleImageChange = (newImage) => {
    setImage(newImage);
    if (onChange) {
      onChange({ ...data, question, options, optionExplanations, correctAnswer, image: newImage });
    }
  };

  return (
    <div>
      <div className="mb-3">
        <h5>Multiple Choice Question</h5>
        <label className="form-label">Question:</label>
        <input
          type="text"
          className="form-control"
          placeholder="Enter your question (optional if image is uploaded)"
          value={question}
          onChange={handleQuestionChange}
          required={!image}
        />
      </div>

      <QuestionImageUploader image={image} onChange={handleImageChange} />

      <label className="form-label">Options</label>
      {options.map((option, index) => (
        <div className="mb-3" key={index}>
          <div className="input-group mb-1">
            <div className="input-group-text">
              <input
                type="radio"
                name={`correctOption-${componentId}`}
                checked={correctAnswer === index}
                onChange={() => handleCorrectAnswerChange(index)}
              />
            </div>
            <input
              type="text"
              className="form-control"
              placeholder={`Option ${index + 1}`}
              value={option}
              onChange={(e) => handleOptionChange(index, e.target.value)}
              required
            />
          </div>
          <textarea
            className="form-control"
            placeholder={`Explanation for option ${index + 1} (optional - shown to students)`}
            value={optionExplanations[index] || ""}
            onChange={(e) => handleExplanationChange(index, e.target.value)}
            rows="2"
            style={{ fontSize: "0.9em" }}
          />
        </div>
      ))}

      <button type="button" className="btn btn-secondary" onClick={addOption}>
        Add Option
      </button>
    </div>
  );
}

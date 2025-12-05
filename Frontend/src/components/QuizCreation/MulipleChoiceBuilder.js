import React, { useState, useEffect } from "react";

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
    }
  }, [data]);

  const handleQuestionChange = (e) => {
    const newQuestion = e.target.value;
    setQuestion(newQuestion);
    if (onChange) {
      onChange({ question: newQuestion, options, optionExplanations, correctAnswer });
    }
  };

  // Update an option
  const handleOptionChange = (index, value) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
    if (onChange) {
      onChange({ question, options: newOptions, optionExplanations, correctAnswer });
    }
  };

  const handleExplanationChange = (index, value) => {
    const newExplanations = [...optionExplanations];
    newExplanations[index] = value;
    setOptionExplanations(newExplanations);
    if (onChange) {
      onChange({ question, options, optionExplanations: newExplanations, correctAnswer });
    }
  };

  const handleCorrectAnswerChange = (index) => {
    setCorrectAnswer(index);
    if (onChange) {
      onChange({ question, options, optionExplanations, correctAnswer: index });
    }
  };

  // Add a new empty option
  const addOption = () => {
    const newOptions = [...options, ""];
    const newExplanations = [...optionExplanations, ""];
    setOptions(newOptions);
    setOptionExplanations(newExplanations);
    if (onChange) {
      onChange({ question, options: newOptions, optionExplanations: newExplanations, correctAnswer });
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
          placeholder="Enter your question"
          value={question}
          onChange={handleQuestionChange}
          required
        />
      </div>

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

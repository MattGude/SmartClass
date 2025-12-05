import React, { useState, useEffect } from "react";

export default function MultiAnswerBuilder({ data, onChange }) {
  const [componentId] = useState(() => `multi-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);
  const [question, setQuestion] = useState(data?.question || "");
  const [options, setOptions] = useState(data?.options || ["", ""]); // start with two options
  const [correctAnswers, setCorrectAnswers] = useState(
    data?.correctAnswers || []
  ); // store indices of correct answers

  // Update state when data prop changes
  useEffect(() => {
    if (data) {
      setQuestion(data.question || "");
      setOptions(data.options || ["", ""]);
      setCorrectAnswers(data.correctAnswers || []);
    }
  }, [data]);

  const handleQuestionChange = (e) => {
    const newQuestion = e.target.value;
    setQuestion(newQuestion);
    if (onChange) {
      onChange({ question: newQuestion, options, correctAnswers });
    }
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
    if (onChange) {
      onChange({ question, options: newOptions, correctAnswers });
    }
  };

  const toggleCorrectAnswer = (index) => {
    let newCorrectAnswers;
    if (correctAnswers.includes(index)) {
      newCorrectAnswers = correctAnswers.filter((i) => i !== index);
    } else {
      newCorrectAnswers = [...correctAnswers, index];
    }
    setCorrectAnswers(newCorrectAnswers);
    if (onChange) {
      onChange({ question, options, correctAnswers: newCorrectAnswers });
    }
  };

  const addOption = () => {
    const newOptions = [...options, ""];
    setOptions(newOptions);
    if (onChange) {
      onChange({ question, options: newOptions, correctAnswers });
    }
  };

  return (
    <div>
      <div className="mb-3">
        <h5>Multiple Answer Question</h5>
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

      <label className="form-label">
        Options (select one or more correct answers)
      </label>
      {options.map((option, index) => (
        <div className="input-group mb-2" key={index}>
          <div className="input-group-text">
            <input
              type="checkbox"
              id={`${componentId}-correct-answer-${index}`}
              checked={correctAnswers.includes(index)}
              onChange={() => toggleCorrectAnswer(index)}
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
      ))}

      <button type="button" className="btn btn-secondary" onClick={addOption}>
        Add Option
      </button>
    </div>
  );
}

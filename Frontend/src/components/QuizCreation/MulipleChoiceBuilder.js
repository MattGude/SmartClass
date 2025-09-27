import React, { useState, useEffect } from "react";


export default function MultipleChoiceBuilder({onChange}) {
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]); // start with two options
  const [correctAnswer, setCorrectAnswer] = useState(null);

  // Update an option
  const handleOptionChange = (index, value) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  // Add a new empty option
  const addOption = () => {
    setOptions([...options, ""]);
  };

  // Called by parent on change to save the updates
  useEffect(() => {
    onChange({ question, options, correctAnswer });
  }, [question, options, correctAnswer]);

  return (
    <form className="p-3 border rounded">
      <div className="mb-3">
        <h3>Muliple choice question</h3>
        <label className="form-label">Question:</label>
        <input
          type="text"
          className="form-control"
          placeholder="Enter your question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          required
        />
      </div>

      <label className="form-label">Options</label>
      {options.map((option, index) => (
        <div className="input-group mb-2" key={index}>
          <div className="input-group-text">
            <input
              type="radio"
              name="correctOption"
              checked={correctAnswer === index}
              onChange={() => setCorrectAnswer(index)}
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

      <button
        type="button"
        className="btn btn-secondary mb-3"
        onClick={addOption}
      >
        Add Option
      </button>
    </form>
  );
}

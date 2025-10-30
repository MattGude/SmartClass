import React, { useState, useEffect } from "react";
import { BACKEND_URL } from "../config";

function QuizPage() {
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});

  useEffect(() => {
    // TODO: Fetch the quiz from the backend
    // fetch(BACKEND_URL + "/quiz/" + quizID)
    fetch("http://localhost:4000/quiz/quiz2")
      .then((res) => res.json())
      .then((data) => setQuiz(data))
      .catch((err) => console.error("Error loading quiz:", err));
  }, []);

  const handleAnswer = (questionId, answer) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  // TODO: Figure out how we are going to grade these: frontend or backend?
  const handleSubmit = () => {
    console.log(JSON.stringify(answers));
    // Actually send this information to the backend to be saved
  };

  if (!quiz) return <p>Loading quiz...</p>;

  return (
    <div
      style={{
        padding: "20px",
        maxWidth: "600px",
        margin: "auto",
        marginTop: "100px",
      }}
    >
      {/* Display quiz's title and a description */}
      <div>
        <h1>{quiz.title}</h1>
        <p>{quiz.description}</p>
      </div>

      {/* Display the questions */}
      {quiz.questions.map((q) => (
        <div key={q.questionId} style={{ marginBottom: "20px" }}>
          <h4>{q.questionText}</h4>
          {/* Type: Multiple choice */}
          {q.type === "multiple_choice" && (
            <div class="container-fluid">
              {q.options.map((opt) => (
                <label key={opt} style={{ display: "block" }}>
                  <input
                    type="radio"
                    name={q.questionId}
                    value={opt}
                    onChange={() => handleAnswer(q.questionId, opt)}
                  />{" "}
                  {opt}
                </label>
              ))}
            </div>
          )}
          {/* Type: Multiple select */}
          {q.type === "multiple_select" && (
            <div class="container-fluid">
              {q.options.map((opt) => (
                <label
                  class="form-check-label"
                  key={opt}
                  style={{ display: "block" }}
                >
                  <input
                    type="checkbox"
                    name={q.questionId}
                    value={opt}
                    onChange={(e) => {
                      setAnswers((prev) => {
                        const prevAnswers = prev[q.questionId] || [];
                        if (e.target.checked) {
                          return {
                            ...prev,
                            [q.questionId]: [...prevAnswers, opt],
                          };
                        } else {
                          return {
                            ...prev,
                            [q.questionId]: prevAnswers.filter(
                              (a) => a !== opt
                            ),
                          };
                        }
                      });
                    }}
                  />{" "}
                  {opt}
                </label>
              ))}
            </div>
          )}
          {/* Type: True/False */}
          {q.type === "true_false" && (
            <div class="container-fluid">
              {["true", "false"].map((opt) => (
                <label key={opt} style={{ display: "block" }}>
                  <input
                    type="radio"
                    name={q.questionId}
                    value={opt}
                    onChange={() => handleAnswer(q.questionId, opt)}
                  />{" "}
                  {opt}
                </label>
              ))}
            </div>
          )}
          {/* Type: Write-in */}
          {q.type === "write_in" && (
            <input
              type="text"
              placeholder="Your answer..."
              onChange={(e) => handleAnswer(q.questionId, e.target.value)}
              style={{ width: "100%", padding: "8px" }}
            />
          )}
        </div>
      ))}

      {/* Submit button */}
      <button
        type="button"
        class="btn btn-primary"
        data-bs-toggle="modal"
        data-bs-target="#exampleModal"
      >
        Submit Quiz
      </button>

      {/* Modal for confirmation */}
      <div
        class="modal fade align-items-center"
        id="exampleModal"
        tabindex="-1"
        aria-labelledby="exampleModalLabel"
        aria-hidden="true"
      >
        <div class="modal-dialog">
          <div class="modal-content">
            <div class="modal-header">
              <h1 class="modal-title fs-5" id="exampleModalLabel">
                Submit Quiz
              </h1>
              <button
                type="button"
                class="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"
              ></button>
            </div>
            <div class="modal-body">Are you sure you want to submit?</div>
            <div class="modal-footer">
              <button
                type="button"
                class="btn btn-secondary"
                data-bs-dismiss="modal"
              >
                No, close this window
              </button>
              <button
                type="button"
                class="btn btn-primary"
                onClick={handleSubmit}
              >
                Yes, submit
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* TODO: This is just for testing, delete this later */}
      <pre>
        <strong>User's Answers: </strong>
        {JSON.stringify(answers, null, 2)}
      </pre>
    </div>
  );
}

export default QuizPage;

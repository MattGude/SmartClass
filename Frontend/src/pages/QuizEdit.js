import React, { useState, useEffect, useCallback } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { BACKEND_URL } from "../config.js";
import "../styles/QuizCreation.css";
import MultipleChoiceBuilder from "../components/QuizCreation/MulipleChoiceBuilder.js";
import MultiAnswerBuilder from "../components/QuizCreation/MultiAnswerBuilder.js";
import TrueFalseBuilder from "../components/QuizCreation/TrueFalseBuilder.js";
import WriteInBuilder from "../components/QuizCreation/WriteInBuilder.js";

export default function QuizEdit() {
  const { quizId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const courseId = searchParams.get("courseId");
  const [components, setComponents] = useState([]);
  const [quizName, setQuizName] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Fetch existing quiz data
  useEffect(() => {
    // Scroll to top when component mounts
    window.scrollTo(0, 0);
    
    const fetchQuiz = async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/api/quiz/${quizId}`);
        if (response.ok) {
          const quizData = await response.json();
          setQuizName(quizData.quizName);

          // Transform questions to component format
          if (quizData.questions && Array.isArray(quizData.questions)) {
            const transformedQuestions = quizData.questions.map((q, index) => {
              // Map backend type to frontend type
              let frontendType = q.type;
              if (q.type === 'mc') frontendType = 'multchoice';
              else if (q.type === 'multi') frontendType = 'selectmultiple';
              else if (q.type === 'tf') frontendType = 'truefalse';
              else if (q.type === 'writein') frontendType = 'writein';
              
              return {
                id: Date.now() + index, // Generate unique IDs
                type: frontendType,
                data: {
                  question: q.question,
                  options: q.options || [],
                  optionExplanations: q.optionExplanations || [],
                  correctAnswer: q.correctAnswer,
                  correctAnswers: q.correctAnswers || [],
                  image: q.image ? (q.image.startsWith('http') ? q.image : `${BACKEND_URL}${q.image}`) : null,
                  hadImage: !!q.image, // Track if this question originally had an image
                },
              };
            });

            setComponents(transformedQuestions);
          } else {
            console.warn("No questions found in quiz data");
            setComponents([]);
          }
        } else {
          setError("Failed to load quiz data.");
        }
      } catch (err) {
        console.error("Error fetching quiz:", err);
        setError("Error loading quiz. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchQuiz();
  }, [quizId]);

  // Add a new question
  const addComponent = (type) => {
    const id = Date.now();
    setComponents([...components, { id, type, data: {} }]);
  };

  // Remove a question
  const removeComponent = (id) => {
    setComponents(components.filter((c) => c.id !== id));
  };

  // Update question data
  const updateQuestion = useCallback((id, newData) => {
    setComponents((prev) =>
      prev.map((c) => (c.id === id ? { ...c, data: newData } : c))
    );
  }, []);

  // Submit updated quiz
  const handleSubmit = async () => {
    if (!courseId) {
      setError(
        "Error: No course selected. Please navigate to a course page to edit quizzes."
      );
      return;
    }

    // Validate quiz name and questions
    if (!quizName.trim()) {
      setError("Error: Quiz name is required.");
      return;
    }

    if (components.length === 0) {
      setError("Error: At least one question is required.");
      return;
    }

    setError(""); // Clear any previous errors
    setSuccess(""); // Clear any previous success messages

    // Transform components to match backend format
    const quizData = {
      quizName: quizName.trim(),
      courseId: parseInt(courseId),
      questions: components.map((comp) => {
        // Handle image: 
        // - If it's a URL (existing image) -> send null to keep it
        // - If it's base64 (new upload) -> send the base64
        // - If it's null (removed) -> send "REMOVE_IMAGE" marker
        let imageToSend = null;
        if (comp.data.image) {
          if (!comp.data.image.startsWith('http')) {
            // It's base64 data (new image), send it
            imageToSend = comp.data.image;
          }
          // else: it's a URL (existing image), send null (keep existing)
        } else if (comp.data.image === null && comp.data.hadImage) {
          // Image was explicitly removed
          imageToSend = "REMOVE_IMAGE";
        }
        
        return {
          type: comp.type,
          question: comp.data.question || "",
          options: comp.data.options || [],
          optionExplanations: comp.data.optionExplanations || [],
          correctAnswer:
            comp.data.correctAnswer !== undefined &&
            comp.data.correctAnswer !== null
              ? comp.data.correctAnswer
              : null,
          correctAnswers: comp.data.correctAnswers || [],
          image: imageToSend,
        };
      }),
    };

    setSaving(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/quiz/${quizId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(quizData),
      });

      if (response.ok) {
        setSaving(false);
        setSaved(true);
        // Show "Saved!" for 1 second before navigating
        setTimeout(() => {
          navigate(`/manage/${courseId}`, { state: { activeTab: "quizzes", successMessage: "Quiz Updated Successfully!" } });
        }, 2000);
      } else {
        setSaving(false);
        const errorText = await response.text();
        console.error("Failed to update quiz:", response.status, errorText);
        try {
          const errorJson = JSON.parse(errorText);
          setError(
            `Failed to update quiz: ${
              errorJson.error || errorJson.message || errorText
            }`
          );
        } catch {
          setError(
            `Failed to update quiz: ${errorText || response.statusText}`
          );
        }
      }
    } catch (error) {
      setSaving(false);
      console.error("Error updating quiz:", error);
      setError("Error updating quiz. Please try again.");
    }
  };

  // Central map of question types
  const questionTypes = {
    writein: { label: "Write in answer", component: WriteInBuilder },
    multchoice: { label: "Multiple Choice", component: MultipleChoiceBuilder },
    selectmultiple: {
      label: "Select Multiple Options",
      component: MultiAnswerBuilder,
    },
    truefalse: { label: "True/False", component: TrueFalseBuilder },
  };

  if (loading) {
    return (
      <div className="bg-light3 min-vh-100 pt-5">
        <Navbar />
        <div className="container py-5 mt-5 text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading quiz data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-light3 pt-5" style={{ minHeight: '100vh' }}>
      <Navbar />
      {error && (
        <div className="alert alert-danger m-3" role="alert">
          {error}
        </div>
      )}
      {success && (
        <div className="alert alert-success m-3" role="alert">
          {success}
        </div>
      )}
      <div className="container py-5 mt-5" style={{ paddingBottom: '100px' }}>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="fw-bold text-primary">Edit Quiz</h2>
          </div>
        </div>

        <div className="bg-white rounded p-4 shadow-sm mb-4">
          <div className="mb-4">
            <label className="form-label fw-bold">Quiz Name:</label>
            <input
              type="text"
              className="form-control"
              placeholder="Enter quiz name"
              value={quizName}
              onChange={(e) => setQuizName(e.target.value)}
              required
            />
          </div>

          <h3 className="fw-bold mb-3">Quiz Questions</h3>

          {/* Render dynamic components */}
          <div className="quiz-questions-container mb-4">
            {components.map((comp) => {
              const QComp = questionTypes[comp.type]?.component;
              return (
                <div key={comp.id} className="card mb-3 quiz-question-card">
                  <div className="card-body">
                    <button
                      type="button"
                      className="btn-close position-absolute top-0 end-0 m-2"
                      aria-label="Close"
                      onClick={() => removeComponent(comp.id)}
                    >✕</button>

                    {/* Render the correct question builder dynamically */}
                    {QComp && (
                      <QComp
                        data={comp.data}
                        onChange={(newData) => updateQuestion(comp.id, newData)}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Dropdown menu (auto-generated from questionTypes) */}
          <div className="d-flex align-items-center justify-content-center mb-4">
            <h5 className="me-3 mb-0">Add Question</h5>
            <div className="dropdown">
              <button
                className="btn btn-secondary btn-lg dropdown-toggle"
                type="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                Select Type
              </button>
              <ul className="dropdown-menu">
                {Object.entries(questionTypes).map(([key, { label }]) => (
                  <li key={key}>
                    <a
                      className="dropdown-item"
                      href="#"
                      onClick={() => addComponent(key)}
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="d-flex justify-content-center gap-3">
            <button
              className="btn btn-secondary btn-lg"
              onClick={() =>
                navigate(`/manage/${courseId}`, {
                  state: { activeTab: "quizzes" },
                })
              }
            >
              Cancel
            </button>
            <button
              className={`btn btn-lg ${
                saved ? "btn-success" : "btn-primary"
              }`}
              onClick={handleSubmit}
              disabled={
                !courseId || !quizName.trim() || components.length === 0 || saving || saved
              }
            >
              {saving ? "Saving..." : saved ? "Saved!" : "Update Quiz"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

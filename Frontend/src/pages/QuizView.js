import React, { useState, useEffect } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { BACKEND_URL } from "../config.js";
import "../styles/QuizCreation.css";

export default function QuizView() {
  const { quizId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const courseId = searchParams.get("courseId");
  const [quiz, setQuiz] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // Fetch existing quiz data
  useEffect(() => {
    window.scrollTo(0, 0);
    
    const fetchQuiz = async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/api/quiz/${quizId}`);
        if (response.ok) {
          const quizData = await response.json();
          // Convert relative image URLs to absolute URLs
          if (quizData.questions) {
            quizData.questions = quizData.questions.map(q => ({
              ...q,
              image: q.image ? `${BACKEND_URL}${q.image}` : null
            }));
          }
          setQuiz(quizData);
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

  // Helper function to get the correct answer display
  const getCorrectAnswerDisplay = (question) => {
    if (question.type === 'tf') {
      return question.correctAnswer === 1 || question.correctAnswer === true ? 'True' : 'False';
    } else if (question.type === 'mc') {
      return question.options && question.options[question.correctAnswer] 
        ? question.options[question.correctAnswer] 
        : `Option ${question.correctAnswer + 1}`;
    } else if (question.type === 'multi') {
      if (question.correctAnswers && question.correctAnswers.length > 0) {
        return question.correctAnswers
          .map(idx => question.options && question.options[idx] ? question.options[idx] : `Option ${idx + 1}`)
          .join(', ');
      }
      return 'No correct answers specified';
    } else if (question.type === 'writein') {
      return question.correctAnswer || 'No answer provided';
    }
    return 'N/A';
  };

  // Helper function to get question type label
  const getQuestionTypeLabel = (type) => {
    const typeLabels = {
      'writein': 'Write In Answer',
      'mc': 'Multiple Choice',
      'multi': 'Select Multiple Options',
      'tf': 'True/False'
    };
    return typeLabels[type] || type;
  };

  if (loading) {
    return (
      <div className="bg-light min-vh-100 pt-5">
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
      <div className="container py-5 mt-5" style={{ paddingBottom: '100px' }}>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="fw-bold text-primary">View Quiz</h2>
          </div>
        </div>

        {quiz && (
          <div className="bg-white rounded p-4 shadow-sm mb-4">
            <div className="mb-4">
              <h3 className="fw-bold text-dark">{quiz.quizName}</h3>
              <div className="d-flex align-items-center gap-2 mt-2">
                <span className={`badge ${quiz.published ? 'bg-success' : 'bg-secondary'}`}>
                  {quiz.published ? 'Published' : 'Draft'}
                </span>
                <span className="text-muted">
                  {quiz.questions?.length || 0} question{quiz.questions?.length !== 1 ? 's' : ''}
                </span>
              </div>
            </div>

            <h4 className="fw-bold mb-3">Quiz Questions</h4>

            {/* Display questions in read-only mode */}
            <div className="quiz-questions-container mb-4">
              {quiz.questions && quiz.questions.length > 0 ? (
                quiz.questions.map((question, index) => (
                  <div key={index} className="card mb-3 quiz-question-card">
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-start mb-3">
                        <h5 className="fw-bold mb-0">Question {index + 1}</h5>
                        <span className="badge bg-info">{getQuestionTypeLabel(question.type)}</span>
                      </div>

                      <div className="mb-3">
                        <label className="form-label fw-bold">Question:</label>
                        <p className="border rounded p-3 bg-light mb-0">{question.question}</p>
                      </div>

                      {/* Display question image if exists */}
                      {question.image && (
                        <div className="mb-3">
                          <img 
                            src={question.image} 
                            alt="Question" 
                            style={{ maxWidth: '100%', maxHeight: '400px', display: 'block', border: '1px solid #dee2e6', borderRadius: '0.375rem' }}
                          />
                        </div>
                      )}

                      {/* Display options for multiple choice and multi-select questions */}
                      {(question.type === 'mc' || question.type === 'multi') && question.options && question.options.length > 0 && (
                        <div className="mb-3">
                          <label className="form-label fw-bold">Options:</label>
                          <div className="list-group">
                            {question.options.map((option, optIdx) => {
                              const isCorrect = question.type === 'mc' 
                                ? question.correctAnswer === optIdx 
                                : question.correctAnswers?.includes(optIdx);
                              
                              return (
                                <div 
                                  key={optIdx} 
                                  className={`list-group-item ${isCorrect ? 'list-group-item-success' : ''}`}
                                >
                                  <div className="d-flex justify-content-between align-items-start">
                                    <div className="flex-grow-1">
                                      <strong>Option {optIdx + 1}:</strong> {option}
                                      {isCorrect && (
                                        <span className="badge bg-success ms-2">
                                          <i className="bi bi-check-circle"></i> Correct Answer
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  {question.optionExplanations && question.optionExplanations[optIdx] && (
                                    <div className="mt-2 text-muted small">
                                      <em>Explanation: {question.optionExplanations[optIdx]}</em>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Display correct answer for all question types */}
                      <div className="mb-0">
                        <label className="form-label fw-bold">Correct Answer:</label>
                        <p className="border rounded p-3 bg-success bg-opacity-10 mb-0">
                          {getCorrectAnswerDisplay(question)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="alert alert-info">
                  <i className="bi bi-info-circle me-2"></i>
                  No questions found in this quiz.
                </div>
              )}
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
                <i className="bi bi-arrow-left me-2"></i>
                Back to Course
              </button>
              <button
                className="btn btn-primary btn-lg"
                onClick={() => navigate(`/quiz/edit/${quizId}?courseId=${courseId}`)}
              >
                <i className="bi bi-pencil me-2"></i>
                Edit Quiz
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

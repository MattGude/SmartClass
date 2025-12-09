import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { apiFetch } from "../utils/apiFetch";
import { BACKEND_URL } from "../config";
import "../styles/QuizCreation.css";
import imageCompression from "browser-image-compression";

const QuizTaking = () => {
  const { quizId, userId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [uploadedFiles, setUploadedFiles] = useState({});
  const [quizAttempt, setQuizAttempt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const startQuiz = async () => {
      try {
        // Start quiz attempt
        const attemptResponse = await apiFetch(`/api/quiz/${quizId}/start/${userId}`, {
          method: "POST"
        });

        if (attemptResponse.ok) {
          const attempt = await attemptResponse.json();
          setQuizAttempt(attempt);

          // Fetch quiz details for taking (includes question IDs)
          const quizResponse = await apiFetch(`/api/quiz/${quizId}/take`);
          if (quizResponse.ok) {
            const quizData = await quizResponse.json();
            console.log("Quiz data received:", quizData);
            // Convert relative image URLs to absolute URLs
            if (quizData.questions) {
              quizData.questions = quizData.questions.map(q => {
                const fullUrl = q.imageUrl ? `${BACKEND_URL}${q.imageUrl}` : null;
                console.log(`Question ${q.id}: imageUrl=${q.imageUrl}, fullUrl=${fullUrl}`);
                return {
                  ...q,
                  imageUrl: fullUrl
                };
              });
            }
            console.log("Quiz data after URL conversion:", quizData);
            setQuiz(quizData);
          } else {
            setError("Failed to load quiz details");
          }
        } else {
          const errorData = await attemptResponse.json();
          setError(errorData.message || "Failed to start quiz");
        }
      } catch (err) {
        console.error("Error starting quiz:", err);
      } finally {
        setLoading(false);
      }
    };

    startQuiz();
  }, [quizId, userId]);

  const handleAnswerChange = (questionId, answer) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const convertToPng = async (file) => {
    return new Promise((resolve, reject) => {
      const img = new Image();

      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("PNG conversion failed"));
              return;
            }

            const pngFile = new File(
              [blob],
              file.name.replace(/\.(jpe?g)$/i, ".png"),
              { type: "image/png" }
            );

            resolve(pngFile);
          },
          "image/png",
          0.92 // PNG doesn't use quality, but Chrome needs this param
        );
      };

      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  };

  const handleFileChange = async (questionId, file) => {
    if (!file) return;

    try {
      const isImage = file.type.startsWith("image/");
      let processedFile = file;

      if (isImage) {
        // Step 1: Compress the image if it's large
        if (file.size > 800 * 1024) {   // compress if > 800KB
          const options = {
            maxSizeMB: 0.3,             // aim for < 800KB
            maxWidthOrHeight: 1000,     // reasonable resize
            useWebWorker: true
          };

          processedFile = await imageCompression(processedFile, options);
        }

        // Step 2: If JPEG, convert to PNG after compression
        if (
          processedFile.type === "image/jpeg" ||
          processedFile.type === "image/jpg"
        ) {
          processedFile = await convertToPng(processedFile);
        }
      }

      // Save final result into uploadedFiles
      setUploadedFiles(prev => ({
        ...prev,
        [questionId]: processedFile
      }));

    } catch (err) {
      console.error("Image processing failed:", err);
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmit = async () => {
    // Check if all questions are answered (text or file for write-in)
    const unansweredQuestions = quiz.questions.filter(q => {
      const answer = answers[q.id];
      const hasFile = uploadedFiles[q.id];

      let hasText = false;

      // WRITEIN and all text-based answers
      if (typeof answer === "string") {
        hasText = answer.trim().length > 0;
      }

      // SELECTMULTIPLE (answer is an array)
      if (Array.isArray(answer)) {
        hasText = answer.length > 0;
      }

      if ((q.questionType === "WRITEIN") || (q.type && q.type.toUpperCase() === "WRITEIN")) {
        // WRITE-IN requires text only if no file is uploaded
        return !(hasText || hasFile);
      }

      // Other types require some answer OR file
      return !hasText && !hasFile;
    });
    if (unansweredQuestions.length > 0) {
      // Find the index of the first unanswered question
      const firstUnansweredIndex = quiz.questions.findIndex(q => 
        unansweredQuestions.some(uq => uq.id === q.id)
      );
      
      // Navigate to the first unanswered question
      if (firstUnansweredIndex !== -1) {
        setCurrentQuestionIndex(firstUnansweredIndex);
      }
      
      // Build error message with question numbers
      const questionNumbers = unansweredQuestions.map(q => 
        quiz.questions.findIndex(qq => qq.id === q.id) + 1
      ).join(', ');
      
      setError(`Please answer the following question(s)${unansweredQuestions.length > 1 ? 's' : ''}: ${questionNumbers}`);
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      // Convert answers to the format expected by backend
      const formattedAnswers = {};
      
      // Process all questions to ensure WRITEIN questions with only files are included
      for (const question of quiz.questions) {
        const questionId = question.id;
        const answer = answers[questionId];
        const hasFile = uploadedFiles[questionId];
        
        // Skip if no answer and no file
        if (!answer && !hasFile) {
          continue;
        }
        
        // Get question data to access options
        let questionData;
        if (question.questionData) {
          questionData = JSON.parse(question.questionData);
        } else {
          questionData = { options: question.options || [] };
        }
        
        // Wrap answer in proper format based on question type
        if (question.questionType === 'SELECTMULTIPLE') {
          // Multi-select: convert option texts to indices, then wrap as {"answers": [0, 1]}
          const indices = answer.map(opt => questionData.options.indexOf(opt));
          formattedAnswers[questionId] = JSON.stringify({ answers: indices });
        } else if (question.questionType === 'MULTCHOICE') {
          // Multiple choice: convert option text to index, then wrap as {"answer": 0}
          const index = questionData.options.indexOf(answer);
          formattedAnswers[questionId] = JSON.stringify({ answer: index });
        } else {
          // True/false and write-in: send the value directly (or empty string if only file)
          formattedAnswers[questionId] = JSON.stringify({ answer: answer || "" });
        }
      }

      // Check if there are any file uploads
      const hasFiles = Object.keys(uploadedFiles).length > 0;

      let response;
      if (hasFiles) {
        // Use FormData for file uploads
        const formData = new FormData();
        formData.append("quizAttemptId", quizAttempt.id);
        formData.append("userId", parseInt(userId));
        formData.append("answers", JSON.stringify(formattedAnswers));

        // Add files
        Object.entries(uploadedFiles).forEach(([questionId, file]) => {
          if (file) {
            formData.append(`file_${questionId}`, file);
          }
        });

        // Get CSRF token
        const getCookie = (name) => {
          const value = `; ${document.cookie}`;
          const parts = value.split(`; ${name}=`);
          if (parts.length === 2) return parts.pop().split(';').shift();
          return null;
        };
        const csrfToken = getCookie("XSRF-TOKEN");

        const headers = {};
        if (csrfToken) {
          headers["X-XSRF-TOKEN"] = csrfToken;
        }

        response = await fetch(`${BACKEND_URL}/api/quiz/submit-with-files`, {
          method: "POST",
          body: formData,
          credentials: 'include',
          headers: headers
        });
      } else {
        // Use JSON for regular submissions
        const submissionData = {
          quizAttemptId: quizAttempt.id,
          userId: parseInt(userId),
          answers: formattedAnswers
        };

        response = await apiFetch("/api/quiz/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(submissionData)
        });
      }

      if (response.ok) {
        const raw = await response.text();

        let results;
        try {
          results = JSON.parse(raw);
        } catch (e) {
          return;
        }

        navigate(`/quiz/results/${results.id}`);
      } else {
        const raw = await response.text();
        setError(raw || "Failed to submit quiz");
        return;
      }
    } catch (err) {
      setError("Error submitting quiz. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const renderQuestion = (question) => {
    // Handle both formats: QuizDTO format (question, type, options) and raw Question entity format (questionText, questionType, questionData)
    let questionData;
    let questionType;
    
    if (question.questionData) {
      // Raw Question entity format with JSON string
      questionData = JSON.parse(question.questionData);
      questionType = question.questionType;
    } else {
      // QuizDTO format with direct fields
      questionData = {
        options: question.options || []
      };
      questionType = question.type?.toUpperCase() || question.questionType;
    }

    switch (questionType) {
      case "MULTCHOICE":
        return (
          <div className="question-options">
            {questionData.options.map((option, index) => (
              <div key={index} className="form-check">
                <input
                  className="form-check-input"
                  type="radio"
                  name={`question-${question.id}`}
                  value={option}
                  checked={answers[question.id] === option}
                  onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                />
                <label className="form-check-label">
                  {option}
                </label>
              </div>
            ))}
          </div>
        );

      case "SELECTMULTIPLE":
        return (
          <div className="question-options">
            {questionData.options.map((option, index) => (
              <div key={index} className="form-check">
                <input
                  className="form-check-input"
                  type="checkbox"
                  name={`question-${question.id}`}
                  value={option}
                  checked={answers[question.id]?.includes(option) || false}
                  onChange={(e) => {
                    const currentAnswers = answers[question.id] || [];
                    if (e.target.checked) {
                      handleAnswerChange(question.id, [...currentAnswers, option]);
                    } else {
                      handleAnswerChange(question.id, currentAnswers.filter(a => a !== option));
                    }
                  }}
                />
                <label className="form-check-label">
                  {option}
                </label>
              </div>
            ))}
          </div>
        );

      case "TRUEFALSE":
        return (
          <div className="question-options">
            <div className="form-check">
              <input
                className="form-check-input"
                type="radio"
                name={`question-${question.id}`}
                value="true"
                checked={answers[question.id] === "true"}
                onChange={(e) => handleAnswerChange(question.id, e.target.value)}
              />
              <label className="form-check-label">True</label>
            </div>
            <div className="form-check">
              <input
                className="form-check-input"
                type="radio"
                name={`question-${question.id}`}
                value="false"
                checked={answers[question.id] === "false"}
                onChange={(e) => handleAnswerChange(question.id, e.target.value)}
              />
              <label className="form-check-label">False</label>
            </div>
          </div>
        );

      case "WRITEIN":
        return (
          <div className="question-options">
            <textarea
              className="form-control"
              rows="4"
              placeholder="Write your answer here..."

              value={answers[question.id] || ""}
              onChange={(e) => handleAnswerChange(question.id, e.target.value)}
            />
            <div className="mt-3">
              <label className="form-label">
                <i className="bi bi-paperclip"></i> Or upload a document (PDF, DOC, DOCX, TXT, images)
              </label>
              <input
                type="file"
                className="form-control"
                accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png"
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    handleFileChange(question.id, file);
                  }
                }}
              />
              {uploadedFiles[question.id] && (
                <div className="alert alert-success mt-2">
                  <i className="bi bi-file-earmark-check"></i> File uploaded: {uploadedFiles[question.id].name}
                  <button
                    type="button"
                    className="btn-close float-end"
                    onClick={() => {
                      setUploadedFiles(prev => {
                        const newFiles = { ...prev };
                        delete newFiles[question.id];
                        return newFiles;
                      });
                    }}
                  >✕</button>
                </div>
              )}
            </div>
          </div>
        );

      default:
        return <p>Unsupported question type</p>;
    }
  };

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="container py-5 mt-5 text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading quiz...</p>
        </div>
      </div>
    );
  }

  if (error && loading === false && !quiz) {
    return (
      <div>
        <Navbar />
        <div className="container py-5 mt-5">
          <div className="alert alert-danger">
            <h5>Error</h5>
            <p>{error}</p>
            <button className="btn btn-primary" onClick={() => {
              setError("");
              setLoading(true);
              window.location.reload();
            }}>
              Try Again
            </button>
            <button className="btn btn-secondary ms-2" onClick={() => navigate(-1)}>
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!quiz || !quiz.questions) {
    return (
      <div>
        <Navbar />
        <div className="container py-5 mt-5">
          <div className="alert alert-warning">
            <p>Quiz not found or has no questions.</p>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = quiz.questions[currentQuestionIndex];
  console.log("Rendering question:", currentQuestionIndex, "Data:", currentQuestion);
  console.log("Has imageUrl?", currentQuestion.imageUrl);
  const progress = ((currentQuestionIndex + 1) / quiz.questions.length) * 100;

  return (
    <div>
      <Navbar />
      <div className="container py-5 mt-5">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="card">
              <div className="card-header">
                <div className="d-flex justify-content-between align-items-center">
                  <h5 className="mb-0">{quiz.quizName}</h5>
                  <span className="badge bg-primary">
                    Question {currentQuestionIndex + 1} of {quiz.questions.length}
                  </span>
                </div>
                <div className="progress mt-3" style={{ height: '6px', background: 'var(--secondary-astral)' }}>
                  <div
                    className="progress-bar"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              <div className="card-body">
                <div className="question-container mb-4">
                  <h6 className="question-text">{currentQuestion.questionText || currentQuestion.question}</h6>
                  {currentQuestion.imageUrl && (
                    <div className="mb-3">
                      <img 
                        src={currentQuestion.imageUrl} 
                        alt="Question" 
                        style={{ maxWidth: '100%', maxHeight: '400px', display: 'block', marginTop: '10px' }}
                      />
                    </div>
                  )}
                  {renderQuestion(currentQuestion)}
                </div>

                {error && (
                  <div className="alert alert-danger mb-3">
                    {error}
                  </div>
                )}

                <div className="d-flex justify-content-between">
                  <button
                    className="btn btn-outline-secondary"
                    onClick={handlePrevious}
                    disabled={currentQuestionIndex === 0}
                  >
                    <i className="bi bi-chevron-left"></i> Previous
                  </button>

                  {currentQuestionIndex === quiz.questions.length - 1 ? (
                    <button
                      className="btn btn-success"
                      onClick={handleSubmit}
                      disabled={submitting}
                    >
                      {submitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" />
                          Submitting...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-check-circle"></i> Submit Quiz
                        </>
                      )}
                    </button>
                  ) : (
                    <button
                      className="btn btn-primary"
                      onClick={handleNext}
                    >
                      Next <i className="bi bi-chevron-right"></i>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizTaking;
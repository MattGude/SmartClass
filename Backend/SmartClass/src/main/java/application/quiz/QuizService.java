
    /**
     * Delete a quiz by ID
     * @param quizId the quiz ID
     */
package application.quiz;

import application.courses.Course;
import application.courses.CourseRepository;
import application.quiz.quizdtos.CreateQuizRequest;
import application.quiz.quizdtos.QuestionDTO;
import application.quiz.quizdtos.QuizDTO;
import org.json.JSONArray;
import org.json.JSONObject;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Service layer for quiz operations
 * @author Ryan Lin
 */
@Service
public class QuizService {

    /**
     * Submit a quiz attempt, score it, and save the submission. Only one attempt per user.
     * @param quizId the quiz ID
     * @param userId the user ID
     * @param answers the user's answers (as strings, one per question)
     * @return the score (number of correct answers)
     */
    @Transactional
    public int submitQuiz(Long quizId, Long userId, List<String> answers) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new RuntimeException("Quiz not found"));
        // Check if already submitted
        if (quizSubmissionRepository.existsByQuizIdAndUserId(quizId, userId)) {
            throw new RuntimeException("Quiz already submitted");
        }
        List<Question> questions = quiz.getQuestions();
        int score = 0;
        for (int i = 0; i < questions.size(); i++) {
            Question q = questions.get(i);
            JSONObject data = new JSONObject(q.getQuestionData());
            String userAnswer = answers.size() > i ? answers.get(i) : null;
            boolean correct = false;
            switch (q.getQuestionType()) {
                case MULTCHOICE:
                    int correctIdx = data.getInt("correctAnswer");
                    correct = userAnswer != null && Integer.parseInt(userAnswer) == correctIdx;
                    break;
                case SELECTMULTIPLE:
                    JSONArray correctArr = data.getJSONArray("correctAnswers");
                    JSONArray userArr = new JSONArray(userAnswer);
                    if (userArr.length() == correctArr.length()) {
                        boolean allMatch = true;
                        for (int j = 0; j < correctArr.length(); j++) {
                            if (userArr.getInt(j) != correctArr.getInt(j)) {
                                allMatch = false;
                                break;
                            }
                        }
                        correct = allMatch;
                    }
                    break;
                case TRUEFALSE:
                    String correctTF = data.getString("correctAnswer");
                    correct = userAnswer != null && userAnswer.equalsIgnoreCase(correctTF);
                    break;
                case WRITEIN:
                    String correctWrite = data.optString("correctAnswer", "");
                    correct = userAnswer != null && userAnswer.trim().equalsIgnoreCase(correctWrite.trim());
                    break;
            }
            if (correct) score++;
        }
    // Save submission
    QuizSubmission submission = new QuizSubmission();
    submission.setQuizId(quizId);
    submission.setUserId(userId);
    submission.setAnswers(answers);
    submission.setScore(score);
    quizSubmissionRepository.save(submission);
    return score;
    }

    /**
     * Get a user's quiz submission (if any)
     */
    public QuizSubmission getQuizSubmission(Long quizId, Long userId) {
        return quizSubmissionRepository.findByQuizIdAndUserId(quizId, userId)
                .orElse(null);
    }
    private final QuizRepository quizRepository;
    private final QuestionRepository questionRepository;
    private final CourseRepository courseRepository;
    private final QuizSubmissionRepository quizSubmissionRepository;

    public QuizService(QuizRepository quizRepository, QuestionRepository questionRepository, CourseRepository courseRepository, QuizSubmissionRepository quizSubmissionRepository) {
        this.quizRepository = quizRepository;
        this.questionRepository = questionRepository;
        this.courseRepository = courseRepository;
        this.quizSubmissionRepository = quizSubmissionRepository;
    }

    /**
     * Delete a quiz by ID
     * @param quizId the quiz ID
     */
    @Transactional
    public void deleteQuiz(Long quizId) {
        if (!quizRepository.existsById(quizId)) {
            throw new RuntimeException("Quiz not found");
        }
        quizRepository.deleteById(quizId);
    }

    /**
     * Submit a quiz attempt, score it, and save the submission. Only one attempt per user.
     * @param quizId the quiz ID
     * @param userId the user ID


    /**
     * Create a new quiz with questions
     * @param request the quiz creation request
     * @return the created quiz
     */
    @Transactional
    public Quiz createQuiz(CreateQuizRequest request) {
        // Find the course
        Course course = courseRepository.findById(request.getCourseId())
                .orElseThrow(() -> new RuntimeException("Course not found"));

        // Create the quiz
        Quiz quiz = new Quiz();
        quiz.setQuizName(request.getQuizName());
        quiz.setCourse(course);

        Quiz savedQuiz = quizRepository.save(quiz);

        // Create questions
        int order = 0;
        for (QuestionDTO qDto : request.getQuestions()) {
            Question question = new Question();
            question.setQuiz(savedQuiz);
            // Map frontend type to backend enum
            String type = qDto.getType().toLowerCase();
            QuestionType backendType;
            switch (type) {
                case "mc":
                case "multchoice":
                    backendType = QuestionType.MULTCHOICE;
                    break;
                case "multi":
                case "selectmultiple":
                    backendType = QuestionType.SELECTMULTIPLE;
                    break;
                case "tf":
                case "truefalse":
                    backendType = QuestionType.TRUEFALSE;
                    break;
                case "writein":
                default:
                    backendType = QuestionType.WRITEIN;
            }
            question.setQuestionType(backendType);
            question.setQuestionText(qDto.getQuestion());
            question.setQuestionOrder(order++);

            // Build question data JSON
            JSONObject data = new JSONObject();
            if (backendType == QuestionType.MULTCHOICE || backendType == QuestionType.SELECTMULTIPLE) {
                data.put("options", new JSONArray(qDto.getOptions()));
                if (backendType == QuestionType.MULTCHOICE) {
                    data.put("correctAnswer", qDto.getCorrectAnswer());
                } else {
                    data.put("correctAnswers", new JSONArray(qDto.getCorrectAnswers()));
                }
            } else if (backendType == QuestionType.TRUEFALSE) {
                data.put("correctAnswer", qDto.getCorrectAnswer());
            } else if (backendType == QuestionType.WRITEIN) {
                data.put("correctAnswer", qDto.getCorrectAnswer() != null ? qDto.getCorrectAnswer() : "");
            }

            question.setQuestionData(data.toString());
            questionRepository.save(question);
        }

        return savedQuiz;
    }

    /**
     * Get all quizzes for a course
     * @param courseId the course ID
     * @return list of quiz DTOs
     */
    public List<QuizDTO> getQuizzesForCourse(Long courseId) {
        List<Quiz> quizzes = quizRepository.findByCourseId(courseId);
        return quizzes.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    /**
     * Get a specific quiz with questions
     * @param quizId the quiz ID
     * @return quiz DTO with questions
     */
    public QuizDTO getQuiz(Long quizId) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new RuntimeException("Quiz not found"));
        return convertToDTOWithQuestions(quiz);
    }

    /**
     * Convert Quiz entity to DTO (without questions for list view)
     */
    private QuizDTO convertToDTO(Quiz quiz) {
        QuizDTO dto = new QuizDTO();
        dto.setId(quiz.getId());
        dto.setQuizName(quiz.getQuizName());
        dto.setCourseId(quiz.getCourse().getId());
        dto.setCourseName(quiz.getCourse().getCourseName());
        dto.setCreatedAt(quiz.getCreatedAt());
        if (quiz.getQuestions() != null) {
            dto.setQuestionsCount(quiz.getQuestions().size());
        } else {
            dto.setQuestionsCount(0);
        }
        return dto;
    }

    /**
     * Convert Quiz entity to DTO with questions
     */
    private QuizDTO convertToDTOWithQuestions(Quiz quiz) {
        QuizDTO dto = convertToDTO(quiz);
        List<QuestionDTO> questionDTOs = quiz.getQuestions().stream()
                .map(this::convertQuestionToDTO)
                .collect(Collectors.toList());
        dto.setQuestions(questionDTOs);
        return dto;
    }

    /**
     * Convert Question entity to DTO
     */
    private QuestionDTO convertQuestionToDTO(Question question) {

        QuestionDTO dto = new QuestionDTO();
        // Map backend type to frontend type
        String backendType = question.getQuestionType().name().toLowerCase();
        String frontendType;
        switch (backendType) {
            case "multchoice":
                frontendType = "mc";
                break;
            case "selectmultiple":
                frontendType = "multi";
                break;
            case "truefalse":
                frontendType = "tf";
                break;
            case "writein":
            default:
                frontendType = "writein";
        }
        dto.setType(frontendType);
        dto.setQuestion(question.getQuestionText());


        // Parse question data
        JSONObject data = new JSONObject(question.getQuestionData());
        if ("mc".equals(dto.getType()) || "multi".equals(dto.getType())) {
            // Defensive: always set options to an array (never null)
            String[] options;
            if (data.has("options")) {
                JSONArray optionsArray = data.getJSONArray("options");
                options = new String[optionsArray.length()];
                for (int i = 0; i < optionsArray.length(); i++) {
                    options[i] = optionsArray.getString(i);
                }
            } else {
                options = new String[0];
            }
            dto.setOptions(options);

            if ("mc".equals(dto.getType())) {
                if (data.has("correctAnswer")) {
                    dto.setCorrectAnswer(data.getInt("correctAnswer"));
                }
            } else {
                if (data.has("correctAnswers")) {
                    JSONArray answersArray = data.getJSONArray("correctAnswers");
                    int[] answers = new int[answersArray.length()];
                    for (int i = 0; i < answersArray.length(); i++) {
                        answers[i] = answersArray.getInt(i);
                    }
                    dto.setCorrectAnswers(answers);
                }
            }
        } else if ("tf".equals(dto.getType())) {
            // Always set options for true/false questions
            dto.setOptions(new String[] {"true", "false"});
            if (data.has("correctAnswer")) {
                dto.setCorrectAnswer(data.getString("correctAnswer"));
            }
        }

        return dto;
    }
}
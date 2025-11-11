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

    private final QuizRepository quizRepository;
    private final QuestionRepository questionRepository;
    private final CourseRepository courseRepository;

    public QuizService(QuizRepository quizRepository, QuestionRepository questionRepository, CourseRepository courseRepository) {
        this.quizRepository = quizRepository;
        this.questionRepository = questionRepository;
        this.courseRepository = courseRepository;
    }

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
            question.setQuestionType(QuestionType.valueOf(qDto.getType().toUpperCase()));
            question.setQuestionText(qDto.getQuestion());
            question.setQuestionOrder(order++);

            // Build question data JSON
            JSONObject data = new JSONObject();
            if ("multchoice".equals(qDto.getType()) || "selectmultiple".equals(qDto.getType())) {
                data.put("options", new JSONArray(qDto.getOptions()));
                if ("multchoice".equals(qDto.getType())) {
                    data.put("correctAnswer", qDto.getCorrectAnswer());
                } else {
                    data.put("correctAnswers", new JSONArray(qDto.getCorrectAnswers()));
                }
            } else if ("truefalse".equals(qDto.getType())) {
                data.put("correctAnswer", qDto.getCorrectAnswer());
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
        dto.setType(question.getQuestionType().name().toLowerCase());
        dto.setQuestion(question.getQuestionText());

        // Parse question data
        JSONObject data = new JSONObject(question.getQuestionData());
        if ("multchoice".equals(dto.getType()) || "selectmultiple".equals(dto.getType())) {
            JSONArray optionsArray = data.getJSONArray("options");
            String[] options = new String[optionsArray.length()];
            for (int i = 0; i < optionsArray.length(); i++) {
                options[i] = optionsArray.getString(i);
            }
            dto.setOptions(options);

            if ("multchoice".equals(dto.getType())) {
                dto.setCorrectAnswer(data.getInt("correctAnswer"));
            } else {
                JSONArray answersArray = data.getJSONArray("correctAnswers");
                int[] answers = new int[answersArray.length()];
                for (int i = 0; i < answersArray.length(); i++) {
                    answers[i] = answersArray.getInt(i);
                }
                dto.setCorrectAnswers(answers);
            }
        } else if ("truefalse".equals(dto.getType())) {
            dto.setCorrectAnswer(data.getString("correctAnswer"));
        }

        return dto;
    }
}
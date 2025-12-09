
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
import application.quiz.quizdtos.QuizSubmissionRequest;
import application.quiz.quizdtos.QuizAttemptDTO;
import application.quiz.quizdtos.QuestionResultDTO;
import application.quiz.quizdtos.QuizTakingDTO;
import application.quiz.quizdtos.QuestionTakingDTO;
import application.user.User;
import application.user.usersubroutines.UserRepository;
import jakarta.transaction.Transactional;

import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.json.JSONArray;
import org.json.JSONObject;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.multipart.MultipartFile;
import java.awt.image.BufferedImage;
import javax.imageio.ImageIO;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Service layer for quiz operations
 * 
 * @author Ryan Lin
 */
@Service
public class QuizService {

    private final QuizRepository quizRepository;
    private final QuestionRepository questionRepository;
    private final CourseRepository courseRepository;
    private final QuizAttemptRepository quizAttemptRepository;
    private final StudentAnswerRepository studentAnswerRepository;
    private final UserRepository userRepository;

    public QuizService(QuizRepository quizRepository, QuestionRepository questionRepository,
            CourseRepository courseRepository, QuizAttemptRepository quizAttemptRepository,
            StudentAnswerRepository studentAnswerRepository, UserRepository userRepository) {
        this.quizRepository = quizRepository;
        this.questionRepository = questionRepository;
        this.courseRepository = courseRepository;
        this.quizAttemptRepository = quizAttemptRepository;
        this.studentAnswerRepository = studentAnswerRepository;
        this.userRepository = userRepository;
    }

    /**
     * Create a new quiz with questions
     * 
     * @param request the quiz creation request
     * @return the created quiz
     */
    @Transactional
    public Quiz createQuiz(CreateQuizRequest request) {
        System.out.println("Creating quiz with request: " + request);
        try {
            // Validate input
            if (request.getQuizName() == null || request.getQuizName().trim().isEmpty()) {
                System.out.println("Quiz name is empty");
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Quiz name cannot be empty");
            }
            if (request.getCourseId() == null) {
                System.out.println("Course ID is null");
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Course ID cannot be null");
            }
            if (request.getQuestions() == null || request.getQuestions().isEmpty()) {
                System.out.println("No questions provided");
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Quiz must have at least one question");
            }

            System.out.println("Looking for course with ID: " + request.getCourseId());
            // Find the course
            Course course = courseRepository.findById(request.getCourseId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Course not found"));

            System.out.println("Found course: " + course.getCourseName());
            // Create the quiz
            Quiz quiz = new Quiz();
            quiz.setQuizName(request.getQuizName().trim());
            quiz.setCourse(course);

            System.out.println("Saving quiz...");
            Quiz savedQuiz = quizRepository.save(quiz);
            System.out.println("Quiz saved with ID: " + savedQuiz.getId());

            // Create questions
            int order = 0;
            for (QuestionDTO qDto : request.getQuestions()) {
                // Validate question data
                if (qDto.getQuestion() == null || qDto.getQuestion().trim().isEmpty()) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Question text cannot be empty");
                }
                if (qDto.getType() == null || qDto.getType().trim().isEmpty()) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Question type cannot be empty");
                }

                Question question = new Question();
                question.setQuiz(savedQuiz);
                question.setQuestionType(mapQuestionType(qDto.getType()));
                question.setQuestionText(qDto.getQuestion().trim());
                question.setQuestionOrder(order++);
                // Ensure required DB column has a value
                question.setCorrectPercent(0.0);
                question.setLive(false);
                question.setResponses(0L);

                // Build question data JSON
                JSONObject data = new JSONObject();
                if ("multchoice".equals(qDto.getType()) || "selectmultiple".equals(qDto.getType())) {
                    if (qDto.getOptions() == null || qDto.getOptions().length == 0) {
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                                "Multiple choice questions must have options");
                    }
                    data.put("options", new JSONArray(qDto.getOptions()));
                    if ("multchoice".equals(qDto.getType())) {
                        if (qDto.getCorrectAnswer() == null) {
                            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                                    "Multiple choice questions must have a correct answer");
                        }
                        try {
                            // ensure numeric storage to match evaluation logic
                            int idx = Integer.parseInt(String.valueOf(qDto.getCorrectAnswer()));
                            data.put("correctAnswer", idx);
                        } catch (NumberFormatException nfe) {
                            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                                    "Correct answer index must be a number for multiple choice");
                        }
                    } else {
                        if (qDto.getCorrectAnswers() == null || qDto.getCorrectAnswers().length == 0) {
                            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                                    "Select multiple questions must have correct answers");
                        }
                        data.put("correctAnswers", new JSONArray(qDto.getCorrectAnswers()));
                    }
                } else if ("truefalse".equals(qDto.getType())) {
                    if (qDto.getCorrectAnswer() == null) {
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                                "True/false questions must have a correct answer");
                    }
                    data.put("correctAnswer", qDto.getCorrectAnswer());
                } else if ("writein".equals(qDto.getType())) {
                    // Write-in questions don't need additional data
                } else {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                            "Unknown question type: " + qDto.getType());
                }

                String jsonData = "writein".equals(qDto.getType()) ? "{}" : data.toString();
                question.setQuestionData(jsonData);
                
                // Save option explanations if provided, otherwise clear them
                System.out.println("Checking optionExplanations for createQuiz: " + 
                    (qDto.getOptionExplanations() != null ? java.util.Arrays.toString(qDto.getOptionExplanations()) : "null"));
                if (qDto.getOptionExplanations() != null && qDto.getOptionExplanations().length > 0) {
                    // Check if there are any non-empty explanations
                    boolean hasNonEmptyExplanation = false;
                    for (String exp : qDto.getOptionExplanations()) {
                        if (exp != null && !exp.trim().isEmpty()) {
                            hasNonEmptyExplanation = true;
                            break;
                        }
                    }
                    if (hasNonEmptyExplanation) {
                        JSONArray explanations = new JSONArray(qDto.getOptionExplanations());
                        question.setOptionExplanations(explanations.toString());
                        System.out.println("Saved optionExplanations: " + explanations.toString());
                    } else {
                        question.setOptionExplanations(null);
                        System.out.println("All explanations are empty, cleared optionExplanations");
                    }
                } else {
                    question.setOptionExplanations(null);
                    System.out.println("No optionExplanations provided, cleared field");
                }
                
                // Handle optional image
                if (qDto.getImage() != null && !qDto.getImage().isEmpty()) {
                    System.out.println("Processing image for question: " + qDto.getQuestion());
                    System.out.println("Image data length: " + qDto.getImage().length());
                    System.out.println("Image data starts with: " + qDto.getImage().substring(0, Math.min(50, qDto.getImage().length())));
                    
                    // Extract MIME type from base64 data
                    String mimeType = "image/jpeg";
                    if (qDto.getImage().startsWith("data:")) {
                        int semicolonIndex = qDto.getImage().indexOf(';');
                        if (semicolonIndex > 5) {
                            mimeType = qDto.getImage().substring(5, semicolonIndex);
                        }
                    }
                    
                    byte[] compressedImage = compressQuestionImage(qDto.getImage());
                    if (compressedImage != null) {
                        question.setImageData(compressedImage);
                        question.setImageType(mimeType);
                        System.out.println("Saved question image: " + compressedImage.length + " bytes, type: " + mimeType);
                    } else {
                        System.err.println("Failed to compress image!");
                    }
                } else {
                    question.setImageData(null);
                    question.setImageType(null);
                    System.out.println("No image provided for question");
                }
                
                questionRepository.save(question);
            }

            return savedQuiz;
        } catch (ResponseStatusException e) {
            throw e; // Re-throw ResponseStatusException
        } catch (Exception e) {
            System.err.println("Error creating quiz: " + e.getMessage());
            e.printStackTrace();
            String errorMessage = "Failed to create quiz";
            if (e.getMessage() != null && !e.getMessage().isEmpty()) {
                errorMessage += ": " + e.getMessage();
            } else {
                errorMessage += ": " + e.getClass().getSimpleName();
            }
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, errorMessage, e);
        }
    }

    /**
     * Map frontend question type strings to QuestionType enum
     * 
     * @param type the frontend type string
     * @return the corresponding QuestionType
     */
    private QuestionType mapQuestionType(String type) {
        switch (type.toLowerCase()) {
            case "multchoice":
                return QuestionType.MULTCHOICE;
            case "selectmultiple":
                return QuestionType.SELECTMULTIPLE;
            case "truefalse":
                return QuestionType.TRUEFALSE;
            case "writein":
                return QuestionType.WRITEIN;
            default:
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown question type: " + type);
        }
    }

    /**
     * Update an existing quiz with questions
     * 
     * @param quizId  the quiz ID to update
     * @param request the quiz update request
     * @return the updated quiz
     */
    @Transactional
    public Quiz updateQuiz(Long quizId, CreateQuizRequest request) {
        System.out.println("Updating quiz " + quizId + " with request: " + request);
        System.out.println("Number of questions: " + (request.getQuestions() != null ? request.getQuestions().size() : 0));
        if (request.getQuestions() != null) {
            for (int i = 0; i < request.getQuestions().size(); i++) {
                QuestionDTO qDto = request.getQuestions().get(i);
                System.out.println("Question " + i + " optionExplanations: " + 
                    (qDto.getOptionExplanations() != null ? java.util.Arrays.toString(qDto.getOptionExplanations()) : "null"));
            }
        }
        try {
            // Validate input
            if (request.getQuizName() == null || request.getQuizName().trim().isEmpty()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Quiz name cannot be empty");
            }
            if (request.getCourseId() == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Course ID cannot be null");
            }
            if (request.getQuestions() == null || request.getQuestions().isEmpty()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Quiz must have at least one question");
            }

            // Find the existing quiz
            Quiz quiz = quizRepository.findById(quizId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Quiz not found"));

            // Update quiz name
            quiz.setQuizName(request.getQuizName().trim());

            // Delete student answers for existing questions first
            for (Question question : quiz.getQuestions()) {
                // Find all student answers for this question
                studentAnswerRepository.deleteAll(
                    studentAnswerRepository.findAll().stream()
                        .filter(ans -> ans.getQuestion().getId() == question.getId())
                        .collect(Collectors.toList())
                );
            }

            // Store existing question images before deletion
            java.util.Map<Integer, byte[]> existingImages = new java.util.HashMap<>();
            java.util.Map<Integer, String> existingImageTypes = new java.util.HashMap<>();
            java.util.List<Question> oldQuestions = new java.util.ArrayList<>(quiz.getQuestions());
            System.out.println("Attempting to store images from " + oldQuestions.size() + " old questions");
            for (int i = 0; i < oldQuestions.size(); i++) {
                Question oldQ = oldQuestions.get(i);
                System.out.println("Old question " + i + " (ID: " + oldQ.getId() + "): imageData=" + 
                                 (oldQ.getImageData() != null ? oldQ.getImageData().length + " bytes" : "null"));
                if (oldQ.getImageData() != null && oldQ.getImageData().length > 0) {
                    existingImages.put(i, oldQ.getImageData());
                    existingImageTypes.put(i, oldQ.getImageType());
                    System.out.println("Stored image for old question at index " + i + ": " + oldQ.getImageData().length + " bytes");
                }
            }

            // Delete existing questions
            questionRepository.deleteAll(quiz.getQuestions());
            quiz.getQuestions().clear();

            // Save the quiz with updated name
            Quiz savedQuiz = quizRepository.save(quiz);

            // Create new questions
            int order = 0;
            for (QuestionDTO qDto : request.getQuestions()) {
                int currentIndex = order; // Store current index before incrementing
                
                // Validate question data
                if (qDto.getQuestion() == null || qDto.getQuestion().trim().isEmpty()) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Question text cannot be empty");
                }
                if (qDto.getType() == null || qDto.getType().trim().isEmpty()) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Question type cannot be empty");
                }

                Question question = new Question();
                question.setQuiz(savedQuiz);
                question.setQuestionType(mapQuestionType(qDto.getType()));
                question.setQuestionText(qDto.getQuestion().trim());
                question.setQuestionOrder(order++); // Increment AFTER storing currentIndex
                question.setCorrectPercent(0.0);
                question.setLive(false);
                question.setResponses(0L);

                // Build question data JSON
                JSONObject data = new JSONObject();
                if ("multchoice".equals(qDto.getType()) || "selectmultiple".equals(qDto.getType())) {
                    if (qDto.getOptions() == null || qDto.getOptions().length == 0) {
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                                "Multiple choice questions must have options");
                    }
                    data.put("options", new JSONArray(qDto.getOptions()));
                    if ("multchoice".equals(qDto.getType())) {
                        if (qDto.getCorrectAnswer() == null) {
                            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                                    "Multiple choice questions must have a correct answer");
                        }
                        try {
                            int idx = Integer.parseInt(String.valueOf(qDto.getCorrectAnswer()));
                            data.put("correctAnswer", idx);
                        } catch (NumberFormatException nfe) {
                            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                                    "Correct answer index must be a number for multiple choice");
                        }
                    } else {
                        if (qDto.getCorrectAnswers() == null || qDto.getCorrectAnswers().length == 0) {
                            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                                    "Select multiple questions must have correct answers");
                        }
                        data.put("correctAnswers", new JSONArray(qDto.getCorrectAnswers()));
                    }
                } else if ("truefalse".equals(qDto.getType())) {
                    if (qDto.getCorrectAnswer() == null) {
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                                "True/false questions must have a correct answer");
                    }
                    data.put("correctAnswer", qDto.getCorrectAnswer());
                } else if ("writein".equals(qDto.getType())) {
                    // Write-in questions don't need additional data
                } else {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                            "Unknown question type: " + qDto.getType());
                }

                String jsonData = "writein".equals(qDto.getType()) ? "{}" : data.toString();
                question.setQuestionData(jsonData);
                
                // Save option explanations if provided, otherwise clear them
                System.out.println("Checking optionExplanations for updateQuiz: " + 
                    (qDto.getOptionExplanations() != null ? java.util.Arrays.toString(qDto.getOptionExplanations()) : "null"));
                if (qDto.getOptionExplanations() != null && qDto.getOptionExplanations().length > 0) {
                    // Check if there are any non-empty explanations
                    boolean hasNonEmptyExplanation = false;
                    for (String exp : qDto.getOptionExplanations()) {
                        if (exp != null && !exp.trim().isEmpty()) {
                            hasNonEmptyExplanation = true;
                            break;
                        }
                    }
                    if (hasNonEmptyExplanation) {
                        JSONArray explanations = new JSONArray(qDto.getOptionExplanations());
                        question.setOptionExplanations(explanations.toString());
                        System.out.println("Saved optionExplanations: " + explanations.toString());
                    } else {
                        question.setOptionExplanations(null);
                        System.out.println("All explanations are empty, cleared optionExplanations");
                    }
                } else {
                    question.setOptionExplanations(null);
                    System.out.println("No optionExplanations provided, cleared field");
                }
                
                // Handle optional image
                if (qDto.getImage() != null && !qDto.getImage().isEmpty()) {
                    if ("REMOVE_IMAGE".equals(qDto.getImage())) {
                        // Explicitly remove the image
                        question.setImageData(null);
                        question.setImageType(null);
                        System.out.println("Removed question image at index " + currentIndex);
                    } else if (!qDto.getImage().startsWith("http")) {
                        // New base64 image data - extract MIME type
                        String mimeType = "image/jpeg"; // default
                        if (qDto.getImage().startsWith("data:")) {
                            int semicolonIndex = qDto.getImage().indexOf(';');
                            if (semicolonIndex > 5) {
                                mimeType = qDto.getImage().substring(5, semicolonIndex);
                            }
                        }
                        
                        byte[] compressedImage = compressQuestionImage(qDto.getImage());
                        if (compressedImage != null) {
                            question.setImageData(compressedImage);
                            question.setImageType(mimeType);
                            System.out.println("Set new question image at index " + currentIndex + ", type: " + mimeType);
                        }
                    }
                } else {
                    // null or empty = try to restore existing image from this position
                    if (existingImages.containsKey(currentIndex)) {
                        question.setImageData(existingImages.get(currentIndex));
                        question.setImageType(existingImageTypes.get(currentIndex));
                        System.out.println("Restored existing image at index " + currentIndex + ": " + 
                                         existingImages.get(currentIndex).length + " bytes");
                    } else {
                        System.out.println("No existing image to restore at index " + currentIndex);
                    }
                }
                
                questionRepository.save(question);
            }

            return savedQuiz;
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            System.err.println("Error updating quiz: " + e.getMessage());
            e.printStackTrace();
            String errorMessage = "Failed to update quiz";
            if (e.getMessage() != null && !e.getMessage().isEmpty()) {
                errorMessage += ": " + e.getMessage();
            } else {
                errorMessage += ": " + e.getClass().getSimpleName();
            }
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, errorMessage, e);
        }
    }

    /**
     * Get a specific quiz with questions
     * 
     * @param quizId the quiz ID
     * @return quiz DTO with questions
     */
    public QuizDTO getQuiz(Long quizId) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new RuntimeException("Quiz not found"));
        return convertToDTOWithQuestions(quiz);
    }

    /**
     * Get quiz for taking (with question IDs and raw data)
     * 
     * @param quizId the quiz ID
     * @return quiz taking DTO
     */
    public QuizTakingDTO getQuizForTaking(Long quizId) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new RuntimeException("Quiz not found"));

        QuizTakingDTO dto = new QuizTakingDTO();
        dto.setId(quiz.getId());
        dto.setQuizName(quiz.getQuizName());

        List<QuestionTakingDTO> questionDTOs = quiz.getQuestions().stream()
                .map(q -> {
                    QuestionTakingDTO qDto = new QuestionTakingDTO();
                    qDto.setId(q.getId());
                    qDto.setQuestionType(q.getQuestionType().name());
                    qDto.setQuestionText(q.getQuestionText());
                    qDto.setQuestionData(q.getQuestionData());
                    // Include image URL if image exists
                    if (q.getImageData() != null && q.getImageData().length > 0) {
                        qDto.setImageUrl("/api/quiz/question/" + q.getId() + "/image");
                        System.out.println("QuizTaking: Question " + q.getId() + " has image (" + q.getImageData().length + " bytes), setting URL");
                    } else {
                        System.out.println("QuizTaking: Question " + q.getId() + " has no image");
                    }
                    return qDto;
                })
                .collect(Collectors.toList());
        dto.setQuestions(questionDTOs);

        return dto;
    }

    /**
     * Convert Quiz entity to DTO (without questions for list view)
     */
    private QuizDTO convertToDTO(Quiz quiz) {
        QuizDTO dto = new QuizDTO();
        dto.setId(quiz.getId());
        dto.setQuizName(quiz.getQuizName());
        try {
            if (quiz.getCourse() != null) {
                dto.setCourseId(quiz.getCourse().getId());
                dto.setCourseName(quiz.getCourse().getCourseName());
            } else {
                dto.setCourseId(null);
                dto.setCourseName("Unknown course");
            }
        } catch (Exception ex) {
            dto.setCourseId(null);
            dto.setCourseName("Unknown course");
        }
        dto.setCreatedAt(quiz.getCreatedAt());
        dto.setPublished(Boolean.TRUE.equals(quiz.getPublished()));
        dto.setPublishedAt(quiz.getPublishedAt());
        // Set question count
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
        System.out.println("Converting question ID: " + question.getId() + ", optionExplanations from DB: " + question.getOptionExplanations());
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

            // Parse option explanations if available
            if (question.getOptionExplanations() != null && !question.getOptionExplanations().isEmpty()) {
                try {
                    JSONArray explanationsArray = new JSONArray(question.getOptionExplanations());
                    String[] explanations = new String[explanationsArray.length()];
                    for (int i = 0; i < explanationsArray.length(); i++) {
                        explanations[i] = explanationsArray.getString(i);
                    }
                    dto.setOptionExplanations(explanations);
                } catch (Exception e) {
                    // If parsing fails, just skip explanations
                }
            }

            if ("mc".equals(dto.getType())) {
                dto.setCorrectAnswer(String.valueOf(data.getInt("correctAnswer")));
            } else if ("multi".equals(dto.getType())) {
                JSONArray answersArray = data.getJSONArray("correctAnswers");
                int[] answers = new int[answersArray.length()];
                for (int i = 0; i < answersArray.length(); i++) {
                    answers[i] = answersArray.getInt(i);
                }
                dto.setCorrectAnswers(answers);
            }
        } else if ("tf".equals(dto.getType())) {
            // Always set options for true/false questions
            dto.setOptions(new String[] { "true", "false" });
            if (data.has("correctAnswer")) {
                dto.setCorrectAnswer(data.getString("correctAnswer"));
            }
            
            // Parse option explanations for true/false if available
            if (question.getOptionExplanations() != null && !question.getOptionExplanations().isEmpty()) {
                try {
                    JSONArray explanationsArray = new JSONArray(question.getOptionExplanations());
                    String[] explanations = new String[explanationsArray.length()];
                    for (int i = 0; i < explanationsArray.length(); i++) {
                        explanations[i] = explanationsArray.getString(i);
                    }
                    dto.setOptionExplanations(explanations);
                } catch (Exception e) {
                    // If parsing fails, just skip explanations
                }
            }
        }
        
        // Include image URL if image exists
        if (question.getImageData() != null && question.getImageData().length > 0) {
            dto.setImage("/api/quiz/question/" + question.getId() + "/image");
            System.out.println("Question " + question.getId() + " has image, setting URL: /api/quiz/question/" + question.getId() + "/image");
        } else {
            System.out.println("Question " + question.getId() + " has no image data");
        }

        return dto;
    }

    /**
     * Publish a quiz (make it visible to students)
     * 
     * @param quizId the quiz ID
     * @return the updated quiz
     */
    @Transactional
    public Quiz publishQuiz(Long quizId) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Quiz not found"));

        quiz.setPublished(true);
        quiz.setPublishedAt(LocalDateTime.now());
        return quizRepository.save(quiz);
    }

    /**
     * Unpublish a quiz (hide it from students)
     * 
     * @param quizId the quiz ID
     * @return the updated quiz
     */
    @Transactional
    public Quiz unpublishQuiz(Long quizId) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Quiz not found"));

        quiz.setPublished(false);
        quiz.setPublishedAt(null);
        return quizRepository.save(quiz);
    }

    /**
     * Get all quizzes for a course
     * 
     * @param courseId the course ID
     * @return list of quiz DTOs
     */
    public List<QuizDTO> getQuizzesForCourse(Long courseId) {
        List<Quiz> quizzes = quizRepository.findByCourseIdFetchCourse(courseId);
        return quizzes.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    /**
     * Get all published quizzes for a course
     * 
     * @param courseId the course ID
     * @return list of published quiz DTOs
     */
    public List<QuizDTO> getPublishedQuizzesForCourse(Long courseId) {
        List<Quiz> quizzes = quizRepository.findByCourseIdFetchCourse(courseId).stream()
                .filter(q -> Boolean.TRUE.equals(q.getPublished()))
                .collect(Collectors.toList());
        return quizzes.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    /**
     * Start a quiz attempt for a student
     * 
     * @param quizId    the quiz ID
     * @param studentId the student ID
     * @return the created quiz attempt
     */
    @Transactional
    public QuizAttempt startQuizAttempt(Long quizId, Long studentId) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Quiz not found"));

        if (!Boolean.TRUE.equals(quiz.getPublished())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Quiz is not published");
        }

        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found"));

        // Check if student already has a completed attempt
        List<QuizAttempt> existingAttempts = quizAttemptRepository.findByStudentIdAndQuizId(studentId, quizId);
        boolean hasCompletedAttempt = existingAttempts.stream()
                .anyMatch(attempt -> attempt.getCompletedAt() != null);

        if (hasCompletedAttempt) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Student has already completed this quiz");
        }

        // Create new attempt or return existing incomplete attempt
        QuizAttempt attempt = existingAttempts.stream()
                .filter(a -> a.getCompletedAt() == null)
                .findFirst()
                .orElse(new QuizAttempt());

        if (attempt.getId() == null) {
            attempt.setQuiz(quiz);
            attempt.setStudent(student);
            attempt.setTotalQuestions(quiz.getQuestions().size());
            attempt.setStartedAt(java.time.LocalDateTime.now());
        }

        return quizAttemptRepository.save(attempt);
    }

    /**
     * Submit answers for a quiz attempt with file uploads
     * 
     * @param quizAttemptId the quiz attempt ID
     * @param userId the user ID
     * @param answers the answers map
     * @param files the uploaded files map (questionId -> file)
     * @return the completed quiz attempt with results
     */
    @Transactional
    public QuizAttemptDTO submitQuizAnswersWithFiles(Long quizAttemptId, Long userId, 
            Map<String, String> answers, Map<Long, MultipartFile> files) {
        System.out.println("[QuizService] Starting quiz submission with files for attemptId=" + quizAttemptId);

        QuizAttempt attempt = quizAttemptRepository.findById(quizAttemptId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Quiz attempt not found"));

        if (attempt.getCompletedAt() != null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Quiz attempt is already completed");
        }

        // Process each answer
        int correctCount = 0;
        List<StudentAnswer> answersList = new ArrayList<>();

        System.out.println("[QuizService] Processing " + answers.size() + " answers");

        for (Map.Entry<String, String> entry : answers.entrySet()) {
            Long questionId = Long.parseLong(entry.getKey());
            String studentAnswerJson = entry.getValue();

            System.out.println("[QuizService] Processing questionId=" + questionId + ", answer=" + studentAnswerJson);

            Question question = questionRepository.findById(questionId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Question not found"));

            boolean isCorrect = evaluateAnswer(question, studentAnswerJson);
            System.out.println("[QuizService] Answer evaluated as: " + (isCorrect ? "CORRECT" : "INCORRECT"));

            StudentAnswer answer = new StudentAnswer();
            answer.setQuizAttempt(attempt);
            answer.setQuestion(question);
            answer.setStudentAnswer(studentAnswerJson);
            answer.setIsCorrect(isCorrect);

            // Handle file upload if present
            if (files != null && files.containsKey(questionId)) {
                MultipartFile file = files.get(questionId);
                try {
                    answer.setFileName(file.getOriginalFilename());
                    answer.setFileType(file.getContentType());
                    byte[] fileBytes = file.getBytes();
                    // If image, compress/resize
                    if (file.getContentType() != null && file.getContentType().startsWith("image/")) {
                        ByteArrayInputStream bais = new ByteArrayInputStream(fileBytes);
                        BufferedImage originalImage = ImageIO.read(bais);
                        if (originalImage != null) {
                            int maxWidth = 1024;
                            int maxHeight = 1024;
                            int width = originalImage.getWidth();
                            int height = originalImage.getHeight();
                            if (width > maxWidth || height > maxHeight) {
                                double scale = Math.min((double)maxWidth/width, (double)maxHeight/height);
                                int newWidth = (int)(width * scale);
                                int newHeight = (int)(height * scale);
                                BufferedImage resizedImage = new BufferedImage(newWidth, newHeight, BufferedImage.TYPE_INT_RGB);
                                resizedImage.getGraphics().drawImage(originalImage, 0, 0, newWidth, newHeight, null);
                                ByteArrayOutputStream baos = new ByteArrayOutputStream();
                                ImageIO.write(resizedImage, "jpg", baos);
                                fileBytes = baos.toByteArray();
                                answer.setFileType("image/jpeg");
                            }
                        }
                    }
                    answer.setFileData(fileBytes);
                    System.out.println("[QuizService] File attached to answer: " + file.getOriginalFilename());
                } catch (Exception e) {
                    System.err.println("[QuizService] Error processing file: " + e.getMessage());
                    throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Error processing uploaded file");
                }
            }

            answersList.add(answer);

            if (isCorrect) {
                correctCount++;
            }
        }

        // Save answers
        System.out.println("[QuizService] Saving " + answersList.size() + " answers...");
        try {
            studentAnswerRepository.saveAll(answersList);
            System.out.println("[QuizService] Answers saved successfully");
        } catch (Exception e) {
            System.err.println("[QuizService] Error saving answers: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }

        // Update attempt
        if (attempt.getAnswers() == null) {
            attempt.setAnswers(new ArrayList<>());
        }
        attempt.getAnswers().addAll(answersList);
        attempt.setScore(correctCount);
        attempt.setCompletedAt(LocalDateTime.now());

        System.out.println("[QuizService] Saving quiz attempt...");
        QuizAttempt savedAttempt = quizAttemptRepository.save(attempt);
        System.out.println("[QuizService] Quiz attempt saved, converting to DTO...");

        try {
            QuizAttemptDTO dto = convertAttemptToDTO(savedAttempt);
            System.out.println("[QuizService] Successfully converted to DTO");
            return dto;
        } catch (Exception e) {
            System.err.println("[QuizService] Error converting to DTO: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    /**
     * Submit answers for a quiz attempt
     * 
     * @param request the submission request
     * @return the completed quiz attempt with results
     */
    @Transactional
    public QuizAttemptDTO submitQuizAnswers(QuizSubmissionRequest request) {
        System.out.println("[QuizService] Starting quiz submission for attemptId=" + request.getQuizAttemptId());

        QuizAttempt attempt = quizAttemptRepository.findById(request.getQuizAttemptId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Quiz attempt not found"));

        System.out.println("[QuizService] Found attempt, checking if already completed...");
        if (attempt.getCompletedAt() != null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Quiz attempt is already completed");
        }

        // Process each answer
        int correctCount = 0;
        List<StudentAnswer> answers = new ArrayList<>();

        System.out.println("[QuizService] Processing " + request.getAnswers().size() + " answers");

        for (Map.Entry<Long, String> entry : request.getAnswers().entrySet()) {
            Long questionId = entry.getKey();
            String studentAnswerJson = entry.getValue();

            System.out.println("[QuizService] Processing questionId=" + questionId + ", answer=" + studentAnswerJson);

            Question question = questionRepository.findById(questionId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Question not found"));

            boolean isCorrect = evaluateAnswer(question, studentAnswerJson);
            System.out.println("[QuizService] Answer evaluated as: " + (isCorrect ? "CORRECT" : "INCORRECT"));

            StudentAnswer answer = new StudentAnswer();
            answer.setQuizAttempt(attempt);
            answer.setQuestion(question);
            answer.setStudentAnswer(studentAnswerJson);
            answer.setIsCorrect(isCorrect);

            answers.add(answer);

            if (isCorrect) {
                correctCount++;
            }
        }

        // Save answers
        System.out.println("[QuizService] Saving " + answers.size() + " answers...");
        try {
            studentAnswerRepository.saveAll(answers);
            System.out.println("[QuizService] Answers saved successfully");
        } catch (Exception e) {
            System.err.println("[QuizService] Error saving answers: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }

        // Update attempt - add to existing collection instead of replacing it
        if (attempt.getAnswers() == null) {
            attempt.setAnswers(new ArrayList<>());
        }
        attempt.getAnswers().addAll(answers);
        attempt.setScore(correctCount);
        attempt.setCompletedAt(LocalDateTime.now());

        System.out.println("[QuizService] Saving quiz attempt...");
        QuizAttempt savedAttempt = quizAttemptRepository.save(attempt);
        System.out.println("[QuizService] Quiz attempt saved, converting to DTO...");

        try {
            QuizAttemptDTO dto = convertAttemptToDTO(savedAttempt);
            System.out.println("[QuizService] Successfully converted to DTO");
            return dto;
        } catch (Exception e) {
            System.err.println("[QuizService] Error converting to DTO: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    /**
     * Get quiz results for a completed attempt
     * 
     * @param attemptId the attempt ID
     * @return quiz results
     */
    public QuizAttemptDTO getQuizResults(Long attemptId) {
        System.out.println("[QuizService] Fetching quiz results for attemptId=" + attemptId);
        QuizAttempt attempt = quizAttemptRepository.findByIdWithDetails(attemptId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Quiz attempt not found"));

        System.out.println("[QuizService] Found attempt: startedAt=" + attempt.getStartedAt() 
                + ", completedAt=" + attempt.getCompletedAt() 
                + ", score=" + attempt.getScore());

        if (attempt.getCompletedAt() == null) {
            System.err.println("[QuizService] Quiz attempt is not completed yet!");
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Quiz attempt is not completed");
        }

        return convertAttemptToDTO(attempt);
    }

    /**
     * Get all quiz attempts for a specific quiz (for instructors)
     * 
     * @param quizId the quiz ID
     * @return list of completed quiz attempts
     */
    public List<QuizAttemptDTO> getQuizAttemptsForQuiz(Long quizId) {
        List<QuizAttempt> attempts = quizAttemptRepository.findByQuizId(quizId);
        // Filter to only include completed attempts
        return attempts.stream()
                .filter(attempt -> attempt.getCompletedAt() != null)
                .map(this::convertAttemptToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get quiz attempts for a specific student and quiz
     * 
     * @param studentId the student ID
     * @param quizId    the quiz ID
     * @return list of quiz attempts for this student/quiz combination
     */
    public List<QuizAttemptDTO> getStudentQuizAttempts(Long studentId, Long quizId) {
        List<QuizAttempt> attempts = quizAttemptRepository.findByStudentIdAndQuizIdOrderByStartedAtDesc(studentId,
                quizId);
        return attempts.stream().map(this::convertAttemptToDTO).collect(Collectors.toList());
    }

    /**
     * Evaluate if a student's answer is correct
     * 
     * @param question          the question
     * @param studentAnswerJson the student's answer as JSON string
     * @return true if correct
     */
    private boolean evaluateAnswer(Question question, String studentAnswerJson) {
        try {
            System.out.println("[QuizService] Evaluating answer for question type: " + question.getQuestionType());
            System.out.println("[QuizService] Question data: " + question.getQuestionData());
            System.out.println("[QuizService] Student answer JSON: " + studentAnswerJson);

            JSONObject questionData = new JSONObject(question.getQuestionData());

            switch (question.getQuestionType()) {
                case MULTCHOICE:
                    if (questionData.has("correctAnswer")) {
                        Object correctAnswer = questionData.get("correctAnswer");
                        Object studentAnswer = new JSONObject(studentAnswerJson).get("answer");
                        return correctAnswer.equals(studentAnswer);
                    }
                    break;

                case SELECTMULTIPLE:
                    if (questionData.has("correctAnswers")) {
                        JSONArray correctAnswers = questionData.getJSONArray("correctAnswers");
                        JSONArray studentAnswers = new JSONObject(studentAnswerJson).getJSONArray("answers");

                        if (correctAnswers.length() != studentAnswers.length()) {
                            return false;
                        }

                        // Convert to sets for comparison
                        Set<Object> correctSet = new HashSet<>();
                        Set<Object> studentSet = new HashSet<>();

                        for (int i = 0; i < correctAnswers.length(); i++) {
                            correctSet.add(correctAnswers.get(i));
                        }

                        for (int i = 0; i < studentAnswers.length(); i++) {
                            studentSet.add(studentAnswers.get(i));
                        }

                        return correctSet.equals(studentSet);
                    }
                    break;

                case TRUEFALSE:
                    if (questionData.has("correctAnswer")) {
                        String correctAnswer = questionData.getString("correctAnswer");
                        String studentAnswer = new JSONObject(studentAnswerJson).getString("answer");
                        return correctAnswer.equals(studentAnswer);
                    }
                    break;

                case WRITEIN:
                    // For write-in questions, we can't automatically grade them
                    // They would need manual grading by instructors
                    return false; // For now, mark as incorrect until manual grading is implemented
            }
        } catch (Exception e) {
            // If there's an error parsing, consider it incorrect
            System.err.println("[QuizService] Error evaluating answer: " + e.getMessage());
            e.printStackTrace();
            return false;
        }

        return false;
    }

    /**
     * Convert QuizAttempt to DTO with results
     * 
     * @param attempt the quiz attempt
     * @return DTO
     */
    private QuizAttemptDTO convertAttemptToDTO(QuizAttempt attempt) {
        QuizAttemptDTO dto = new QuizAttemptDTO();
        dto.setId(attempt.getId());
        dto.setQuizId(attempt.getQuiz().getId());
        dto.setQuizName(attempt.getQuiz().getQuizName());
        dto.setStudentId(attempt.getStudent().getId());
        dto.setStudentName(attempt.getStudent().getRealName() != null ? attempt.getStudent().getRealName()
                : attempt.getStudent().getUsername());
        dto.setStartedAt(attempt.getStartedAt());
        dto.setCompletedAt(attempt.getCompletedAt());
        dto.setScore(attempt.getScore());
        dto.setTotalQuestions(attempt.getTotalQuestions());

        // Convert answers to question results
        System.out.println("[QuizService] Converting attempt to DTO - answers: " + 
            (attempt.getAnswers() != null ? attempt.getAnswers().size() : "null"));
        if (attempt.getAnswers() != null) {
            List<QuestionResultDTO> questionResults = attempt.getAnswers().stream()
                    .map(this::convertAnswerToQuestionResult)
                    .collect(Collectors.toList());
            dto.setQuestionResults(questionResults);
            System.out.println("[QuizService] Set " + questionResults.size() + " question results in DTO");
        } else {
            System.err.println("[QuizService] WARNING: attempt.getAnswers() is null!");
        }

        return dto;
    }

    /**
     * Convert StudentAnswer to QuestionResultDTO
     * 
     * @param answer the student answer
     * @return question result DTO
     */
    private QuestionResultDTO convertAnswerToQuestionResult(StudentAnswer answer) {
        QuestionResultDTO dto = new QuestionResultDTO();
        dto.setQuestionId(answer.getQuestion().getId());
        dto.setQuestionText(answer.getQuestion().getQuestionText());
        dto.setQuestionType(answer.getQuestion().getQuestionType().toString().toLowerCase());
        dto.setStudentAnswer(answer.getStudentAnswer());
        dto.setCorrect(answer.getIsCorrect());

        // Extract correct answer from question data
        try {
            JSONObject questionData = new JSONObject(answer.getQuestion().getQuestionData());

            switch (answer.getQuestion().getQuestionType()) {
                case MULTCHOICE:
                case TRUEFALSE:
                    if (questionData.has("correctAnswer")) {
                        dto.setCorrectAnswer(questionData.get("correctAnswer").toString());
                    }
                    break;

                case SELECTMULTIPLE:
                    if (questionData.has("correctAnswers")) {
                        JSONArray correctAnswers = questionData.getJSONArray("correctAnswers");
                        // Send as JSON array string so frontend can parse and map to option text
                        dto.setCorrectAnswer(correctAnswers.toString());
                    }
                    break;

                case WRITEIN:
                    dto.setCorrectAnswer("Manual grading required");
                    break;
            }

            // Set options for multiple choice questions
            if ((answer.getQuestion().getQuestionType() == QuestionType.MULTCHOICE ||
                    answer.getQuestion().getQuestionType() == QuestionType.SELECTMULTIPLE) &&
                    questionData.has("options")) {
                JSONArray optionsArray = questionData.getJSONArray("options");
                String[] options = new String[optionsArray.length()];
                for (int i = 0; i < optionsArray.length(); i++) {
                    options[i] = optionsArray.getString(i);
                }
                dto.setOptions(options);
            }
            
            // Set options for true/false questions
            if (answer.getQuestion().getQuestionType() == QuestionType.TRUEFALSE) {
                String[] options = new String[] {"True", "False"};
                dto.setOptions(options);
            }

            // Set option explanations if available
            System.out.println("Question ID: " + answer.getQuestion().getId() + 
                              " - optionExplanations from DB: " + answer.getQuestion().getOptionExplanations());
            if (answer.getQuestion().getOptionExplanations() != null && 
                !answer.getQuestion().getOptionExplanations().isEmpty()) {
                System.out.println("Found optionExplanations: " + answer.getQuestion().getOptionExplanations());
                try {
                    JSONArray explanationsArray = new JSONArray(answer.getQuestion().getOptionExplanations());
                    String[] explanations = new String[explanationsArray.length()];
                    for (int i = 0; i < explanationsArray.length(); i++) {
                        explanations[i] = explanationsArray.getString(i);
                    }
                    dto.setOptionExplanations(explanations);
                    System.out.println("Set " + explanations.length + " explanations in DTO");
                } catch (Exception e) {
                    System.err.println("Error parsing optionExplanations: " + e.getMessage());
                    e.printStackTrace();
                    // If parsing fails, just skip explanations
                }
            } else {
                System.out.println("No optionExplanations found for question ID: " + answer.getQuestion().getId());
            }

        } catch (Exception e) {
            dto.setCorrectAnswer("Error loading correct answer");
        }

        // Add file information if present
        dto.setAnswerId(answer.getId());
        if (answer.getFileName() != null && answer.getFileData() != null) {
            dto.setHasFile(true);
            dto.setFileName(answer.getFileName());
        } else {
            dto.setHasFile(false);
        }
        
        // Add image URL if image exists
        if (answer.getQuestion().getImageData() != null && answer.getQuestion().getImageData().length > 0) {
            dto.setImageUrl("/api/quiz/question/" + answer.getQuestion().getId() + "/image");
        }

        return dto;
    }

    /**
     * Manually grade a question for a student's quiz attempt
     * 
     * @param attemptId      the quiz attempt ID
     * @param questionId     the question ID
     * @param pointsAwarded  the points to award (0 or 1)
     * @return updated quiz attempt DTO
     */
    @Transactional
    public QuizAttemptDTO manuallyGradeQuestion(Long attemptId, Long questionId, Integer pointsAwarded) {
        System.out.println("[QuizService] Manual grading: attemptId=" + attemptId 
                + ", questionId=" + questionId + ", points=" + pointsAwarded);

        // Find the quiz attempt
        QuizAttempt attempt = quizAttemptRepository.findByIdWithDetails(attemptId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Quiz attempt not found"));

        // Find the student answer for this question
        StudentAnswer studentAnswer = attempt.getAnswers().stream()
                .filter(ans -> ans.getQuestion().getId() == questionId)
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, 
                        "Answer not found for question " + questionId));

        // Update the isCorrect field based on points awarded
        boolean wasCorrect = studentAnswer.getIsCorrect();
        boolean isCorrectNow = pointsAwarded == 1;
        studentAnswer.setIsCorrect(isCorrectNow);
        studentAnswerRepository.save(studentAnswer);

        // Recalculate the total score for this attempt
        int newScore = 0;
        for (StudentAnswer ans : attempt.getAnswers()) {
            if (ans.getIsCorrect() != null && ans.getIsCorrect()) {
                newScore++;
            }
        }
        
        attempt.setScore(newScore);
        quizAttemptRepository.save(attempt);

        System.out.println("[QuizService] Updated score from " + (wasCorrect ? "correct" : "incorrect") 
                + " to " + (isCorrectNow ? "correct" : "incorrect") 
                + ", new total score: " + newScore + "/" + attempt.getTotalQuestions());

        return convertAttemptToDTO(attempt);
    }

    /**
     * Delete a quiz and all associated data
     * 
     * @param quizId the quiz ID to delete
     */
    @Transactional
    public void deleteQuiz(Long quizId) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Quiz not found"));

        // Delete all quiz attempts and their answers (cascade should handle this, but being explicit)
        List<QuizAttempt> attempts = quizAttemptRepository.findByQuizId(quizId);
        for (QuizAttempt attempt : attempts) {
            studentAnswerRepository.deleteAll(attempt.getAnswers());
        }
        quizAttemptRepository.deleteAll(attempts);

        // Delete all questions
        questionRepository.deleteAll(quiz.getQuestions());

        // Delete the quiz itself
        quizRepository.delete(quiz);

        System.out.println("[QuizService] Deleted quiz " + quizId + " and all associated data");
    }

    /**
     * Get a student answer by ID
     * 
     * @param answerId the answer ID
     * @return the student answer
     */
    public StudentAnswer getStudentAnswer(Long answerId) {
        return studentAnswerRepository.findById(answerId).orElse(null);
    }

    /**
     * Generate Excel report of quiz participation sorted by ISU Net ID
     * 
     * @param quizId the quiz ID
     * @return byte array of the Excel file
     * @throws IOException if Excel generation fails
     */
    public byte[] generateQuizParticipationReport(Long quizId) throws IOException {
        // Get all attempts for this quiz
        List<QuizAttempt> attempts = quizAttemptRepository.findByQuizId(quizId);

        // Filter completed attempts and sort by username (ISU Net ID) alphabetically
        List<QuizAttempt> completedAttempts = attempts.stream()
                .filter(attempt -> attempt.getCompletedAt() != null)
                .sorted(Comparator.comparing(attempt -> attempt.getStudent().getUsername().toLowerCase()))
                .collect(Collectors.toList());

        // Create Excel workbook
        Workbook workbook = new XSSFWorkbook();
        Sheet sheet = workbook.createSheet("Quiz Participation");

        // Create header style
        CellStyle headerStyle = workbook.createCellStyle();
        Font headerFont = workbook.createFont();
        headerFont.setBold(true);
        headerStyle.setFont(headerFont);
        headerStyle.setFillForegroundColor(IndexedColors.GREY_25_PERCENT.getIndex());
        headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);

        // Create header row
        Row headerRow = sheet.createRow(0);
        String[] headers = {"ISU Net ID", "Full Name", "Email"};
        for (int i = 0; i < headers.length; i++) {
            Cell cell = headerRow.createCell(i);
            cell.setCellValue(headers[i]);
            cell.setCellStyle(headerStyle);
        }

        // Fill data rows
        int rowNum = 1;
        for (QuizAttempt attempt : completedAttempts) {
            Row row = sheet.createRow(rowNum++);
            User student = attempt.getStudent();
            
            row.createCell(0).setCellValue(student.getUsername());
            row.createCell(1).setCellValue(student.getRealName() != null ? student.getRealName() : "N/A");
            row.createCell(2).setCellValue(student.getEmail());
        }

        // Auto-size columns
        for (int i = 0; i < headers.length; i++) {
            sheet.autoSizeColumn(i);
        }

        // Write to byte array
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        workbook.write(outputStream);
        workbook.close();

        return outputStream.toByteArray();
    }

    /**
     * Universal image compression utility for quiz questions
     * Compresses and resizes images to maximum 1024x1024 while maintaining aspect ratio
     * Handles all image formats including WebP by storing original bytes if ImageIO can't process
     * 
     * @param imageBase64 base64 encoded image string
     * @return compressed image bytes or null if compression fails
     */
    private byte[] compressQuestionImage(String imageBase64) {
        if (imageBase64 == null || imageBase64.isEmpty()) {
            return null;
        }

        try {
            // Remove data URL prefix if present (e.g., "data:image/png;base64,")
            String base64Data = imageBase64;
            if (imageBase64.contains(",")) {
                base64Data = imageBase64.split(",")[1];
            }

            // Decode base64 to bytes
            byte[] imageBytes = java.util.Base64.getDecoder().decode(base64Data);
            
            // Try to process with ImageIO
            ByteArrayInputStream bais = new ByteArrayInputStream(imageBytes);
            BufferedImage originalImage = null;
            try {
                originalImage = ImageIO.read(bais);
            } catch (Exception e) {
                System.out.println("ImageIO couldn't process image format: " + e.getMessage());
            }
            
            if (originalImage == null) {
                // ImageIO can't handle this format (like WebP), store as-is if size is reasonable
                if (imageBytes.length <= 5 * 1024 * 1024) {
                    System.out.println("Storing image as-is (unsupported format): " + imageBytes.length + " bytes");
                    return imageBytes;
                } else {
                    System.err.println("Image too large and format unsupported: " + imageBytes.length + " bytes");
                    return null;
                }
            }

            // Compress/resize if needed
            int maxWidth = 1024;
            int maxHeight = 1024;
            int width = originalImage.getWidth();
            int height = originalImage.getHeight();
            
            byte[] finalBytes;
            if (width > maxWidth || height > maxHeight) {
                // Calculate new dimensions maintaining aspect ratio
                double scale = Math.min((double)maxWidth/width, (double)maxHeight/height);
                int newWidth = (int)(width * scale);
                int newHeight = (int)(height * scale);
                
                // Resize image
                BufferedImage resizedImage = new BufferedImage(newWidth, newHeight, BufferedImage.TYPE_INT_RGB);
                resizedImage.getGraphics().drawImage(originalImage, 0, 0, newWidth, newHeight, null);
                
                // Convert to JPEG bytes
                ByteArrayOutputStream baos = new ByteArrayOutputStream();
                ImageIO.write(resizedImage, "jpg", baos);
                finalBytes = baos.toByteArray();
            } else {
                // Image is small enough, just convert to JPEG for consistency
                ByteArrayOutputStream baos = new ByteArrayOutputStream();
                ImageIO.write(originalImage, "jpg", baos);
                finalBytes = baos.toByteArray();
            }
            
            System.out.println("Image compressed: original=" + imageBytes.length + " bytes, compressed=" + finalBytes.length + " bytes");
            return finalBytes;
            
        } catch (Exception e) {
            System.err.println("Error compressing question image: " + e.getMessage());
            e.printStackTrace();
            // Try to return original bytes if they're a reasonable size
            try {
                String base64Data = imageBase64;
                if (imageBase64.contains(",")) {
                    base64Data = imageBase64.split(",")[1];
                }
                byte[] imageBytes = java.util.Base64.getDecoder().decode(base64Data);
                if (imageBytes.length <= 5 * 1024 * 1024) {
                    System.out.println("Returning original image bytes as fallback: " + imageBytes.length + " bytes");
                    return imageBytes;
                }
            } catch (Exception ex) {
                System.err.println("Could not decode image at all: " + ex.getMessage());
            }
            return null;
        }
    }

    /**
     * Get image data for a specific question
     * 
     * @param questionId the question ID
     * @return image bytes or null if not found
     */
    public byte[] getQuestionImage(Long questionId) {
        Question question = questionRepository.findById(questionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Question not found"));
        byte[] imageData = question.getImageData();
        System.out.println("Retrieving image for question " + questionId + ": " + 
                          (imageData != null ? imageData.length + " bytes" : "null"));
        return imageData;
    }

    public String getQuestionImageType(Long questionId) {
        Question question = questionRepository.findById(questionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Question not found"));
        return question.getImageType();
    }
}
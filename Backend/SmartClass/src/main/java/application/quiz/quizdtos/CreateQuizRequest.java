package application.quiz.quizdtos;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.List;

/**
 * DTO for creating a new quiz
 * 
 * @author Ryan Lin
 */
public class CreateQuizRequest {

    @NotBlank(message = "Quiz name is required")
    private String quizName;

    @NotNull(message = "Course ID is required")
    private Long courseId;

    @NotNull(message = "Questions are required")
    @Valid
    private List<QuestionDTO> questions;

    // Getters and setters
    public String getQuizName() {
        return quizName;
    }

    public void setQuizName(String quizName) {
        this.quizName = quizName;
    }

    public Long getCourseId() {
        return courseId;
    }

    public void setCourseId(Long courseId) {
        this.courseId = courseId;
    }

    public List<QuestionDTO> getQuestions() {
        return questions;
    }

    public void setQuestions(List<QuestionDTO> questions) {
        this.questions = questions;
    }
}
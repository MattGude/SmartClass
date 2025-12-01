package application.quiz.quizdtos;

import java.util.List;

/**
 * DTO for quiz taking (includes question IDs and serialized data)
 * 
 * @author Ryan Lin
 */
public class QuizTakingDTO {
    private Long id;
    private String quizName;
    private List<QuestionTakingDTO> questions;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getQuizName() {
        return quizName;
    }

    public void setQuizName(String quizName) {
        this.quizName = quizName;
    }

    public List<QuestionTakingDTO> getQuestions() {
        return questions;
    }

    public void setQuestions(List<QuestionTakingDTO> questions) {
        this.questions = questions;
    }
}

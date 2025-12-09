package application.quiz.quizdtos;

import jakarta.validation.constraints.NotBlank;

/**
 * DTO for question data
 * 
 * @author Ryan Lin
 */
public class QuestionDTO {

    @NotBlank(message = "Question type is required")
    private String type;

    @NotBlank(message = "Question text is required")
    private String question;

    // For multiple choice and multi answer questions
    private String[] options;
    
    // Explanations for each option
    private String[] optionExplanations;

    // For single answer (multiple choice, true/false)
    private String correctAnswer;

    // For multiple answers
    private int[] correctAnswers;

    // Optional image (base64 encoded string)
    private String image;

    // Getters and setters
    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getQuestion() {
        return question;
    }

    public void setQuestion(String question) {
        this.question = question;
    }

    public String[] getOptions() {
        return options;
    }

    public void setOptions(String[] options) {
        this.options = options;
    }

    public String[] getOptionExplanations() {
        return optionExplanations;
    }

    public void setOptionExplanations(String[] optionExplanations) {
        this.optionExplanations = optionExplanations;
    }

    public Object getCorrectAnswer() {
        return correctAnswer;
    }

    public void setCorrectAnswer(String correctAnswer) {
        this.correctAnswer = correctAnswer;
    }

    public int[] getCorrectAnswers() {
        return correctAnswers;
    }

    public void setCorrectAnswers(int[] correctAnswers) {
        this.correctAnswers = correctAnswers;
    }

    public String getImage() {
        return image;
    }

    public void setImage(String image) {
        this.image = image;
    }
}
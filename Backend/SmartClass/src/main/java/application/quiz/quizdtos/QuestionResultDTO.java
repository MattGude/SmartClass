package application.quiz.quizdtos;

/**
 * DTO for individual question results in quiz attempts
 * 
 * @author Ryan Lin
 */
public class QuestionResultDTO {

    private Long questionId;
    private String questionText;
    private String questionType;
    private String studentAnswer;
    private String correctAnswer;
    private String[] options; // For multiple choice questions
    private String[] optionExplanations; // Explanations for each option
    private boolean isCorrect;

    // Getters and setters
    public Long getQuestionId() {
        return questionId;
    }

    public void setQuestionId(Long questionId) {
        this.questionId = questionId;
    }

    public String getQuestionText() {
        return questionText;
    }

    public void setQuestionText(String questionText) {
        this.questionText = questionText;
    }

    public String getQuestionType() {
        return questionType;
    }

    public void setQuestionType(String questionType) {
        this.questionType = questionType;
    }

    public String getStudentAnswer() {
        return studentAnswer;
    }

    public void setStudentAnswer(String studentAnswer) {
        this.studentAnswer = studentAnswer;
    }

    public String getCorrectAnswer() {
        return correctAnswer;
    }

    public void setCorrectAnswer(String correctAnswer) {
        this.correctAnswer = correctAnswer;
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

    public boolean isCorrect() {
        return isCorrect;
    }

    public void setCorrect(boolean correct) {
        isCorrect = correct;
    }
}
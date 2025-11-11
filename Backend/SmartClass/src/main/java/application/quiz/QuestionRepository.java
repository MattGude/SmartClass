package application.quiz;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repository for Question entities
 * @author Ryan Lin
 */
@Repository
public interface QuestionRepository extends JpaRepository<Question, Long> {

    /**
     * Find all questions for a specific quiz
     * @param quizId the quiz ID
     * @return list of questions ordered by questionOrder
     */
    List<Question> findByQuizIdOrderByQuestionOrder(Long quizId);
}
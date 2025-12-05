package application.quiz;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repository for StudentAnswer entities
 * 
 * @author Ryan Lin
 */
@Repository
public interface StudentAnswerRepository extends JpaRepository<StudentAnswer, Long> {

    /**
     * Find all answers for a specific quiz attempt
     * 
     * @param quizAttempt the quiz attempt
     * @return list of student answers
     */
    List<StudentAnswer> findByQuizAttempt(QuizAttempt quizAttempt);

    /**
     * Find all answers for a specific quiz attempt ID
     * 
     * @param quizAttemptId the quiz attempt ID
     * @return list of student answers
     */
    List<StudentAnswer> findByQuizAttemptId(Long quizAttemptId);

    /**
     * Delete all answers for a specific quiz attempt
     * 
     * @param quizAttemptId the quiz attempt ID
     */
    void deleteByQuizAttemptId(Long quizAttemptId);
}
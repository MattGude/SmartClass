package application.quiz;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository for QuizAttempt entities
 * 
 * @author Ryan Lin
 */
@Repository
public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, Long> {

    /**
     * Find all attempts for a specific quiz
     * 
     * @param quiz the quiz
     * @return list of quiz attempts
     */
    List<QuizAttempt> findByQuiz(Quiz quiz);

    /**
     * Find all attempts for a specific quiz ID
     * 
     * @param quizId the quiz ID
     * @return list of quiz attempts
     */
    List<QuizAttempt> findByQuizId(Long quizId);

    /**
     * Find attempts by a specific student for a specific quiz
     * 
     * @param studentId the student ID
     * @param quizId    the quiz ID
     * @return list of quiz attempts
     */
    List<QuizAttempt> findByStudentIdAndQuizId(Long studentId, Long quizId);

    /**
     * Find attempts by a specific student for a specific quiz, ordered by started time descending
     * 
     * @param studentId the student ID
     * @param quizId    the quiz ID
     * @return list of quiz attempts ordered by most recent first
     */
    List<QuizAttempt> findByStudentIdAndQuizIdOrderByStartedAtDesc(Long studentId, Long quizId);

    /**
     * Find a quiz attempt by ID with quiz, student, and answers eagerly loaded
     * 
     * @param attemptId the attempt ID
     * @return optional quiz attempt with associations loaded
     */
    @Query("SELECT qa FROM QuizAttempt qa " +
           "LEFT JOIN FETCH qa.quiz " +
           "LEFT JOIN FETCH qa.student " +
           "LEFT JOIN FETCH qa.answers a " +
           "LEFT JOIN FETCH a.question " +
           "WHERE qa.id = :attemptId")
    Optional<QuizAttempt> findByIdWithDetails(@Param("attemptId") Long attemptId);

    /**
     * Delete all quiz attempts for a specific quiz
     * 
     * @param quizId the quiz ID
     */
    void deleteByQuizId(Long quizId);
}
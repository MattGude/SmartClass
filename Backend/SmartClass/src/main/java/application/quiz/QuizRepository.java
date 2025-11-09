package application.quiz;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repository for Quiz entities
 * @author Ryan Lin
 */
@Repository
public interface QuizRepository extends JpaRepository<Quiz, Long> {

    /**
     * Find all quizzes for a specific course
     * @param courseId the course ID
     * @return list of quizzes for the course
     */
    List<Quiz> findByCourseId(Long courseId);

    /**
     * Find quizzes by course ID and quiz name
     * @param courseId the course ID
     * @param quizName the quiz name
     * @return list of matching quizzes
     */
    List<Quiz> findByCourseIdAndQuizName(Long courseId, String quizName);
}
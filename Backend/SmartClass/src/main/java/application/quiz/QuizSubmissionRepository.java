package application.quiz;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.List;

public interface QuizSubmissionRepository extends JpaRepository<QuizSubmission, Long> {
    Optional<QuizSubmission> findByQuizIdAndUserId(Long quizId, Long userId);
    List<QuizSubmission> findByQuizId(Long quizId);
    boolean existsByQuizIdAndUserId(Long quizId, Long userId);
}

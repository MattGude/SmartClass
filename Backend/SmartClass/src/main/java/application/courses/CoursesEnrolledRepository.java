package application.courses;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CoursesEnrolledRepository extends JpaRepository<CoursesEnrolled, Long> {
    List<CoursesEnrolled> findByUserId(Long userId);
    List<CoursesEnrolled> findByCourseObjectId(Long courseId);
    Optional<CoursesEnrolled> findByUserIdAndCourseObjectId(Long userId, Long courseId);
}

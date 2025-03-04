package courses;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CoursesEnrolledRepository extends JpaRepository<CoursesEnrolled, Long> {
    List<CoursesEnrolled> findByUserId(Long userId);
    List<CoursesEnrolled> findByCourseObjectId(Long courseId);
}

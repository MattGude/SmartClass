package application.courses;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * Repository for managing courses
 * Sees no current real use
 */
@Repository
public interface CourseRepository extends JpaRepository<Course, Long> {
}

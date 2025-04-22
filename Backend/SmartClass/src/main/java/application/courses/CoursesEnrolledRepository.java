package application.courses;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Courses enrolled repository for managing course enrollment relationships between users and courses.
 * Handles queries related to users' roles in specific courses
 * @author Michael Geltz
 */
@Repository
public interface CoursesEnrolledRepository extends JpaRepository<CoursesEnrolled, Long> {
    /**
     * Retrieves all enrollments for a specific user
     * @param userId the ID of the user
     * @return list of CoursesEnrolled entries
     */
    List<CoursesEnrolled> findByUserId(Long userId);

    /**
     * Retrieves all users enrolled in a specific course
     * @param courseId the ID of the course
     * @return list of CoursesEnrolled entries
     */
    List<CoursesEnrolled> findByCourseObjectId(Long courseId);

    /**
     * Retrieves a specific enrollment between a user and a course, if it exists
     * @param userId the user ID
     * @param courseId the course ID
     * @return the enrollment record, if found
     */
    Optional<CoursesEnrolled> findByUserIdAndCourseObjectId(Long userId, Long courseId);

    /**
     * Gets a specific enrollment between a user and a course, if it exists
     * @param userId the user ID
     * @param courseId the course ID
     * @return the enrollment, if found
     */
    CoursesEnrolled getByUserIdAndCourseObjectId(Long userId, Long courseId);

    /**
     * Checks if a specific enrollment between a user and course exists
     * @param userId the user ID
     * @param courseId the courseId
     * @return boolean value of if course exists
     */
    boolean existsByUserIdAndCourseObjectId(Long userId, Long courseId);
}

package courses;


import org.springframework.stereotype.Service;
import user.Role;
import user.User;
import user.usersubroutines.UserRepository;

@Service
public class CourseService {
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final CoursesEnrolledRepository coursesEnrolledRepository;

    public CourseService(UserRepository userRepository, CourseRepository courseRepository, CoursesEnrolledRepository coursesEnrolledRepository) {
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
        this.coursesEnrolledRepository = coursesEnrolledRepository;
    }


    public void assignUserToClass(Long userId, Long courseId, Role role) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        if (courseId == null) {
            return;
        }
        Course courseObject = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        CoursesEnrolled coursesEnrolled = new CoursesEnrolled();
        coursesEnrolled.setUser(user);
        coursesEnrolled.setCourseObject(courseObject);
        coursesEnrolled.setRole(role);
        coursesEnrolledRepository.save(coursesEnrolled);
    }
}

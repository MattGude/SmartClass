package application.courses;


import application.courses.coursedtos.CourseDataTransfer;
import org.springframework.stereotype.Service;
import application.user.Role;
import application.user.User;
import application.user.usersubroutines.UserRepository;

import java.util.Optional;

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


    public void assignUserToCourse(Long userId, Long courseId, Role role, String courseCode) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Course courseObject = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        if (!courseCode.equals(courseObject.getCourseCode())) {
            throw new RuntimeException("Course code mismatch!");
        }
        CoursesEnrolled coursesEnrolled = new CoursesEnrolled();
        coursesEnrolled.setUser(user);
        coursesEnrolled.setCourseObject(courseObject);
        coursesEnrolled.setRole(role);
        coursesEnrolledRepository.save(coursesEnrolled);
    }

    public void newCourseRole(Long profId, Long stuId, Long courseId, Role roleToAssign) {
        User prof = userRepository.findById(profId)
                .orElseThrow(() -> new RuntimeException("Professor not found"));
        User student = userRepository.findById(stuId)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        Optional<CoursesEnrolled> profRole = coursesEnrolledRepository.findByUserIdAndCourseObjectId(profId, courseId);
        if (profRole.isEmpty() || profRole.get().getRole() != Role.PROFESSOR) {
            throw new RuntimeException("Unauthorized action, only a professor can assign roles");
        }

        CoursesEnrolled enrolled = coursesEnrolledRepository
                .findByUserIdAndCourseObjectId(stuId, courseId)
                .orElseThrow(() -> new RuntimeException("Student not in course"));
        if (enrolled.getRole() == roleToAssign) {
            throw new RuntimeException("Student already has this role");
        }
        enrolled.setRole(roleToAssign);
        coursesEnrolledRepository.save(enrolled);
    }

    public Course createCourse(CourseDataTransfer cdt) {
        User user = userRepository.findById(cdt.getCreatorId())
                .orElseThrow(() -> new RuntimeException("No user found"));

        if (user.getBaseRole() != Role.PROFESSOR) {
            throw new RuntimeException("Only certified professors can create courses");
        }

        Course course = new Course();
        course.setCourseName(cdt.getCourseName());
        course.setCourseCode(cdt.getCourseCode());
        Course newSavedCourse = courseRepository.save(course);

        CoursesEnrolled enrolled = new CoursesEnrolled();
        enrolled.setUser(user);
        enrolled.setCourseObject(newSavedCourse);
        enrolled.setRole(Role.PROFESSOR);
        coursesEnrolledRepository.save(enrolled);
        return newSavedCourse;
    }
}

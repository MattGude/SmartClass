package application.courses;


import application.courses.coursedtos.CourseDataTransfer;
import application.courses.coursedtos.CourseInformationDTO;
import application.courses.coursedtos.UserSummaryDTO;
import application.quiz.QuizAttemptRepository;
import application.quiz.StudentAnswerRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import application.user.Role;
import application.user.User;
import application.user.usersubroutines.UserRepository;
import application.user.usersubroutines.UserService;

import java.util.List;
import java.util.Optional;

import static application.user.Role.STUDENT;
import static application.user.Role.TA;

/**
 * Service layer handling business logic for course operations
 * Includes course creation, user enrollment, and role assignments within courses.
 *
 * Responsibilities:
 * - Only professors can create new courses.
 * - Validates course codes when assigning users.
 * - Enforces rule-based permissions.
 *
 * @author Michael Geltz
 */
@Service
public class CourseService {
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final CoursesEnrolledRepository coursesEnrolledRepository;
    private final PasswordEncoder passwordEncoder;
    private final QuizAttemptRepository quizAttemptRepository;
    private final StudentAnswerRepository studentAnswerRepository;

    public CourseService(UserRepository userRepository, CourseRepository courseRepository,
                         CoursesEnrolledRepository coursesEnrolledRepository,
                         PasswordEncoder passwordEncoder,
                         QuizAttemptRepository quizAttemptRepository,
                         StudentAnswerRepository studentAnswerRepository) {
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
        this.coursesEnrolledRepository = coursesEnrolledRepository;
        this.passwordEncoder = passwordEncoder;
        this.quizAttemptRepository = quizAttemptRepository;
        this.studentAnswerRepository = studentAnswerRepository;
    }

    /**
     * Un-enrolls either a student or TA from a provided course
     * @param userId id of user to be un-enrolled
     * @param courseId id of course for user to be un-enrolled from
     * @param rawPass unencrypted password of user to be un-enrolled
     */
    public void unenrollFromCourse(Long userId, Long courseId) {
        // User lookup removed (was unused)
        Course courseObject = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));
        if (!coursesEnrolledRepository.existsByUserIdAndCourseObjectId(userId, courseId)) {
            throw new RuntimeException("User not in course");
        }
        CoursesEnrolled coursesEnrolled = coursesEnrolledRepository.getByUserIdAndCourseObjectId(userId, courseId);
        if (coursesEnrolled.getRole() == STUDENT) {
            courseObject.setNumStudents(courseObject.getNumStudents() - 1);
        }
        else if (coursesEnrolled.getRole() == TA) {
            courseObject.setNumTAs(courseObject.getNumTAs() - 1);
        }
        else {
            throw new RuntimeException("Professor cannot leave course!");
        }
        courseObject.setNumPeople(courseObject.getNumPeople() - 1);
        courseRepository.save(courseObject);
        coursesEnrolledRepository.delete(coursesEnrolled);
    }

    /**
     * Builds a custom object for returning information about a course, a solution to the infinite recursion issue
     * @param courseId the course Id
     * @return object containing all information on a course, including all enrollments
     */
    public CourseInformationDTO courseInformationBuilder(Long courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(()-> new RuntimeException("Course not found"));
        List<UserSummaryDTO> users = course.getCoursesEnrolled().stream()
                .map(enrollment-> {
                    User user = enrollment.getUser();
                    return new UserSummaryDTO(
                            user.getId(),
                            user.getUsername(),
                            user.getEmail(),
                            user.getRealName(),
                            user.getBaseRole(),
                            enrollment.getRole()
                    );
                }).toList();

    CourseInformationDTO courseInfo = new CourseInformationDTO(
        course.getId(),
        course.getCourseName(),
        course.getCourseCode(),
        course.getSubject(),
        course.getDescription(),
        course.getCreatedAt(),
        course.getNumStudents(),
        course.getNumPeople(),
        course.getNumTAs(),
        users
    );
    return courseInfo;
    }


    /**
     * Assign a user to a course with a specific role after validating the course code
     * @param userId ID of the user to assign
     * @param role role to assign to user within the course
     * @param courseCode secure code used for verification and lookup
     */
    public void assignUserToCourse(Long userId, Role role, String courseCode) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        // Find course by course code
        Course courseObject = courseRepository.findByCourseCode(courseCode)
                .orElseThrow(() -> new RuntimeException("Course not found with code: " + courseCode));

        if (coursesEnrolledRepository.existsByUserIdAndCourseObjectId(userId, courseObject.getId())) {
            throw new RuntimeException("Student already in course!");
        }
        if (role == STUDENT) {
            courseObject.setNumStudents(courseObject.getNumStudents() + 1);
        }
        else {
            courseObject.setNumTAs(courseObject.getNumTAs() + 1);
        }
        courseObject.setNumPeople(courseObject.getNumPeople() + 1);
        CoursesEnrolled coursesEnrolled = new CoursesEnrolled();
        coursesEnrolled.setUser(user);
        coursesEnrolled.setCourseObject(courseObject);
        coursesEnrolled.setRole(role);
        courseRepository.save(courseObject);
        coursesEnrolledRepository.save(coursesEnrolled);
    }

    /**
     * Change the role of a user in a course. Must be initiated by a professor in the same course.
     * @param profId ID of the professor performing the change
     * @param stuId ID of the student whose role is being changed
     * @param courseId ID of the course
     * @param roleToAssign new role to assign to the student
     */
    public void newCourseRole(Long profId, Long stuId, Long courseId, Role roleToAssign) {
    userRepository.findById(profId)
        .orElseThrow(() -> new RuntimeException("Professor not found"));
    userRepository.findById(stuId)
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
        else if (enrolled.getRole() == STUDENT && roleToAssign == TA) {
            course.setNumTAs(course.getNumTAs() + 1);
            course.setNumStudents(course.getNumStudents() - 1);
        }
        else {
            course.setNumTAs(course.getNumTAs() - 1);
            course.setNumStudents(course.getNumStudents() + 1);
        }
        enrolled.setRole(roleToAssign);
        courseRepository.save(course);
        coursesEnrolledRepository.save(enrolled);
    }

    /**
     * Creates a new course with the given details. Only users with the PROFESSOR base role can create courses.
     * Automatically enrolls the creator as the professor of the course.
     * @param cdt DTO containing course name, code, and creator ID
     * @return the newly created course object
     */
    public Course createCourse(CourseDataTransfer cdt) {
        User user = userRepository.findById(cdt.getCreatorId())
                .orElseThrow(() -> new RuntimeException("No user found"));

        if (user.getBaseRole() != Role.PROFESSOR) {
            throw new RuntimeException("Only certified professors can create courses");
        }

        Course course = new Course();
        course.setCourseName(cdt.getCourseName());
        course.setCourseCode(cdt.getCourseCode());
        course.setSubject(cdt.getSubject());
        course.setDescription(cdt.getDescription());
        course.setNumPeople(1);
        Course newSavedCourse = courseRepository.save(course);

        CoursesEnrolled enrolled = new CoursesEnrolled();
        enrolled.setUser(user);
        enrolled.setCourseObject(newSavedCourse);
        enrolled.setRole(Role.PROFESSOR);
        coursesEnrolledRepository.save(enrolled);
        return newSavedCourse;
    }

    /**
     * Updates the subject of a course
     * @param courseId ID of the course to update
     * @param subject new subject name
     */
    public void updateCourseSubject(Long courseId, String subject) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));
        course.setSubject(subject);
        courseRepository.save(course);
    }

    /**
     * Updates the description of a course
     * @param courseId ID of the course to update
     * @param description new description
     */
    public void updateCourseDescription(Long courseId, String description) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));
        course.setDescription(description);
        courseRepository.save(course);
    }

    /**
     * Deletes a course. Only the professor who created/owns the course can delete it.
     * @param courseId ID of the course to delete
     * @param userId ID of the user attempting to delete
     * @param rawPass unencrypted password for authentication
     */
    @Transactional
    public void deleteCourse(Long courseId, Long userId, String rawPass) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        if (!passwordEncoder.matches(rawPass, user.getPassword())) {
            throw new RuntimeException("Password mismatch!");
        }

        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));

        // Check if user is a professor in this course
        CoursesEnrolled enrollment = coursesEnrolledRepository.findByUserIdAndCourseObjectId(userId, courseId)
                .orElseThrow(() -> new RuntimeException("User not enrolled in this course"));

        if (enrollment.getRole() != Role.PROFESSOR) {
            throw new RuntimeException("Only professors can delete courses");
        }

        // Delete quiz-related data first to avoid foreign key constraints
        // For each quiz in the course, delete its attempts and student answers
        course.getQuizzes().forEach(quiz -> {
            // Delete all student answers for this quiz's attempts
            quizAttemptRepository.findByQuizId(quiz.getId()).forEach(attempt -> {
                studentAnswerRepository.deleteByQuizAttemptId(attempt.getId());
            });
            // Delete all quiz attempts for this quiz
            quizAttemptRepository.deleteByQuizId(quiz.getId());
        });

        // Delete all enrollments for this course
        coursesEnrolledRepository.deleteAll(course.getCoursesEnrolled());
        
        // Delete the course
        courseRepository.delete(course);
    }
}

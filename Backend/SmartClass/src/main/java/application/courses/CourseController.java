package application.courses;

import application.courses.coursedtos.*;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import application.user.Role;
import application.user.User;
import application.user.usersubroutines.UserRepository;

import java.util.List;

/**
 * REST Controller for managing course-related operations such as creating courses, assigning users to courses,
 * and modifying roles within courses.
 *
 * @author Michael Geltz
 */
@RestController
@RequestMapping("/api/course")
public class CourseController {
    private final CourseService courseService;
    private final UserRepository userRepository;
    private final CoursesEnrolledRepository coursesEnrolledRepository;
    private final CourseRepository courseRepository;

    /**
     * Initialize services and repositories
     * @param courseService course service layer
     * @param userRepository repository for accessing user data
     * @param coursesEnrolledRepository repository for course enrollment relations
     */
    public CourseController(CourseService courseService, UserRepository userRepository, CoursesEnrolledRepository coursesEnrolledRepository, CourseRepository courseRepository) {
        this.courseService = courseService;
        this.userRepository = userRepository;
        this.coursesEnrolledRepository = coursesEnrolledRepository;
        this.courseRepository = courseRepository;
    }

    /**
     * Retrieve information on all enrollments for a user
     * @param userId the User id
     * @return all enrollments for the user
     */
    @GetMapping("/enrollments/{userId}")
    public ResponseEntity<List<EnrollmentDTO>> listAllEnrollments(@PathVariable Long userId) {
        List<EnrollmentDTO> enrollments = coursesEnrolledRepository.findByUserId(userId).stream()
                .map(e -> new EnrollmentDTO(
                        e.getUser().getUsername(),
                        e.getCourseObject().getCourseName(),
                        e.getCourseObject().getId(),
                        e.getRole(),
                        e.getCourseObject().getCourseCode()
                )).toList();
        return ResponseEntity.ok(enrollments);
    }


    /**
     * Retrieve all information for a course
     * @param courseId the Course id
     * @return all information for the course
     */
    @GetMapping("/info/{courseId}")
    public ResponseEntity<CourseInformationDTO> courseInformation(@PathVariable Long courseId) {
        CourseInformationDTO courseInfo = courseService.courseInformationBuilder(courseId);
        return ResponseEntity.ok(courseInfo);
    }

    /**
     * Endpoint to create a new course, requires the creator to have a base role of PROFESSOR.
     * @param cdt DTO containing the course name, course code, and creator ID
     * @return a response with the ID of the newly created course
     */
    @PostMapping("/create")
    public ResponseEntity<String> createCourse(@Valid @RequestBody CourseDataTransfer cdt) {
        Course createdCourse = courseService.createCourse(cdt);
        return ResponseEntity.ok("Course created with ID: " + createdCourse.getId());
    }
    @PostMapping("/changename")
    public ResponseEntity<String> updateCourseName(@Valid @RequestBody CourseChangeDTO courseChangeDTO) {

        Course oldCourse = courseRepository.getById(courseChangeDTO.getCourseId());
        String oldCourseName = oldCourse.getCourseName();
        Course updatedCourse = courseService.updateCourseName(courseChangeDTO);
        return ResponseEntity.ok("Course: " + oldCourseName + " changed to: " +
                updatedCourse.getCourseName());
    }

    /**
     * Assigns a user to an existing course with a specific role (STUDENT, TA)
     * @param aur DTO containing user ID, course ID, role to assign, and course code (for validation)
     * @return a response confirming the assignment of the user to the course
     */
    @PostMapping("/assign")
    public ResponseEntity<String> assignUserToCourse(@Valid @RequestBody AssignUserRequest aur) {
        courseService.assignUserToCourse(
                aur.getUserId(),
                aur.getCourseId(),
                aur.getRole(),
                aur.getCourseCode()
        );
        String username = userRepository.findById(aur.getUserId())
                .map(User::getUsername)
                .orElse("Unknown user");
        return ResponseEntity.ok("User " + username + " assigned to course: " + aur.getCourseId() + " as " + aur.getRole());
    }

    /**
     * Un-enrolls a user from a course
     * @param uer DTO containing user ID, course ID, and raw password
     * @return response confirming a successful unenrollment
     */
    @PostMapping("/unenroll")
    public ResponseEntity<String> unenrollFromCourse(@Valid @RequestBody UnenrollRequest uer) {
        courseService.unenrollFromCourse(
                uer.getUserId(),
                uer.getCourseId(),
                uer.getRawPass()
        );
        String username = userRepository.findById(uer.getUserId())
                .map(User::getUsername)
                .orElse("Unknown user");
        return ResponseEntity.ok("User " + username + " unenrolled from course: " +
                uer.getCourseId());
    }

    /**
     * Modifies a user's role within a course (upgrading a STUDENT to a TA)
     * Only a user with a PROFESSOR role in this course can perform this action
     * @param roleChangeRequest DTO containing the professor ID, student ID, course ID, and new role.
     * @return a response showing the username and the role change
     */
    @PostMapping("/newRole")
    public ResponseEntity<String> newCourseRole(@Valid @RequestBody RoleChangeRequest roleChangeRequest) {
        Role oldRole = coursesEnrolledRepository.findByUserIdAndCourseObjectId(roleChangeRequest.getStuId(), roleChangeRequest.getCourseId())
                        .orElseThrow(() -> new RuntimeException("Student not found in this course"))
                        .getRole();

        courseService.newCourseRole(
                roleChangeRequest.getProfId(),
                roleChangeRequest.getStuId(),
                roleChangeRequest.getCourseId(),
                roleChangeRequest.getRoleToAssign()
        );

        String username = userRepository.findById(roleChangeRequest.getStuId())
                .map(User::getUsername)
                .orElse("Unknown user");

        return ResponseEntity.ok("Student " + username + " role changed from " + oldRole + " to new role " + roleChangeRequest.getRoleToAssign());
    }
}

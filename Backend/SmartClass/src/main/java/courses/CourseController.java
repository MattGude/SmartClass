package courses;

import courses.coursedtos.AssignUserRequest;
import courses.coursedtos.CourseDataTransfer;
import courses.coursedtos.RoleChangeRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import user.Role;
import user.User;
import user.usersubroutines.UserRepository;

import java.nio.file.AccessDeniedException;
import java.util.Enumeration;

@RestController
@RequestMapping("/api/course")
public class CourseController {
    private final CourseService courseService;
    private final UserRepository userRepository;
    private final CoursesEnrolledRepository coursesEnrolledRepository;

    public CourseController(CourseService courseService, UserRepository userRepository, CoursesEnrolledRepository coursesEnrolledRepository) {
        this.courseService = courseService;
        this.userRepository = userRepository;
        this.coursesEnrolledRepository = coursesEnrolledRepository;
    }

    @PostMapping("/create")
    public ResponseEntity<String> createCourse(@Valid @RequestBody CourseDataTransfer cdt) {
        Course createdCourse = courseService.createCourse(cdt);
        return ResponseEntity.ok("Course created with ID: " + createdCourse.getId());
    }

    @PostMapping("/assign")
    public ResponseEntity<String> assignUserToCourse(@Valid @RequestBody AssignUserRequest aur) {
        courseService.assignUserToCourse(
                aur.getUserId(),
                aur.getCourseId(),
                aur.getRole()
        );
        String username = userRepository.findById(aur.getUserId())
                .map(User::getUsername)
                .orElse("Unknown user");
        return ResponseEntity.ok("User" + username + " assigned to course: " + aur.getCourseId() + " as " + aur.getRole());
    }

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

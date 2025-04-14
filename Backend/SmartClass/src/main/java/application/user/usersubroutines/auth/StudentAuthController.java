package application.user.usersubroutines.auth;

import application.courses.CourseService;
import application.user.User;
import application.user.usersubroutines.userdtos.UserDataTransfer;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import application.user.Role;
import application.user.usersubroutines.UserService;
import application.user.usersubroutines.userdtos.UserLoginRequest;

/**
 * REST Controller for registering a student
 * @author Michael Geltz
 */
@RestController
@RequestMapping("/api/auth")
public class StudentAuthController {
    private final UserService userService;
    private final CourseService courseService;

    @Autowired
    public StudentAuthController(UserService userService, CourseService courseService) {
        this.userService = userService;
        this.courseService = courseService;
    }

    /**
     * Registers a new student user
     * @param udt DTO containing username, email, and password
     * @return Response of student registered successfully
     */
    @PostMapping("/createaccount/student")
    public ResponseEntity<String> studentRegistration(@Valid @RequestBody UserDataTransfer udt) {
        User user = userService.registerUser(udt);
        return ResponseEntity.ok("Student registered successfully!");
    }
}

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
import application.user.usersubroutines.userdtos.UserLoginRequest;
import application.user.usersubroutines.UserService;

/**
 * REST Controller for professor registration
 * @author Michael Geltz
 */
@RestController
@RequestMapping("/api/auth")
public class ProfessorAuthController {
    private final UserService userService;
    private final CourseService courseService;

    @Autowired
    public ProfessorAuthController(UserService userService, CourseService courseService) {
        this.userService = userService;
        this.courseService = courseService;
    }

    /**
     * Register a new professor user
     * @param udt DTO containing username, password, and email
     * @return Response of professor registered successfully
     */
    @PostMapping("/createaccount/professor")
    public ResponseEntity<String> professorRegistration(@Valid @RequestBody UserDataTransfer udt) {
        User user = userService.registerUser(udt);
        return ResponseEntity.ok("Professor registered successfully!");
    }

    /**
     * Deletes a professor account
     * @param udt
     */
    @PostMapping("/deleteaccount/professor")
    public ResponseEntity<String> professorDeregistration(@Valid @RequestBody UserLoginRequest ulr) {
        try {
            String email = ulr.getEmail();
            String password = ulr.getPassword();

            User user = userService.authenticate(email, password);
            userService.deregisterUser(user);
            return ResponseEntity.ok("User successfully deregistered.");
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Authentication failed: " + e.getMessage());
        }
    }
}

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

    @PostMapping("/createaccount/professor")
    public ResponseEntity<String> professorRegistration(@Valid @RequestBody UserDataTransfer udt) {
        User user = userService.registerUser(udt);
        return ResponseEntity.ok("Professor registered successfully!");
    }

    @PostMapping("/login/professor")
    public ResponseEntity<String> professorLogin(@Valid @RequestBody UserLoginRequest userLogin) {
        try {
            User user = userService.authenticate(userLogin.getEmail(), userLogin.getPassword());
            return ResponseEntity.ok("Professor logged in!");
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid email or password");
        }

    }
}

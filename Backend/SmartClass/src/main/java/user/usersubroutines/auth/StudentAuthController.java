package user.usersubroutines.auth;

import courses.CourseService;
import jakarta.validation.Valid;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;
import user.Role;
import user.User;
import user.usersubroutines.userdtos.UserDataTransfer;
import user.usersubroutines.UserService;
import user.usersubroutines.userdtos.UserLoginRequest;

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

    @PostMapping("/createaccount/student")
    public ResponseEntity<String> studentRegistration(@Valid @RequestBody UserDataTransfer udt) {
        User user = userService.registerUser(udt);
        courseService.assignUserToCourse(user.getId(), null, Role.STUDENT);
        return ResponseEntity.ok("Student registered successfully!");
    }

    @PostMapping("/login/student")
    public ResponseEntity<String> studentLogin(@Valid @RequestBody UserLoginRequest userLogin) {
        try {
            User user = userService.authenticate(userLogin.getEmail(), userLogin.getPassword());
            return ResponseEntity.ok("Student logged in!");
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid email or password");
        }
    }

}

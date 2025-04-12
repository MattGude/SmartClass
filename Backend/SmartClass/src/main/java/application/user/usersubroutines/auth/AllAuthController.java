package application.user.usersubroutines.auth;

import application.courses.CourseService;
import application.user.User;
import application.user.usersubroutines.UserService;
import application.user.usersubroutines.userdtos.UserLoginRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("api/auth")
public class AllAuthController {
    private final UserService userService;
    private final CourseService courseService;

    @Autowired
    public AllAuthController(UserService userService, CourseService courseService) {
        this.userService = userService;
        this.courseService = courseService;
    }

    @PostMapping("/login")
    public ResponseEntity<String> professorLogin(@Valid @RequestBody UserLoginRequest userLogin) {
        try {
            User user = userService.authenticate(userLogin.getEmail(), userLogin.getPassword());
            return ResponseEntity.ok("Professor logged in!");
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid email or password");
        }

    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        List<User> users = userService.getAllUsers();
        return ResponseEntity.ok(users);
    }

    @GetMapping("/user/{id}")
    public ResponseEntity<User> getUserById(@PathVariable Long id) {
        User user = userService.getUserById(id);
        return ResponseEntity.ok(user);
    }
}

package user.usersubroutines.auth;

import courses.CourseService;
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
import user.Role;
import user.User;
import user.usersubroutines.UserDataTransfer;
import user.usersubroutines.UserService;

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
    public ResponseEntity<String> professorRegistration(@RequestBody UserDataTransfer udt) {
        User user = userService.registerUser(udt);
        courseService.assignUserToClass(user.getId(), null, Role.PROFESSOR);
        return ResponseEntity.ok("Professor registered successfully!");
    }

    @PostMapping("/login/professor")
    public ResponseEntity<String> studentLogin(@RequestBody StudentAuthController.UserLogin userLogin) {
        try {
            User user = userService.authenticate(userLogin.getEmail(), userLogin.getPassword());
            return ResponseEntity.ok("Professor logged in!");
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid email or password");
        }

    }
}

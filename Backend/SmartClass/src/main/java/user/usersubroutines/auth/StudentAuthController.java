package user.usersubroutines.auth;

import courses.CourseService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import user.Role;
import user.User;
import user.usersubroutines.UserDataTransfer;
import user.usersubroutines.UserService;
@RestController

public class StudentAuthController {
    private final UserService userService;
    private final CourseService courseService;

    @Autowired
    public StudentAuthController(UserService userService, CourseService courseService) {
        this.userService = userService;
        this.courseService = courseService;
    }

    @PostMapping("/createaccount/student")
    public ResponseEntity<String> studentRegistration(@RequestBody UserDataTransfer udt) {
        User user = userService.registerUser(udt);
        courseService.assignUserToClass(user.getId(), null, Role.PROFESSOR);
        return ResponseEntity.ok("Professor registered successfully!");
    }
}

package application.user.usersubroutines.auth;

import application.courses.CourseService;
import application.user.User;
import application.user.usersubroutines.UserService;
import application.user.usersubroutines.userdtos.UserDTO;
import application.user.usersubroutines.userdtos.UserLoginRequest;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * REST Controller for more generalized user operations, retrieval of users,
 * login of users
 *
 * @author Michael Geltz
 * @co-author Matthew Gudenkauf - all user retrieval and user by ID
 * @co-author Josh Dwight - User Deletion
 */
@RestController
@RequestMapping("/api/auth")
public class AllAuthController {
    private final UserService userService;
    private final CourseService courseService;

    @Autowired
    public AllAuthController(UserService userService, CourseService courseService) {
        this.userService = userService;
        this.courseService = courseService;
    }

    /**
     * Logs a user in
     * 
     * @param userLogin DTO containing user email and password
     * @return Response of successful or unsuccessful login attempt
     */
    @PostMapping("/login")
    public ResponseEntity<?> allLogin(@Valid @RequestBody UserLoginRequest userLogin, HttpServletRequest request) {
        try {
            User user = userService.authenticate(userLogin.getEmail(), userLogin.getPassword());
            request.getSession(true).setAttribute("uid", user.getId());
            request.getSession().setAttribute("role", user.getBaseRole());
            // Convert User entity to UserDTO to avoid circular references
            UserDTO userDTO = new UserDTO(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getRealName(),
                user.getBaseRole()
            );
            
            // Build response with the DTO instead of the entity
            Map<String, Object> response = new HashMap<>();
            response.put("message", "User logged in!");
            response.put("user", userDTO);
            
            return ResponseEntity.ok(response);
            
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid email or password");
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        return ResponseEntity.noContent().build();
    }

    /**
     * Delete a user
     * @param ulr UserLoginRequest object with email and password
     * @return ok on success or UNAUTHORIZED on RuntimeError in authenticate
     */
    @PostMapping("/delete_user")
    public ResponseEntity<String> deleteUser(@Valid @RequestBody UserLoginRequest ulr) {
        try {
            User user = userService.authenticate(ulr.getEmail(), ulr.getPassword());
            userService.deregisterUser(user);
            return ResponseEntity.ok("User successfully deleted");
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Deletion failed: " + e.getMessage());
        }
    }

    /**
     * Retrieves a list of all users
     * 
     * @return list of all users
     */
    @GetMapping("/users")
    public ResponseEntity<List<UserDTO>> getAllUsers() {
        List<UserDTO> users = userService.getAllUsers().stream()
                .map(u -> new UserDTO(u.getId(), u.getUsername(), u.getEmail(), u.getRealName(), u.getBaseRole()))
                .toList();
        return ResponseEntity.ok(users);
    }

    /**
     * Retrieves a single use via ID
     * 
     * @param id user ID
     * @return user found by ID
     */
    @GetMapping("/user/{id}")
    public ResponseEntity<User> getUserById(@PathVariable Long id) {
        User user = userService.getUserById(id);
        return ResponseEntity.ok(user);
    }
}

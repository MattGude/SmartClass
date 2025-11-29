
package application.user.usersubroutines.auth;
import application.user.usersubroutines.userdtos.UpdateProfileRequest;

import application.courses.CourseService;
import application.security.MyUserDetails;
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
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.authentication.*;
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

    /**
     * Update user profile (realName, username, password)
     */
    @PutMapping("/update-profile")
    public ResponseEntity<?> updateProfile(@RequestBody UpdateProfileRequest req) {
        // Find user by userId (provided in request)
        if (req.getUserId() == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "User ID is required to update profile."));
        }
        User user = userService.getUserById(req.getUserId());
        if (user == null) {
            return ResponseEntity.status(404).body(Map.of("message", "User not found"));
        }

        // Update username
        if (req.getUsername() != null && !req.getUsername().isBlank()) {
            user.setUsername(req.getUsername());
        }
        // Update real name
        if (req.getRealName() != null && !req.getRealName().isBlank()) {
            user.setRealName(req.getRealName());
        }

        // Handle password change (no authentication check)
        if (req.getNewPassword() != null && !req.getNewPassword().isBlank()) {
            userService.updatePassword(user, req.getNewPassword());
        }

        userService.save(user);
        return ResponseEntity.ok(new UserDTO(user.getId(), user.getUsername(), user.getEmail(), user.getRealName(), user.getBaseRole()));
    }
    private final UserService userService;
    private final CourseService courseService;

    private final AuthenticationManager authenticationManager;

    @Autowired
    public AllAuthController(UserService userService, CourseService courseService, AuthenticationManager authenticationManager) {
        this.userService = userService;
        this.courseService = courseService;
        this.authenticationManager = authenticationManager;
    }

    /**
     * Logs a user in
     * 
     * @param userLogin DTO containing user email and password
     * @return Response of successful or unsuccessful login attempt
     */
    @PostMapping("/login")
    public ResponseEntity<?> allLogin(@Valid @RequestBody UserLoginRequest userLogin, HttpServletRequest request) {
        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(userLogin.getEmail(), userLogin.getPassword())
        );
        SecurityContextHolder.getContext().setAuthentication(auth);
        request.getSession(true);
        return ResponseEntity.ok(toDto(auth));
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(Authentication auth, HttpServletRequest request) {
        if (auth == null || !auth.isAuthenticated()) {
            return ResponseEntity.status(401).build();
        }

        return ResponseEntity.ok(toDto(auth));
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
    private UserDTO toDto(Authentication auth) {
        Object principal = auth.getPrincipal();
        if (principal instanceof MyUserDetails u) {
            return new UserDTO(
                    u.getId(),
                    u.getUsername(),
                    u.getEmail(),
                    u.getRealName(),
                    u.getBaseRole()
            );
        }
        return new UserDTO(null, auth.getName(), null, null, null);
    }
}

package user;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import user.usersubroutines.UserRepository;

/**
 * Endpoints for front end to pass data to back end
 * From here, data is sent to the database using springboot
 */
// Used for local server
@CrossOrigin(origins = "http://localhost:3000")
@RestController
public class UserController {
    @Autowired
    private UserRepository userRepository;

    /**
     * Takes a POST request and sends user information to server for storing
     * @param user
     * @return
     */
    @RequestMapping("/api/users")
    @PostMapping
    public ResponseEntity<User> createUser(@RequestBody User user) {
        User savedUser = userRepository.save(user);
        return ResponseEntity.ok(savedUser);
    }
}

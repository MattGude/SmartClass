package application.user.usersubroutines;

import java.util.List;
import java.util.Optional;

import application.user.Role;
import application.user.User;
import application.user.usersubroutines.userdtos.UserDataTransfer;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

/**
 * Service layer handling business logic for user operations.
 * Includes user registration, user authentication.
 * @author Michael Geltz
 * @co-author Matthew Gudenkauf - all user retrieval and individual user retrieval
 */
@Service
public class UserService {

    /**
     * Finds a user by username
     * @param username the user's username
     * @return the user or null if not found
     */
    public User findByUsername(String username) {
        Optional<User> existingUser = userRepository.findByUsername(username);
        return existingUser.orElse(null);
    }

    /**
     * Checks if the provided raw password matches the user's current password
     */
    public boolean checkPassword(User user, String rawPassword) {
        return passwordEncoder.matches(rawPassword, user.getPassword());
    }

    /**
     * Updates the user's password to a new encoded password
     */
    public void updatePassword(User user, String newPassword) {
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Autowired
    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    /**
     * Register a new user,
     * Redundant checks for invalid fields and already in use email.
     * @param udt DTO containing, username, user email, and user password
     * @return successfully registered user
     */
    public User registerUser(UserDataTransfer udt) {
        if (udt.getPassword() == null || udt.getEmail() == null || udt.getUsername() == null) {
            throw new RuntimeException("Invalid field");
        }
        if(userRepository.findByEmail(udt.getEmail()).isPresent()) {
            throw new RuntimeException("Email in use");
        }
        User user = new User();
        user.setUsername(udt.getUsername());
        user.setEmail(udt.getEmail());
        user.setPassword(passwordEncoder.encode(udt.getPassword()));
        user.setBaseRole(udt.getBaseRole());
        user.setRealName(udt.getRealName());
        return userRepository.save(user);
    }

    /**
     * Remove a user
     * @param user
     * @return
     */
    public void deregisterUser(User user) {
        userRepository.delete(user);
    }

    /**
     * Authenticates a login request by decrypting user password and finding an existing user by email
     * @param email user email
     * @param rawPass user input password
     * @return successfully logged in user
     */
    public User authenticate(String email, String rawPass) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("No user found with this email"));

        if (!passwordEncoder.matches(rawPass, user.getPassword())) {
            throw new RuntimeException("Wrong password");
        }
        return user;
    }

    /**
     * Gets a list of all registered users
     * @return all registered user
     */
    public List<User> getAllUsers() {
    return userRepository.findAll();
}


    /**
     * Gets a single user via their ID
     * @param id user id
     * @return user
     */
    public User getUserById(Long id) {
        return userRepository.findById(id).orElse(null);
    
    }

    /**
     * Finds a user by email
     * @param email the user's email
     * @return the user
     */
    public User findByEmail(String email) {
        Optional<User> existingUser = userRepository.findByEmail(email);
        return existingUser.orElse(null);
    }

    /**
     * Register users via Globus
     * @param email the email provided from globus
     * @param realName the real name provided from globus
     * @return the user
     */
    public User registerGlobusUser(String email, String realName) {
        Optional<User> existingUser = userRepository.findByEmail(email);
        if (existingUser.isPresent()) {
            return existingUser.get();
        }

        User user = new User();
        user.setEmail(email);
        user.setUsername(email.split("@")[0]);
        user.setRealName(realName);
        user.setBaseRole(Role.STUDENT);
        user.setPassword(passwordEncoder.encode("GLOBUS_SSO")); // dummy password for consistency
        return userRepository.save(user);
    }

    /**
     * save a user
     * @param user user to save
     * @return user
     */
    public User save(User user) {
        return userRepository.save(user);
    }
}

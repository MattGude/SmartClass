package application.user.usersubroutines;

import java.util.List;

import application.user.User;
import application.user.usersubroutines.userdtos.UserDataTransfer;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UserService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Autowired
    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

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
        return userRepository.save(user);
    }

    public User authenticate(String email, String rawPass) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("No user found with this email"));

        if (!passwordEncoder.matches(rawPass, user.getPassword())) {
            throw new RuntimeException("Wrong password");
        }
        return user;
    }

    public List<User> getAllUsers() {
    return userRepository.findAll();
}

    public User getUserById(Long id) {
        return userRepository.findById(id).orElse(null);
    
    }
}

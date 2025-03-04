package user.usersubroutines;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import user.User;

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
        if(userRepository.findByEmail(udt.getEmail()).isPresent()) {
            throw new RuntimeException("Email in use");
        }
        User user = new User();
        user.setUsername(udt.getUsername());
        user.setEmail(udt.getEmail());
        user.setPassword(passwordEncoder.encode(udt.getPassword()));
        return userRepository.save(user);
    }
}

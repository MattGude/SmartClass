package application.user.usersubroutines;

import application.user.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * User repository for managing users.
 * Handles queries related to finding users
 * @author Michael Geltz
 */
@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    /**
     * Retrieve a single user by email
     * @param email user email
     * @return the user, if found
     */
    Optional<User> findByEmail(String email);
    Optional<User> findByUsername(String username);
}

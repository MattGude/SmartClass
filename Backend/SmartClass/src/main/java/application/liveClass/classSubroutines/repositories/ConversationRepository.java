package application.liveClass.classSubroutines.repositories;

import application.liveClass.entities.Conversation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repository for the Conversations table
 * Keeps track of all conversations on the website
 */
@Repository
public interface ConversationRepository extends JpaRepository<Conversation, Long> {

    // Find all conversations that include this user
    @Query("SELECT c FROM Conversation c JOIN c.participants p WHERE p.id = :userId")
    List<Conversation> findAllByUserId(@Param("userId") Long userId);
}

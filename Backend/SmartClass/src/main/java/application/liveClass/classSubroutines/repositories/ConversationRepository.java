package application.liveClass.classSubroutines.repositories;

import application.liveClass.entities.Conversation;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Repository for the Conversations table
 * Keeps track of all conversations on the website
 */
public interface ConversationRepository extends JpaRepository<Conversation, Long> {

}

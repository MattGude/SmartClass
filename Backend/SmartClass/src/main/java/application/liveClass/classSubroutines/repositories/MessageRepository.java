package application.liveClass.classSubroutines.repositories;

import application.liveClass.entities.Message;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 *  Message repository interface for getting CRUD methods from JpaRepository
 */
public interface MessageRepository extends JpaRepository <Message, Long> {
    /**
     * Gets all messages in a conversation by their conversation_id and orders
     * them by date they were created
     * @param conversationId - The conversation to retrieve messages from
     * @return - List of messages from given conversation_id
     */
    List<Message> findByConversationIdOrderBySentAt(Long conversationId);
}

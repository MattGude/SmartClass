package application.liveClass.classSubroutines;

import application.liveClass.Message;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MessageRepository extends JpaRepository <Message, Long> {
    List<Message> findByConversationIdOrderBySentAt(Long conversationId);
}

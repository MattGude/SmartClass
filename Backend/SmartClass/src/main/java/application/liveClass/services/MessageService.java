package application.liveClass.services;
import application.liveClass.entities.Message;
import application.liveClass.classSubroutines.repositories.MessageRepository;
import org.springframework.stereotype.Service;
import java.util.List;


@Service
public class MessageService {

    private final MessageRepository messageRepository;

    public MessageService(MessageRepository messageRepository) {
        this.messageRepository = messageRepository;
    }

    /**
     * Gets all messages for the given conversationId from the database
     * @param conversationId - Id of conversation to get the messages of
     * @return - List of messages in conversation
     */
    public List<Message> getMessagesForConversation(Long conversationId) {
        return messageRepository.findByConversationIdOrderBySentAt(conversationId);
    }

    /**
     * Saves new a new message to SQL database
     * @param message - new message to save to database
     * @return return message from server
     */
    public Message saveMessage(Message message) {
        return messageRepository.save(message);
    }
}
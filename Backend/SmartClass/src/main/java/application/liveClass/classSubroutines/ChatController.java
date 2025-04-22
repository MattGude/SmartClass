package application.liveClass.classSubroutines;

import application.liveClass.Message;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Rest API for chat websocket
 */
@RestController
@RequestMapping("/api/chat")
public class ChatController {

    @Autowired
    private MessageRepository messageRepository;

    @GetMapping("/history/{conversationId}")
    public List<Message> getChatHistory(@PathVariable Long conversationId) {
        return messageRepository.findByConversationIdOrderBySentAt(conversationId);
    }
}

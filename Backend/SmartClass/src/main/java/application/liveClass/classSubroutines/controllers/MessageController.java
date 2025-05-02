package application.liveClass.classSubroutines.controllers;

import application.liveClass.classSubroutines.repositories.MessageRepository;
import application.liveClass.entities.Message;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/messages")
public class MessageController {
    private final MessageRepository messageRepository;

    public MessageController(MessageRepository messageRepository) {
        this.messageRepository = messageRepository;
    }

    @GetMapping("/conversation/{conversationId}")
    public List<Message> getMessagesByConversation(@PathVariable Long conversationId) {
        System.out.println("Getting conversation: " + conversationId);
        return messageRepository.findByConversationIdOrderBySentAt(conversationId);
    }
}

package application.liveClass.classSubroutines.controllers;

import application.liveClass.entities.Conversation;
import application.liveClass.services.ConversationService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/conversations")
public class ConversationController {

    private final ConversationService conversationService;

    public ConversationController(ConversationService conversationService) {
        this.conversationService = conversationService;
    }

    @GetMapping("/user/{userId}")
    public List<Conversation> getConversationsForUser(@PathVariable Long userId) {
        return conversationService.getUserConversations(userId);
    }
}

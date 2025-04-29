package application.liveClass.services;

import application.liveClass.classSubroutines.repositories.ConversationRepository;
import application.liveClass.entities.Conversation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ConversationService {
    private final ConversationRepository conversationRepository;

    @Autowired
    public ConversationService(ConversationRepository conversationRepository) {
        this.conversationRepository = conversationRepository;
    }

    /**
     * Searches database for all conversations the user with userId is in
     * @param userId User ID in database
     * @return  List of conversations this user is registered for
     */
    public List<Conversation> getUserConversations(Long userId)
    {
        return conversationRepository.findAllByUserId(userId);
    }
}

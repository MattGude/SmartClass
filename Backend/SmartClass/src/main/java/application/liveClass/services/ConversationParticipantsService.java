package application.liveClass.services;

import application.liveClass.classSubroutines.repositories.ConversationParticipantRepository;
import application.liveClass.classSubroutines.repositories.MessageRepository;
import org.springframework.stereotype.Service;

@Service
public class ConversationParticipantsService {
    private final ConversationParticipantRepository conversationParticipantRepository;

    public ConversationParticipantsService(ConversationParticipantRepository conversationParticipantRepository) {
        this.conversationParticipantRepository = conversationParticipantRepository;
    }

}

package application.liveClass.classSubroutines.repositories;

import application.liveClass.entities.ConversationParticipant;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ConversationParticipantRepository extends JpaRepository<ConversationParticipant, Long> {

}

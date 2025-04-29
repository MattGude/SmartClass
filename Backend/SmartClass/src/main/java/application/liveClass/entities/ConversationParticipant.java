package application.liveClass.entities;

import application.user.User;
import jakarta.persistence.*;

import java.time.LocalDateTime;

/**
 * Table holding all Users in each Conversation
 * Used to link users to conversations
 * Tracks each registration of a User to a Conversation
 */
@Entity
@Table(name = "conversation_participants")
public class ConversationParticipant {
    /**
     * ID of this User joining a Conversation
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Conversation being joined
     */
    @ManyToOne
    private Conversation conversation;

    /**
     * User joining Conversation
     */
    @ManyToOne
    private User user;

    /**
     * Time of join
     */
    @Column(name = "joined_at")
    private LocalDateTime joinedAt = LocalDateTime.now();

    // Getters, Setters, Constructors
}


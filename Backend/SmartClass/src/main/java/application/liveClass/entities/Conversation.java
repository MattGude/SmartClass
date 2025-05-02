package application.liveClass.entities;

import application.liveClass.entities.ConversationParticipant;
import application.user.User;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Conversation is the "chatroom" which holds all the information for a conversation.
 * Similar to a group chat in iMessage.
 */
@Entity
@Table(name = "conversations")
public class Conversation {
    /**
     * primary key: ID of conversation
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Name of the conversation
     * Ex: COMS 4210 Lecture 45 May 04, 2025
     */
    private String title;

    /**
     * Time of conversation creation
     */
    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();
    /**
     * List of users in this conversation
     * Map to backend table "conversations"
     */
//    @OneToMany(mappedBy = "conversation")
//    private List<ConversationParticipant> participants;

    @ManyToMany
    @JoinTable(
            name = "conversation_participants",
            joinColumns = @JoinColumn(name = "conversation_id"),
            inverseJoinColumns = @JoinColumn(name = "user_id")
    )
    private Set<User> participants = new HashSet<>();

    // Getters, Setters, Constructors

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }
}

package application.liveClass.entities;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/**
 * Class for representing the messages table in SQL database
 */
@Entity
@Table(name = "messages")
@Getter
@Setter
public class Message {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name="conversation_id")
    private Long conversationId;

    @Column(name = "sender_id")
    private Long senderId;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String message;

    @Column(name = "sent_at")
    private LocalDateTime sentAt;

    @Column(name = "user_name")
    private String username;

    public Message() {
        this.sentAt = LocalDateTime.now();
    }

    public Message(Long conversationId, Long senderId, String username, String message) {
        this.conversationId = conversationId;
        this.senderId = senderId;
        this.username = username;
        this.message = message;
        this.sentAt = LocalDateTime.now();
    }
}


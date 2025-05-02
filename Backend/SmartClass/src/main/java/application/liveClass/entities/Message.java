package application.liveClass.entities;

import jakarta.persistence.*;

import java.time.LocalDateTime;

/**
 * Class for representing the messages table in SQL database
 */
@Entity
@Table(name = "messages")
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
    private LocalDateTime sentAt = LocalDateTime.now();

    @Column(name = "user_name")
    private String user_name;

    // SETTERS
    public void setConversationId(Long conversationId) {
        this.conversationId = conversationId;
    }
    public void setSenderId(Long senderId){
        this.senderId = senderId;
    }
    public void setMessage(String message){
        this.message = message;
    }
    public void setUserName(String name) {
        user_name = name;
    }
    // GETTERS
//    public Long getConversationId() {
//        return conversationId;
//    }
//    public Long getSenderId() {
//        return senderId;
//    }
//    public LocalDateTime getSentAt() {
//        return sentAt;
//    }
    public String getUsername() {
        return user_name;
    }
    public String getMessage() {
        return message;
    }

}


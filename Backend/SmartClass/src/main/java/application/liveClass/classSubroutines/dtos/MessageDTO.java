package application.liveClass.classSubroutines.dtos;

import application.liveClass.entities.Conversation;

/**
 * Data transfer object for sending objects to database in websocket
 */
public class MessageDTO {
    private Long senderId;
    private Long conversationId;
    private String message;
    private String name;

    public MessageDTO() {}

    public Long getSenderId() {
        return senderId;
    }

    public void setSenderId(Long senderId) {
        this.senderId = senderId;
    }

    public Long getConversationId() {
        return conversationId;
    }

    public void setConversationId(Long conversationId) {
        this.conversationId = conversationId;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
    public String getName() {
        return name;
    }
    public void setName(String name) {
        this.name = name;
    }
}

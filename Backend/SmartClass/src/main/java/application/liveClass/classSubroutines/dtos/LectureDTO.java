package application.liveClass.classSubroutines.dtos;

import java.util.List;

/**
 * Data transfer object for saving lectures
 */
public class LectureDTO {
    private Long conversationId;
    private Long classId;
    private String name;
    private List<String> messages;

    public LectureDTO() {}

    public LectureDTO(Long conversationId, Long classId, String name, List<String> messages) {
        this.conversationId = conversationId;
        this.classId = classId;
        this.name = name;
        this.messages = messages;
    }

    public Long getConversationId() {
        return conversationId;
    }

    public void setConversationId(Long conversationId) {
        this.conversationId = conversationId;
    }

    public Long getClassId() {
        return classId;
    }

    public void setClassId(Long classId) {
        this.classId = classId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public List<String> getMessages() {
        return messages;
    }

    public void setMessages(List<String> messages) {
        this.messages = messages;
    }
}

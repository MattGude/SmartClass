package application.liveClass.classSubroutines.handlers;

import application.liveClass.classSubroutines.dtos.MessageDTO;
import application.liveClass.services.LectureService;
import application.liveClass.services.MessageService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.boot.json.GsonJsonParser;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.*;
import org.springframework.web.socket.handler.TextWebSocketHandler;
import application.liveClass.entities.Message;
import application.user.usersubroutines.UserService;

import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArraySet;

@Component
public class ClassroomHandler extends TextWebSocketHandler {

    private final MessageService messageService;
    private final LectureService lectureService;
    private final ObjectMapper objectMapper; // JSON parser
    private final Map<Long, Set<WebSocketSession>> conversationSessions = new ConcurrentHashMap<>();   // Tracks all the different chatroom connected currently
    private final Map<Long, String> recordingConversations = new ConcurrentHashMap<>();

    public ClassroomHandler(MessageService messageService, LectureService lectureService) {
        this.messageService = messageService;
        this.lectureService = lectureService;
        this.objectMapper = new ObjectMapper();
    }

    // Add user to list after connecting to socket
    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {
        System.out.println("WS connection established: " + session.getId());
    }

    /**
     * When a message is received, send it out on all connected sessions/users and save
     * to database
     */
    @Override
    public void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        String payload = message.getPayload();
        System.out.println("Message Received: " + payload);
        try {
            JsonNode jsonNode = objectMapper.readTree(payload);
            String type = jsonNode.has("type") ? jsonNode.get("type").asText() : null;
            if ("JOIN".equals(type)) {
                handleJoinConversation(session, jsonNode);
                return;
            }

            if ("START_RECORDING".equals(type)) {
                handleStartRecording(jsonNode);
                Long conversationId = jsonNode.get("conversationId").asLong();
                broadcastToConversation(conversationId, payload);
                return;
            }

            if ("STOP_RECORDING".equals(type)) {
                handleStopRecording(jsonNode);
                Long conversationId = jsonNode.get("conversationId").asLong();
                broadcastToConversation(conversationId, payload);
                return;
            }

            if ("CLEAR_CHAT".equals(type)) {
                Long conversationId = jsonNode.get("conversationId").asLong();
                broadcastToConversation(conversationId, payload);
                return;
            }
            Long conversationId = jsonNode.get("conversationId").asLong();
            Long senderId = jsonNode.get("senderId").asLong();
            String username = jsonNode.get("name").asText();
            String messageText = jsonNode.get("message").asText();

            Message msg = new Message();
            msg.setConversationId(conversationId);
            msg.setSenderId(senderId);
            msg.setUsername(username);
            msg.setMessage(messageText);
            msg.setSentAt(LocalDateTime.now());
            messageService.saveMessage(msg);

            broadcastToConversation(conversationId, payload);
        } catch (Exception e) {
            System.err.println("Err handling message: " + e.getMessage());
            e.printStackTrace();
        }
    }

    private void handleJoinConversation(WebSocketSession session, JsonNode jsonNode) {
        Long conversationId = jsonNode.get("conversationId").asLong();
        conversationSessions.computeIfAbsent(conversationId, k -> new CopyOnWriteArraySet<>())
                .add(session);
        session.getAttributes().put("conversationId", conversationId);
        System.out.println("Session: " + session.getId() + " joined conversation " + conversationId);

        if (recordingConversations.containsKey(conversationId)) {
            try {
                String recordingStatus = objectMapper.writeValueAsString(Map.of(
                        "type", "RECORDING_STATUS",
                        "isRecording", true,
                        "lectureName", recordingConversations.get(conversationId)
                ));
                session.sendMessage(new TextMessage(recordingStatus));
            } catch (Exception e) {
                System.err.println("Error sending recording status: " + e.getMessage());
            }
        }
    }

    private void handleStartRecording(JsonNode jsonNode) {
        Long conversationId = jsonNode.get("conversationId").asLong();
        JsonNode lectureNode = jsonNode.get("lectureName");
        String lectureName = (lectureNode != null) ? lectureNode.asText() : null;
        if (lectureName == null || lectureName.isBlank()) {
            System.err.println("START_RECORDING received without lectureName for conversation.");
            return;
        }
        recordingConversations.put(conversationId, lectureName);
        System.out.println("Started recording conversation " + conversationId + " as '" + lectureName + "'");
    }

    private void handleStopRecording(JsonNode jsonNode) {
        Long conversationId = jsonNode.get("conversationId").asLong();
        recordingConversations.remove(conversationId);
        System.out.println("Stopped recording conversation " + conversationId);
    }

    private void broadcastToConversation(Long conversationId, String message) {
        Set<WebSocketSession> sessions = conversationSessions.get(conversationId);
        if (sessions != null) {
            sessions.removeIf(s -> !s.isOpen());
            for (WebSocketSession s : sessions) {
                try {
                    if (s.isOpen()) {
                        s.sendMessage(new TextMessage(message));
                    }
                } catch (Exception e) {
                    System.out.println("Err sending message to session " + s.getId() + ": " + e.getMessage());
                }
            }
        }
    }

    // Close connections when disconnected
    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        Long conversationId = (Long) session.getAttributes().get("conversationId");
        if (conversationId != null) {
            Set<WebSocketSession> sessions = conversationSessions.get(conversationId);
            if (sessions != null) {
                sessions.remove(session);
                if (sessions.isEmpty()) {
                    conversationSessions.remove(conversationId);
                }
            }
        }
        System.out.println("WS connection closed: " + session.getAttributes());
    }

    @Override
    public void handleTransportError(WebSocketSession session, Throwable exception) throws Exception {
        System.err.println("WS transport error for session " + session.getId() + ": " + exception.getMessage());
    }
}


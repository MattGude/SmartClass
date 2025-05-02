package application.liveClass.classSubroutines.handlers;

import application.liveClass.classSubroutines.dtos.MessageDTO;
import application.liveClass.services.MessageService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.*;
import org.springframework.web.socket.handler.TextWebSocketHandler;
import application.liveClass.entities.Message;
import application.user.usersubroutines.UserService;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class ClassroomHandler extends TextWebSocketHandler {

    private final MessageService messageService;
    private final Set<WebSocketSession> sessions = Collections.synchronizedSet(new HashSet<>());
    private final ObjectMapper objectMapper = new ObjectMapper(); // JSON parser
    private final Map<Long, Set<WebSocketSession>> chatrooms = new ConcurrentHashMap<>();   // Tracks all the different chatroom connected currently

    public ClassroomHandler(MessageService messageService) {
        this.messageService = messageService;
    }

    // Add user to list after connecting to socket
    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {
        sessions.add(session);
        System.out.println("Connection made: " + session.toString());
    }

    /**
     * When a message is received, send it out on all connected sessions/users and save
     * to database
     */
    @Override
    public void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {

        // Save incoming message to the database
        MessageDTO messageDTO = objectMapper.readValue(message.getPayload(), MessageDTO.class); // Separate incoming object
        Message messageObject = new Message();  // Create new object to send to database
        messageObject.setSenderId(messageDTO.getSenderId());
        messageObject.setConversationId(messageDTO.getConversationId());
        messageObject.setMessage(messageDTO.getMessage());
        messageObject.setUserName(messageDTO.getName());

        messageService.saveMessage(messageObject);  // Saves message to database

        // Associate the message with the correct chatroom
        Long roomId = messageDTO.getConversationId();
        session.getAttributes().put("roomId", roomId);
        chatrooms.computeIfAbsent(roomId, k -> ConcurrentHashMap.newKeySet()).add(session);

        // Send the incoming message to all connected users
        String output = messageDTO.getName() + ": " + messageDTO.getMessage();
        for (WebSocketSession s : chatrooms.get(roomId)) {
            if (s.isOpen()) {
                s.sendMessage(new TextMessage(output)); // Broadcast to all sessions
//                System.out.println(output); // Only for testing
            }
        }
    }

    // Close connections when disconnected
    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        Long roomId = (Long) session.getAttributes().get("roomId");
        if (roomId != null && chatrooms.containsKey(roomId)) {
            chatrooms.get(roomId).remove(session);
            if (chatrooms.get(roomId).isEmpty()) {
                chatrooms.remove(roomId); // remove empty room
            }
        }
        System.out.println("Connection disconnected: " + session.toString());
    }
}


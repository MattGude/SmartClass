package application.liveClass;

import org.springframework.web.socket.*;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.util.*;

public class ClassroomHandler extends TextWebSocketHandler {
    // List of connected "users"
    private final Set<WebSocketSession> sessions = Collections.synchronizedSet(new HashSet<>());

    // Add user to list after connecting to socket
    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {
        sessions.add(session);
        System.out.println("Connection made: " + session.toString());
    }

    /**
     * When a message is recieved, send it out on all connected sessions/users
     */
    @Override
    public void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        for (WebSocketSession s : sessions) {
            if (s.isOpen()) {
                s.sendMessage(message); // Broadcast to all sessions
                System.out.println("message:" + message);
            }
        }
    }

    // Close connections when disconnected
    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        sessions.remove(session);
    }
}


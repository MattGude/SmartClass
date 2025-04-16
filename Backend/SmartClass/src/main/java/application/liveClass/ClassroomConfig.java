package application.liveClass;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.*;

@Configuration
@EnableWebSocket
public class ClassroomConfig implements WebSocketConfigurer {
    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(new ClassroomHandler(), "/live-class")
                .setAllowedOrigins("*"); // Allow any origin for testing
    }
}


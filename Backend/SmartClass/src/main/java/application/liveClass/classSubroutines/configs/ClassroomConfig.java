package application.liveClass.classSubroutines.configs;

import application.liveClass.classSubroutines.handlers.ClassroomHandler;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.*;

@Configuration
@EnableWebSocket
public class ClassroomConfig implements WebSocketConfigurer {

    private final ClassroomHandler classroomHandler;

    public ClassroomConfig(ClassroomHandler classroomHandler) {
        this.classroomHandler = classroomHandler;
    }
    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(classroomHandler, "/live-class")
                .setAllowedOrigins("*"); // Allow any origin for testing
    }
}


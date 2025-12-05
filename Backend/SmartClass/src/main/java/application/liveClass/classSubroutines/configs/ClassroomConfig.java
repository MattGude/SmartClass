package application.liveClass.classSubroutines.configs;

import application.liveClass.classSubroutines.handlers.ClassroomHandler;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.*;

@Configuration
@EnableWebSocket
public class ClassroomConfig implements WebSocketConfigurer {

    private final ClassroomHandler classroomHandler;

    @Autowired
    public ClassroomConfig(ClassroomHandler classroomHandler) {
        this.classroomHandler = classroomHandler;
    }

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(classroomHandler, "/live-class")
                .setAllowedOrigins("*")
                .setAllowedOrigins(
                        "https://sddec25-10.ece.iastate.edu",
                        "https://localhost:3000"
                );
        System.out.println("WS handler registered at /live-class");
    }

}


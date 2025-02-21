package application;


import org.springframework.boot.SpringApplication;
import org.springframework.boot.SpringBootConfiguration;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.*;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
@SpringBootConfiguration
public class SmartClassApplication {
    public static void main(String[] args) {
        SpringApplication.run(SmartClassApplication.class, args);
    }
}

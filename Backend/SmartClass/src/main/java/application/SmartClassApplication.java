package application;


import org.springframework.boot.SpringApplication;
import org.springframework.boot.SpringBootConfiguration;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.*;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication
@SpringBootConfiguration
@EnableJpaRepositories(basePackages = {"courses", "user"})
@ComponentScan(basePackages = {"courses", "user", "application"})
@EntityScan(basePackages = {"courses", "user"})
public class SmartClassApplication {
    public static void main(String[] args) {
        SpringApplication.run(SmartClassApplication.class, args);
    }
}

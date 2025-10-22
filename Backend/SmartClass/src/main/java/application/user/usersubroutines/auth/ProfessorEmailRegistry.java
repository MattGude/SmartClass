package application.user.usersubroutines.auth;

import org.springframework.core.io.ClassPathResource;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.HashSet;
import java.util.Set;

public class ProfessorEmailRegistry {

    private static final Set<String> professorEmails = new HashSet<>();

    static {
        try {
            ClassPathResource resource = new ClassPathResource("professors.txt");
            try (BufferedReader reader = new BufferedReader(
                    new InputStreamReader(resource.getInputStream(), StandardCharsets.UTF_8))) {
                String line;
                while ((line = reader.readLine()) != null) {
                    line = line.trim().toLowerCase();
                    if (!line.isEmpty() && line.contains("@")) {
                        professorEmails.add(line);
                    }
                }
            }
            System.out.println("Loaded " + professorEmails.size() + " professor emails from professors.txt");
        } catch (Exception e) {
            System.err.println("Failed to load professors.txt: " + e.getMessage());
        }
    }

    public static boolean isProfessor(String email) {
        if (email == null) return false;
        return professorEmails.contains(email.toLowerCase());
    }
}

package application.user.usersubroutines.auth;

import application.security.MyUserDetails;
import application.user.User;
import application.user.usersubroutines.UserService;
import application.user.Role;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.context.SecurityContextImpl;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;

@CrossOrigin(origins = "https://sddec25-10.ece.iastate.edu", allowCredentials = "true")
@RestController
@RequestMapping("/api/auth/globus")
public class GlobusAuthController {

    @Value("f627993a-215b-4a4a-b011-28db5fd0b66f")
    private String clientId;

    @Value("oTNGLr0pzgNCY49GAPUJloi0KFFx5TmLBy/cL/PjAYA=")
    private String clientSecret;

    @Value("https://sddec25-10.ece.iastate.edu/api/auth/globus/callback")
    private String redirectUri;

    @Value("https://auth.globus.org/v2/oauth2/authorize")
    private String authUrl;

    @Value("https://auth.globus.org/v2/oauth2/token")
    private String tokenUrl;

    @Value("https://auth.globus.org/v2/oauth2/userinfo")
    private String userInfoUrl;

    private final UserService userService;

    public GlobusAuthController(UserService userService) {
        this.userService = userService;
    }

    // STEP 1: Redirect user to Globus login page
    @GetMapping("/login")
    public void redirectToGlobus(HttpServletResponse response) throws IOException {
        String url = String.format(
                "%s?client_id=%s&response_type=code&scope=openid+email+profile&redirect_uri=%s",
                authUrl, clientId, URLEncoder.encode(redirectUri, StandardCharsets.UTF_8)
        );
        response.sendRedirect(url);
    }

    // STEP 2: Handle Globus redirect (callback)
    @GetMapping("/callback")
    public ResponseEntity<?> handleCallback(@RequestParam("code") String code, HttpServletRequest request) throws IOException {

        RestTemplate rest = new RestTemplate();
        ObjectMapper mapper = new ObjectMapper();

        // Exchange code for token
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

        String body = "grant_type=authorization_code&code=" + code +
                "&client_id=" + clientId +
                "&client_secret=" + clientSecret +
                "&redirect_uri=" + URLEncoder.encode(redirectUri, StandardCharsets.UTF_8);

        HttpEntity<String> tokenRequest = new HttpEntity<>(body, headers);
        ResponseEntity<String> tokenResponse = rest.exchange(tokenUrl, HttpMethod.POST, tokenRequest, String.class);

        // Parse tokens using Jackson
        JsonNode tokens = mapper.readTree(tokenResponse.getBody());
        String accessToken = tokens.path("access_token").asText();

        // Retrieve user info
        HttpHeaders infoHeaders = new HttpHeaders();
        infoHeaders.set("Authorization", "Bearer " + accessToken);
        ResponseEntity<String> infoResponse = rest.exchange(userInfoUrl, HttpMethod.GET, new HttpEntity<>(infoHeaders), String.class);

        // Parse user info JSON
        JsonNode userJson = mapper.readTree(infoResponse.getBody());
        String email = userJson.path("email").asText();
        String name = userJson.path("name").asText("Unknown User");

        if (email == null || email.isEmpty() || (!email.endsWith("@IASTATE.EDU") && !email.endsWith("@iastate.edu"))) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("Not an Iowa State user (email=" + email + ")");
        }

        // Determine role using professors.txt whitelist
        Role assignedRole = ProfessorEmailRegistry.isProfessor(email)
                ? Role.PROFESSOR
                : Role.STUDENT;
        System.out.println("Assigned role for " + email + " = " + assignedRole);

        User user = userService.findByEmail(email);
        if (user == null) {
            user = userService.registerGlobusUser(email, name);
            user.setBaseRole(assignedRole);
            userService.save(user);
        } else {
            if (user.getBaseRole() == null || user.getBaseRole() != assignedRole) {
                user.setBaseRole(assignedRole);
                userService.save(user);
            }
        }


        Authentication auth = new UsernamePasswordAuthenticationToken(
                new MyUserDetails(user),
                null,
                List.of(new SimpleGrantedAuthority(user.getBaseRole().name()))
        );
        SecurityContextHolder.getContext().setAuthentication(auth);
        var context = new SecurityContextImpl(auth);
        request.getSession(true).setAttribute(
                HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY, context
        );

        System.out.println("Stored SecurityContext in session for user: " + user.getEmail());
        System.out.println("Session ID: " + request.getSession().getId());

        String redirect = (user.getBaseRole() == Role.PROFESSOR || user.getBaseRole() == Role.TA)
                ? "https://sddec25-10.ece.iastate.edu/teacher-dashboard"
                : "https://sddec25-10.ece.iastate.edu/student-dashboard";

        redirect += "?email=" + URLEncoder.encode(user.getEmail(), StandardCharsets.UTF_8)
                + "&name=" + URLEncoder.encode(user.getUsername(), StandardCharsets.UTF_8)
                + "&id=" + user.getId();

        HttpHeaders redirectHeaders = new HttpHeaders();
        redirectHeaders.setLocation(URI.create(redirect));
        return new ResponseEntity<>(redirectHeaders, HttpStatus.FOUND);
    }
}

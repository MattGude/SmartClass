package application;

import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import static org.springframework.http.CacheControl.maxAge;


@Configuration
@Profile("prod")
public class CorsConfigProd implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOrigins(
                        "http://sddec25-10.ece.iastate.edu"
                )
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH")
                .allowedHeaders("*")
                .exposedHeaders("X-XSRF-TOKEN", "X-CSRF-TOKEN")
                .allowCredentials(true)
                .maxAge(3600);
    }

    @Override
    public void addResourceHandlers(
            org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry registry) {
        System.out.println("[DEBUG] Working directory: " + System.getProperty("user.dir"));
        System.out.println("[DEBUG] Adding resource handler for /uploads/** mapped to file:uploads/");
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations("file:uploads/");
    }

}

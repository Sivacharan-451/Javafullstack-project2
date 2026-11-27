
package com.example.campusconnect.config;

import java.util.Arrays;

import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.http.HttpMethod;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(
            JwtAuthenticationFilter jwtAuthenticationFilter) {

        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    // =====================================
    // CORS CONFIGURATION
    // =====================================

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        // Allow React frontend
        configuration.setAllowedOrigins(
            Arrays.asList("http://localhost:5173")
        );

        // Allow required HTTP methods
        configuration.setAllowedMethods(
            Arrays.asList(
                "GET",
                "POST",
                "PUT",
                "PATCH",
                "DELETE",
                "OPTIONS"
            )
        );

        // Allow required request headers
        configuration.setAllowedHeaders(
            Arrays.asList(
                "Authorization",
                "Content-Type",
                "Accept"
            )
        );

        // JWT is sent through Authorization header, not cookies
        configuration.setAllowCredentials(false);

        // Cache preflight response for one hour
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }

    // =====================================
    // SECURITY FILTER CHAIN
    // =====================================

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http
            // Enable CORS
            .cors(cors -> cors
                .configurationSource(corsConfigurationSource())
            )

            .csrf(csrf -> csrf.disable())

            .authorizeHttpRequests(auth -> auth

                // Allow CORS preflight requests
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                // =====================================
                // 1. PUBLIC ENDPOINTS
                // =====================================

                .requestMatchers(
                    "/api/users/register",
                    "/api/users/login"
                ).permitAll()


                // =====================================
                // 2. ATTACHMENT ENDPOINTS
                // =====================================

                .requestMatchers(
                    HttpMethod.GET,
                    "/api/complaints/*/attachments"
                ).hasAnyRole("STUDENT", "STAFF", "ADMIN")

                .requestMatchers(
                    HttpMethod.POST,
                    "/api/complaints/*/attachments"
                ).hasAnyRole("STUDENT", "STAFF", "ADMIN")

                .requestMatchers(
                    HttpMethod.GET,
                    "/api/complaints/*/attachments/*/download"
                ).hasAnyRole("STUDENT", "STAFF", "ADMIN")


                // =====================================
                // 3. STUDENT ENDPOINTS
                // =====================================

                .requestMatchers(
                    HttpMethod.GET,
                    "/api/complaints/my",
                    "/api/complaints/my/**"
                ).hasRole("STUDENT")

                .requestMatchers(
                    HttpMethod.POST,
                    "/api/complaints"
                ).hasRole("STUDENT")

                .requestMatchers(
                    HttpMethod.DELETE,
                    "/api/complaints/*/attachments/*"
                ).hasAnyRole("STUDENT", "STAFF", "ADMIN")


                // =====================================
                // 4. STAFF AND ADMIN ENDPOINTS
                // =====================================

                .requestMatchers(
                    HttpMethod.GET,
                    "/api/complaints/assigned",
                    "/api/complaints/assigned/**"
                ).hasAnyRole("STAFF", "ADMIN")

                .requestMatchers(
                    HttpMethod.PUT,
                    "/api/complaints/*/status"
                ).hasAnyRole("STAFF", "ADMIN")


                // =====================================
                // 5. ADMIN ENDPOINTS
                // =====================================
                

                // Allow authenticated users to view their own profile
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/users/me"
                ).hasAnyRole("STUDENT", "STAFF", "ADMIN")

                
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/complaints/*/assign"
                ).hasRole("ADMIN")

                .requestMatchers(
                    "/api/users/**"
                ).hasRole("ADMIN")

                .requestMatchers(
                    HttpMethod.DELETE,
                    "/api/complaints/**"
                ).hasRole("ADMIN")



// =====================================
// COMPLAINT COMMENTS ENDPOINTS
// =====================================

// Students, assigned staff and admins can view comments
.requestMatchers(
    HttpMethod.GET,
    "/api/complaints/*/comments"
).hasAnyRole("STUDENT", "STAFF", "ADMIN")

// Students, assigned staff and admins can add comments
.requestMatchers(
    HttpMethod.POST,
    "/api/complaints/*/comments"
).hasAnyRole("STUDENT", "STAFF", "ADMIN")



                // =====================================
                // 6. COMPLAINT ACCESS BY ID
                // =====================================

                .requestMatchers(
                    HttpMethod.GET,
                    "/api/complaints/*"
                ).hasAnyRole("STUDENT", "STAFF", "ADMIN")

                .requestMatchers(
                    HttpMethod.GET,
                    "/api/complaints/**"
                ).hasAnyRole("ADMIN", "STAFF")

                .requestMatchers(
                    HttpMethod.PUT,
                    "/api/complaints/**"
                ).hasRole("ADMIN")


                // =====================================
                // 7. REMAINING ENDPOINTS
                // =====================================

                .anyRequest().authenticated()
            )

            // Stateless session management
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )

            // Disable default authentication mechanisms
            .httpBasic(basic -> basic.disable())
            .formLogin(form -> form.disable())

            // Add JWT authentication filter
            .addFilterBefore(
                jwtAuthenticationFilter,
                UsernamePasswordAuthenticationFilter.class
            );

        return http.build();
    }

    // =====================================
    // PREVENT DUPLICATE FILTER REGISTRATION
    // =====================================

    @Bean
    public FilterRegistrationBean<JwtAuthenticationFilter>
            jwtFilterRegistration(JwtAuthenticationFilter filter) {

        FilterRegistrationBean<JwtAuthenticationFilter> registration =
                new FilterRegistrationBean<>(filter);

        registration.setEnabled(false);

        return registration;
    }
}

package com.dnrs.security;

import java.io.IOException;
import java.util.List;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JwtRequestFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final CustomUserDetailsService userDetailsService;

    public JwtRequestFilter(
            JwtService jwtService,
            CustomUserDetailsService userDetailsService) {

        this.jwtService = jwtService;
        this.userDetailsService = userDetailsService;
    }
@Override
protected void doFilterInternal(
        HttpServletRequest request,
        HttpServletResponse response,
        FilterChain filterChain)
        throws ServletException, IOException {

    String authHeader = request.getHeader("Authorization");

    // 1. Check whether Authorization header exists
    if (authHeader == null || !authHeader.startsWith("Bearer ")) {
        filterChain.doFilter(request, response);
        return;
    }

    // 2. Extract JWT token
    String token = authHeader.substring(7);

    // 3. Validate JWT token
    if (!jwtService.isTokenValid(token)) {
        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.setContentType("application/json");

        response.getWriter().write(
            "{\"status\":401,\"error\":\"Unauthorized\","
            + "\"message\":\"Invalid or expired JWT token\"}"
        );
        return;
    }

    // 4. Extract email from token
    String email = jwtService.extractEmail(token);

    // 5. Check whether authentication already exists
    if (SecurityContextHolder.getContext().getAuthentication() == null) {

        try {
            // 6. Load current user from database
            UserDetails userDetails =
                    userDetailsService.loadUserByUsername(email);

            // 7. Create authentication object
            UsernamePasswordAuthenticationToken authentication =
                    new UsernamePasswordAuthenticationToken(
                            userDetails,
                            null,
                            userDetails.getAuthorities()
                    );

            // 8. Store authentication in SecurityContext
            SecurityContextHolder.getContext()
                    .setAuthentication(authentication);
            System.out.println("Authenticated user: " + email);
            System.out.println("User authorities: " + userDetails.getAuthorities());
        } catch (UsernameNotFoundException ex) {

            SecurityContextHolder.clearContext();

            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json");

            response.getWriter().write(
                "{\"status\":401,\"error\":\"Unauthorized\","
                + "\"message\":\"User no longer exists\"}"
            );
            return;
        }
    }

    // 9. Continue filter chain
    filterChain.doFilter(request, response);
}

}
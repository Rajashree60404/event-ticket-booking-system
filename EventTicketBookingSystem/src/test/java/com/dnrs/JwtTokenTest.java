package com.dnrs;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import com.dnrs.security.JwtService;

public class JwtTokenTest {
	 private JwtService jwtService;

	    private final String secret =
	            "ThisIsMySecretKeyForEventBooking2026Secure";

	    @BeforeEach
	    void setUp() {
	        jwtService = new JwtService(secret, 86400000);
	    }

	    @Test
	    void shouldGenerateValidToken() {

	        String token = jwtService.generateToken(
	                "test@example.com", "USER");

	        assertNotNull(token);
	        assertTrue(jwtService.isTokenValid(token));
	    }

	    @Test
	    void shouldExtractEmailFromToken() {

	        String token = jwtService.generateToken(
	                "test@example.com", "USER");

	        assertEquals(
	                "test@example.com",
	                jwtService.extractEmail(token)
	        );
	    }

	    @Test
	    void shouldExtractRoleFromToken() {

	        String token = jwtService.generateToken(
	                "test@example.com", "ADMIN");

	        assertEquals("ADMIN", jwtService.extractRole(token));
	    }

	    @Test
	    void shouldRejectInvalidToken() {

	        assertFalse(
	                jwtService.isTokenValid("invalid-token")
	        );
	    }

	    @Test
	    void shouldRejectExpiredToken() {

	        JwtService expiredJwtService =
	                new JwtService(secret, -1000);

	        String token = expiredJwtService.generateToken(
	                "test@example.com", "USER");

	        assertFalse(expiredJwtService.isTokenValid(token));
	    }
}

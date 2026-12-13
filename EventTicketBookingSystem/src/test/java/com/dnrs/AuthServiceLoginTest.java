package com.dnrs;

import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.junit.jupiter.MockitoExtension;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;
import static org.mockito.ArgumentMatchers.anyString;

import com.dnrs.dto.LoginRequest;
import com.dnrs.entity.User;
import com.dnrs.enums.Role;
import com.dnrs.repository.UserRepo;
import com.dnrs.security.JwtService;
import com.dnrs.service.impl.AuthServiceImpl;

@ExtendWith(MockitoExtension.class)
class AuthServiceLoginTest {

    @Mock
    private UserRepo userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @InjectMocks
    private AuthServiceImpl authService;

    @Test
    void shouldLoginSuccessfully() {

        LoginRequest request = new LoginRequest(
                "test@example.com",
                "Java@12345"
        );

        User user = new User();
        user.setId(1L);
        user.setName("Test User");
        user.setEmail("test@example.com");
        user.setPassword("encryptedPassword");
        user.setRole(Role.USER);

        when(userRepository.findByEmail(request.email()))
                .thenReturn(Optional.of(user));

        when(passwordEncoder.matches(
                request.password(), user.getPassword()))
                .thenReturn(true);

        when(jwtService.generateToken(
                user.getEmail(), user.getRole().name()))
                .thenReturn("test-jwt-token");

        var response = authService.login(request);

        assertEquals("Login successful", response.message());
        assertEquals("test-jwt-token", response.token());
        assertEquals("test@example.com", response.email());

        verify(jwtService).generateToken(
                "test@example.com", "USER");
    }

    @Test
    void shouldRejectInvalidPassword() {

        LoginRequest request = new LoginRequest(
                "test@example.com",
                "WrongPassword"
        );

        User user = new User();
        user.setEmail("test@example.com");
        user.setPassword("encryptedPassword");

        when(userRepository.findByEmail(request.email()))
                .thenReturn(Optional.of(user));

        when(passwordEncoder.matches(
                request.password(), user.getPassword()))
                .thenReturn(false);

        assertThrows(
                ResponseStatusException.class,
                () -> authService.login(request)
        );

        verify(jwtService, never()).generateToken(
                anyString(), anyString());
        
        assertEquals(
        	    HttpStatus.UNAUTHORIZED,
        	    assertThrows(
        	        ResponseStatusException.class,
        	        () -> authService.login(request)
        	    ).getStatusCode()
        	);
    }
}

package com.dnrs.service;


import com.dnrs.dto.AuthResponse;
import com.dnrs.dto.LoginRequest;
import com.dnrs.dto.LoginResponse;
import com.dnrs.dto.RegisterRequest;

public interface AuthService {

    public AuthResponse register(RegisterRequest request);
    
    public LoginResponse login(LoginRequest request);
}

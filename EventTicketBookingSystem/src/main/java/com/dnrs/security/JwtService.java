package com.dnrs.security;

import java.nio.charset.StandardCharsets;
import java.util.Date;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@Component
public class JwtService {
	private final SecretKey secretKey;
	private final long expirationTime;

	public JwtService(@Value("${jwt.secret}") String secret, @Value("${jwt.expiration}") long expirationTime) {

		this.secretKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));

		this.expirationTime = expirationTime;
	}

	public String generateToken(String email, String role) {

		Date now = new Date();
		Date expiry = new Date(now.getTime() + expirationTime);

		return Jwts.builder().subject(email).claim("role", role).issuedAt(now).expiration(expiry).signWith(secretKey)
				.compact();
	}

	private Claims extractClaims(String token) {
		return Jwts.parser().verifyWith(secretKey).build().parseSignedClaims(token).getPayload();
	}

	public String extractEmail(String token) {
		return extractClaims(token).getSubject();
	}

	public String extractRole(String token) {
		return extractClaims(token).get("role", String.class);
	}

	public boolean isTokenValid(String token) {
		try {
			Claims claims = extractClaims(token);

			return claims.getExpiration().after(new Date());

		} catch (JwtException | IllegalArgumentException e) {
			return false;
		}
	}

}

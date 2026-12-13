package com.dnrs.dto;

public record LoginResponse(
		  String message,
	        String token,
	        String name,
	        String email,
	        String role	) {

}

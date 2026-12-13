package com.dnrs.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
	    @NotBlank String name,

	    @NotBlank
	    @Email
	    String email,

	    @NotBlank
	    @Pattern(
	        regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).{8,}$",
	        message = "Password must contain at least 8 characters, uppercase, lowercase and numbers"
	    )
	    String password
	) {}



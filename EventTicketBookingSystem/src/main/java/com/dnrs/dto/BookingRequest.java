package com.dnrs.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record BookingRequest(
		 @NotNull(message = "Ticket quantity is required")
	        @Min(value = 1, message = "At least one ticket must be booked")
	        Integer tickets) {

}

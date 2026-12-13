package com.dnrs.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.dnrs.enums.EventCategory;

public record EventResponse(
		 Long id,
		    String eventCode,
		    String name,
		    String venue,
		    EventCategory category,
		    LocalDateTime eventDateTime,
		    BigDecimal ticketPrice,
		    Integer totalSeats,
		    Integer availableSeats,
		    String imageUrl) {

}

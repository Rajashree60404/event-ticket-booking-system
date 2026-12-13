package com.dnrs.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.dnrs.enums.BookingStatus;

public record BookingResponse(
		  Long bookingId,
	        Long eventId,
	        String eventName,
	        Integer tickets,
	        BigDecimal totalPrice,
	        LocalDateTime bookingDateTime,
	        BookingStatus status	) {

}

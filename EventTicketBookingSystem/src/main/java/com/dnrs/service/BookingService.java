package com.dnrs.service;

import java.util.List;

import com.dnrs.dto.BookingRequest;
import com.dnrs.dto.BookingResponse;

public interface BookingService {

	 BookingResponse bookTickets(Long eventId, BookingRequest request);

	    List<BookingResponse> getMyBookings();

	    BookingResponse cancelBooking(Long bookingId);}

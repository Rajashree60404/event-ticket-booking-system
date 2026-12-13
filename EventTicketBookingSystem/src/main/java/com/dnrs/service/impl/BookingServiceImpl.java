package com.dnrs.service.impl;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.dnrs.dto.BookingRequest;
import com.dnrs.dto.BookingResponse;
import com.dnrs.entity.Booking;
import com.dnrs.entity.Event;
import com.dnrs.entity.User;
import com.dnrs.enums.BookingStatus;
import com.dnrs.repository.BookingRepo;
import com.dnrs.repository.EventRepo;
import com.dnrs.repository.UserRepo;
import com.dnrs.service.BookingService;

import lombok.AllArgsConstructor;

@Service
@Transactional
@AllArgsConstructor
public class BookingServiceImpl implements BookingService {

	private final BookingRepo bookingRepo;
	private final EventRepo eventRepo;
	private final UserRepo userRepo;

	private User getCurrentUser() {

		Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

		if (authentication == null || !authentication.isAuthenticated()
				|| "anonymousUser".equals(authentication.getPrincipal())) {
			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Please login first");
		}

		return userRepo.findByEmail(authentication.getName())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
	}

	// Book tickets
	@Override
	public BookingResponse bookTickets(Long eventId, BookingRequest request) {

		if (request == null || request.tickets() == null || request.tickets() < 1) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "At least one ticket must be booked");
		}
		
		 if (request == null || request.tickets() == null || request.tickets() < 1) {
		        throw new ResponseStatusException(
		                HttpStatus.BAD_REQUEST,
		                "At least one ticket must be booked"
		        );
		    }


		User user = getCurrentUser();

		// Lock event row to prevent overselling
		Event event = eventRepo.findByIdWithLock(eventId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found"));

		if (!event.getEventDateTime().isAfter(LocalDateTime.now())) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot book tickets for a past event");
		}

		if (event.getAvailableSeats() < request.tickets()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Not enough seats available");
		}

		// Calculate total price
		BigDecimal totalPrice = event.getTicketPrice().multiply(BigDecimal.valueOf(request.tickets()));

		// Reduce available seats
		event.setAvailableSeats(event.getAvailableSeats() - request.tickets());

		eventRepo.save(event);

		// Create booking
		Booking booking = new Booking();
		booking.setUser(user);
		booking.setEvent(event);
		booking.setTickets(request.tickets());
		booking.setTotalPrice(totalPrice);
		booking.setBookingDateTime(LocalDateTime.now());
		booking.setStatus(BookingStatus.CONFIRMED);

		Booking savedBooking = bookingRepo.save(booking);

		return mapToResponse(savedBooking);
	}

	// View current user's bookings
	@Override
	@Transactional(readOnly = true)
	public List<BookingResponse> getMyBookings() {

		User user = getCurrentUser();

		return bookingRepo.findByUserOrderByBookingDateTimeDesc(user).stream().map(this::mapToResponse).toList();
	}

	// Cancel booking

	@Override
	public BookingResponse cancelBooking(Long bookingId) {

		User user = getCurrentUser();

		// 1. Find booking and verify ownership
		Booking preliminaryBooking = bookingRepo.findByIdAndUser(bookingId, user)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found"));

		// 2. Lock the event first (consistent lock order)
		Event event = eventRepo.findByIdWithLock(preliminaryBooking.getEvent().getId())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found"));

		// 3. Lock and re-fetch the booking
		Booking booking = bookingRepo.findByIdAndUserWithLock(bookingId, user)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found"));

		// 4. Check booking status
		if (booking.getStatus() == BookingStatus.CANCELLED) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Booking is already cancelled");
		}

		// 5. Check event date
		if (!event.getEventDateTime().isAfter(LocalDateTime.now())) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
					"Cannot cancel booking after the event has started");
		}

		// 6. Restore seats
		event.setAvailableSeats(Math.addExact(event.getAvailableSeats(), booking.getTickets()));

		eventRepo.save(event);

		// 7. Update booking status
		booking.setStatus(BookingStatus.CANCELLED);

		Booking updatedBooking = bookingRepo.save(booking);

		return mapToResponse(updatedBooking);
	}

	// Convert entity to response DTO
	private BookingResponse mapToResponse(Booking booking) {

		return new BookingResponse(booking.getId(), booking.getEvent().getId(), booking.getEvent().getName(),
				booking.getTickets(), booking.getTotalPrice(), booking.getBookingDateTime(), booking.getStatus());
	}
}

package com.dnrs.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

import com.dnrs.dto.BookingRequest;
import com.dnrs.dto.BookingResponse;
import com.dnrs.service.BookingService;

@RestController
@RequestMapping("/api")
public class BookingController {

    private final BookingService bookingService;

    // Constructor injection
    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    // USER: Book tickets
    @PostMapping("/events/{eventId}/book")
    public ResponseEntity<BookingResponse> bookTickets(
            @PathVariable Long eventId,
            @Valid @RequestBody BookingRequest request) {

        BookingResponse response =
                bookingService.bookTickets(eventId, request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // USER: View own bookings
    @GetMapping("/bookings/me")
    public ResponseEntity<List<BookingResponse>> getMyBookings() {

        List<BookingResponse> bookings =
                bookingService.getMyBookings();

        return ResponseEntity.ok(bookings);
    }

    // USER: Cancel own booking
    @PostMapping("/bookings/{bookingId}/cancel")
    public ResponseEntity<BookingResponse> cancelBooking(
            @PathVariable Long bookingId) {

        BookingResponse response =
                bookingService.cancelBooking(bookingId);

        return ResponseEntity.ok(response);
    }
}
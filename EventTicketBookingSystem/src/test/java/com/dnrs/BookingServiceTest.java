package com.dnrs;



import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.web.server.ResponseStatusException;

import com.dnrs.dto.BookingRequest;
import com.dnrs.dto.BookingResponse;
import com.dnrs.entity.Booking;
import com.dnrs.entity.Event;
import com.dnrs.entity.User;
import com.dnrs.enums.BookingStatus;
import com.dnrs.enums.EventCategory;
import com.dnrs.repository.BookingRepo;
import com.dnrs.repository.EventRepo;
import com.dnrs.repository.UserRepo;
import com.dnrs.service.impl.BookingServiceImpl;

@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    @Mock
    private BookingRepo bookingRepo;

    @Mock
    private EventRepo eventRepo;

    @Mock
    private UserRepo userRepo;

    @InjectMocks
    private BookingServiceImpl bookingService;

    private User user;
    private Event event;

    @BeforeEach
    void setUp() {

        user = new User();
        user.setId(1L);
        user.setName("Test User");
        user.setEmail("user@example.com");

        event = new Event();
        event.setId(1L);
        event.setEventCode("EVT101");
        event.setName("Java Conference");
        event.setVenue("Bengaluru");
        event.setCategory(EventCategory.CONFERENCE);
        event.setEventDateTime(LocalDateTime.now().plusDays(10));
        event.setTicketPrice(new BigDecimal("500.00"));
        event.setTotalSeats(100);
        event.setAvailableSeats(10);

        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(
                        "user@example.com",
                        null,
                        List.of(new SimpleGrantedAuthority("ROLE_USER"))
                )
        );

        lenient().when(userRepo.findByEmail("user@example.com"))
                .thenReturn(Optional.of(user));
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    // Test 1: Successful booking
    @Test
    void bookTicketsSuccessfully() {

        when(eventRepo.findByIdWithLock(1L))
                .thenReturn(Optional.of(event));

        when(bookingRepo.save(any(Booking.class)))
                .thenAnswer(invocation -> {
                    Booking booking = invocation.getArgument(0);
                    booking.setId(1L);
                    return booking;
                });

        BookingRequest request = new BookingRequest(2);

        BookingResponse response =
                bookingService.bookTickets(1L, request);

        assertEquals(1L, response.bookingId());
        assertEquals(2, response.tickets());
        assertEquals(new BigDecimal("1000.00"), response.totalPrice());
        assertEquals(BookingStatus.CONFIRMED, response.status());

        assertEquals(8, event.getAvailableSeats());

        verify(eventRepo).findByIdWithLock(1L);
        verify(eventRepo).save(event);
        verify(bookingRepo).save(any(Booking.class));
    }

    // Test 2: Insufficient seats
    @Test
    void shouldRejectBookingWhenSeatsAreInsufficient() {

        event.setAvailableSeats(1);

        when(eventRepo.findByIdWithLock(1L))
                .thenReturn(Optional.of(event));

        BookingRequest request = new BookingRequest(2);

        assertThrows(
                ResponseStatusException.class,
                () -> bookingService.bookTickets(1L, request)
        );

        assertEquals(1, event.getAvailableSeats());

        verify(bookingRepo, never()).save(any(Booking.class));
        verify(eventRepo, never()).save(any(Event.class));
    }

    // Test 3: Past event
    @Test
    void shouldRejectBookingForPastEvent() {

        event.setEventDateTime(LocalDateTime.now().minusDays(1));

        when(eventRepo.findByIdWithLock(1L))
                .thenReturn(Optional.of(event));

        BookingRequest request = new BookingRequest(2);

        assertThrows(
                ResponseStatusException.class,
                () -> bookingService.bookTickets(1L, request)
        );

        verify(bookingRepo, never()).save(any(Booking.class));
        verify(eventRepo, never()).save(any(Event.class));
    }
    

    // Helper method to create a confirmed booking
    private Booking createConfirmedBooking() {

        Booking booking = new Booking();
        booking.setId(1L);
        booking.setUser(user);
        booking.setEvent(event);
        booking.setTickets(2);
        booking.setTotalPrice(new BigDecimal("1000.00"));
        booking.setBookingDateTime(LocalDateTime.now().minusHours(1));
        booking.setStatus(BookingStatus.CONFIRMED);

        return booking;
    }

    // Test 4: Successful cancellation
    @Test
    void cancelBookingSuccessfully() {

        Booking booking = createConfirmedBooking();

        // First fetch booking and verify ownership
        when(bookingRepo.findByIdAndUser(1L, user))
                .thenReturn(Optional.of(booking));

        // Lock event
        when(eventRepo.findByIdWithLock(1L))
                .thenReturn(Optional.of(event));

        // Lock booking
        when(bookingRepo.findByIdAndUserWithLock(1L, user))
                .thenReturn(Optional.of(booking));

        when(bookingRepo.save(any(Booking.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        BookingResponse response = bookingService.cancelBooking(1L);

        assertEquals(BookingStatus.CANCELLED, response.status());
        assertEquals(12, event.getAvailableSeats());

        verify(eventRepo).save(event);
        verify(bookingRepo).save(booking);
    }

    // Test 5: Reject cancellation if already cancelled
    @Test
    void shouldRejectAlreadyCancelledBooking() {

        Booking booking = createConfirmedBooking();
        booking.setStatus(BookingStatus.CANCELLED);

        when(bookingRepo.findByIdAndUser(1L, user))
        .thenReturn(Optional.of(booking));
        assertThrows(
                ResponseStatusException.class,
                () -> bookingService.cancelBooking(1L)
        );

        assertEquals(10, event.getAvailableSeats());

        verify(eventRepo, never()).save(any(Event.class));
        verify(bookingRepo, never()).save(any(Booking.class));
    }

    // Test 6: Reject cancellation after event starts
    @Test
    void shouldRejectCancellationAfterEventStarts() {

        Booking booking = createConfirmedBooking();
        event.setEventDateTime(LocalDateTime.now().minusMinutes(10));

        when(bookingRepo.findByIdAndUser(1L, user))
        .thenReturn(Optional.of(booking));
        when(eventRepo.findByIdWithLock(1L))
                .thenReturn(Optional.of(event));

        assertThrows(
                ResponseStatusException.class,
                () -> bookingService.cancelBooking(1L)
        );

        assertEquals(10, event.getAvailableSeats());

        verify(eventRepo, never()).save(any(Event.class));
        verify(bookingRepo, never()).save(any(Booking.class));
    }

    // Test 7: Reject cancellation by another user
    @Test
    void shouldRejectCancellationByAnotherUser() {

        when(bookingRepo.findByIdAndUser(1L, user))
                .thenReturn(Optional.empty());

        assertThrows(
                ResponseStatusException.class,
                () -> bookingService.cancelBooking(1L)
        );

        verify(eventRepo, never()).save(any(Event.class));
        verify(bookingRepo, never()).save(any(Booking.class));
    }
    // Test 8: View current user's booking history
    @Test
    void getMyBookingsSuccessfully() {

        Booking booking = createConfirmedBooking();

        when(bookingRepo.findByUserOrderByBookingDateTimeDesc(user))
                .thenReturn(List.of(booking));

        List<BookingResponse> responses =
                bookingService.getMyBookings();

        assertEquals(1, responses.size());
        assertEquals("Java Conference", responses.get(0).eventName());
        assertEquals(2, responses.get(0).tickets());
        assertEquals(BookingStatus.CONFIRMED, responses.get(0).status());

        verify(bookingRepo)
                .findByUserOrderByBookingDateTimeDesc(user);
    }

    
    @Test
    void bookTicketsShouldRejectZeroTickets() {
        BookingRequest request = new BookingRequest(0);

        assertThrows(ResponseStatusException.class,
                () -> bookingService.bookTickets(1L, request));

        verify(eventRepo, never()).findByIdWithLock(anyLong());
        verify(bookingRepo, never()).save(any(Booking.class));
    }
    
    @Test
    void bookTicketsShouldRejectNegativeTickets() {
        BookingRequest request = new BookingRequest(-2);

        assertThrows(ResponseStatusException.class,
                () -> bookingService.bookTickets(1L, request));

        verify(eventRepo, never()).findByIdWithLock(anyLong());
        verify(bookingRepo, never()).save(any(Booking.class));
    }
    
    @Test
    void bookTicketsShouldRejectWhenEventNotFound() {
        when(eventRepo.findByIdWithLock(99L))
                .thenReturn(Optional.empty());

        BookingRequest request = new BookingRequest(2);

        assertThrows(ResponseStatusException.class,
                () -> bookingService.bookTickets(99L, request));

        verify(eventRepo).findByIdWithLock(99L);
        verify(bookingRepo, never()).save(any(Booking.class));
    }
    
    @Test
    void cancelBookingShouldRejectWhenBookingNotFound() {
        when(bookingRepo.findByIdAndUser(99L, user))
                .thenReturn(Optional.empty());

        assertThrows(ResponseStatusException.class,
                () -> bookingService.cancelBooking(99L));

        verify(eventRepo, never()).findByIdWithLock(anyLong());
        verify(bookingRepo, never()).save(any(Booking.class));
    }
    
}


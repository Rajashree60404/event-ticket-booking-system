package com.dnrs;



import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.web.server.ResponseStatusException;

import com.dnrs.dto.AddSeatsRequest;
import com.dnrs.dto.EventRequest;
import com.dnrs.dto.EventResponse;
import com.dnrs.dto.EventSearchRequest;
import com.dnrs.entity.Event;
import com.dnrs.enums.EventCategory;
import com.dnrs.repository.EventRepo;
import com.dnrs.service.impl.EventServiceImpl;


@ExtendWith(MockitoExtension.class)
class EventServiceTest {

    @Mock
    private EventRepo eventRepo;

    @InjectMocks
    private EventServiceImpl eventService;

    private EventRequest createRequest() {
        return new EventRequest(
            "EVT101",
            "Java Conference",
            "Bengaluru",
            EventCategory.CONFERENCE,
            LocalDateTime.now().plusDays(10),
            new BigDecimal("1500.00"),
            100
        );
    }

    @Test
    void createEventSuccessfully() {

        EventRequest request = createRequest();
        String imageUrl = "https://example.com/event.jpg";

        when(eventRepo.existsByEventCode("EVT101"))
            .thenReturn(false);

        when(eventRepo.save(any(Event.class)))
            .thenAnswer(invocation -> invocation.getArgument(0));

        EventResponse response =
            eventService.createEvent(request, imageUrl);

        assertEquals("EVT101", response.eventCode());
        assertEquals("Java Conference", response.name());
        assertEquals(100, response.totalSeats());
        assertEquals(100, response.availableSeats());
        assertEquals(imageUrl, response.imageUrl());

        verify(eventRepo).save(any(Event.class));
    }

    @Test
    void createEventWithDuplicateEventCodeThrowsException() {

        EventRequest request = createRequest();

        when(eventRepo.existsByEventCode("EVT101"))
            .thenReturn(true);

        assertThrows(
            ResponseStatusException.class,
            () -> eventService.createEvent(request, null)
        );

        verify(eventRepo, never()).save(any(Event.class));
    }

    @Test
    void updateEventSuccessfully() {

        Event existingEvent = new Event();
        existingEvent.setId(1L);
        existingEvent.setEventCode("EVT101");
        existingEvent.setName("Old Event");
        existingEvent.setTotalSeats(50);
        existingEvent.setAvailableSeats(50);

        when(eventRepo.findById(1L))
            .thenReturn(Optional.of(existingEvent));

        when(eventRepo.save(any(Event.class)))
            .thenAnswer(invocation -> invocation.getArgument(0));

        EventResponse response =
            eventService.updateEvent(1L, createRequest(), null);

        assertEquals("Java Conference", response.name());
        assertEquals(100, response.totalSeats());
        assertEquals(100, response.availableSeats());

        verify(eventRepo).save(existingEvent);
    }

    @Test
    void addSeatsSuccessfully() {

        Event event = new Event();
        event.setId(1L);
        event.setTotalSeats(100);
        event.setAvailableSeats(70);

        when(eventRepo.findById(1L))
            .thenReturn(Optional.of(event));

        when(eventRepo.save(any(Event.class)))
            .thenAnswer(invocation -> invocation.getArgument(0));

        EventResponse response =
            eventService.addSeats(1L, new AddSeatsRequest(50));

        assertEquals(150, response.totalSeats());
        assertEquals(120, response.availableSeats());

        verify(eventRepo).save(event);
    }

    @Test
    void deleteEventSuccessfully() {

        Event event = new Event();
        event.setId(1L);

        when(eventRepo.findById(1L))
            .thenReturn(Optional.of(event));

        eventService.deleteEvent(1L);

        verify(eventRepo).delete(event);
    }

    @Test
    void getUpcomingEventsSuccessfully() {

        Event event = new Event();
        event.setId(1L);
        event.setEventCode("EVT101");
        event.setName("Java Conference");
        event.setTotalSeats(100);
        event.setAvailableSeats(80);

        when(eventRepo
            .findByEventDateTimeAfterOrderByEventDateTimeAsc(
                any(LocalDateTime.class)
            ))
            .thenReturn(List.of(event));

        List<EventResponse> responses =
            eventService.getUpcomingEvents();

        assertEquals(1, responses.size());
        assertEquals("Java Conference", responses.get(0).name());
    }

    @Test
    void searchEventsSuccessfully() {

        Event event = new Event();
        event.setId(1L);
        event.setEventCode("EVT101");
        event.setName("Java Conference");
        event.setVenue("Bengaluru");
        event.setCategory(EventCategory.CONFERENCE);
        event.setEventDateTime(LocalDateTime.now().plusDays(10));
        event.setTicketPrice(new BigDecimal("1500.00"));
        event.setTotalSeats(100);
        event.setAvailableSeats(80);

        EventSearchRequest request = new EventSearchRequest(
                "Java",
                "Bengaluru",
                EventCategory.CONFERENCE,
                null,  // dateFrom
                null,  // dateTo
                new BigDecimal("500"),
                new BigDecimal("2000")
        );

        when(eventRepo.findAll(
            org.mockito.ArgumentMatchers
                .<Specification<Event>>any()
        )).thenReturn(List.of(event));

        List<EventResponse> responses =
            eventService.searchEvents(request);

        assertEquals(1, responses.size());
        assertEquals("Java Conference", responses.get(0).name());

        verify(eventRepo).findAll(
            org.mockito.ArgumentMatchers
                .<Specification<Event>>any()
        );
    }
}




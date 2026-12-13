package com.dnrs.service.impl;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.dnrs.dto.AddSeatsRequest;
import com.dnrs.dto.EventRequest;
import com.dnrs.dto.EventResponse;
import com.dnrs.dto.EventSearchRequest;
import com.dnrs.entity.Event;
import com.dnrs.repository.EventRepo;
import com.dnrs.service.EventService;

import org.springframework.transaction.annotation.Transactional;
import lombok.AllArgsConstructor;

@Service
@AllArgsConstructor
public class EventServiceImpl implements EventService {
	 private final EventRepo eventRepo;

	    

	    // ADMIN: Create event

@Override
@PreAuthorize("hasRole('ADMIN')")
public EventResponse createEvent(EventRequest request, String imageUrl) {

    if (!request.eventDateTime().isAfter(LocalDateTime.now())) {
        throw new ResponseStatusException(
            HttpStatus.BAD_REQUEST,
            "Event date must be in the future"
        );
    }

    if (eventRepo.existsByEventCode(request.eventCode())) {
        throw new ResponseStatusException(
            HttpStatus.CONFLICT,
            "Event code already exists"
        );
    }

    Event event = new Event();

    event.setEventCode(request.eventCode());
    event.setName(request.name());
    event.setVenue(request.venue());
    event.setCategory(request.category());
    event.setEventDateTime(request.eventDateTime());
    event.setTicketPrice(request.ticketPrice());

    event.setTotalSeats(request.totalSeats());
    event.setAvailableSeats(request.totalSeats());

    // Save Cloudinary image URL
    event.setImageUrl(imageUrl);

    Event savedEvent = eventRepo.save(event);

    return mapToResponse(savedEvent);
}


	    // ADMIN: Update event

@Override
@PreAuthorize("hasRole('ADMIN')")
public EventResponse updateEvent(
        Long id, EventRequest request, String imageUrl) {

    Event event = getEventById(id);

    if (!request.eventDateTime().isAfter(LocalDateTime.now())) {
        throw new ResponseStatusException(
            HttpStatus.BAD_REQUEST,
            "Event date must be in the future"
        );
    }

    // Check duplicate event code only if changed
    if (!event.getEventCode().equals(request.eventCode())
            && eventRepo.existsByEventCode(request.eventCode())) {

        throw new ResponseStatusException(
            HttpStatus.CONFLICT,
            "Event code already exists"
        );
    }

    // Calculate already-booked seats
    int bookedSeats =
            event.getTotalSeats() - event.getAvailableSeats();

    if (request.totalSeats() < bookedSeats) {
        throw new ResponseStatusException(
            HttpStatus.BAD_REQUEST,
            "Total seats cannot be less than already booked seats"
        );
    }

    event.setEventCode(request.eventCode());
    event.setName(request.name());
    event.setVenue(request.venue());
    event.setCategory(request.category());
    event.setEventDateTime(request.eventDateTime());
    event.setTicketPrice(request.ticketPrice());

    event.setTotalSeats(request.totalSeats());

    // Preserve existing bookings
    event.setAvailableSeats(
            request.totalSeats() - bookedSeats
    );

    // Replace image only when a new image is uploaded
    if (imageUrl != null && !imageUrl.isBlank()) {
        event.setImageUrl(imageUrl);
    }

    Event updatedEvent = eventRepo.save(event);

    return mapToResponse(updatedEvent);
}


	    // ADMIN: Delete event
	    @Override
	    @PreAuthorize("hasRole('ADMIN')")
	    public void deleteEvent(Long id) {

	        Event event = getEventById(id);

	        eventRepo.delete(event);
	    }

	    // ADMIN: Add additional seats
	    @Override
	    @PreAuthorize("hasRole('ADMIN')")
	    public EventResponse addSeats(
	            Long id, AddSeatsRequest request) {

	        if (request.seats() == null || request.seats() < 1) {
	            throw new ResponseStatusException(
	                HttpStatus.BAD_REQUEST,
	                "Number of seats must be at least 1"
	            );
	        }

	        Event event = getEventById(id);

	        try {
	            event.setTotalSeats(
	                Math.addExact(event.getTotalSeats(), request.seats())
	            );

	            event.setAvailableSeats(
	                Math.addExact(event.getAvailableSeats(), request.seats())
	            );
	        } catch (ArithmeticException ex) {
	            throw new ResponseStatusException(
	                HttpStatus.BAD_REQUEST,
	                "Seat count exceeds the supported limit",
	                ex
	            );
	        }

	        Event updatedEvent = eventRepo.save(event);

	        return mapToResponse(updatedEvent);
	    }

	    // Authenticated users: View upcoming events
	    @Override
	    @Transactional(readOnly = true)
	    public List<EventResponse> getUpcomingEvents() {

	        List<Event> events =
	            eventRepo.findByEventDateTimeAfterOrderByEventDateTimeAsc(
	                LocalDateTime.now()
	            );

	        return events.stream()
	                .map(this::mapToResponse)
	                .toList();
	    }

	    // Reusable method to find an event
	    private Event getEventById(Long id) {

	        return eventRepo.findById(id)
	            .orElseThrow(() -> new ResponseStatusException(
	                HttpStatus.NOT_FOUND,
	                "Event not found with ID: " + id
	            ));
	    }

	    // Convert Entity into Response DTO
	    private EventResponse mapToResponse(Event event) {

	        return new EventResponse(
	            event.getId(),
	            event.getEventCode(),
	            event.getName(),
	            event.getVenue(),
	            event.getCategory(),
	            event.getEventDateTime(),
	            event.getTicketPrice(),
	            event.getTotalSeats(),
	            event.getAvailableSeats(),
	            event.getImageUrl()
	        );
	    }

		
	    @Override
	    @Transactional(readOnly = true)
	    public List<EventResponse> searchEvents(EventSearchRequest request) {

	        // 1. Validate price range
	        if (request.minPrice() != null
	                && request.maxPrice() != null
	                && request.minPrice().compareTo(request.maxPrice()) > 0) {

	            throw new ResponseStatusException(
	                    HttpStatus.BAD_REQUEST,
	                    "Minimum price cannot be greater than maximum price"
	            );
	        }

	        // 2. Validate date range
	        if (request.dateFrom() != null
	                && request.dateTo() != null
	                && request.dateFrom().isAfter(request.dateTo())) {

	            throw new ResponseStatusException(
	                    HttpStatus.BAD_REQUEST,
	                    "Start date cannot be after end date"
	            );
	        }

	        LocalDateTime now = LocalDateTime.now();

	        // 3. Start with a condition that matches all events
	        Specification<Event> specification =
	                (root, query, cb) -> cb.conjunction();

	        // 4. Search by event name
	        if (request.name() != null && !request.name().isBlank()) {

	            String name = "%" + request.name().trim().toLowerCase() + "%";

	            specification = specification.and(
	                    (root, query, cb) ->
	                            cb.like(cb.lower(root.get("name")), name)
	            );
	        }

	        // 5. Search by venue
	        if (request.venue() != null && !request.venue().isBlank()) {

	            String venue = "%" + request.venue().trim().toLowerCase() + "%";

	            specification = specification.and(
	                    (root, query, cb) ->
	                            cb.like(cb.lower(root.get("venue")), venue)
	            );
	        }

	        // 6. Search by category
	        if (request.category() != null) {

	            specification = specification.and(
	                    (root, query, cb) ->
	                            cb.equal(root.get("category"), request.category())
	            );
	        }

	        // 7. Search by start date
	        if (request.dateFrom() != null) {

	            LocalDateTime startDate = request.dateFrom().atStartOfDay();

	            specification = specification.and(
	                    (root, query, cb) ->
	                            cb.greaterThanOrEqualTo(
	                                    root.get("eventDateTime"), startDate)
	            );
	        }

	        // 8. Search by end date
	        if (request.dateTo() != null) {

	            LocalDateTime endDate =
	                    request.dateTo().plusDays(1).atStartOfDay();

	            specification = specification.and(
	                    (root, query, cb) ->
	                            cb.lessThan(
	                                    root.get("eventDateTime"), endDate)
	            );
	        }

	        // 9. Minimum ticket price
	        if (request.minPrice() != null) {

	            specification = specification.and(
	                    (root, query, cb) ->
	                            cb.greaterThanOrEqualTo(
	                                    root.get("ticketPrice"), request.minPrice())
	            );
	        }

	        // 10. Maximum ticket price
	        if (request.maxPrice() != null) {

	            specification = specification.and(
	                    (root, query, cb) ->
	                            cb.lessThanOrEqualTo(
	                                    root.get("ticketPrice"), request.maxPrice())
	            );
	        }

	        // 11. Return only upcoming events
	        specification = specification.and(
	                (root, query, cb) ->
	                        cb.greaterThan(root.get("eventDateTime"), now)
	        );

	        // 12. Fetch, sort and convert to response DTO
	        return eventRepo.findAll(specification)
	                .stream()
	                .sorted(Comparator.comparing(Event::getEventDateTime))
	                .map(this::mapToResponse)
	                .toList();
	    }


	}


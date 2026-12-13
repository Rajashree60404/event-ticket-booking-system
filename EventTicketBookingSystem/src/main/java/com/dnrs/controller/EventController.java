package com.dnrs.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import org.springframework.security.access.prepost.PreAuthorize;

import com.dnrs.dto.AddSeatsRequest;
import com.dnrs.dto.EventRequest;
import com.dnrs.dto.EventResponse;
import com.dnrs.dto.EventSearchRequest;
import com.dnrs.service.CloudinaryService;
import com.dnrs.service.EventService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/events")
public class EventController {

    private final EventService eventService;
    private final CloudinaryService cloudinaryService;

    public EventController(
            EventService eventService,
            CloudinaryService cloudinaryService) {

        this.eventService = eventService;
        this.cloudinaryService = cloudinaryService;
    }

    // ADMIN: Create event with image
 // ADMIN: Create event with optional image
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<EventResponse> createEvent(

            @Valid @RequestPart("event") EventRequest request,

            @RequestPart(value = "image", required = false)
            MultipartFile image) {

        String imageUrl = null;

        if (image != null && !image.isEmpty()) {
            imageUrl = cloudinaryService.uploadImage(image);
        }

        EventResponse response =
                eventService.createEvent(request, imageUrl);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // ADMIN: Update event with optional new image
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<EventResponse> updateEvent(
            @PathVariable Long id,
            @Valid @RequestPart("event") EventRequest request,
            @RequestPart(value = "image", required = false)
            MultipartFile image) {

        String imageUrl = null;

        if (image != null && !image.isEmpty()) {
            imageUrl = cloudinaryService.uploadImage(image);
        }

        EventResponse response =
                eventService.updateEvent(id, request, imageUrl);

        return ResponseEntity.ok(response);
    }

    // ADMIN: Delete event
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEvent(@PathVariable Long id) {

        eventService.deleteEvent(id);
        return ResponseEntity.noContent().build();
    }

    // ADMIN: Add additional seats
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/{id}/add-seats")
    public ResponseEntity<EventResponse> addSeats(
            @PathVariable Long id,
            @Valid @RequestBody AddSeatsRequest request) {

        EventResponse response = eventService.addSeats(id, request);
        return ResponseEntity.ok(response);
    }

    // Authenticated users: View upcoming events
    @GetMapping
    public ResponseEntity<List<EventResponse>> getUpcomingEvents() {

        return ResponseEntity.ok(eventService.getUpcomingEvents());
    }

    // Authenticated users: Search events
    @GetMapping("/search")
    public ResponseEntity<List<EventResponse>> searchEvents(
            @Valid @ModelAttribute EventSearchRequest request) {

        return ResponseEntity.ok(eventService.searchEvents(request));
    }
}

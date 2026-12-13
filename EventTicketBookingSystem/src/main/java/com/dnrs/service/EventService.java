package com.dnrs.service;

import java.util.List;

import com.dnrs.dto.AddSeatsRequest;
import com.dnrs.dto.EventRequest;
import com.dnrs.dto.EventResponse;
import com.dnrs.dto.EventSearchRequest;

public interface EventService {
	EventResponse createEvent(EventRequest request, String imageUrl);

    EventResponse updateEvent(Long id, EventRequest request,String imageUrl);

    void deleteEvent(Long id);

    EventResponse addSeats(Long id, AddSeatsRequest request);

    List<EventResponse> getUpcomingEvents();
    
    List<EventResponse> searchEvents(EventSearchRequest request);
}

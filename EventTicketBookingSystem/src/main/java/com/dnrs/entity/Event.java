package com.dnrs.entity;



import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.dnrs.enums.EventCategory;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.Data;

@Entity
@Table(name = "events",uniqueConstraints = {@UniqueConstraint(name = "uk_event_code",columnNames = "event_code" )    })
@Data
public class Event {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Size(max = 50)
    @Column(name = "event_code", nullable = false)
    private String eventCode;

    @NotBlank
    @Size(max = 150)
    @Column(nullable = false)
    private String name;

    @NotBlank
    @Size(max = 200)
    @Column(nullable = false)
    private String venue;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EventCategory category;

    @NotNull
    @Future
    @Column(nullable = false)
    private LocalDateTime eventDateTime;

    @NotNull(message = "Ticket price is required")
    @DecimalMin(value = "0.0", message = "Ticket price cannot be negative")
    @Digits(integer = 10, fraction = 2)
    private BigDecimal ticketPrice;

    @NotNull
    @Min(1)
    @Column(nullable = false)
    private Integer totalSeats;

    @NotNull
    @Min(0)
    @Column(nullable = false)
    private Integer availableSeats;

    @Column(length = 1000)
    private String imageUrl;
    
    
    public Event() {
    }

    // Validate seat counts before saving or updating
    @PrePersist
    @PreUpdate
    public void validateSeatCounts() {

        if (totalSeats != null && availableSeats != null) {

            if (availableSeats > totalSeats) {
                throw new IllegalArgumentException(
                    "Available seats cannot exceed total seats"
                );
            }

            if (availableSeats < 0) {
                throw new IllegalArgumentException(
                    "Available seats cannot be negative"
                );
            }
        }
    }

   
}
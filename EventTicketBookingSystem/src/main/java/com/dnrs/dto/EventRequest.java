package com.dnrs.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.dnrs.enums.EventCategory;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;


import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record EventRequest(

    @NotBlank
    @Size(max = 50)
    String eventCode,

    @NotBlank
    @Size(max = 150)
    String name,

    @NotBlank
    @Size(max = 200)
    String venue,

    @NotNull
    EventCategory category,

    @NotNull
    @Future
    LocalDateTime eventDateTime,

    @NotNull
    @DecimalMin(value = "0.0", message = "Ticket price cannot be negative")
    @Digits(integer = 10, fraction = 2)
    BigDecimal ticketPrice,

    @NotNull
    @Min(1)
    Integer totalSeats

) {}


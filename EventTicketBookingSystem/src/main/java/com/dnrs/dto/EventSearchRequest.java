package com.dnrs.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.dnrs.enums.EventCategory;

import jakarta.validation.constraints.DecimalMin;

public record EventSearchRequest(

	    String name,

	    String venue,

	    EventCategory category,

	    LocalDate dateFrom,

	    LocalDate dateTo,

	    BigDecimal minPrice,

	    BigDecimal maxPrice

	) {}

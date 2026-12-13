package com.dnrs.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record AddSeatsRequest(
		 @NotNull
		    @Min(1)
		    Integer seats) {

}

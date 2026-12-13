package com.dnrs.repository;

import java.util.*;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.dnrs.entity.Booking;
import com.dnrs.entity.User;

import jakarta.persistence.LockModeType;

public interface BookingRepo extends JpaRepository<Booking, Long>{
	 List<Booking> findByUserOrderByBookingDateTimeDesc(User user);

	    // Find a booking belonging to a particular user
	    Optional<Booking> findByIdAndUser(Long id, User user);
	    
	    @Lock(LockModeType.PESSIMISTIC_WRITE)
	    @Query("SELECT b FROM Booking b WHERE b.id = :id AND b.user = :user")
	    Optional<Booking> findByIdAndUserWithLock(
	            @Param("id") Long id,
	            @Param("user") User user
	    );
}

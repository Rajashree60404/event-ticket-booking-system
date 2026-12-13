package com.dnrs.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.dnrs.entity.Event;

import jakarta.persistence.LockModeType;

public interface EventRepo extends JpaRepository<Event, Long>, JpaSpecificationExecutor<Event> {

	Optional<Event> findByEventCode(String eventCode);

	boolean existsByEventCode(String eventCode);

	List<Event> findByEventDateTimeAfterOrderByEventDateTimeAsc(LocalDateTime currentDateTime);

	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("SELECT e FROM Event e WHERE e.id = :id")
	Optional<Event> findByIdWithLock(@Param("id") Long id);
}
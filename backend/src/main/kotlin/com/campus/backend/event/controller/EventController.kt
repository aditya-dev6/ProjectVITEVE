package com.campus.backend.event.controller

import com.campus.backend.event.data.toResponse
import com.campus.backend.event.dto.CreateEventRequest
import com.campus.backend.event.dto.EventResponse
import com.campus.backend.event.dto.UpdateEventRequest
import com.campus.backend.event.service.EventService
import com.campus.backend.security.enums.IsAdmin
import jakarta.validation.Valid
import jakarta.validation.constraints.Min
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.PositiveOrZero
import org.springframework.format.annotation.DateTimeFormat
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.validation.annotation.Validated
import org.springframework.web.bind.annotation.*
import java.time.LocalDate

@Validated
@RestController
@RequestMapping("/api/events")
class EventController(
    private val eventService: EventService
) {

    @GetMapping("/{id}")
    fun getEventById(
        @PathVariable @Min(value = 1, message = "Event id must be greater than 0") id: Long
    ): ResponseEntity<EventResponse> {
        return ResponseEntity.ok(eventService.findById(id).toResponse())
    }

    @GetMapping("/search")
    fun searchEventsByTitle(
        @RequestParam("title") @NotBlank(message = "Search title must not be blank") title: String
    ): ResponseEntity<List<EventResponse>> {
        return ResponseEntity.ok(eventService.findByEventName(title.trim()).map { it.toResponse() })
    }

    @GetMapping("/by-category")
    fun getEventsByCategory(
        @RequestParam("category") @NotBlank(message = "Category must not be blank") category: String
    ): ResponseEntity<List<EventResponse>> {
        return ResponseEntity.ok(eventService.findByCategory(category.trim()).map { it.toResponse() })
    }

    @GetMapping("/by-date")
    fun getEventsByStartDate(
        @RequestParam("startDate") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) startDate: LocalDate
    ): ResponseEntity<List<EventResponse>> {
        return ResponseEntity.ok(eventService.findByEventStartDate(startDate).map { it.toResponse() })
    }

    @GetMapping("/by-status")
    fun getEventsByStatus(
        @RequestParam("status") @NotBlank(message = "Status must not be blank") status: String
    ): ResponseEntity<List<EventResponse>> {
        return ResponseEntity.ok(eventService.findByEventStatus(status.trim()).map { it.toResponse() })
    }

    @GetMapping("/by-fees")
    fun getEventsByEntryFees(
        @RequestParam("fees") @PositiveOrZero(message = "Entry fees cannot be negative") fees: Int
    ): ResponseEntity<List<EventResponse>> {
        return ResponseEntity.ok(eventService.findByEntryFees(fees).map { it.toResponse() })
    }

    @IsAdmin
    @PostMapping
    fun createEvent(
        @Valid @RequestBody request: CreateEventRequest
    ): ResponseEntity<EventResponse> {
        val created = eventService.createEvent(request)
        return ResponseEntity.status(HttpStatus.CREATED).body(created.toResponse())
    }

    @IsAdmin
    @PatchMapping("/{id}")
    fun updateEvent(
        @PathVariable @Min(value = 1, message = "Event id must be greater than 0") id: Long,
        @Valid @RequestBody request: UpdateEventRequest
    ): ResponseEntity<EventResponse> {
        return ResponseEntity.ok(eventService.updateEvent(id, request).toResponse())
    }

    @IsAdmin
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    fun deleteEvent(
        @PathVariable @Min(value = 1, message = "Event id must be greater than 0") id: Long
    ) {
        eventService.deleteEvent(id)
    }
}

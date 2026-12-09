package com.campus.backend.event.repository

import com.campus.backend.event.data.EventCategory
import com.campus.backend.event.data.EventData
import com.campus.backend.event.data.EventStatus
import org.springframework.data.jpa.repository.JpaRepository
import java.time.LocalDate
import java.time.LocalDateTime

interface EventRepository : JpaRepository<EventData, Long> {
    fun findByEventTitleStartsWithIgnoreCase(eventTitle: String): List<EventData>

    fun findByCategory(category: EventCategory): List<EventData>

    fun findByStartAtDate(startDate: LocalDate): List<EventData>

    fun findByStatus(status: EventStatus): List<EventData>

    fun findByEntryFees(entryFees: Int): List<EventData>

    fun existsByEventTitleAndEventVenueAndStartAt(
        eventTitle: String,
        eventVenue: String,
        startAt: LocalDateTime
    ): Boolean

    fun existsByEventTitleAndEventVenueAndStartAtAndIdNot(
        eventTitle: String,
        eventVenue: String,
        startAt: LocalDateTime,
        id: Long
    ): Boolean
}

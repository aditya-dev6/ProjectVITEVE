package com.campus.backend.event.service

import com.campus.backend.common.RepositoryCode
import com.campus.backend.common.toEnumOrThrow
import com.campus.backend.event.data.EventCategory
import com.campus.backend.event.data.EventData
import com.campus.backend.event.data.EventStatus
import com.campus.backend.event.dto.CreateEventRequest
import com.campus.backend.event.dto.UpdateEventRequest
import com.campus.backend.event.exception.EventAlreadyExistsException
import com.campus.backend.event.exception.EventNotFoundException
import com.campus.backend.event.repository.EventRepository
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.LocalDate

@Transactional(readOnly = true)
@Service
class EventService(private val eventRepository: EventRepository) {
    @RepositoryCode
    fun findById(id: Long): EventData {
        return eventRepository.findById(id).orElseThrow {
            EventNotFoundException("Event with id $id was not found.")
        }
    }

    @RepositoryCode
    fun findByEventName(title: String): List<EventData> {
        return eventRepository.findByEventTitleStartsWithIgnoreCase(title)
    }

    @RepositoryCode
    fun findByCategory(category: String): List<EventData> {
        return eventRepository.findByCategory(category.toEnumOrThrow())
    }

    @RepositoryCode
    fun findByEventStartDate(startDate: LocalDate): List<EventData> {
        return eventRepository.findByStartAtDate(startDate)
    }

    @RepositoryCode
    fun findByEventStatus(status: String): List<EventData> {
        return eventRepository.findByStatus(status.toEnumOrThrow())
    }

    @RepositoryCode
    fun findByEntryFees(fees: Int): List<EventData> {
        return eventRepository.findByEntryFees(fees)
    }

    @RepositoryCode
    @Transactional
    fun createEvent(req: CreateEventRequest): EventData {
        if (eventRepository.existsByEventTitleAndEventVenueAndStartAt(
                req.title, req.venue, req.startAt
            )
        ) throw EventAlreadyExistsException("Event already exists")

        val event = EventData(
            eventTitle = req.title,
            eventDescription = req.description,
            category = req.category.toEnumOrThrow(),
            eventVenue = req.venue,
            startAt = req.startAt,
            endAt = req.endAt,
            totalCapacity = req.totalCapacity,
            status = req.status.toEnumOrThrow(),
            registrationDeadline = req.registrationDeadline
        )

        return eventRepository.save(event)
    }

    @RepositoryCode
    @Transactional
    fun updateEvent(id: Long, req: UpdateEventRequest): EventData {
        val existing = findById(id)

        if (eventRepository.existsByEventTitleAndEventVenueAndStartAtAndIdNot(
                req.title ?: existing.eventTitle, req.venue ?: existing.eventVenue, req.startAt ?: existing.startAt, id
            )
        ) throw EventAlreadyExistsException("Event already exists")

        req.title?.let { existing.eventTitle = it }
        req.description?.let { existing.eventDescription = it }
        req.category?.let { existing.category = it.toEnumOrThrow<EventCategory>() }
        req.venue?.let { existing.eventVenue = it }
        req.startAt?.let { existing.startAt = it }
        req.endAt?.let { existing.endAt = it }
        req.totalCapacity?.let { existing.totalCapacity = it }
        req.status?.let { existing.status = it.toEnumOrThrow<EventStatus>() }
        req.registrationDeadline?.let { existing.registrationDeadline = it }
        req.entryFees?.let { existing.entryFees = it }

        return eventRepository.save(existing)
    }

    @RepositoryCode
    @Transactional
    fun deleteEvent(id: Long) {
        eventRepository.delete(findById(id))
    }
}

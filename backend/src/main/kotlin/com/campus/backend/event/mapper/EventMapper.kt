package com.campus.backend.event.mapper

import com.campus.backend.event.data.EventData
import com.campus.backend.event.dto.EventResponse

fun EventData.toResponse(): EventResponse {
    return EventResponse(
        id = this.id!!,
        title = this.eventTitle,
        description = this.eventDescription,
        category = this.category.name,
        venue = this.eventVenue,
        startAt = this.startAt,
        endAt = this.endAt,
        totalCapacity = this.totalCapacity,
        status = this.status,
        registrationDeadline = this.registrationDeadline ?: this.endAt,
        entryFees = this.entryFees,
        createdAt = this.createdAt,
        updatedAt = this.updatedAt
    )
}

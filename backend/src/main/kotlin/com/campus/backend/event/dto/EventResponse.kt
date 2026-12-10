package com.campus.backend.event.dto

import java.time.LocalDateTime

data class EventResponse(
    val id: Long,
    val title: String,
    val description: String,
    val category: String,
    val venue: String,
    val startAt: LocalDateTime,
    val endAt: LocalDateTime,
    val totalCapacity: Int,
    val status: String,
    val registrationDeadline: LocalDateTime,
    val entryFees: Int,
    val createdAt: LocalDateTime,
    val updatedAt: LocalDateTime
)

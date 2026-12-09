package com.campus.backend.event.dto

import java.time.LocalDateTime

data class UpdateEventRequest(
    val title: String?,
    val description: String?,
    val category: String?,
    val venue: String?,
    val startAt: LocalDateTime?,
    val endAt: LocalDateTime?,
    val totalCapacity: Int?,
    val status: String?,
    val registrationDeadline: LocalDateTime?,
    val entryFees: Int?
)

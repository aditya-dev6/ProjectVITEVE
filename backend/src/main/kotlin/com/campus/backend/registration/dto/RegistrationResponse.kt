package com.campus.backend.registration.dto

import java.time.LocalDateTime

data class RegistrationResponse(
    val id: Long, val eventId: Long, val userCode: String, val registeredAt: LocalDateTime
)

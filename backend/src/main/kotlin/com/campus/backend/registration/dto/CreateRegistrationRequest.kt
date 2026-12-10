package com.campus.backend.registration.dto

import jakarta.validation.constraints.NotNull


data class CreateRegistrationRequest(
    @field:NotNull(message = "Event id is required") val eventId: Long,

    @field:NotNull(message = "User Code is required") val userCode: String
)

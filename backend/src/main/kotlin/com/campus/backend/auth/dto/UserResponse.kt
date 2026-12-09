package com.campus.backend.auth.dto

import java.time.LocalDateTime

// General user information
data class UserResponse(
    val id: Long?,
    val usercode: String,
    val fullname: String,
    val role: String,
    val email: String,
    val createdAt: LocalDateTime,
    val updatedAt: LocalDateTime,
)

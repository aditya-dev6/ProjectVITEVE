package com.campus.backend.auth.dto

// When user logs in
data class LoginResponse(
    val accessToken: String,
    val user: UserResponse,
)

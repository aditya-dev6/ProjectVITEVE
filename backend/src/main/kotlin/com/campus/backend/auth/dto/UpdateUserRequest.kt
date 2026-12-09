package com.campus.backend.auth.dto

import jakarta.validation.constraints.Email
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Size

data class UpdateUserRequest(
    @field:Size(
        min = 10,
        max = 10,
        message = "Usercode must be exactly 10 characters"
    )
    val usercode: String? = null,

    @field:Size(
        max = 100,
        message = "Full Name cannot exceed 100 characters"
    )
    val fullName: String? = null,

    @field:Email(message = "Invalid Email provided")
    val email: String? = null
)

data class ChangePasswordRequest(
    @field:NotBlank(message = "Current password cannot be blank")
    val currentPassword: String,

    @field:NotBlank
    @field:Size(min = 8, message = "Password must be at least 8 characters")
    val newPassword: String
)

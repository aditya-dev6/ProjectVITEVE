package com.campus.backend.auth.dto

import jakarta.validation.constraints.Email
import jakarta.validation.constraints.Size

data class UpdateAdminRequest(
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
    val fullname: String? = null,

    @field:Email(message = "Invalid Email provided")
    val email: String? = null
)

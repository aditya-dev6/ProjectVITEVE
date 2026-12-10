package com.campus.backend.auth.dto

import jakarta.validation.constraints.Email
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.NotNull
import jakarta.validation.constraints.Size

data class CreateAdminRequest(
    @field:Size(
        message = "Usercode is of invalid size", max = 10, min = 10
    ) @field:NotBlank(message = "Usercode cannot be blank") var usercode: String,

    @field:Size(
        message = "Full Name is of invalid size",
        max = 100,
    ) @field:NotBlank(message = "Full Name cannot be blank") val fullname: String,

    @field:Email(message = "Invalid Email provided") @field:NotNull(message = "Email cannot be null") @field:NotBlank(
        message = "Email cannot be blank"
    ) val email: String,

    @field:NotBlank(message = "Password cannot be blank") @field:Size(
        min = 8, message = "Password must be at least 8 characters long"
    ) val password: String
)

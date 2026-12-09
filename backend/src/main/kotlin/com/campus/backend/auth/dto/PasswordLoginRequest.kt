package com.campus.backend.auth.dto

import jakarta.validation.constraints.NotBlank

data class PasswordLoginRequest(
    @field:NotBlank("Usercode cannot be blank")
    val usercode: String,

    @field:NotBlank("Password cannot be blank")
    val password: String
)

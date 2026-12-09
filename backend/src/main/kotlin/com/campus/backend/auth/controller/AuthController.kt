package com.campus.backend.auth.controller

import com.campus.backend.auth.dto.LoginResponse
import com.campus.backend.auth.dto.PasswordLoginRequest
import com.campus.backend.auth.service.AuthService
import jakarta.validation.Valid
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/auth")
class AuthController(
    private val authService: AuthService,
) {

    @PostMapping("/login")
    fun loginByPassword(
        @Valid @RequestBody request: PasswordLoginRequest,
    ): ResponseEntity<LoginResponse> {
        val response = authService.login(request)
        return ResponseEntity.ok(response)
    }
}

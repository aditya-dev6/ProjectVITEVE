package com.campus.backend.auth.service

import com.campus.backend.auth.dto.LoginResponse
import com.campus.backend.auth.dto.PasswordLoginRequest
import com.campus.backend.auth.dto.UserResponse
import com.campus.backend.common.MyLogger
import com.campus.backend.security.jwt.JwtService
import com.campus.backend.security.model.AuthenticatedUser
import org.springframework.security.authentication.AuthenticationManager
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken
import org.springframework.security.core.Authentication
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.LocalDateTime

@Service
class AuthService(
    private val authenticationManager: AuthenticationManager,
    private val jwtService: JwtService,
    private val userService: UserService,
) {
    private val myLogger: MyLogger = MyLogger.get<AuthService>()

    @Transactional(readOnly = true)
    fun login(request: PasswordLoginRequest): LoginResponse {

        // Authenticate credentials
        val authentication = authenticationManager.authenticate(
            UsernamePasswordAuthenticationToken(
                request.usercode, request.password
            )
        )
        return createLoginResponse(authentication)
    }

    private fun createLoginResponse(
        authentication: Authentication
    ): LoginResponse {

        // getting authenticated principal
        val authenticatedUser = authentication.principal as AuthenticatedUser

        // JWT generation
        val token = jwtService.generateToken(authenticatedUser)

        // Retrieve complete user information from database
        val userData = userService.findByUserCodeInAll(authenticatedUser.userCode)
        println("PVITEVE: ${userData.usercode}")
        userService.updateUserLogin(authenticatedUser.userCode, LocalDateTime.now())
        println("PVITEVE: ${userData.lastLoginAt}")

        myLogger.printDebug(
            "User [${authenticatedUser.userCode}] authenticated successfully."
        )

        // Return response DTO
        return LoginResponse(
            accessToken = token, user = UserResponse(
                id = userData.id,
                usercode = userData.usercode,
                fullname = userData.fullName,
                role = userData.securityRole.name,
                email = userData.email,
                createdAt = userData.createdAt,
                updatedAt = userData.updatedAt
            )
        )
    }
}

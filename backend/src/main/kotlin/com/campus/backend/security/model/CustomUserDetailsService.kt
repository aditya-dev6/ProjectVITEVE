package com.campus.backend.security.model

import com.campus.backend.auth.service.UserService
import org.springframework.security.core.userdetails.UserDetails
import org.springframework.security.core.userdetails.UserDetailsService
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional

@Service
class CustomUserDetailsService(
    private val userService: UserService,
) : UserDetailsService {

    @Transactional(readOnly = true)
    override fun loadUserByUsername(usercode: String): UserDetails {
        val user = userService.findByUserCodeInAll(usercode)
        val userId = requireNotNull(user.id) {
            "User ID cannot be null"
        }
        val code: String = usercode

        return AuthenticatedUser(
            userId = userId,
            userCode = code,
            fullName = user.fullName,
            securityRole = user.securityRole,
            passwordHash = user.passwordHash,
        )
    }
}

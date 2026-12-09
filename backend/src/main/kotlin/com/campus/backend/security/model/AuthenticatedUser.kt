package com.campus.backend.security.model

import com.campus.backend.security.enums.SecurityRole
import org.springframework.security.core.GrantedAuthority
import org.springframework.security.core.authority.SimpleGrantedAuthority
import org.springframework.security.core.userdetails.UserDetails

class AuthenticatedUser(
    val userId: Long,
    val userCode: String,
    val displayName: String,
    val securityRole: SecurityRole,
    private val passwordHash: String? = null,    // Set null for stateless context
) : UserDetails {

    // Builds a principal from pre-mapped JWT values
    constructor(userId: Long, userCode: String, displayName: String, securityRole: SecurityRole) : this(
        userId = userId,
        userCode = userCode,
        displayName = displayName,
        securityRole = securityRole,
        passwordHash = null,
    )

    override fun getAuthorities(): Collection<GrantedAuthority> {
        return listOf(
            SimpleGrantedAuthority("ROLE_${securityRole.name}")
        )
    }

    override fun getPassword(): String? = passwordHash

    override fun getUsername(): String = userCode

    override fun isAccountNonExpired(): Boolean = true

    override fun isAccountNonLocked(): Boolean = true

    override fun isCredentialsNonExpired(): Boolean = true
}

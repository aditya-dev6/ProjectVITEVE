package com.campus.backend.auth.repository

import com.campus.backend.auth.data.UserData
import com.campus.backend.security.enums.SecurityRole
import org.springframework.data.jpa.repository.JpaRepository

interface UserRepository : JpaRepository<UserData, Long> {
    fun findByUsercode(username: String): UserData?

    fun existsByUsercode(username: String): Boolean

    fun existsByUsercodeAndIdNot(username: String, id: Long): Boolean

    fun existsBySecurityRole(superadmin: SecurityRole): Boolean

    fun findAllByFullNameStartingWithIgnoreCase(
        name: String,
    ): List<UserData>
}

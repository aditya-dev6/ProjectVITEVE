package com.campus.backend.auth.repository

import com.campus.backend.auth.data.UserData
import com.campus.backend.security.enums.SecurityRole
import org.springframework.data.jpa.repository.JpaRepository

interface UserRepository : JpaRepository<UserData, Long> {
    fun findByUsercodeIgnoreCase(usercode: String): UserData?

    fun existsByUsercodeIgnoreCase(usercode: String): Boolean

    fun existsByUsercodeAndIdNot(usercode: String, id: Long): Boolean

    fun existsBySecurityRole(superadmin: SecurityRole): Boolean

    fun findAllByFullNameStartingWithIgnoreCase(
        name: String,
    ): List<UserData>

    fun findAllBySecurityRole(user: SecurityRole): List<UserData>
}

package com.campus.backend.auth.data

import com.campus.backend.security.enums.SecurityRole
import jakarta.persistence.*
import jakarta.validation.constraints.Email
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.NotNull
import jakarta.validation.constraints.Size
import org.hibernate.annotations.CreationTimestamp
import org.hibernate.annotations.UpdateTimestamp
import java.time.LocalDateTime

@Entity
@Table(
    name = "users", schema = "public"
)
class UserData(
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) var id: Long? = null,

    @field:Size(
        message = "Usercode is of invalid size", max = 10, min = 10
    ) @field:NotBlank(message = "Usercode cannot be blank") @Column(
        name = "usercode", nullable = false, unique = true, length = 10
    ) var usercode: String,

    @field:Size(
        message = "Full Name is of invalid size",
        max = 100,
    ) @field:NotBlank(message = "Full Name cannot be blank") @Column(
        name = "full_name", nullable = false, length = 100
    ) var fullName: String,

    @field:Email(message = "Invalid Email provided") @field:NotNull(message = "Email cannot be null") @field:NotBlank(
        message = "Email cannot be blank"
    ) @Column(
        name = "email", nullable = false, unique = true
    ) var email: String,

    @field:NotNull(message = "Password cannot be null") @Column(
        name = "password_hash", nullable = false
    ) var passwordHash: String,

    @field:NotNull(message = "Security Role cannot be null") @Enumerated(EnumType.STRING) @Column(
        name = "security_role", nullable = false
    ) var securityRole: SecurityRole,

    @Column(
        name = "last_login", nullable = true
    ) var lastLoginAt: LocalDateTime? = null
) {
    @CreationTimestamp
    @Column(
        name = "created_at", nullable = false, updatable = false
    )
    lateinit var createdAt: LocalDateTime
        private set

    @UpdateTimestamp
    @Column(
        name = "updated_at", nullable = false
    )
    lateinit var updatedAt: LocalDateTime
        private set
}

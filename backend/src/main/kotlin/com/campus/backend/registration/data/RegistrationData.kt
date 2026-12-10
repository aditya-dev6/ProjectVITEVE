package com.campus.backend.registration.data

import com.campus.backend.auth.data.UserData
import com.campus.backend.event.data.EventData
import jakarta.persistence.*
import jakarta.validation.constraints.NotNull
import org.hibernate.annotations.CreationTimestamp
import java.time.LocalDateTime

@Entity
@Table(
    name = "registrations",
    schema = "public",
    uniqueConstraints = [UniqueConstraint(columnNames = ["event_id", "user_id"])]
)
class RegistrationData(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,

    @field:NotNull(message = "Event id cannot be null")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "event_id", nullable = false)
    var event: EventData,

    @field:NotNull(message = "User id cannot be null")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    var user: UserData
) {
    @CreationTimestamp
    @Column(name = "registered_at", nullable = false, updatable = false)
    lateinit var registeredAt: LocalDateTime
        private set
}

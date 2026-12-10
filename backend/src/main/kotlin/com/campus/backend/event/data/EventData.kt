package com.campus.backend.event.data

import com.campus.backend.event.dto.EventResponse
import jakarta.persistence.*
import jakarta.validation.constraints.*
import org.hibernate.annotations.CreationTimestamp
import org.hibernate.annotations.UpdateTimestamp
import java.time.LocalDateTime

@Entity
@Table(
    name = "events", schema = "public", uniqueConstraints = [
        UniqueConstraint(columnNames = ["title", "start_at", "venue"])
    ]
)
class EventData(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,

    @field:NotBlank(message = "Event Title cannot be blank")
    @field:Size(max = 100, message = "Event Title cannot exceed 100 characters")
    @Column(name = "title", nullable = false, length = 100)
    var eventTitle: String,

    @field:NotBlank(message = "Event Description cannot be blank")
    @field:Size(max = 1000, message = "Event Description cannot exceed 1000 characters")
    @Column(name = "description", nullable = false, length = 1000)
    var eventDescription: String,

    @field:NotNull(message = "Category cannot be null")
    @Enumerated(EnumType.STRING)
    @Column(name = "category", nullable = false)
    var category: EventCategory,

    @field:NotBlank(message = "Event Venue cannot be blank")
    @field:Size(max = 200, message = "Event Venue cannot exceed 200 characters")
    @Column(name = "venue", nullable = false, length = 200)
    var eventVenue: String,

    @field:NotNull(message = "Start time cannot be null")
    @Column(name = "start_at", nullable = false)
    var startAt: LocalDateTime,

    @field:NotNull(message = "End time cannot be null")
    @Column(name = "end_at", nullable = false)
    var endAt: LocalDateTime,

    @field:Positive(message = "Total capacity must be greater than 0")
    @Column(name = "total_capacity", nullable = false)
    var totalCapacity: Int,

    @field:NotNull(message = "Status cannot be null")
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    var status: EventStatus,

    @NotNull(message = "Registration deadline cannot be null")
    @Column(name = "registration_deadline", nullable = false)
    var registrationDeadline: LocalDateTime,

    @field:PositiveOrZero(message = "Entry fees cannot be negative")
    @Column(name = "entry_fees", nullable = false)
    var entryFees: Int = 0,
) {
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    lateinit var createdAt: LocalDateTime
        private set

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    lateinit var updatedAt: LocalDateTime
        private set
}

enum class EventCategory {
    WORKSHOP, SEMINAR, HACKATHON, CULTURAL, SPORTS
}

enum class EventStatus {
    DRAFT, PUBLISHED, CLOSED, CANCELLED
}

fun EventData.toResponse(): EventResponse {
    return EventResponse(
        id = this.id!!,
        title = this.eventTitle,
        description = this.eventDescription,
        category = this.category.name,
        venue = this.eventVenue,
        startAt = this.startAt,
        endAt = this.endAt,
        totalCapacity = this.totalCapacity,
        status = this.status.name,
        registrationDeadline = this.registrationDeadline,
        entryFees = this.entryFees,
        createdAt = this.createdAt,
        updatedAt = this.updatedAt
    )
}

package com.campus.backend.registration.repository

import com.campus.backend.auth.data.UserData
import com.campus.backend.event.data.EventData
import com.campus.backend.registration.data.RegistrationData
import org.springframework.data.jpa.repository.JpaRepository

interface RegistrationRepository : JpaRepository<RegistrationData, Long> {
    fun existsByEventIdAndUserUsercode(eventId: Long, usercode: String): Boolean

    fun countByEventId(eventId: Long): Int

    fun findAllByEventId(eventId: Long): List<RegistrationData>

    fun findByUserAndEvent(user: UserData, event: EventData): RegistrationData

    fun findAllByUser(findByUserCode: UserData): List<RegistrationData>
}

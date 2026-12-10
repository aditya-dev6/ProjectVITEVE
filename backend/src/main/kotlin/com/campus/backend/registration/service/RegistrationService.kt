package com.campus.backend.registration.service

import com.campus.backend.auth.data.UserData
import com.campus.backend.auth.service.UserService
import com.campus.backend.common.RepositoryCode
import com.campus.backend.event.data.EventData
import com.campus.backend.event.exception.EventNotFoundException
import com.campus.backend.event.repository.EventRepository
import com.campus.backend.event.service.EventService
import com.campus.backend.registration.data.RegistrationData
import com.campus.backend.registration.dto.RegistrationResponse
import com.campus.backend.registration.repository.RegistrationRepository
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional

@Transactional(readOnly = true)
@Service
class RegistrationService(
    private val registrationRepository: RegistrationRepository,
    private val eventRepository: EventRepository,
    private val userService: UserService,
    private val eventService: EventService
) {
    @RepositoryCode
    fun getRegistrationsByEvent(eventId: Long): List<RegistrationResponse> {
        if (!eventRepository.existsById(eventId)) {
            throw EventNotFoundException("Event with id $eventId was not found.")
        }

        return registrationRepository.findAllByEventId(eventId).map { reg ->
            RegistrationResponse(
                id = requireNotNull(reg.id),
                eventId = requireNotNull(reg.event.id),
                userCode = requireNotNull(reg.user.usercode),
                registeredAt = reg.registeredAt
            )
        }
    }

    private fun findByUserAndEvent(
        user: UserData, event: EventData
    ): RegistrationData {
        return registrationRepository.findByUserAndEvent(user, event)
    }

    @Transactional
    fun deleteRegistration(userCode: String, eventId: Long) {
        print("\nRegistrationService: Deleted registration\n")
        registrationRepository.delete(
            findByUserAndEvent(
                userService.findByUserCode(userCode),
                eventService.findById(eventId)
            )
        )
        print("\nRegistrationService: Deleted registration\n")
    }

    fun findAllRegisteredEvents(userCode: String): List<RegistrationData> {
        return registrationRepository.findAllByUser(userService.findByUserCode(userCode))
    }

}

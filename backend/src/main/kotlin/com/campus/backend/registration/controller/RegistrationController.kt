package com.campus.backend.registration.controller

import com.campus.backend.auth.service.UserService
import com.campus.backend.event.data.EventStatus
import com.campus.backend.event.dto.EventResponse
import com.campus.backend.event.mapper.toResponse
import com.campus.backend.event.service.EventService
import com.campus.backend.registration.data.RegistrationData
import com.campus.backend.registration.dto.CreateRegistrationRequest
import com.campus.backend.registration.dto.RegistrationResponse
import com.campus.backend.registration.exceptions.RegistrationAlreadyExistsException
import com.campus.backend.registration.exceptions.RegistrationClosedException
import com.campus.backend.registration.exceptions.RegistrationFullException
import com.campus.backend.registration.exceptions.RegistrationNotOpenException
import com.campus.backend.registration.repository.RegistrationRepository
import com.campus.backend.registration.service.RegistrationService
import com.campus.backend.security.enums.IsAdmin
import jakarta.validation.Valid
import org.springframework.dao.DataIntegrityViolationException
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.transaction.annotation.Transactional
import org.springframework.validation.annotation.Validated
import org.springframework.web.bind.annotation.*
import org.springframework.web.server.ResponseStatusException
import java.time.LocalDateTime

@Validated
@RestController
@RequestMapping("/api/registrations")
class RegistrationController(
    private val registrationRepository: RegistrationRepository,
    private val eventService: EventService,
    private val registrationService: RegistrationService,
    private val userService: UserService
) {

    @IsAdmin
    @GetMapping("/all")
    fun findRegistrationsForEvent(@RequestParam eventId: Long): ResponseEntity<List<RegistrationResponse>> {
        return ResponseEntity.ok(registrationService.getRegistrationsByEvent(eventId))
    }

    @GetMapping("/all/events")
    fun findAllRegistrationsForUser(@RequestParam userCode: String): ResponseEntity<List<EventResponse>> {
        return ResponseEntity.ok(registrationService.findAllRegisteredEvents(userCode).map { it.event.toResponse() })
    }

    @PostMapping
    @Transactional
    fun createRegistration(
        @Valid @RequestBody request: CreateRegistrationRequest
    ): ResponseEntity<RegistrationResponse> {
        val event = eventService.findById(request.eventId)

        if (event.status != EventStatus.PUBLISHED) {
            throw RegistrationNotOpenException("Event is not open for registration")
        }

        val now = LocalDateTime.now()
        if (now.isAfter(event.registrationDeadline)) {
            throw RegistrationClosedException("Registration deadline has passed")
        }

        if (registrationRepository.existsByEventIdAndUserUsercode(request.eventId, request.userCode)) {
            throw RegistrationAlreadyExistsException("User is already registered for this event")
        }
        val currentCount = registrationRepository.countByEventId(request.eventId)
        if (currentCount >= event.totalCapacity) {
            throw RegistrationFullException("Event has reached full capacity")
        }

        val user = userService.findByUserCode(request.userCode)

        val registration = RegistrationData(
            event = event, user = user
        )

        return try {
            val saved = registrationRepository.saveAndFlush(registration)
            ResponseEntity.status(HttpStatus.CREATED).body(
                RegistrationResponse(
                    id = requireNotNull(saved.id),
                    eventId = requireNotNull(event.id),
                    userCode = request.userCode,
                    registeredAt = saved.registeredAt
                )
            )
        } catch (ex: DataIntegrityViolationException) {
            throw ResponseStatusException(HttpStatus.CONFLICT, "Duplicate registration or invalid reference")
        }
    }

    @DeleteMapping(params = ["userCode", "eventId"])
    fun cancelRegistration(@RequestParam userCode: String, @RequestParam eventId: Long): ResponseEntity<Void> {
        registrationService.deleteRegistration(userCode, eventId)
        return ResponseEntity.noContent().build()
    }
}

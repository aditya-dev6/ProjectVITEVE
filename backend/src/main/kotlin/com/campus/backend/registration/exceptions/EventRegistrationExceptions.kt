package com.campus.backend.registration.exceptions

import org.springframework.http.HttpStatus
import org.springframework.web.server.ResponseStatusException

class RegistrationFullException(message: String) : ResponseStatusException(HttpStatus.FORBIDDEN, message)

class RegistrationAlreadyExistsException(message: String) : ResponseStatusException(HttpStatus.CONFLICT, message)

class RegistrationNotOpenException(message: String) : ResponseStatusException(HttpStatus.FORBIDDEN, message)

class RegistrationClosedException(message: String) : ResponseStatusException(HttpStatus.FORBIDDEN, message)

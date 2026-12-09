package com.campus.backend.event.exception

import org.springframework.http.HttpStatus
import org.springframework.web.server.ResponseStatusException

class EventNotFoundException(message: String) : ResponseStatusException(HttpStatus.NOT_FOUND, message)

class EventAlreadyExistsException(message: String) : ResponseStatusException(HttpStatus.NOT_FOUND, message)

package com.campus.backend.auth.exceptions

import org.springframework.http.HttpStatus
import org.springframework.web.server.ResponseStatusException

class UserAlreadyExistsException(message: String) : ResponseStatusException(HttpStatus.CONFLICT, message)

class UserNotFoundException(message: String) : ResponseStatusException(HttpStatus.NOT_FOUND, message)

class EmailInvalidException(message: String) : ResponseStatusException(HttpStatus.FORBIDDEN, message)

class RegNoAndUsercodeMismatchException(message: String) : ResponseStatusException(HttpStatus.FORBIDDEN, message)

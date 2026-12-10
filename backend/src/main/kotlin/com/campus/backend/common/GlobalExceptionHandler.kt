package com.campus.backend.common

import jakarta.validation.ConstraintViolationException
import org.springframework.dao.DataIntegrityViolationException
import org.springframework.http.HttpStatus
import org.springframework.http.ProblemDetail
import org.springframework.http.converter.HttpMessageNotReadableException
import org.springframework.security.authorization.AuthorizationDeniedException
import org.springframework.web.HttpRequestMethodNotSupportedException
import org.springframework.web.bind.MethodArgumentNotValidException
import org.springframework.web.bind.annotation.ExceptionHandler
import org.springframework.web.bind.annotation.RestControllerAdvice
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException
import org.springframework.web.server.ResponseStatusException
import java.io.FileNotFoundException

@RestControllerAdvice
class GlobalExceptionHandler {
    private val myLogger = MyLogger.get<GlobalExceptionHandler>()

    // Handles @Valid DTO validation and request parameter type mismatches
    @ExceptionHandler(
        MethodArgumentNotValidException::class,
        MethodArgumentTypeMismatchException::class
    )
    fun handleBindingErrors(ex: Exception): ProblemDetail {

        val message = when (ex) {
            is MethodArgumentNotValidException ->
                ex.bindingResult.fieldErrors
                    .firstOrNull()
                    ?.defaultMessage
                    ?: "Validation failed"

            is MethodArgumentTypeMismatchException ->
                "Invalid value for parameter '${ex.name}'"

            else -> "Invalid request"
        }

        return buildProblemDetail(
            HttpStatus.BAD_REQUEST,
            message
        )
    }

    // Handles malformed JSON and deserialization failures
    @ExceptionHandler(HttpMessageNotReadableException::class)
    fun handleJsonErrors(ex: HttpMessageNotReadableException): ProblemDetail {
        myLogger.printError(ex.stackTraceToString())

        return buildProblemDetail(
            HttpStatus.BAD_REQUEST,
            "Invalid or malformed JSON request"
        )
    }

    // Handles method-level validation constraints
    @ExceptionHandler(ConstraintViolationException::class)
    fun handleConstraintViolations(
        ex: ConstraintViolationException
    ): ProblemDetail {

        val errors = ex.constraintViolations
            .map { "${it.propertyPath}: ${it.message}" }
            .toSet()

        return buildProblemDetail(
            HttpStatus.BAD_REQUEST,
            errors.joinToString("; ").ifBlank { "Validation failed" }
        )
    }

    // Handles application-defined HTTP exceptions
    @ExceptionHandler(ResponseStatusException::class)
    fun handleResponseStatus(ex: ResponseStatusException): ProblemDetail {
        return ProblemDetail.forStatusAndDetail(
            ex.statusCode,
            ex.reason ?: "Request failed"
        ).apply {
            title = ex.statusCode.toString()
        }
    }

    @ExceptionHandler(HttpRequestMethodNotSupportedException::class)
    fun handleMethodNotSupported(
        ex: HttpRequestMethodNotSupportedException
    ): ProblemDetail {

        return buildProblemDetail(
            HttpStatus.METHOD_NOT_ALLOWED,
            "HTTP method '${ex.method}' is not supported for this endpoint"
        )
    }

    // Handles database constraint violations
    @ExceptionHandler(DataIntegrityViolationException::class)
    fun handleDataIntegrity(
        ex: DataIntegrityViolationException
    ): ProblemDetail {

        myLogger.printError(ex.stackTraceToString())

        return buildProblemDetail(
            HttpStatus.CONFLICT,
            "The request conflicts with existing data"
        )
    }

    // Handles missing files
    @ExceptionHandler(FileNotFoundException::class)
    fun handleFileNotFound(ex: FileNotFoundException): ProblemDetail {

        myLogger.printError(ex.stackTraceToString())

        return buildProblemDetail(
            HttpStatus.NOT_FOUND,
            "Requested file could not be found"
        )
    }

    // Handles missing files
    @ExceptionHandler(AuthorizationDeniedException::class)
    fun handleAuthorizationDenied(ex: AuthorizationDeniedException): ProblemDetail {
        myLogger.printError(ex.stackTraceToString())

        return buildProblemDetail(
            HttpStatus.FORBIDDEN,
            "You don't have enough permission."
        )
    }

    // Handles all unexpected exceptions, including NullPointerException
    @ExceptionHandler(Exception::class)
    fun handleUnexpectedErrors(ex: Exception): ProblemDetail {

        myLogger.printError(ex.stackTraceToString())

        return buildProblemDetail(
            HttpStatus.INTERNAL_SERVER_ERROR,
            "An unexpected server error occurred"
        )
    }

    private fun buildProblemDetail(
        status: HttpStatus,
        detail: String
    ): ProblemDetail {

        return ProblemDetail.forStatusAndDetail(status, detail).apply {
            title = status.reasonPhrase
        }
    }
}

// Custom application exception
class EnumNotFoundException(message: String) :
    ResponseStatusException(HttpStatus.NOT_FOUND, message)

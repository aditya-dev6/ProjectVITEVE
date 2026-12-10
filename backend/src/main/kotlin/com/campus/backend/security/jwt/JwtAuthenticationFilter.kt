package com.campus.backend.security.jwt

import com.campus.backend.common.MyLogger
import com.campus.backend.security.enums.SecurityRole
import com.campus.backend.security.model.AuthenticatedUser
import jakarta.servlet.FilterChain
import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken
import org.springframework.security.core.context.SecurityContextHolder
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource
import org.springframework.stereotype.Component
import org.springframework.web.filter.OncePerRequestFilter

// For every api request to the server, validates it jwtToken before any action
// Also identifies the user who's sending the request
@Component
class JwtAuthenticationFilter(
    private val jwtService: JwtService
) : OncePerRequestFilter() {

    override fun doFilterInternal(
        request: HttpServletRequest,    // Represents incoming requests by the client. Contains method, body, header, request url, query params
        response: HttpServletResponse,  // Represents outgoing requests to the client.
        filterChain: FilterChain        // Used to process all chain of filters on incoming requests. Add another filter - jwt filter to it
    ) {
        val header = request.getHeader("Authorization")

        // Verify this bearer filter, else won't process the incoming request
        if (header == null || !header.startsWith("Bearer ")) {
            filterChain.doFilter(request, response)
            return
        }

        val token = header.substring(7)

        try {
            // Parse the claims(Map)
            val claims = jwtService.extractAllClaims(token)

            if (jwtService.isJwtTokenValid(claims)) {
                val userId = jwtService.extractUserId(claims)
                val userCode = jwtService.extractUserCode(claims)
                val fullname = claims.get("fullname", String::class.java)
                val roleName = jwtService.extractRoleString(claims).removePrefix("ROLE_")
                val securityRole = SecurityRole.valueOf(roleName)

                // Create authenticated user and represents the current authenticated user
                val userPrincipal = AuthenticatedUser(
                    userId = userId,
                    userCode = userCode,
                    fullname = fullname,
                    securityRole = securityRole
                )

                // Represents authentication object
                val authentication = UsernamePasswordAuthenticationToken(
                    userPrincipal,
                    null,   // JWT already proved its secure request
                    userPrincipal.authorities   // User's security role
                )

                authentication.details = WebAuthenticationDetailsSource().buildDetails(request)

                // Most Important Definition
                // Defines that the current request belongs to this user
                SecurityContextHolder.getContext().authentication = authentication
            }
        } catch (ex: Exception) {
            // Malformed token or token verification failures safely clean context
            // Logs errors like malformed tokens
            MyLogger.get<JwtAuthenticationFilter>()
                .printError("JWT Exception\nCause: ${ex.cause}\nMessage: ${ex.message}")
            SecurityContextHolder.clearContext()
        }
        filterChain.doFilter(request, response)
    }
}

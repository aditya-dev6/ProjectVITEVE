package com.campus.backend.security.jwt

import com.campus.backend.security.model.AuthenticatedUser
import io.jsonwebtoken.Claims
import io.jsonwebtoken.Jwts
import io.jsonwebtoken.security.Keys
import org.springframework.beans.factory.annotation.Value
import org.springframework.stereotype.Service
import java.nio.charset.StandardCharsets
import java.util.*
import javax.crypto.SecretKey

@Service
class JwtService(
    @Value("\${security.jwt.secret}") private val secret: String,

    @Value("\${security.jwt.expiration}") private val expiration: Long,
) {

    private fun signingKey(): SecretKey? {
        return Keys.hmacShaKeyFor(secret.toByteArray(StandardCharsets.UTF_8))
    }

    // Generates JWT Token also stores security role
    fun generateToken(user: AuthenticatedUser): String {
        val now = Date()
        val expiry = Date(now.time + expiration)

        return Jwts.builder().subject(user.userId.toString()).claim("usercode", user.userCode)
            .claim("fullname", user.fullName).claim(
                "role", "ROLE_${user.securityRole.name}"
            )    //Storing role with the standard "ROLE_" prefix makes mapping downstream to Spring Security's RoleHierarchy seamlessly.
            .issuedAt(now).expiration(expiry).signWith(signingKey()).compact()
    }

    // Extract All Claims(A Map)
    fun extractAllClaims(token: String): Claims {
        return Jwts.parser().verifyWith(signingKey()).build().parseSignedClaims(token).payload
    }

    // Fast Extractors: Pulls data out instantly without heavy checks again
    fun extractUserId(claims: Claims): Long {
        return claims.subject.toLong()
    }

    fun extractUserCode(claims: Claims): String {
        return claims.get("usercode", String::class.java)
    }

    fun extractRoleString(claims: Claims): String {
        return claims.get("role", String::class.java)
    }

    // Token Validation & Expiry Check via existing pre-parsed Claims context
    fun isJwtTokenValid(claims: Claims): Boolean {
        return !claims.expiration.before(Date()) // Date() passes current date and time
    }
}

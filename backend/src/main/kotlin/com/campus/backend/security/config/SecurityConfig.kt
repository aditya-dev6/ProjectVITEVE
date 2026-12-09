package com.campus.backend.security.config

import com.campus.backend.security.jwt.JwtAuthenticationFilter
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.security.access.expression.method.DefaultMethodSecurityExpressionHandler
import org.springframework.security.access.expression.method.MethodSecurityExpressionHandler
import org.springframework.security.access.hierarchicalroles.RoleHierarchy
import org.springframework.security.access.hierarchicalroles.RoleHierarchyImpl
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity
import org.springframework.security.config.annotation.web.builders.HttpSecurity
import org.springframework.security.config.http.SessionCreationPolicy
import org.springframework.security.web.SecurityFilterChain
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter

// Defines overall security for the server
@Configuration  // Spring bean(Lifecycle base Object)
@EnableMethodSecurity   // Enables security role authorization on methods
class SecurityConfig(
    private val jwtAuthenticationFilter: JwtAuthenticationFilter,
) {
    @Bean
    fun securityFilterChain(
        http: HttpSecurity, // lets to configure http security behavior
    ): SecurityFilterChain {
        http
            .csrf { it.disable() }  // Disables cross-origin requests
            .sessionManagement {    // Disables prebuilt session authorization since jwt handles it
                it.sessionCreationPolicy(
                    SessionCreationPolicy.STATELESS
                )
            }
            .authorizeHttpRequests {
                it
                    .requestMatchers(
                        "/api/auth/**"  // Allow all endpoints of this pattern publicly
                    ).permitAll()
                    .anyRequest()   // Authenticate other endpoints
                    .authenticated()
            }
            .addFilterBefore(   // Validate JWT before username and password request
                jwtAuthenticationFilter,
                UsernamePasswordAuthenticationFilter::class.java
            )
        return http.build()
    }

    @Bean
    fun roleHierarchy(): RoleHierarchy {
        // Defines the hierarchy of permissions
        return RoleHierarchyImpl.fromHierarchy(
            """
            ROLE_SUPERADMIN > ROLE_ADMIN
            ROLE_ADMIN > ROLE_USER
            """.trimIndent()
        )
    }

    // Configures and helps to recognize method level authorization using roleHierarchy
    @Bean
    fun methodSecurityExpressionHandler(roleHierarchy: RoleHierarchy): MethodSecurityExpressionHandler {
        val expressionHandler = DefaultMethodSecurityExpressionHandler()
        expressionHandler.setRoleHierarchy(roleHierarchy)
        return expressionHandler
    }
}

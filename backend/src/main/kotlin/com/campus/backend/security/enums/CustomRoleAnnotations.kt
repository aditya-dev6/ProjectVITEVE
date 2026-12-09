package com.campus.backend.security.enums

import org.springframework.security.access.prepost.PreAuthorize

// Accessible by: SUPERADMIN
@Target(AnnotationTarget.FUNCTION, AnnotationTarget.CLASS)
@Retention(AnnotationRetention.RUNTIME)
@PreAuthorize("hasRole('SUPERADMIN')")
annotation class IsSuperAdmin

// Accessible by: ADMIN,SUPERADMIN
@Target(AnnotationTarget.FUNCTION, AnnotationTarget.CLASS)
@Retention(AnnotationRetention.RUNTIME)
@PreAuthorize("hasRole('ADMIN')")
annotation class IsAdmin

// Accessible by: USER, ADMIN, SUPERADMIN
@Target(AnnotationTarget.FUNCTION, AnnotationTarget.CLASS)
@Retention(AnnotationRetention.RUNTIME)
@PreAuthorize("hasRole('USER')")
annotation class IsUser

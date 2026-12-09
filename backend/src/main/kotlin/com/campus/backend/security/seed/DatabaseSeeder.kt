package com.campus.backend.security.seed

import com.campus.backend.auth.data.UserData
import com.campus.backend.auth.repository.UserRepository
import com.campus.backend.common.MyLogger
import com.campus.backend.security.enums.SecurityRole
import org.springframework.boot.CommandLineRunner
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Component

@Component
class DatabaseSeeder(
    private val userRepository: UserRepository,
    private val passwordEncoder: PasswordEncoder
) : CommandLineRunner { // Automatically execute codes once application starts and application context is initialized
    private val myLogger = MyLogger.get<DatabaseSeeder>()

    override fun run(vararg args: String) {
        // Check if a Superadmin already exists to avoid duplicate entries
        if (!userRepository.existsBySecurityRole(SecurityRole.SUPERADMIN)) {
            val superAdmin = UserData(
                usercode = "SUPERADMIN01",
//                displayName = "System Root Owner",
                securityRole = SecurityRole.SUPERADMIN,
                // Encrypt the default initial password securely
                passwordHash = passwordEncoder.encode("superAdmin!@#mrm#@!")!!,
                fullName = "Super Admin",
                email = "null@null.com",
            )
            userRepository.save(superAdmin)
            myLogger.printInfo("[SECURITY] Seeded default SUPERADMIN account successfully.")
        }
    }
}

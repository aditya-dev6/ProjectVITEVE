package com.campus.backend.auth.service

import com.campus.backend.auth.data.UserData
import com.campus.backend.auth.dto.*
import com.campus.backend.auth.exceptions.EmailInvalidException
import com.campus.backend.auth.exceptions.RegNoAndUsercodeMismatchException
import com.campus.backend.auth.exceptions.UserAlreadyExistsException
import com.campus.backend.auth.exceptions.UserNotFoundException
import com.campus.backend.auth.repository.UserRepository
import com.campus.backend.common.RepositoryCode
import com.campus.backend.security.enums.IsAdmin
import com.campus.backend.security.enums.IsSuperAdmin
import com.campus.backend.security.enums.SecurityRole
import org.springframework.http.HttpStatus
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import org.springframework.web.server.ResponseStatusException
import java.time.LocalDateTime

@Transactional(readOnly = true)
@Service
class UserService(
    private val userRepository: UserRepository,
    private val passwordEncoder: PasswordEncoder,
) {

    @IsAdmin
    @RepositoryCode
    fun findAllUsers(): List<UserData> {
        return userRepository.findAllBySecurityRole(SecurityRole.USER)
    }

    @IsAdmin
    @RepositoryCode
    fun findAllAdmins(): List<UserData> {
        return userRepository.findAllBySecurityRole(SecurityRole.ADMIN)
    }

    @RepositoryCode
    fun findByUserCode(usercode: String): UserData {
        val data = userRepository.findByUsercodeIgnoreCase(usercode)
            ?: throw UserNotFoundException(message = "User $usercode not found")
        if (data.securityRole == SecurityRole.SUPERADMIN) throw UserNotFoundException(message = "User $usercode not found")

        return data
    }

    @RepositoryCode
    fun findByUserCodeInAll(usercode: String): UserData {
        val data = userRepository.findByUsercodeIgnoreCase(usercode)
            ?: throw UserNotFoundException(message = "User $usercode not found")
        return data
    }

    @RepositoryCode
    fun findByName(username: String): List<UserData> {
        return userRepository.findAllByFullNameStartingWithIgnoreCase(username)
            .filter { it.securityRole in setOf(SecurityRole.USER, SecurityRole.ADMIN) }
    }

    @RepositoryCode
    @Transactional
    fun createUser(req: CreateUserRequest): UserData {
        if (userRepository.existsByUsercodeIgnoreCase(req.usercode)) throw UserAlreadyExistsException("User ${req.usercode} already exists")

        val emailRegNo = req.email.substringBefore('@').substringAfterLast('.')

        val emailDomain = req.email.substringAfter('@')

        if (!emailDomain.equals(
                "vitbhopal.ac.in", ignoreCase = true
            )
        ) throw EmailInvalidException("Wrong email domain entered")

        if (!emailRegNo.equals(req.usercode, ignoreCase = true)) throw RegNoAndUsercodeMismatchException(
            "Usercode and Registration number mismatch"
        )

        val user = UserData(
            fullName = req.fullName,
            email = req.email,
            passwordHash = passwordEncoder.encode(req.password)!!,
            securityRole = SecurityRole.USER,
            usercode = req.usercode,
        )

        return userRepository.save(user)
    }

    @PreAuthorize(
        "hasRole('USER') and #usercode == authentication.principal.userCode"
    )
    @RepositoryCode
    @Transactional
    fun updateUser(usercode: String, req: UpdateUserRequest): UserData {
        val existing = findByUserCode(usercode)
        if (userRepository.existsByUsercodeAndIdNot(
                req.usercode ?: existing.usercode, existing.id!!
            )
        ) throw UserAlreadyExistsException("User ${req.usercode} already exists")

        req.usercode?.let { existing.usercode = it }
        req.email?.let {
            val emailRegNo = it.substringBefore('@').substringAfterLast('.')

            val emailDomain = it.substringAfter('@')

            if (!emailDomain.equals("vitbhopal.ac.in", ignoreCase = true)) {
                throw EmailInvalidException("Wrong email domain entered")
            }

            if (!emailRegNo.equals(req.usercode ?: existing.usercode, ignoreCase = true)) {
                throw RegNoAndUsercodeMismatchException(
                    "Usercode and Registration number mismatch"
                )
            }

            existing.email = it
        }
        req.fullName?.let { existing.fullName = it }

        return userRepository.save(existing)
    }

    @IsAdmin
    @RepositoryCode
    @Transactional
    fun updateUserByAdmin(
        usercode: String, req: UpdateUserRequest
    ): UserData {
        val existing = findByUserCode(usercode)
        if (userRepository.existsByUsercodeAndIdNot(
                req.usercode ?: existing.usercode, existing.id!!
            )
        ) throw UserAlreadyExistsException("User ${req.usercode} already exists")

        req.usercode?.let { existing.usercode = it }
        req.email?.let {
            val emailRegNo = it.substringBefore('@').substringAfterLast('.')

            val emailDomain = it.substringAfter('@')

            if (!emailDomain.equals("vitbhopal.ac.in", ignoreCase = true)) {
                throw EmailInvalidException("Wrong email domain entered")
            }

            if (!emailRegNo.equals(req.usercode ?: existing.usercode, ignoreCase = true)) {
                throw RegNoAndUsercodeMismatchException(
                    "Usercode and Registration number mismatch"
                )
            }

            existing.email = it
        }
        req.fullName?.let { existing.fullName = it }

        return userRepository.save(existing)
    }

    @RepositoryCode
    @Transactional
    fun updateUserLogin(usercode: String, time: LocalDateTime) {
        val exising = findByUserCodeInAll(usercode)
        exising.lastLoginAt = time

        userRepository.save(exising)
    }

    @IsSuperAdmin
    @RepositoryCode
    @Transactional
    fun createAdmin(req: CreateAdminRequest): UserData {
        if (userRepository.existsByUsercodeIgnoreCase(req.usercode)) {
            throw UserAlreadyExistsException("Admin ${req.usercode} already exists.")
        }

        val emailRegNo = req.email.substringBefore('@').substringAfterLast('.')
        val emailDomain = req.email.substringAfter('@')

        if (!emailDomain.equals(
                "vitbhopal.ac.in", ignoreCase = true
            )
        ) throw EmailInvalidException("Wrong email domain entered")

        if (!emailRegNo.equals(req.usercode, ignoreCase = true)) throw RegNoAndUsercodeMismatchException(
            "Usercode and Registration number mismatch"
        )

        val user = UserData(
            passwordHash = passwordEncoder.encode(req.password)!!,
            securityRole = SecurityRole.ADMIN,
            usercode = req.usercode,
            fullName = req.fullName,
            email = req.email,
        )

        return userRepository.save(user)
    }

    @IsAdmin
    @RepositoryCode
    @Transactional
    fun updateAdmin(usercode: String, req: UpdateAdminRequest): UserData {
        val existing = findByUserCode(usercode)
        if (userRepository.existsByUsercodeAndIdNot(
                req.usercode ?: existing.usercode, existing.id!!
            )
        ) throw UserAlreadyExistsException("User ${req.usercode} already exists")

        req.usercode?.let { existing.usercode = it }
        req.email?.let {

            val emailRegNo = it.substringBefore('@').substringAfterLast('.')
            val emailDomain = it.substringAfter('@')

            if (!emailDomain.equals(
                    "vitbhopal.ac.in", ignoreCase = true
                )
            ) throw EmailInvalidException("Wrong email domain entered")

            if (!emailRegNo.equals(
                    req.usercode ?: existing.usercode, ignoreCase = true
                )
            ) throw RegNoAndUsercodeMismatchException(
                "Usercode and Registration number mismatch"
            )

            existing.email = it
        }
        req.fullName?.let { existing.fullName = it }

        return userRepository.save(existing)
    }

    @IsAdmin
    @RepositoryCode
    @Transactional
    fun deleteUser(usercode: String) {
        userRepository.delete(findByUserCode(usercode))
    }

    @IsSuperAdmin
    @RepositoryCode
    @Transactional
    fun deleteAdmin(adminUsercode: String) {
        userRepository.delete(findByUserCode(adminUsercode))
    }

    @RepositoryCode
    @Transactional
    fun updateUserPassword(usercode: String, req: ChangePasswordRequest): UserData {
        val user = findByUserCode(usercode)

        if (!passwordEncoder.matches(req.currentPassword, user.passwordHash)) {
            throw ResponseStatusException(HttpStatus.FORBIDDEN, "Current password is incorrect")
        }

        user.passwordHash = passwordEncoder.encode(req.newPassword)!!

        return userRepository.save(user)
    }
}

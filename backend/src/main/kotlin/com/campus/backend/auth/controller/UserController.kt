package com.campus.backend.auth.controller

import com.campus.backend.auth.dto.*
import com.campus.backend.auth.mapper.toResponse
import com.campus.backend.auth.service.UserService
import jakarta.validation.Valid
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Size
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.validation.annotation.Validated
import org.springframework.web.bind.annotation.*

@Validated
@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = ["*"])
class UserController(
    private val userService: UserService
) {
    @GetMapping("/user/all")
    fun findAllUsers(): ResponseEntity<List<UserResponse>> {
        return ResponseEntity.ok(userService.findAllUsers().map { it.toResponse() })
    }

    @GetMapping("/admin/all")
    fun findAllAdmins(): ResponseEntity<List<UserResponse>> {
        return ResponseEntity.ok(userService.findAllAdmins().map { it.toResponse() })
    }

    // Find user by usercode
    @GetMapping("/{usercode}")
    fun findByUserCode(
        @PathVariable usercode: String
    ): ResponseEntity<UserResponse> {

        return ResponseEntity.ok(
            userService.findByUserCode(usercode).toResponse()
        )
    }

    // Search users by name
    @GetMapping("/search")
    fun findByName(
        @RequestParam @NotBlank @Size(max = 100) name: String
    ): ResponseEntity<List<UserResponse>> {

        return ResponseEntity.ok(
            userService.findByName(name).map { it.toResponse() })
    }

    // Create a normal user
    @PostMapping
    fun createUser(
        @Valid @RequestBody req: CreateUserRequest
    ): ResponseEntity<UserResponse> {

        val user = userService.createUser(req)

        return ResponseEntity.status(HttpStatus.CREATED).body(user.toResponse())
    }

    // Update own
    @PatchMapping("/{usercode}")
    fun updateUser(
        @PathVariable usercode: String, @Valid @RequestBody req: UpdateUserRequest
    ): ResponseEntity<UserResponse> {

        return ResponseEntity.ok(
            userService.updateUser(usercode, req).toResponse()
        )
    }

    // Update user's password
    @PatchMapping("/update-password/{usercode}")
    fun updatePasswordUser(
        @PathVariable usercode: String, @Valid @RequestBody req: ChangePasswordRequest
    ): ResponseEntity<UserResponse> {
        return ResponseEntity.ok(
            userService.updateUserPassword(usercode, req).toResponse()
        )
    }

    // Update a normal user
    @PatchMapping("/admin/user/{usercode}")
    fun updateUserByAdmin(
        @PathVariable usercode: String, @Valid @RequestBody req: UpdateUserRequest
    ): ResponseEntity<UserResponse> {

        return ResponseEntity.ok(
            userService.updateUser(usercode, req).toResponse()
        )
    }

    // Create an admin
    @PostMapping("/admin")
    fun createAdmin(
        @Valid @RequestBody req: CreateAdminRequest
    ): ResponseEntity<UserResponse> {

        val admin = userService.createAdmin(req)

        return ResponseEntity.status(HttpStatus.CREATED).body(admin.toResponse())
    }

    // Update an admin
    @PatchMapping("/admin/{usercode}")
    fun updateAdmin(
        @PathVariable usercode: String, @Valid @RequestBody req: UpdateAdminRequest
    ): ResponseEntity<UserResponse> {

        return ResponseEntity.ok(
            userService.updateAdmin(usercode, req).toResponse()
        )
    }

    // Delete a normal user
    @DeleteMapping("/{usercode}")
    fun deleteUser(
        @PathVariable usercode: String
    ): ResponseEntity<Void> {

        userService.deleteUser(usercode)

        return ResponseEntity.noContent().build()
    }

    // Delete an admin
    @DeleteMapping("/admin/{usercode}")
    fun deleteAdmin(
        @PathVariable usercode: String
    ): ResponseEntity<Void> {

        userService.deleteAdmin(usercode)

        return ResponseEntity.noContent().build()
    }
}

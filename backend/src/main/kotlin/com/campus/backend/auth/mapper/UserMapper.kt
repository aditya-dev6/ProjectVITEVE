package com.campus.backend.auth.mapper

import com.campus.backend.auth.data.UserData
import com.campus.backend.auth.dto.UserResponse

fun UserData.toResponse() = UserResponse(
    id = this.id,
    usercode = this.usercode,
    fullname = this.fullName,
    role = this.securityRole.name,
    email = this.email,
    createdAt = this.createdAt,
    updatedAt = this.updatedAt
)

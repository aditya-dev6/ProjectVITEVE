package com.campus.backend.common

inline fun <reified T : Enum<T>> String.toEnumOrThrow(): T {
    println(resolveThisName(this))
    return enumValues<T>().firstOrNull {
        it.name.equals(resolveThisName(this), ignoreCase = true)
    } ?: throw EnumNotFoundException(
        "${resolveThisName(this)} is not a valid ${T::class.simpleName}"
    )
}

fun resolveThisName(name: String): String {
    val temp = name.trim().removeSurrounding("\"")
    return temp
}

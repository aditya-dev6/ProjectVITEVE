package com.campus.backend.common

import org.slf4j.Logger
import org.slf4j.LoggerFactory

class MyLogger(private val logger: Logger) {

    companion object {
        inline fun <reified T : Any> get(): MyLogger {
            return MyLogger(LoggerFactory.getLogger(T::class.qualifiedName))
        }
    }

    fun printInfo(message: String) {
        logger.info(message)
    }

    fun printError(message: String) {
        logger.error(message)
    }

    fun printDebug(message: String) {
        logger.debug(message)
    }
}

package dev.sandbox.partsplanner.common

/** Thrown when a requested resource does not exist; mapped to HTTP 404. */
class NotFoundException(message: String) : RuntimeException(message)

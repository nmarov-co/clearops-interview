package dev.sandbox.partsplanner.common

import java.time.OffsetDateTime

/** The single error format returned by every endpoint. */
data class ErrorResponse(
    val status: Int,
    val error: String,
    val message: String,
    val path: String,
    val timestamp: OffsetDateTime = OffsetDateTime.now(),
)

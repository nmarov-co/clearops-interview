package dev.sandbox.partsplanner.common

/** Envelope for a single item returned by a REST endpoint. */
data class DataResponse<T>(val data: T)

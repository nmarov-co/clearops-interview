package dev.sandbox.partsplanner.part.dto

import java.time.Instant
import java.time.LocalDate

/** A single part with its stock details and recent demand history. */
data class PartDetailDto(
    val id: Long,
    val sku: String,
    val name: String,
    val category: String,
    val onHand: Int,
    val onOrder: Int,
    val onOrderEta: LocalDate?,
    val stockUpdatedAt: Instant?,
    val recentDemand: List<DemandPointDto>,
)

/** Demand of one day. Only days with demand are listed. */
data class DemandPointDto(val day: LocalDate, val quantity: Int)

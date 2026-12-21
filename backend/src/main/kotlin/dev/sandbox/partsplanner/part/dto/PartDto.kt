package dev.sandbox.partsplanner.part.dto

/** A part as shown in the parts list. */
data class PartDto(
    val id: Long,
    val sku: String,
    val name: String,
    val category: String,
    val onHand: Int,
    val onOrder: Int,
)

package dev.sandbox.partsplanner.part.dto

import java.time.LocalDate

/**
 * One part projected to run out of stock within the requested horizon, with the numbers behind the projection.
 * Quantities are exposed as decimals because supersession ratios can merge fractional units; they are never rounded.
 */
data class AtRiskPartDto(
    val partId: Long,
    val sku: String,
    val name: String,
    val category: String,
    /** Units on hand, including units rolled up from parts this part replaces. */
    val onHand: Double,
    /** Units on order, including units rolled up from parts this part replaces. */
    val onOrder: Double,
    /** Earliest dated arrival across the part's supersession group; null when no on-order units are dated. */
    val onOrderEta: LocalDate?,
    /** Average daily demand over the last 30 days, including demand rolled up from replaced parts. */
    val avgDailyDemand: Double,
    /** Days until the projected stock runs out; 0 means the stock is already at or below zero. */
    val daysRemaining: Int,
    /** The horizon the projection was made for, in days. */
    val horizonDays: Int,
)

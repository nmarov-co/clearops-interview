package dev.sandbox.partsplanner.supersession.dto

import dev.sandbox.partsplanner.supersession.SupersessionType
import java.time.LocalDate

/**
 * One stored supersession link as it is in the database: no start-date filtering and no chain resolution.
 * [oldQuantity] units of the old part are replaced by [newQuantity] units of the new part.
 */
data class SupersessionDto(
    val id: Long,
    val oldPartId: Long,
    val oldSku: String,
    val newPartId: Long,
    val newSku: String,
    val startDate: LocalDate,
    val type: SupersessionType,
    val oldQuantity: Int,
    val newQuantity: Int,
)

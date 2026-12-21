package dev.sandbox.partsplanner.part

import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable

/** Custom query fragment for the parts list (filtering, sorting and paging in one query). */
interface PartSearchRepository {
    fun search(search: String?, category: String?, pageable: Pageable): Page<PartListRow>

    companion object {
        /** Properties of [PartListRow] the list can be sorted by. */
        val SORTABLE_PROPERTIES = setOf("sku", "name", "category", "onHand", "onOrder")
    }
}

/** One row of the parts list: a part joined with its stock level. */
data class PartListRow(
    val id: Long,
    val sku: String,
    val name: String,
    val category: String,
    val onHand: Int,
    val onOrder: Int,
)

package dev.sandbox.partsplanner.part

import jakarta.persistence.EntityManager
import org.springframework.data.domain.Page
import org.springframework.data.domain.PageImpl
import org.springframework.data.domain.Pageable
import org.springframework.data.domain.Sort

class PartSearchRepositoryImpl(private val entityManager: EntityManager) : PartSearchRepository {
    override fun search(search: String?, category: String?, pageable: Pageable): Page<PartListRow> {
        val where = buildWhere(search, category)
        val select =
            "SELECT p.id, p.sku, p.name, p.category, coalesce(s.on_hand, 0), coalesce(s.on_order, 0) " +
                FROM_CLAUSE + where + orderBy(pageable.sort)

        val query = entityManager.createNativeQuery(select)
        val countQuery = entityManager.createNativeQuery("SELECT count(*) $FROM_CLAUSE$where")
        if (!category.isNullOrBlank()) {
            query.setParameter("category", category)
            countQuery.setParameter("category", category)
        }
        query.firstResult = pageable.offset.toInt()
        query.maxResults = pageable.pageSize

        val rows = query.resultList.map { toRow(it as Array<*>) }
        val total = (countQuery.singleResult as Number).toLong()
        return PageImpl(rows, pageable, total)
    }

    private fun buildWhere(search: String?, category: String?): String {
        val conditions = mutableListOf<String>()
        if (!search.isNullOrBlank()) {
            val term = search.trim().lowercase()
            conditions += "(lower(p.sku) LIKE '%$term%' OR lower(p.name) LIKE '%$term%')"
        }
        if (!category.isNullOrBlank()) {
            conditions += "p.category = :category"
        }
        return if (conditions.isEmpty()) "" else " WHERE " + conditions.joinToString(" AND ")
    }

    private fun orderBy(sort: Sort): String {
        val orders =
            sort.map { order ->
                val column =
                    SORTABLE_COLUMNS[order.property]
                        ?: error("Unsupported sort property: ${order.property}")
                "$column ${if (order.isAscending) "ASC" else "DESC"}"
            }
        return " ORDER BY " + (orders.toList() + "p.id ASC").joinToString(", ")
    }

    private fun toRow(columns: Array<*>): PartListRow = PartListRow(
        id = (columns[0] as Number).toLong(),
        sku = columns[1] as String,
        name = columns[2] as String,
        category = columns[3] as String,
        onHand = (columns[4] as Number).toInt(),
        onOrder = (columns[5] as Number).toInt(),
    )

    companion object {
        private const val FROM_CLAUSE = "FROM part p LEFT JOIN stock_level s ON s.part_id = p.id"

        private val SORTABLE_COLUMNS =
            mapOf(
                "sku" to "p.sku",
                "name" to "p.name",
                "category" to "p.category",
                "onHand" to "coalesce(s.on_hand, 0)",
                "onOrder" to "coalesce(s.on_order, 0)",
            )
    }
}

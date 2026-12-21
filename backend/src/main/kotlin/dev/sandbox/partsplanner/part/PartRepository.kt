package dev.sandbox.partsplanner.part

import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query

interface PartRepository :
    JpaRepository<Part, Long>,
    PartSearchRepository {
    @Query("select distinct p.category from Part p order by p.category")
    fun findDistinctCategories(): List<String>
}

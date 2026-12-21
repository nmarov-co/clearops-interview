package dev.sandbox.partsplanner.supersession

import dev.sandbox.partsplanner.supersession.dto.SupersessionDto
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query

interface SupersessionRepository : JpaRepository<Supersession, Long> {
    @Query(
        value =
        """
            select new dev.sandbox.partsplanner.supersession.dto.SupersessionDto(
                s.id, o.id, o.sku, n.id, n.sku, s.startDate, s.type, s.oldQuantity, s.newQuantity)
            from Supersession s, Part o, Part n
            where o.id = s.oldPartId and n.id = s.newPartId
            order by o.sku, s.startDate, s.id
            """,
        countQuery = "select count(s) from Supersession s",
    )
    fun findAllLinks(pageable: Pageable): Page<SupersessionDto>
}

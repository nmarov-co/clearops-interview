package dev.sandbox.partsplanner.part

import dev.sandbox.partsplanner.common.NotFoundException
import dev.sandbox.partsplanner.part.dto.DemandPointDto
import dev.sandbox.partsplanner.part.dto.PartDetailDto
import dev.sandbox.partsplanner.part.dto.PartDto
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Clock
import java.time.LocalDate

@Service
@Transactional(readOnly = true)
class PartService(
    private val partRepository: PartRepository,
    private val stockLevelRepository: StockLevelRepository,
    private val dailyDemandRepository: DailyDemandRepository,
    private val clock: Clock,
) {
    fun findParts(search: String?, category: String?, pageable: Pageable): Page<PartDto> {
        pageable.sort.forEach {
            require(
                it.property in PartSearchRepository.SORTABLE_PROPERTIES,
            ) { "Unsupported sort property: ${it.property}" }
        }
        return partRepository
            .search(search, category, pageable)
            .map { PartDto(it.id, it.sku, it.name, it.category, it.onHand, it.onOrder) }
    }

    fun getPart(id: Long): PartDetailDto {
        val part = partRepository.findById(id).orElseThrow { NotFoundException("Part $id not found") }
        val stock = stockLevelRepository.findById(id).orElse(null)
        val from = LocalDate.now(clock).minusDays(RECENT_DEMAND_DAYS)
        val demand =
            dailyDemandRepository
                .findByIdPartIdAndIdDayGreaterThanEqualOrderByIdDayAsc(id, from)
                .map { DemandPointDto(it.id.day, it.quantity) }
        return PartDetailDto(
            id = id,
            sku = part.sku,
            name = part.name,
            category = part.category,
            onHand = stock?.onHand ?: 0,
            onOrder = stock?.onOrder ?: 0,
            onOrderEta = stock?.onOrderEta,
            stockUpdatedAt = stock?.updatedAt,
            recentDemand = demand,
        )
    }

    fun findCategories(): List<String> = partRepository.findDistinctCategories()

    companion object {
        const val RECENT_DEMAND_DAYS = 30L
    }
}

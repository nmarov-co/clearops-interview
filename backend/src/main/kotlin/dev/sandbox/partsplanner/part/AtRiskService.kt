package dev.sandbox.partsplanner.part

import dev.sandbox.partsplanner.part.dto.AtRiskPartDto
import dev.sandbox.partsplanner.supersession.SupersessionService
import org.springframework.data.domain.Page
import org.springframework.data.domain.PageImpl
import org.springframework.data.domain.Pageable
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Clock
import java.time.LocalDate

/**
 * Projects the stock of every part into the future and lists the parts expected to run out within the requested
 * horizon, most urgent first.
 *
 * Demand is estimated from the last [DEMAND_WINDOW_DAYS] days before today; days without a demand row count as zero.
 * Units on order without an arrival date are shown but never count as arrived stock, so they never delay the
 * projection. Units on order with a known arrival date arrive on that day, before that day's demand.
 *
 * Parts that are replaced by a newer one are rolled up into their successor: the stock, on-order and demand of a
 * replaced part become the successor's, and only the successor appears in the result.
 */
@Service
@Transactional(readOnly = true)
class AtRiskService(
    private val partRepository: PartRepository,
    private val stockLevelRepository: StockLevelRepository,
    private val dailyDemandRepository: DailyDemandRepository,
    private val supersessionService: SupersessionService,
    private val clock: Clock,
) {
    /**
     * Lists the parts whose stock is projected to run out within [horizonDays] days, most urgent first.
     *
     * @param horizonDays the number of days to project ahead, between [MIN_HORIZON_DAYS] and [MAX_HORIZON_DAYS]
     * @param pageable selects the page of results; its sort is ignored because the order is fixed by urgency
     */
    fun findAtRiskParts(horizonDays: Int, pageable: Pageable): Page<AtRiskPartDto> {
        require(horizonDays.toLong() in MIN_HORIZON_DAYS..MAX_HORIZON_DAYS) {
            "Horizon must be between $MIN_HORIZON_DAYS and $MAX_HORIZON_DAYS days"
        }
        val today = LocalDate.now(clock)
        val parts = partRepository.findAll()
        if (parts.isEmpty()) {
            return PageImpl(listOf(), pageable, 0)
        }
        val stock = stockLevelRepository.findAll().associateBy { it.partId }
        val demand = dailyDemandRepository
            .findAllByIdDayGreaterThanEqualAndIdDayLessThanOrderByIdDayAsc(today.minusDays(DEMAND_WINDOW_DAYS), today)
            .groupBy { it.id.partId }
            .mapValues { (_, rows) -> rows.sumOf { it.quantity }.toDouble() }
        val groups = groupQuantities(parts, stock, demand)
        val rows = groups.entries
            .mapNotNull { (partId, quantities) ->
                parts.find { it.id == partId }?.let { project(it, partId, quantities, today, horizonDays) }
            }
            .sortedWith(compareBy({ it.daysRemaining }, { it.sku }))
        val start = pageable.pageNumber * pageable.pageSize
        return PageImpl(rows.drop(start).take(pageable.pageSize), pageable, rows.size.toLong())
    }

    /** Rolls the stock, on-order and demand of every part into its successor group; a part without a successor is its own group. */
    private fun groupQuantities(
        parts: List<Part>,
        stock: Map<Long, StockLevel>,
        demand: Map<Long, Double>,
    ): Map<Long, Quantities> {
        val successors = supersessionService.findSuccessors()
        val result = mutableMapOf<Long, Quantities>()
        for (part in parts) {
            val partId = part.id ?: continue
            val successor = successors[partId]
            val group = result.getOrPut(successor?.partId ?: partId) { Quantities() }
            val multiplier = successor?.multiplier ?: 1.0
            val own = stock[partId]
            group.onHand += (own?.onHand ?: 0) * multiplier
            val onOrder = (own?.onOrder ?: 0) * multiplier
            group.onOrder += onOrder
            group.demandTotal += (demand[partId] ?: 0.0) * multiplier
            val eta = own?.onOrderEta
            if (onOrder > 0 && eta != null) {
                group.arrivals[eta] = (group.arrivals[eta] ?: 0.0) + onOrder
            }
        }
        return result
    }

    /**
     * Walks the horizon day by day for one part and returns its row when the stock is projected to run out within the
     * horizon. On-order units arrive on their ETA, before that day's demand; undated units are shown but never delay
     * the projection.
     */
    private fun project(
        part: Part,
        partId: Long,
        quantities: Quantities,
        today: LocalDate,
        horizonDays: Int,
    ): AtRiskPartDto? {
        var stock = quantities.onHand + quantities.arrivals.filterKeys { !it.isAfter(today) }.values.sum()
        var daysRemaining: Int? = if (stock <= 0) 0 else null
        for (day in 1..horizonDays) {
            val arrival = quantities.arrivals[today.plusDays(day.toLong())] ?: 0.0
            stock += arrival - quantities.demandTotal / DEMAND_WINDOW_DAYS
            if (daysRemaining == null && stock <= 0) {
                daysRemaining = day
            }
        }
        val remaining = daysRemaining ?: return null
        return AtRiskPartDto(
            partId = partId,
            sku = part.sku,
            name = part.name,
            category = part.category,
            onHand = quantities.onHand,
            onOrder = quantities.onOrder,
            onOrderEta = quantities.onOrderEta,
            avgDailyDemand = quantities.demandTotal / DEMAND_WINDOW_DAYS,
            daysRemaining = remaining,
            horizonDays = horizonDays,
        )
    }

    /** The stock, on-order and demand of one part after rolling up the parts it replaces. */
    private class Quantities {
        var onHand: Double = 0.0
        var onOrder: Double = 0.0
        var demandTotal: Double = 0.0
        val arrivals = mutableMapOf<LocalDate, Double>()

        val onOrderEta: LocalDate?
            get() = arrivals.keys.minOrNull()
    }

    companion object {
        const val MIN_HORIZON_DAYS: Long = 1L
        const val MAX_HORIZON_DAYS: Long = 90L
        const val DEMAND_WINDOW_DAYS = 30L
    }
}

package dev.sandbox.partsplanner

import dev.sandbox.partsplanner.part.DailyDemand
import dev.sandbox.partsplanner.part.DailyDemandId
import dev.sandbox.partsplanner.part.DailyDemandRepository
import dev.sandbox.partsplanner.part.Part
import dev.sandbox.partsplanner.part.PartRepository
import dev.sandbox.partsplanner.part.StockLevel
import dev.sandbox.partsplanner.part.StockLevelRepository
import dev.sandbox.partsplanner.supersession.Supersession
import dev.sandbox.partsplanner.supersession.SupersessionRepository
import dev.sandbox.partsplanner.supersession.SupersessionType
import org.springframework.stereotype.Component
import java.time.LocalDate

/** Creates test data through the repositories. Every value has a sensible default; override what a test cares about. */
@Component
class TestDataGenerator(
    private val partRepository: PartRepository,
    private val stockLevelRepository: StockLevelRepository,
    private val dailyDemandRepository: DailyDemandRepository,
    private val supersessionRepository: SupersessionRepository,
) {
    private var sequence = 0

    fun part(
        sku: String = "TST-${nextNumber()}",
        name: String = "Test part $sku",
        category: String = "filters",
        onHand: Int? = 10,
        onOrder: Int = 0,
        onOrderEta: LocalDate? = null,
        demand: Map<LocalDate, Int> = emptyMap(),
    ): Part {
        val part = partRepository.save(Part(sku = sku, name = name, category = category))
        val partId = requireNotNull(part.id)
        if (onHand != null) {
            stockLevelRepository.save(StockLevel(partId, onHand, onOrder, onOrderEta))
        }
        dailyDemandRepository.saveAll(
            demand.map { (day, quantity) -> DailyDemand(DailyDemandId(partId, day), quantity) },
        )
        return part
    }

    fun supersession(
        oldPart: Part,
        newPart: Part,
        startDate: LocalDate = LocalDate.now().minusDays(1),
        type: SupersessionType = SupersessionType.REPLACEMENT,
        oldQuantity: Int = 1,
        newQuantity: Int = 1,
    ): Supersession = supersessionRepository.save(
        Supersession(requireNotNull(oldPart.id), requireNotNull(newPart.id), startDate, type, oldQuantity, newQuantity),
    )

    private fun nextNumber(): Int {
        sequence += 1
        return 1000 + sequence
    }
}

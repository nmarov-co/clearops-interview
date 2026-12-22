package dev.sandbox.partsplanner.part

import dev.sandbox.partsplanner.supersession.Successor
import dev.sandbox.partsplanner.supersession.SupersessionService
import io.mockk.every
import io.mockk.mockk
import io.mockk.verify
import org.assertj.core.api.Assertions.assertThat
import org.assertj.core.api.Assertions.assertThatThrownBy
import org.junit.jupiter.api.Test
import org.springframework.data.domain.PageRequest
import java.time.Clock
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneOffset

class AtRiskServiceTest {
    private val partRepository = mockk<PartRepository>()
    private val stockLevelRepository = mockk<StockLevelRepository>()
    private val dailyDemandRepository = mockk<DailyDemandRepository>()
    private val supersessionService = mockk<SupersessionService>()
    private val clock = Clock.fixed(Instant.parse("2026-03-15T10:00:00Z"), ZoneOffset.UTC)
    private val service =
        AtRiskService(partRepository, stockLevelRepository, dailyDemandRepository, supersessionService, clock)

    private val today = LocalDate.of(2026, 3, 15)

    @Test
    fun `projects the day the stock runs out`() {
        given(
            parts = listOf(part(1, "AAA-1")),
            stock = listOf(StockLevel(1, 4, 0, null)),
            demand = listOf(demandRow(1, today.minusDays(10), 60)),
        )

        val row = service.findAtRiskParts(14, pageable()).content.single()

        assertThat(row.sku).isEqualTo("AAA-1")
        assertThat(row.avgDailyDemand).isEqualTo(2.0)
        assertThat(row.daysRemaining).isEqualTo(2)
        assertThat(row.horizonDays).isEqualTo(14)
    }

    @Test
    fun `excludes parts that stay in stock within the horizon`() {
        given(
            parts = listOf(part(1, "AAA-1")),
            stock = listOf(StockLevel(1, 100, 0, null)),
            demand = listOf(demandRow(1, today.minusDays(10), 30)),
        )

        val page = service.findAtRiskParts(14, pageable())

        assertThat(page.totalElements).isZero()
        assertThat(page.content).isEmpty()
    }

    @Test
    fun `an on-order arriving within the horizon delays the run-out`() {
        given(
            parts = listOf(part(1, "AAA-1")),
            stock = listOf(StockLevel(1, 3, 20, today.plusDays(2))),
            demand = listOf(demandRow(1, today.minusDays(10), 30)),
        )

        val page = service.findAtRiskParts(14, pageable())

        assertThat(page.totalElements).isZero()
    }

    @Test
    fun `an on-order with a known arrival date counts towards the projection`() {
        given(
            parts = listOf(part(1, "AAA-1")),
            stock = listOf(StockLevel(1, 1, 10, today.plusDays(1))),
            demand = listOf(demandRow(1, today.minusDays(10), 30)),
        )

        val row = service.findAtRiskParts(14, pageable()).content.single()

        assertThat(row.onOrder).isEqualTo(10.0)
        assertThat(row.onOrderEta).isEqualTo(today.plusDays(1))
        assertThat(row.daysRemaining).isEqualTo(11)
    }

    @Test
    fun `an on-order without an arrival date never delays the projection`() {
        given(
            parts = listOf(part(1, "AAA-1")),
            stock = listOf(StockLevel(1, 2, 50, null)),
            demand = listOf(demandRow(1, today.minusDays(10), 30)),
        )

        val row = service.findAtRiskParts(14, pageable()).content.single()

        assertThat(row.onOrder).isEqualTo(50.0)
        assertThat(row.onOrderEta).isNull()
        assertThat(row.daysRemaining).isEqualTo(2)
    }

    @Test
    fun `stock at or below zero today is the most urgent`() {
        given(
            parts = listOf(part(1, "AAA-1"), part(2, "BBB-2")),
            stock = listOf(StockLevel(1, 0, 0, null), StockLevel(2, -2, 0, null)),
            demand = emptyList(),
        )

        val page = service.findAtRiskParts(14, pageable())

        assertThat(page.content.map { it.daysRemaining }).containsExactly(0, 0)
        assertThat(page.content.map { it.sku }).containsExactly("AAA-1", "BBB-2")
    }

    @Test
    fun `an on-order arriving on or before today counts as on-hand now`() {
        given(
            parts = listOf(part(1, "AAA-1")),
            stock = listOf(StockLevel(1, 0, 5, today.minusDays(1))),
            demand = listOf(demandRow(1, today.minusDays(10), 30)),
        )

        val row = service.findAtRiskParts(14, pageable()).content.single()

        assertThat(row.daysRemaining).isEqualTo(5)
    }

    @Test
    fun `rolls superseded parts up into the successor and lists only the successor`() {
        given(
            parts = listOf(part(1, "OLD-1"), part(2, "NEW-1")),
            stock = listOf(StockLevel(1, 4, 0, null)),
            demand = listOf(demandRow(1, today.minusDays(10), 30)),
            successors = mapOf(1L to Successor(2, 2.0)),
        )

        val page = service.findAtRiskParts(14, pageable())

        assertThat(page.totalElements).isEqualTo(1)
        val row = page.content.single()
        assertThat(row.sku).isEqualTo("NEW-1")
        assertThat(row.onHand).isEqualTo(8.0)
        assertThat(row.avgDailyDemand).isEqualTo(2.0)
        assertThat(row.daysRemaining).isEqualTo(4)
    }

    @Test
    fun `sorts by urgency and breaks ties by SKU`() {
        given(
            parts = listOf(part(1, "ZZZ-9"), part(2, "AAA-1"), part(3, "BBB-2")),
            stock = listOf(StockLevel(1, 0, 0, null), StockLevel(2, 2, 0, null), StockLevel(3, 2, 0, null)),
            demand =
            listOf(
                demandRow(2, today.minusDays(10), 30),
                demandRow(3, today.minusDays(10), 30),
            ),
        )

        val skus = service.findAtRiskParts(14, pageable()).content.map { it.sku }

        assertThat(skus).containsExactly("ZZZ-9", "AAA-1", "BBB-2")
    }

    @Test
    fun `pages the urgency-ordered result`() {
        given(
            parts = listOf(part(1, "URG-1"), part(2, "EAG-2"), part(3, "SLOW-3")),
            stock = listOf(StockLevel(1, 0, 0, null), StockLevel(2, 2, 0, null), StockLevel(3, 3, 0, null)),
            demand =
            listOf(
                demandRow(2, today.minusDays(10), 60),
                demandRow(3, today.minusDays(10), 30),
            ),
        )

        val firstPage = service.findAtRiskParts(14, PageRequest.of(0, 2))
        val secondPage = service.findAtRiskParts(14, PageRequest.of(1, 2))

        assertThat(firstPage.content.map { it.sku }).containsExactly("URG-1", "EAG-2")
        assertThat(secondPage.content.map { it.sku }).containsExactly("SLOW-3")
        assertThat(firstPage.totalElements).isEqualTo(3)
        assertThat(firstPage.totalPages).isEqualTo(2)
    }

    @Test
    fun `rejects a horizon outside the allowed range`() {
        assertThatThrownBy { service.findAtRiskParts(0, pageable()) }
            .isInstanceOf(IllegalArgumentException::class.java)
        assertThatThrownBy { service.findAtRiskParts(999, pageable()) }
            .isInstanceOf(IllegalArgumentException::class.java)
        verify(exactly = 0) { partRepository.findAll() }
    }

    private fun given(
        parts: List<Part>,
        stock: List<StockLevel>,
        demand: List<DailyDemand>,
        successors: Map<Long, Successor> = emptyMap(),
    ) {
        every { partRepository.findAll() } returns parts
        every { stockLevelRepository.findAll() } returns stock
        every {
            dailyDemandRepository.findAllByIdDayGreaterThanEqualAndIdDayLessThanOrderByIdDayAsc(
                today.minusDays(30),
                today,
            )
        } returns demand
        every { supersessionService.findSuccessors() } returns successors
    }

    private fun part(id: Long, sku: String): Part = Part(sku, sku, "filters").apply { this.id = id }

    private fun demandRow(partId: Long, day: LocalDate, quantity: Int): DailyDemand =
        DailyDemand(DailyDemandId(partId, day), quantity)

    private fun pageable(): PageRequest = PageRequest.of(0, 20)
}

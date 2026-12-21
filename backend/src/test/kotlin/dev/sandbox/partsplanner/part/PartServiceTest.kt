package dev.sandbox.partsplanner.part

import dev.sandbox.partsplanner.common.NotFoundException
import io.mockk.every
import io.mockk.mockk
import io.mockk.verify
import org.assertj.core.api.Assertions.assertThat
import org.assertj.core.api.Assertions.assertThatThrownBy
import org.junit.jupiter.api.Test
import org.springframework.data.domain.PageImpl
import org.springframework.data.domain.PageRequest
import org.springframework.data.domain.Sort
import java.time.Clock
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneOffset
import java.util.Optional

class PartServiceTest {
    private val partRepository = mockk<PartRepository>()
    private val stockLevelRepository = mockk<StockLevelRepository>()
    private val dailyDemandRepository = mockk<DailyDemandRepository>()
    private val clock = Clock.fixed(Instant.parse("2026-03-15T10:00:00Z"), ZoneOffset.UTC)
    private val service = PartService(partRepository, stockLevelRepository, dailyDemandRepository, clock)

    @Test
    fun `findParts maps repository rows to DTOs`() {
        val pageable = PageRequest.of(0, 20)
        every { partRepository.search("belt", "belts", pageable) } returns
            PageImpl(listOf(PartListRow(1, "BLT-1", "Fan belt", "belts", 5, 10)), pageable, 1)

        val page = service.findParts("belt", "belts", pageable)

        assertThat(page.totalElements).isEqualTo(1)
        val part = page.content.single()
        assertThat(part.sku).isEqualTo("BLT-1")
        assertThat(part.onHand).isEqualTo(5)
        assertThat(part.onOrder).isEqualTo(10)
    }

    @Test
    fun `findParts rejects an unsupported sort property before querying`() {
        val pageable = PageRequest.of(0, 20, Sort.by("price"))

        assertThatThrownBy {
            service.findParts(
                null,
                null,
                pageable,
            )
        }.isInstanceOf(IllegalArgumentException::class.java)
        verify(exactly = 0) { partRepository.search(any(), any(), any()) }
    }

    @Test
    fun `getPart returns stock and demand of the last 30 days`() {
        val part = Part("FLT-1", "Oil filter", "filters").apply { id = 7 }
        val stock = StockLevel(7, 12, 30, LocalDate.of(2026, 3, 20))
        val demand = listOf(DailyDemand(DailyDemandId(7, LocalDate.of(2026, 3, 14)), 4))
        every { partRepository.findById(7) } returns Optional.of(part)
        every { stockLevelRepository.findById(7) } returns Optional.of(stock)
        every {
            dailyDemandRepository.findByIdPartIdAndIdDayGreaterThanEqualOrderByIdDayAsc(7, LocalDate.of(2026, 2, 13))
        } returns demand

        val detail = service.getPart(7)

        assertThat(detail.sku).isEqualTo("FLT-1")
        assertThat(detail.onHand).isEqualTo(12)
        assertThat(detail.onOrderEta).isEqualTo(LocalDate.of(2026, 3, 20))
        assertThat(detail.recentDemand).hasSize(1)
        assertThat(detail.recentDemand.single().quantity).isEqualTo(4)
    }

    @Test
    fun `getPart without stock level reports zero stock`() {
        every { partRepository.findById(8) } returns Optional.of(Part("SEL-1", "Seal", "seals").apply { id = 8 })
        every { stockLevelRepository.findById(8) } returns Optional.empty()
        every {
            dailyDemandRepository.findByIdPartIdAndIdDayGreaterThanEqualOrderByIdDayAsc(
                8,
                any(),
            )
        } returns emptyList()

        val detail = service.getPart(8)

        assertThat(detail.onHand).isZero()
        assertThat(detail.onOrder).isZero()
        assertThat(detail.onOrderEta).isNull()
    }

    @Test
    fun `getPart throws NotFoundException for unknown id`() {
        every { partRepository.findById(99) } returns Optional.empty()

        assertThatThrownBy { service.getPart(99) }.isInstanceOf(NotFoundException::class.java)
        verify(exactly = 0) { stockLevelRepository.findById(any()) }
    }

    @Test
    fun `findCategories delegates to the repository`() {
        every { partRepository.findDistinctCategories() } returns listOf("belts", "filters")

        assertThat(service.findCategories()).containsExactly("belts", "filters")
    }
}

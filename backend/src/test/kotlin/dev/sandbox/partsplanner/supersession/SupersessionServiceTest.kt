package dev.sandbox.partsplanner.supersession

import dev.sandbox.partsplanner.supersession.dto.SupersessionDto
import io.mockk.every
import io.mockk.mockk
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.springframework.data.domain.PageImpl
import org.springframework.data.domain.PageRequest
import org.springframework.data.domain.Sort
import java.time.Clock
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneOffset

class SupersessionServiceTest {
    private val repository = mockk<SupersessionRepository>()
    private val resolver = mockk<SupersessionResolver>()
    private val clock = Clock.fixed(Instant.parse("2026-03-15T10:00:00Z"), ZoneOffset.UTC)
    private val service = SupersessionService(repository, resolver, clock)

    @Test
    fun `findSuccessors resolves all supersessions for the date of the application clock`() {
        val links = listOf(Supersession(1, 2, LocalDate.of(2026, 3, 1), SupersessionType.REPLACEMENT))
        val expected = mapOf(1L to Successor(2, 1.0))
        every { repository.findAll() } returns links
        every { resolver.resolve(links, LocalDate.of(2026, 3, 15)) } returns expected

        assertThat(service.findSuccessors()).isEqualTo(expected)
    }

    @Test
    fun `findLinks passes only the page to the repository so the order stays fixed`() {
        val link =
            SupersessionDto(
                id = 1,
                oldPartId = 10,
                oldSku = "BLT-1",
                newPartId = 11,
                newSku = "BLT-2",
                startDate = LocalDate.of(2026, 3, 1),
                type = SupersessionType.REPLACEMENT,
                oldQuantity = 2,
                newQuantity = 1,
            )
        val page = PageImpl(listOf(link))
        every { repository.findAllLinks(PageRequest.of(1, 50)) } returns page

        val result = service.findLinks(PageRequest.of(1, 50, Sort.by("bogus").descending()))

        assertThat(result.content).containsExactly(link)
    }
}

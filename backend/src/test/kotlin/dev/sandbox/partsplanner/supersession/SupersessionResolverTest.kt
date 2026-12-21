package dev.sandbox.partsplanner.supersession

import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import java.time.LocalDate

class SupersessionResolverTest {
    private val resolver = SupersessionResolver()
    private val today = LocalDate.of(2026, 3, 15)

    @Test
    fun `follows a chain of one for one replacements to its last part`() {
        val links = listOf(link(1, 1, 2, today.minusDays(40)), link(2, 2, 3, today.minusDays(10)))

        val successors = resolver.resolve(links, today)

        assertThat(successors).containsOnlyKeys(1L, 2L)
        assertThat(successors.getValue(1)).isEqualTo(Successor(3, 1.0))
        assertThat(successors.getValue(2)).isEqualTo(Successor(3, 1.0))
    }

    @Test
    fun `applies the quantity ratio of a single replacement`() {
        val links = listOf(link(1, 1, 2, today.minusDays(5), oldQuantity = 1, newQuantity = 2))

        assertThat(resolver.resolve(links, today).getValue(1)).isEqualTo(Successor(2, 2.0))
    }

    @Test
    fun `multiplies the quantity ratios along a chain`() {
        val links = listOf(
            link(1, 1, 2, today.minusDays(40), oldQuantity = 1, newQuantity = 2),
            link(2, 2, 3, today.minusDays(10), oldQuantity = 1, newQuantity = 3),
        )

        assertThat(resolver.resolve(links, today).getValue(1)).isEqualTo(Successor(3, 6.0))
    }

    @Test
    fun `treats parts in a loop as not superseded`() {
        val links = listOf(
            link(1, 1, 2, today.minusDays(40)),
            link(2, 2, 1, today.minusDays(10)),
        )

        assertThat(resolver.resolve(links, today)).isEmpty()
    }

    @Test
    fun `treats a chain that leads into a loop as not superseded`() {
        val links = listOf(
            link(1, 1, 2, today.minusDays(40)),
            link(2, 2, 3, today.minusDays(20)),
            link(3, 3, 2, today.minusDays(10)),
        )

        assertThat(resolver.resolve(links, today)).isEmpty()
    }

    @Test
    fun `treats a self replacement as not superseded`() {
        val links = listOf(link(1, 1, 1, today.minusDays(5)))

        assertThat(resolver.resolve(links, today)).isEmpty()
    }

    @Test
    fun `ignores replacements that start in the future`() {
        val links = listOf(link(1, 1, 2, today.plusDays(1)))

        assertThat(resolver.resolve(links, today)).isEmpty()
    }

    @Test
    fun `follows a replacement that starts today`() {
        val links = listOf(link(1, 1, 2, today))

        assertThat(resolver.resolve(links, today).getValue(1).partId).isEqualTo(2)
    }

    @Test
    fun `ignores informational links`() {
        val links = listOf(link(1, 1, 2, today.minusDays(5), type = SupersessionType.INFORMATIONAL))

        assertThat(resolver.resolve(links, today)).isEmpty()
    }

    @Test
    fun `uses the replacement with the latest start date when a part was replaced twice`() {
        val links = listOf(link(1, 1, 2, today.minusDays(90)), link(2, 1, 3, today.minusDays(5)))

        assertThat(resolver.resolve(links, today).getValue(1).partId).isEqualTo(3)
    }

    private fun link(
        id: Long,
        oldPartId: Long,
        newPartId: Long,
        startDate: LocalDate,
        type: SupersessionType = SupersessionType.REPLACEMENT,
        oldQuantity: Int = 1,
        newQuantity: Int = 1,
    ): Supersession = Supersession(
        oldPartId,
        newPartId,
        startDate,
        type,
        oldQuantity,
        newQuantity,
    ).apply {
        this.id = id
    }
}

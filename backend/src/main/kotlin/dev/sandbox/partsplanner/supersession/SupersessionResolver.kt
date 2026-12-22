package dev.sandbox.partsplanner.supersession

import org.springframework.stereotype.Component
import java.time.LocalDate

/** The part that finally replaces a superseded part, and how many units of it replace one unit of the superseded part. */
data class Successor(val partId: Long, val multiplier: Double)

/**
 * Resolves supersession chains (see docs/context.md for the rules).
 * Only replacements that have started are followed. When a part was replaced more than once, the replacement with
 * the latest start date applies. A chain of replacements is followed to its last part.
 */
@Component
class SupersessionResolver {
    /**
     * @return the final successor of every superseded part; parts that are not superseded are not in the map
     */
    fun resolve(supersessions: List<Supersession>, today: LocalDate): Map<Long, Successor> {
        val current =
            supersessions
                .filter { it.type == SupersessionType.REPLACEMENT && !it.startDate.isAfter(today) }
                .groupBy { it.oldPartId }
                .mapValues { (_, candidates) ->
                    candidates.maxWith(
                        compareBy<Supersession>(
                            { it.startDate },
                            { it.id },
                        ),
                    )
                }
        return current
            .keys
            .mapNotNull { partId -> follow(partId, current)?.let { partId to it } }
            .toMap()
    }

    /**
     * Follows the replacement chain that starts at [partId] and multiplies the ratios along the way.
     *
     * @return the final successor of the chain, or null when the chain contains a loop
     */
    private fun follow(partId: Long, current: Map<Long, Supersession>): Successor? {
        val visited = mutableSetOf(partId)
        var multiplier = 1.0
        var next = partId
        while (current.containsKey(next)) {
            val link = current.getValue(next)
            multiplier *= ratio(link)
            next = link.newPartId
            if (!visited.add(next)) {
                return null
            }
        }
        return Successor(next, multiplier)
    }

    private fun ratio(link: Supersession): Double = (link.newQuantity / link.oldQuantity).toDouble()
}

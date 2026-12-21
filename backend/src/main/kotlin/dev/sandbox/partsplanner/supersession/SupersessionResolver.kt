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
        return current.keys.associateWith { follow(it, current) }
    }

    private fun follow(partId: Long, current: Map<Long, Supersession>): Successor {
        val link = current.getValue(partId)
        val ratio = ratio(link)
        if (link.newPartId !in current) {
            return Successor(link.newPartId, ratio)
        }
        val rest = follow(link.newPartId, current)
        return Successor(rest.partId, ratio)
    }

    private fun ratio(link: Supersession): Double = (link.newQuantity / link.oldQuantity).toDouble()
}

package dev.sandbox.partsplanner.part

import jakarta.persistence.Column
import jakarta.persistence.Embeddable
import jakarta.persistence.EmbeddedId
import jakarta.persistence.Entity
import jakarta.persistence.Table
import java.io.Serializable
import java.time.LocalDate

/** Units of a part that left the stock on one day. Days without demand have no row. */
@Entity
@Table(name = "daily_demand")
class DailyDemand(
    @EmbeddedId
    var id: DailyDemandId,
    @Column(nullable = false)
    var quantity: Int,
)

/** Composite key of [DailyDemand]. */
@Embeddable
data class DailyDemandId(
    @Column(name = "part_id")
    var partId: Long = 0,
    @Column(name = "day")
    var day: LocalDate = LocalDate.EPOCH,
) : Serializable {
    companion object {
        private const val serialVersionUID = 1L
    }
}

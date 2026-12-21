package dev.sandbox.partsplanner.supersession

import dev.sandbox.partsplanner.common.AuditableEntity
import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.EnumType
import jakarta.persistence.Enumerated
import jakarta.persistence.GeneratedValue
import jakarta.persistence.GenerationType
import jakarta.persistence.Id
import jakarta.persistence.Table
import java.time.LocalDate

/**
 * Says that a part is replaced by another part from a start date on.
 * [oldQuantity] units of the old part are replaced by [newQuantity] units of the new part.
 */
@Entity
@Table(name = "supersession")
class Supersession(
    @Column(name = "old_part_id", nullable = false)
    var oldPartId: Long,
    @Column(name = "new_part_id", nullable = false)
    var newPartId: Long,
    @Column(name = "start_date", nullable = false)
    var startDate: LocalDate,
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    var type: SupersessionType,
    @Column(name = "old_quantity", nullable = false)
    var oldQuantity: Int = 1,
    @Column(name = "new_quantity", nullable = false)
    var newQuantity: Int = 1,
) : AuditableEntity() {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null
}

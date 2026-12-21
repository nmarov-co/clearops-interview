package dev.sandbox.partsplanner.part

import dev.sandbox.partsplanner.common.AuditableEntity
import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.GeneratedValue
import jakarta.persistence.GenerationType
import jakarta.persistence.Id
import jakarta.persistence.Table

/** A spare part stocked by the dealer. */
@Entity
@Table(name = "part")
class Part(
    @Column(nullable = false, unique = true)
    var sku: String,
    @Column(nullable = false)
    var name: String,
    @Column(nullable = false)
    var category: String,
) : AuditableEntity() {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null
}

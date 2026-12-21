package dev.sandbox.partsplanner.part

import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.Id
import jakarta.persistence.Table
import java.time.Instant
import java.time.LocalDate

/** Current stock of one part. On-hand can be negative when units are backordered. */
@Entity
@Table(name = "stock_level")
class StockLevel(
    @Id
    @Column(name = "part_id")
    var partId: Long,
    @Column(name = "on_hand", nullable = false)
    var onHand: Int,
    @Column(name = "on_order", nullable = false)
    var onOrder: Int,
    @Column(name = "on_order_eta")
    var onOrderEta: LocalDate?,
    @Column(name = "updated_at", nullable = false)
    var updatedAt: Instant = Instant.now(),
)

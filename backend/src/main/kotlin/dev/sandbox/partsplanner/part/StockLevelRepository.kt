package dev.sandbox.partsplanner.part

import org.springframework.data.jpa.repository.JpaRepository

interface StockLevelRepository : JpaRepository<StockLevel, Long>

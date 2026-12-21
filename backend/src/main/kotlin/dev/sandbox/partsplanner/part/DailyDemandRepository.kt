package dev.sandbox.partsplanner.part

import org.springframework.data.jpa.repository.JpaRepository
import java.time.LocalDate

interface DailyDemandRepository : JpaRepository<DailyDemand, DailyDemandId> {
    fun findByIdPartIdAndIdDayGreaterThanEqualOrderByIdDayAsc(partId: Long, from: LocalDate): List<DailyDemand>

    fun findAllByIdDayGreaterThanEqualAndIdDayLessThanOrderByIdDayAsc(
        from: LocalDate,
        until: LocalDate,
    ): List<DailyDemand>
}

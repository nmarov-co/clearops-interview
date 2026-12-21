package dev.sandbox.partsplanner.part

import dev.sandbox.partsplanner.common.DataResponse
import dev.sandbox.partsplanner.common.PagedResponse
import dev.sandbox.partsplanner.part.dto.AtRiskPartDto
import dev.sandbox.partsplanner.part.dto.PartDetailDto
import dev.sandbox.partsplanner.part.dto.PartDto
import jakarta.validation.constraints.Max
import jakarta.validation.constraints.Min
import jakarta.validation.constraints.Size
import org.springframework.data.domain.PageRequest
import org.springframework.data.domain.Pageable
import org.springframework.data.domain.Sort
import org.springframework.data.web.PageableDefault
import org.springframework.validation.annotation.Validated
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.RestController

@RestController
@Validated
@RequestMapping("/rest-api/parts")
class PartController(private val partService: PartService, private val atRiskService: AtRiskService) {
    @GetMapping
    fun findParts(
        @RequestParam(required = false) @Size(max = MAX_SEARCH_LENGTH) search: String?,
        @RequestParam(required = false) category: String?,
        @PageableDefault(size = 20, sort = ["sku"], direction = Sort.Direction.ASC) pageable: Pageable,
    ): PagedResponse<PartDto> = PagedResponse.from(partService.findParts(search, category, pageable))

    @GetMapping("/at-risk")
    fun findAtRiskParts(
        @RequestParam(
            defaultValue = "14",
        ) @Min(AtRiskService.MIN_HORIZON_DAYS) @Max(AtRiskService.MAX_HORIZON_DAYS) days: Int,
        @RequestParam(defaultValue = "0") @Min(0) page: Int,
        @RequestParam(defaultValue = "20") @Min(1) @Max(MAX_PAGE_SIZE) size: Int,
    ): PagedResponse<AtRiskPartDto> = PagedResponse.from(atRiskService.findAtRiskParts(days, pageableOf(page, size)))

    @GetMapping("/{id}")
    fun getPart(@PathVariable id: Long): DataResponse<PartDetailDto> = DataResponse(partService.getPart(id))

    private fun pageableOf(page: Int, size: Int): Pageable = PageRequest.of(page, size)

    companion object {
        const val MAX_SEARCH_LENGTH = 100
        const val MAX_PAGE_SIZE: Long = 100L
    }
}

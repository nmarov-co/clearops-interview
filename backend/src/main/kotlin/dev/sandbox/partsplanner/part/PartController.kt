package dev.sandbox.partsplanner.part

import dev.sandbox.partsplanner.common.DataResponse
import dev.sandbox.partsplanner.common.PagedResponse
import dev.sandbox.partsplanner.part.dto.PartDetailDto
import dev.sandbox.partsplanner.part.dto.PartDto
import jakarta.validation.constraints.Size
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
class PartController(private val partService: PartService) {
    @GetMapping
    fun findParts(
        @RequestParam(required = false) @Size(max = MAX_SEARCH_LENGTH) search: String?,
        @RequestParam(required = false) category: String?,
        @PageableDefault(size = 20, sort = ["sku"], direction = Sort.Direction.ASC) pageable: Pageable,
    ): PagedResponse<PartDto> = PagedResponse.from(partService.findParts(search, category, pageable))

    @GetMapping("/{id}")
    fun getPart(@PathVariable id: Long): DataResponse<PartDetailDto> = DataResponse(partService.getPart(id))

    companion object {
        const val MAX_SEARCH_LENGTH = 100
    }
}

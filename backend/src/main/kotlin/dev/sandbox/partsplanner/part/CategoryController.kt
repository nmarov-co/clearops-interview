package dev.sandbox.partsplanner.part

import dev.sandbox.partsplanner.common.DataResponse
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/rest-api/categories")
class CategoryController(private val partService: PartService) {
    @GetMapping
    fun findCategories(): DataResponse<List<String>> = DataResponse(partService.findCategories())
}

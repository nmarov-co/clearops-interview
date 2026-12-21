package dev.sandbox.partsplanner.supersession

import dev.sandbox.partsplanner.common.PagedResponse
import dev.sandbox.partsplanner.supersession.dto.SupersessionDto
import org.springframework.data.domain.Pageable
import org.springframework.data.web.PageableDefault
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/rest-api/supersessions")
class SupersessionController(private val supersessionService: SupersessionService) {
    @GetMapping
    fun findLinks(@PageableDefault(size = 100) pageable: Pageable): PagedResponse<SupersessionDto> =
        PagedResponse.from(supersessionService.findLinks(pageable))
}

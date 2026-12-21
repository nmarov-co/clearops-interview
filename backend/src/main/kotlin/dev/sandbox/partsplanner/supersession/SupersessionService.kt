package dev.sandbox.partsplanner.supersession

import dev.sandbox.partsplanner.supersession.dto.SupersessionDto
import org.springframework.data.domain.Page
import org.springframework.data.domain.PageRequest
import org.springframework.data.domain.Pageable
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Clock
import java.time.LocalDate

@Service
@Transactional(readOnly = true)
class SupersessionService(
    private val supersessionRepository: SupersessionRepository,
    private val resolver: SupersessionResolver,
    private val clock: Clock,
) {
    /** Final successor of every part that is superseded today, by id of the superseded part. */
    fun findSuccessors(): Map<Long, Successor> = resolver.resolve(
        supersessionRepository.findAll(),
        LocalDate.now(clock),
    )

    /** The stored links ordered by old SKU, start date and id. The sort of [pageable] is ignored. */
    fun findLinks(pageable: Pageable): Page<SupersessionDto> =
        supersessionRepository.findAllLinks(PageRequest.of(pageable.pageNumber, pageable.pageSize))
}

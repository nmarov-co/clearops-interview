package dev.sandbox.partsplanner.config

import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.data.auditing.DateTimeProvider
import org.springframework.data.domain.AuditorAware
import org.springframework.data.jpa.repository.config.EnableJpaAuditing
import java.time.Instant
import java.util.Optional

/** Fills the audit fields of [dev.sandbox.partsplanner.common.AuditableEntity]. The sandbox has no users (ADR 0010). */
@Configuration
@EnableJpaAuditing(auditorAwareRef = "auditorProvider", dateTimeProviderRef = "auditingDateTimeProvider")
class JpaAuditingConfig {
    @Bean
    fun auditorProvider(): AuditorAware<String> = AuditorAware { Optional.of(SYSTEM_USER) }

    @Bean
    fun auditingDateTimeProvider(): DateTimeProvider = DateTimeProvider { Optional.of(Instant.now()) }

    companion object {
        const val SYSTEM_USER = "system"
    }
}

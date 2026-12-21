# backend/AGENTS.md

Rules for the Spring Boot backend. The root [AGENTS.md](../AGENTS.md) applies as well.

## Layout

```
src/main/kotlin/dev/sandbox/partsplanner/
├── PartsPlannerApplication.kt
├── common/        DataResponse, PagedResponse, ErrorResponse, GlobalExceptionHandler, AuditableEntity, NotFoundException
├── config/        JPA auditing and other Spring configuration
├── part/          entities, repositories, PartService, controllers, DTOs (dto/)
└── supersession/  Supersession entity, SupersessionResolver (chains, ratios), SupersessionService,
                   SupersessionController (stored links for the UI), dto/
src/main/resources/
├── application.yml
└── db/migration/  V1, V3 (schema)      db/seed/  V2, V4 (demo data)
src/test/kotlin/dev/sandbox/partsplanner/
├── AbstractRestTest.kt, TestDataGenerator.kt
├── part/          PartServiceTest (MockK), PartControllerTest (MockMvc + Testcontainers)
└── supersession/  SupersessionResolverTest, SupersessionServiceTest, SupersessionControllerTest
```

## Kotlin

- Idiomatic Kotlin. Prefer `val`, data classes for DTOs, expression bodies where they read well.
- No `!!`. Handle nullability explicitly (`?:`, `requireNotNull`, `orElseThrow`).
- Constructor injection only; no field injection, no `lateinit` for dependencies.
- `-Xjsr305=strict` is enabled: Spring's nullability annotations are enforced.
- Entities are regular classes (not data classes) and extend `AuditableEntity` when they are owned by users.

## Layers

- **Controller** (`@RestController`, path under `/rest-api/`): binds parameters, validates, returns `DataResponse<T>`
  or `PagedResponse<T>`. No business logic.
- **Service** (`@Service`): business rules, `@Transactional` boundaries (`readOnly = true` for reads), maps entities to DTOs.
- **Repository**: Spring Data interfaces; custom SQL in a `*RepositoryImpl` fragment using bind parameters (ADR 0004).
- Throw `NotFoundException` for missing resources; `GlobalExceptionHandler` turns exceptions into `ErrorResponse`.

## Database

- Never edit an applied migration. Add `V<next>__<description>.sql` in `db/migration/` (versions are global; next free version is 5, seed files use 2 and 4).
- Hibernate runs with `ddl-auto: validate`, so entities must match the schema exactly.

## Dependencies

- Versions are pinned in `build.gradle` and locked in `gradle.lockfile`.
- After changing dependencies run `./gradlew dependencies --write-locks` and commit the lockfile.

## Tests

- Service tests: plain JUnit 5 + MockK, no Spring context.
- Controller tests extend `AbstractRestTest` (Spring Boot + MockMvc + Testcontainers PostgreSQL, one shared container).
  Use `TestDataGenerator` to create data; every test starts from empty tables. Use `@MockkBean` to replace beans.
- Run: `./gradlew test` (tests + JaCoCo XML report), `./gradlew detekt`, or `../scripts/test-backend.sh` for both.
- Formatting and static analysis come from detekt with the ktlint wrapper; `./gradlew detekt --auto-correct` fixes formatting.

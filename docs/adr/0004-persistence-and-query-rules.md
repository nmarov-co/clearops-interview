# 0004: Persistence and query rules

- Status: Accepted

## Context

Most queries are simple and fit Spring Data derived queries. Some list views need dynamic filtering and sorting
that is easier to express in native SQL.

## Decision

- Prefer Spring Data JPA repositories and derived queries.
- Dynamic queries go into a custom repository fragment (`<Name>RepositoryImpl`) using `EntityManager`.
- **All values in SQL and JPQL are passed as bind parameters.** Never build SQL by concatenating request values.
  Dynamic column names (for sorting) come from a fixed allow-list, never from the request directly.
- Read-only service methods are annotated `@Transactional(readOnly = true)`.
- Hibernate `ddl-auto` is `validate`; Flyway is the only schema writer.

## Consequences

- Queries are safe against SQL injection and benefit from statement caching.
- Reviewers reject concatenated SQL even for "internal" values.

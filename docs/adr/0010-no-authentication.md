# 0010: No authentication in the sandbox

- Status: Accepted

## Context

Production services authenticate users with OAuth and resolve the dealer from the token. This sandbox runs only
on local machines and in disposable dev containers with synthetic data.

## Decision

The sandbox has no authentication and no authorization. All endpoints are open. Audit fields (`createdBy`,
`updatedBy`) are filled with the fixed value `system`. Service discovery, remote configuration and HTTP clients to
other services are also omitted.

## Consequences

- Setup is simple and fast; no identity provider is needed.
- The service must never be exposed on a public network.
- Adding authentication later means replacing the auditor provider and adding a security filter chain.

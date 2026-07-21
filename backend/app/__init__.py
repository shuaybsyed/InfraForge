"""
InfraForge Backend Application Package

This is the root package for the InfraForge FastAPI backend.
The application follows a clean layered architecture:

    API Layer (routes) → Service Layer (business logic) → Repository Layer (data access)

This separation of concerns makes the codebase:
- Testable: Each layer can be tested independently
- Maintainable: Changes in one layer don't cascade
- Scalable: Layers can be optimized independently
"""

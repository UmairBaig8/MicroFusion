# Contributing to MicroFusion

First off, thanks for taking the time to contribute! 🎉

## Code of Conduct

This project adheres to the [Contributor Covenant](https://www.contributor-covenant.org/). By participating, you are expected to uphold this code.

## How to Run Locally

### Prerequisites

- Node.js 18+
- Docker Desktop (for containerized setup)
- Java 21+ (for Spring Boot backends)
- Python 3.12+ (for FastAPI backends)

### Quick Start

```bash
# Clone and go
git clone https://github.com/UmairBaig8/MicroFusion.git
cd MicroFusion

# Docker (recommended — starts everything)
npm run docker:build && npm run docker:up
```

### Manual Development

**React Stack:**
```bash
npm run install:react
npm run start:react:host      # Terminal 1
npm run start:react:dashboard # Terminal 2
npm run start:react:settings  # Terminal 3
```

**Angular Stack:**
```bash
npm run install:angular   # Builds shared-lib first, then all apps
npm run dev:angular       # Runs dev.sh — starts all Angular services
```

## Making Changes

1. **Fork** the repo
2. **Create a branch**: `git checkout -b feat/your-feature`
3. **Make your changes**
4. **Test** — ensure Docker build passes: `npm run docker:build`
5. **Commit** using [Conventional Commits](https://www.conventionalcommits.org/):
   - `feat: add new feature`
   - `fix: resolve X issue`
   - `docs: update README`
   - `refactor: extract Y into shared utility`
6. **Push** and open a Pull Request

## Pull Request Guidelines

- Keep PRs focused — one feature/fix per PR
- Update docs if you change behavior
- Verify Docker build before submitting
- Add comments for non-obvious logic
- Reference any related issues

## Project Structure

```
MicroFusion/
├── angular/       # Angular + Spring Boot + FastAPI stack
├── react/         # React + Spring Boot + FastAPI stack
├── docker-compose.yml
└── package.json
```

Changes to **shared patterns** (themes, auth, events) should be mirrored across both stacks.

## Reporting Issues

Open a [GitHub Issue](https://github.com/UmairBaig8/MicroFusion/issues) with:
- Steps to reproduce
- Expected vs actual behavior
- Screenshots if applicable
- Environment details (OS, Docker version, Node version)

## Questions?

Open a [Discussion](https://github.com/UmairBaig8/MicroFusion/discussions) — we're happy to help.

default:
    @just --list

dev:
    pnpm dev

build:
    pnpm build

build-ghpages:
    GITHUB_PAGES=true pnpm build

typecheck:
    pnpm tsc --noEmit

lint:
    pnpm eslint .

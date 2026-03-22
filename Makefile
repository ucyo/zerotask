.PHONY: test typecheck lint dev build help install-hooks docs-check check

APP_DIR := zerotask
DOCS     := SPEC.md PROGRESS.md CONTRACTS.md AGENTS.md

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-16s\033[0m %s\n", $$1, $$2}'

install-hooks: ## Activate git hooks from .githooks/ (run once after cloning)
	git config core.hooksPath .githooks
	@echo "✅  Git hooks installed from .githooks/"

docs-check: ## Show whether cornerstone docs have uncommitted changes
	@echo "--- Cornerstone doc status ---"
	@for f in $(DOCS); do \
		if git diff --quiet HEAD -- $$f 2>/dev/null; then \
			echo "  ✅  $$f  (up to date)"; \
		else \
			echo "  ⚠️   $$f  (has uncommitted changes)"; \
		fi; \
	done
	@echo ""

test: ## Run all tests
	cd $(APP_DIR) && npm test

test-watch: ## Run tests in watch mode
	cd $(APP_DIR) && npm run test:watch

typecheck: ## Run TypeScript type checker
	cd $(APP_DIR) && npm run typecheck

lint: ## Run ESLint
	cd $(APP_DIR) && npm run lint

dev: ## Start dev server on http://localhost:8000
	cd $(APP_DIR) && npm run dev

build: ## Build for production
	cd $(APP_DIR) && npm run build

check: typecheck test docs-check ## Run typecheck + tests + doc status (full gate validation)

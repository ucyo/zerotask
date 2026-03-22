.PHONY: test typecheck lint dev build help

APP_DIR := zerotask

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-14s\033[0m %s\n", $$1, $$2}'

test: ## Run all tests
	cd $(APP_DIR) && npm test

test-watch: ## Run tests in watch mode
	cd $(APP_DIR) && npm run test:watch

typecheck: ## Run TypeScript type checker
	cd $(APP_DIR) && npm run typecheck

lint: ## Run ESLint
	cd $(APP_DIR) && npm run lint

dev: ## Start dev server
	cd $(APP_DIR) && npm run dev

build: ## Build for production
	cd $(APP_DIR) && npm run build

check: typecheck test ## Run typecheck + tests (full gate validation)

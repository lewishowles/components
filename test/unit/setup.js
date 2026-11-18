import { setupVueTests } from "@lewishowles/testing/vue";
import { mockLocalStorage, setupConsole } from "@lewishowles/testing/vitest";
import { beforeEach } from "vite-plus/test";

// The localStorage mock keeps its stored values until it is called again, so
// calling it before each test gives every test an empty store.
beforeEach(() => {
	mockLocalStorage();
});

setupVueTests();

// Spies on `console.error` and `console.warn`, so tests can assert on what
// was logged.
export const consoleSpies = setupConsole(["error", "warn"]);

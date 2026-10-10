import { setupVueMounting } from "@lewishowles/testing/vue";
import { mockLocalStorage, setupConsole } from "@lewishowles/testing/vitest";

mockLocalStorage();
setupVueMounting();

// Spies on `console.error` and `console.warn`, so tests can assert on what
// was logged.
export const consoleSpies = setupConsole(["error", "warn"]);

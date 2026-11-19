import { describe, expect, test } from "vite-plus/test";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";

// The path to the real CLI entrypoint that the tests run.
const cliPath = join(process.cwd(), "bin/cli.js");

/**
 * Run the real CLI as a subprocess. Unit tests on individual command files only
 * prove a command behaves correctly when given a `ui` instance; they can't
 * catch the entrypoint itself forgetting to pass one through.
 *
 * @param  {string[]}  args
 *     Arguments to pass to the CLI.
 *
 * @returns  {string}
 *     The CLI's standard output.
 */
function runCli(args) {
	return execFileSync("node", [cliPath, ...args], { encoding: "utf8" });
}

/**
 * Run the CLI expecting a non-zero exit, returning its stdout. Fail loudly if
 * the command unexpectedly succeeds, rather than masking it.
 *
 * @param  {string[]}  args
 *     Arguments to pass to the CLI.
 *
 * @throws  {Error}
 *     When the command succeeds or fails without an exit status.
 *
 * @returns  {string}
 *     The failed CLI's standard output.
 */
function runCliExpectingFailure(args) {
	try {
		runCli(args);
	} catch (error) {
		if (typeof error.status === "number") {
			return error.stdout ?? "";
		}

		throw error;
	}

	throw new Error(`Expected "node bin/cli.js ${args.join(" ")}" to exit non-zero`);
}

/**
 * Run the CLI and keep both output streams and the exit status, so a test can
 * check where errors are printed.
 *
 * @param  {string[]}  args
 *     Arguments to pass to the CLI.
 *
 * @returns  {object}
 *     The spawnSync result, with `status`, `stdout` and `stderr`.
 */
function runCliWithOutput(args) {
	return spawnSync("node", [cliPath, ...args], { encoding: "utf8" });
}

describe("bin/cli.js", () => {
	test("prints top-level help without a command", () => {
		const output = runCli([]);

		expect(output).toContain("@lewishowles/components");
		expect(output).toContain("Usage");
		expect(output).toContain("Stylesheets");
		expect(output).toContain("Components");
	});

	test("prints top-level help for --help and exits successfully", () => {
		const result = runCliWithOutput(["--help"]);

		expect(result.status).toBe(0);
		expect(result.stderr).toBe("");
		expect(result.stdout).toContain("@lewishowles/components");
		expect(result.stdout).toContain("Usage");
	});

	test("prints help for stylesheet copy", () => {
		const output = runCli(["stylesheet", "copy", "--help"]);

		expect(output).toContain("Usage");
		expect(output).toContain("Available:");
	});

	test("prints help for stylesheet diff", () => {
		expect(runCli(["stylesheet", "diff", "--help"])).toContain("Usage");
	});

	test("prints help for the stylesheet group itself", () => {
		expect(runCli(["stylesheet", "--help"])).toContain("Usage");
	});

	test("prints info for a real component", () => {
		expect(runCli(["info", "ui-button"])).toContain("ui-button");
	});

	test("prints info's fallback listing when no component name is given", () => {
		expect(runCli(["info"])).toContain("Available components");
	});

	test("prints the full component list", () => {
		expect(runCli(["list"])).toContain("Available components");
	});

	test("reports an unknown component, then the same listing `list` shows, and exits non-zero", () => {
		const output = runCliExpectingFailure(["info", "not-a-real-component"]);

		expect(output).toContain("Unknown component: not-a-real-component");
		expect(output).toContain("Available components");
	});

	test("reports an unknown pattern, then the same listing `pattern --help` shows, and exits non-zero", () => {
		const output = runCliExpectingFailure(["pattern", "not-a-real-pattern"]);

		expect(output).toContain("Unknown pattern: not-a-real-pattern");
		expect(output).toContain("Available patterns");
	});

	test("reports an unknown snippet example, then that component's example list, and exits non-zero", () => {
		const output = runCliExpectingFailure(["snippet", "ui-button", "not-a-real-example"]);

		expect(output).toContain("Unknown example: not-a-real-example");
		expect(output).toContain("Snippet examples for ui-button");
	});

	test("reports an unknown top-level command, then falls through to general help, and exits non-zero", () => {
		const output = runCliExpectingFailure(["frobnicate"]);

		expect(output).toContain("Unknown command: frobnicate");
		expect(output).toContain("Usage");
	});

	test("prints plain help with no error banner when no command is given", () => {
		const output = runCli([]);

		expect(output).not.toContain("Unknown command");
	});

	test("prints a styled usage error on stderr and exits with code 1", () => {
		// The result of running the CLI with an unknown stylesheet subcommand.
		const result = runCliWithOutput(["stylesheet", "invalid"]);

		expect(result.status).toBe(1);
		expect(result.stdout).toBe("");
		expect(result.stderr).toContain("Error: Choose a stylesheet command: copy or diff.");

		expect(result.stderr).toContain("Usage: npx @lewishowles/components stylesheet <copy|diff>");

		expect(result.stderr).toContain("[options]");
	});

	test("prints a styled already-exists error and an overwrite hint on stderr", () => {
		// A temporary folder that already holds a theme.css.
		const temporaryDirectory = mkdtempSync(join(tmpdir(), "components-cli-test-"));
		// The destination path relative to the CLI working directory.
		const destination = relative(process.cwd(), temporaryDirectory);
		// The existing stylesheet whose content must survive the failed copy.
		const existingFile = join(temporaryDirectory, "theme.css");
		// The content stored before running the CLI.
		const existingContent = "Keep this stylesheet unchanged.\n";

		try {
			writeFileSync(existingFile, existingContent);

			// The result of copying a sheet into a folder that already has it.
			const result = runCliWithOutput(["stylesheet", "copy", "theme", "--dest", destination]);
			// The error text with spaces and panel borders removed.
			const compactError = result.stderr.replace(/[\s▌]/g, "");

			expect(result.status).toBe(1);
			expect(result.stdout).toBe("");
			expect(compactError).toContain("Error:theme.cssalreadyexists.");
			expect(result.stderr.split("\n")).toContain(existingFile);
			expect(result.stderr).toContain("Hint: Re-run with --force to overwrite.");
			expect(readFileSync(existingFile, "utf8")).toBe(existingContent);
		} finally {
			rmSync(temporaryDirectory, { recursive: true, force: true });
		}
	});

	test("prints generated snippets and patterns as plain stdout", () => {
		// The generated form-wrapper snippet.
		const snippet = runCliWithOutput(["snippet", "form-wrapper", "basic-form"]);
		// The generated form pattern.
		const pattern = runCliWithOutput(["pattern", "form-example"]);

		expect(snippet.status).toBe(0);
		expect(snippet.stderr).toBe("");
		expect(snippet.stdout).toContain("<form-wrapper");
		expect(snippet.stdout).not.toContain("Error:");
		expect(snippet.stdout).not.toContain("\u001b[");

		expect(pattern.status).toBe(0);
		expect(pattern.stderr).toBe("");
		expect(pattern.stdout).toContain("<form-wrapper");
		expect(pattern.stdout).not.toContain("\u001b[");
	});

	test("lists patterns", () => {
		expect(runCli(["pattern", "--help"])).toContain("Available patterns");
	});

	test("lists snippet examples for a real component", () => {
		expect(runCli(["snippet", "ui-button", "--list"])).toContain("Snippet examples for ui-button");
	});
});

#!/usr/bin/env node

import { createCliStyle, errorBlock } from "@lewishowles/cli-style";
import { PACKAGE_NAME } from "../src/cli/utils/constants.js";
import { getHelpSection as getStylesheetsHelpSection } from "../src/cli/stylesheets/index.js";
import { getHelpSections } from "../src/cli/registry.js";
import { printHelp } from "../src/cli/help.js";
import { printUnknownItemError } from "../src/cli/utils/unknown-item-error.js";
import { runCopy } from "../src/cli/stylesheets/copy.js";
import { runDiff } from "../src/cli/stylesheets/diff.js";
import { runForm } from "../src/cli/components/form.js";
import { runInfo } from "../src/cli/components/info.js";
import { runList } from "../src/cli/components/list.js";
import { runPattern } from "../src/cli/components/pattern.js";
import { runSnippet } from "../src/cli/components/snippet.js";

// The command name and the arguments that follow it.
const [, , command, ...rest] = process.argv;

// The terminal output styles passed to every command handler.
const ui = createCliStyle({
	argv: process.argv.slice(2),
	env: process.env,
	stdout: process.stdout,
});

if (command === "stylesheet") {
	// The stylesheet action to run and the arguments for it.
	const [subcommand, ...subArgs] = rest;

	if (subcommand === "copy") {
		await runCopy(subArgs, ui);
	} else if (subcommand === "diff") {
		runDiff(subArgs, ui);
	} else if (subcommand === "--help" || subcommand === "-h") {
		printHelp([getStylesheetsHelpSection()], ui);
	} else {
		console.error(
			`\n${errorBlock("Choose a stylesheet command: copy or diff.", [`Usage: npx ${PACKAGE_NAME} stylesheet <copy|diff> [options]`], ui.options)}`,
		);

		process.exit(1);
	}
} else if (command === "info") {
	runInfo(rest, ui);
} else if (command === "list") {
	runList(rest, ui);
} else if (command === "pattern") {
	await runPattern(rest, ui);
} else if (command === "form") {
	process.exitCode = runForm(rest, ui);
} else if (command === "snippet") {
	await runSnippet(rest, ui);
} else if (command === undefined || command === "--help" || command === "-h") {
	printHelp(getHelpSections(ui), ui);
} else {
	printUnknownItemError("command", command, ui);
	printHelp(getHelpSections(ui), ui);
	process.exit(1);
}

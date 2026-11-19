import { errorBlock, hint, resultTypes, status } from "@lewishowles/cli-style";
import { CSS_DIR } from "../utils/constants.js";
import { createInterface } from "node:readline";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { printHelp } from "../help.js";

import {
	buildCopiedFileHeader,
	getHelpSection,
	getSheets,
	parseSheetArguments,
	validateSheetNames,
} from "./index.js";

/**
 * Copies one or more stylesheets into the user's project, adding a note to each
 * file. Asks before overwriting when the terminal can answer; exits with an
 * error otherwise unless --force is set.
 *
 * @param  {string[]}  rawArgs
 *     Arguments following the `copy` subcommand.
 * @param  {object}  ui
 *     A cli-style instance from createCliStyle().
 */
export async function runCopy(rawArgs, ui) {
	// The sheet names and flags from the arguments.
	const { flags, names: argNames } = parseSheetArguments(rawArgs);
	// Every stylesheet the package publishes.
	const sheets = getSheets(ui);
	// --all copies every sheet; otherwise only the named ones.
	const names = flags.all ? sheets : argNames;

	if (flags.help || !names.length) {
		printHelp([getHelpSection(ui)], ui);

		return;
	}

	validateSheetNames(names, sheets, ui);

	// The --dest folder, relative to where the command is run.
	const destDir = join(process.cwd(), flags.dest);

	if (!existsSync(destDir)) {
		mkdirSync(destDir, { recursive: true });
	}

	for (const name of names) {
		// The sheet's CSS file name.
		const filename = `${name}.css`;
		// Where the copy goes in the user's project.
		const destPath = join(destDir, filename);
		// The published stylesheet in this package.
		const srcPath = join(CSS_DIR, filename);

		if (existsSync(destPath) && !flags.force) {
			if (!process.stdin.isTTY) {
				// The error saying the file already exists.
				const existingFile = errorBlock(`${filename} already exists.`, [], ui.options);
				// How to overwrite the file instead.
				const forceAdvice = hint("Re-run with --force to overwrite.", ui.options);

				// The path goes below the panel so it copies whole.
				console.error(`\n${existingFile}\n${destPath}\n${forceAdvice}`);

				process.exit(1);
			}

			// The user's reply to the overwrite question.
			const answer = await prompt(`Overwrite ${flags.dest}/${filename}? [y/N] `);

			if (answer.toLowerCase() !== "y") {
				ui.print(`  ${status(resultTypes.SKIPPED, filename, ui.options)}`);
				continue;
			}
		}

		// The published stylesheet's content.
		const source = readFileSync(srcPath, "utf8");

		writeFileSync(destPath, buildCopiedFileHeader(filename) + source);

		ui.print(
			`  ${status(resultTypes.SUCCESS, `${filename} → ${flags.dest}/${filename}`, {
				...ui.options,
				label: "Copied",
			})}`,
		);
	}
}

/**
 * Prompts the user for a yes/no answer. Returns the raw input string.
 *
 * @param  {string}  question
 *     The question to show.
 *
 * @returns  {Promise<string>}
 */
function prompt(question) {
	// A one-off terminal reader for the overwrite question.
	const rl = createInterface({ input: process.stdin, output: process.stdout });

	return new Promise((resolve) => {
		rl.question(question, (answer) => {
			rl.close();
			resolve(answer);
		});
	});
}

import { errorBlock, resultTypes, status } from "@lewishowles/cli-style";
import { CSS_DIR, DEFAULT_DEST, PACKAGE_NAME, VERSION } from "../utils/constants.js";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { printHelp } from "../help.js";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";

import {
	getHelpSection,
	getSheets,
	parseSheetArguments,
	stripCopiedFileHeader,
	validateSheetNames,
} from "./index.js";

/**
 * Compares one or more local stylesheet copies against the installed versions.
 * Exits with a non-zero code if any differ.
 *
 * @param  {string[]}  rawArguments
 *     Arguments following the `diff` subcommand.
 * @param  {object}  ui
 *     A cli-style instance from createCliStyle().
 */
export function runDiff(rawArguments, ui) {
	// The sheet names and flags from the arguments.
	const { flags, names: argumentNames } = parseSheetArguments(rawArguments);
	// Every stylesheet the package publishes.
	const sheets = getSheets(ui);
	// --all compares every sheet; otherwise only the named ones.
	const names = flags.all ? sheets : argumentNames;

	if (flags.help) {
		printHelp([getHelpSection(ui)], ui);

		return;
	}

	if (!names.length) {
		console.error(
			`\n${errorBlock("Name a stylesheet to compare, or use --all.", [`Usage: npx ${PACKAGE_NAME} stylesheet diff <name...> [--all] [--dest ${DEFAULT_DEST}]`], ui.options)}`,
		);

		process.exit(1);
	}

	validateSheetNames(names, sheets, ui);

	// The --dest folder, relative to where the command is run.
	const destinationDirectory = join(process.cwd(), flags.dest);

	// Track whether any sheets differ so the exit code reflects the result.
	let areAllClean = true;

	for (const name of names) {
		// The sheet's CSS file name.
		const filename = `${name}.css`;
		// The user's local copy of the sheet.
		const destinationPath = join(destinationDirectory, filename);
		// The published stylesheet in this package.
		const sourcePath = join(CSS_DIR, filename);

		if (!existsSync(destinationPath)) {
			ui.print(
				`  ${status(resultTypes.WARNING, `${flags.dest}/${filename}`, {
					...ui.options,
					label: "Not found",
				})}`,
			);

			continue;
		}

		// The published stylesheet's content.
		const installed = readFileSync(sourcePath, "utf8");
		// The local copy without its copy note, so only real edits differ.
		const local = stripCopiedFileHeader(readFileSync(destinationPath, "utf8"));

		if (installed === local) {
			ui.print(
				`  ${status(resultTypes.SUCCESS, filename, { ...ui.options, label: "Up to date" })}`,
			);

			continue;
		}

		areAllClean = false;

		// A temporary folder for the two files the diff command compares.
		const temporaryDirectory = mkdtempSync(join(tmpdir(), "components-diff-"));

		try {
			// The published version's temporary file.
			const installedFile = join(temporaryDirectory, "installed.css");
			// The local version's temporary file.
			const localFile = join(temporaryDirectory, "local.css");

			writeFileSync(installedFile, installed);
			writeFileSync(localFile, local);

			// The system diff command's output for the two files.
			const result = spawnSync(
				"diff",
				[
					"-u",
					"-L",
					`${filename} (installed ${VERSION})`,
					"-L",
					`${filename} (local)`,
					installedFile,
					localFile,
				],
				{ stdio: "inherit" },
			);

			if (result.error?.code === "ENOENT") {
				ui.print(
					`  ${status(resultTypes.WARNING, "install diff to see changes", {
						...ui.options,
						label: `Differs: ${filename}`,
					})}`,
				);
			}
		} finally {
			rmSync(temporaryDirectory, { recursive: true });
		}
	}

	if (!areAllClean) {
		process.exit(1);
	}
}

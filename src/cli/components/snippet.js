import { errorBlock } from "@lewishowles/cli-style";
import { PACKAGE_NAME } from "../utils/constants.js";
import { cancel, intro, isCancel, select } from "@clack/prompts";
import { highlight } from "cli-highlight";
import { readFileSync } from "node:fs";

import { printAllComponents } from "./list.js";
import { printUnknownItemError } from "../utils/unknown-item-error.js";
import {
	buildTemplateAttributes,
	componentMetadata,
	lookupComponent,
	printExamples,
} from "./index.js";

/**
 * Describes the snippet command for the root help list.
 *
 * @returns  {object}
 *     The command name and one-line description, in the Components group.
 */
export function getHelpSection() {
	return {
		commands: [{ description: "Discover and copy component examples", name: "snippet" }],
		group: "Components",
	};
}

/**
 * Parses snippet command arguments into flags, a component name, and an
 * optional example name.
 *
 * @param  {string[]}  argv
 *     Arguments following the `snippet` subcommand.
 *
 * @returns  {object}
 */
export function parseSnippetArguments(argv) {
	// Set by --help and --list.
	const flags = { help: false, list: false };

	// The example to print, or null to choose one.
	let example = null;
	// The component to print an example for, or null to choose one.
	let name = null;

	for (const argument of argv) {
		if (argument === "--list" || argument === "-l") {
			flags.list = true;
			continue;
		}

		if (argument === "--help" || argument === "-h") {
			flags.help = true;
			continue;
		}

		if (argument.startsWith("-")) {
			continue;
		}

		if (name === null) {
			name = argument;
		} else if (example === null) {
			example = argument;
		}
	}

	return { example, flags, name };
}

/**
 * Generates a copyable Vue template snippet for a named component example.
 * Exits with an error if the example is not found or has no snippet data.
 * Starts with a blank line so output is visually separate from the terminal
 * prompt.
 *
 * @param  {object}  component
 *     Component metadata record.
 * @param  {string}  exampleName
 *     The name of the example to generate.
 * @param  {object}  ui
 *     A cli-style instance from createCliStyle().
 *
 * @returns  {string}
 */
export function generateSnippet(component, exampleName, ui) {
	// The example with the requested name, if the component has one.
	const example = component.examples.find((example) => example.name === exampleName);

	if (!example) {
		printUnknownItemError("example", exampleName, ui);
		printExamples(component, ui);
		process.exit(1);
	}

	if (!example.snippet) {
		console.error(
			`\n${errorBlock(`Example "${exampleName}" has no snippet data.`, [], ui.options)}`,
		);

		process.exit(1);
	}

	// The example's structured snippet metadata.
	const { snippet } = example;

	if (snippet.source) {
		return `\n${highlight(readSourceSnippet(component, snippet.source, ui), {
			language: "html",
			ignoreIllegals: true,
		})}`;
	}

	// Prop and event attributes for the component tag.
	const attributes = buildTemplateAttributes(snippet);
	// The attributes with a leading space, or nothing when there are none.
	const attributeString = attributes.length ? " " + attributes.join(" ") : "";
	// The default slot content, or null for a self-closing tag.
	const slotContent = snippet.slots?.default?.value ?? null;

	// The component tag, self-closing when it has no slot content.
	const template =
		slotContent === null
			? `<${component.name}${attributeString} />`
			: `<${component.name}${attributeString}>\n  ${slotContent}\n</${component.name}>`;

	return `\n${highlight(template, { language: "html", ignoreIllegals: true })}`;
}

/**
 * Reads a source-backed snippet and returns the copyable source. Template-only
 * SFCs are reduced to their inner template content; richer SFCs are returned in
 * full so script and style setup stay intact.
 *
 * @param  {object}  component
 *     Component metadata record.
 * @param  {string}  source
 *     Source path relative to the component metadata base.
 * @param  {object}  ui
 *     The cli-style instance used to print an error if the source can't be
 *     resolved.
 *
 * @returns  {string}
 */
function readSourceSnippet(component, source, ui) {
	if (!component._sourceBaseUrl) {
		console.error(
			`\n${errorBlock(`Component "${component.name}" cannot resolve source snippets.`, [], ui.options)}`,
		);

		process.exit(1);
	}

	// The example's source file, relative to the component's metadata.
	const sourceUrl = new URL(source, component._sourceBaseUrl);
	// The example source without surrounding blank lines.
	const sourceContent = readFileSync(sourceUrl, "utf8").trim();

	return normaliseSourceSnippet(sourceContent);
}

/**
 * Returns inner template content for template-only SFCs, otherwise returns the
 * original source unchanged.
 *
 * @param  {string}  source
 *     Raw snippet source.
 *
 * @returns  {string}
 */
function normaliseSourceSnippet(source) {
	// The source without surrounding blank lines.
	const trimmedSource = source.trim();
	// The body of a <template> wrapper, if the source has one.
	const templateMatch = trimmedSource.match(/^<template>\s*([\s\S]*?)\s*<\/template>$/);
	// The template body, or the whole source when there is no wrapper.
	const result = templateMatch ? templateMatch[1].trim() : trimmedSource;

	return result.replace(/\t/g, "  ");
}

/**
 * Discovers or generates component snippets. With --list, prints available
 * components or examples. With a component and example name, prints the
 * generated template code. With no arguments and an interactive terminal,
 * prompts the user to pick a component and example.
 *
 * @param  {string[]}  rawArguments
 *     Arguments following the `snippet` subcommand.
 * @param  {object}  ui
 *     A cli-style instance from createCliStyle().
 */
export async function runSnippet(rawArguments, ui) {
	// The component, example and flags from the arguments.
	const { example, flags, name } = parseSnippetArguments(rawArguments);

	if (flags.help) {
		printAllComponents(componentMetadata, ui);

		return;
	}

	if (flags.list && name === null) {
		printAllComponents(componentMetadata, ui);

		return;
	}

	if (flags.list) {
		printExamples(lookupComponent(name, ui), ui);

		return;
	}

	if (name !== null && example !== null) {
		printSnippet(lookupComponent(name, ui), example, ui);

		return;
	}

	if (name !== null) {
		// The component's metadata; an unknown name exits with an error.
		const component = lookupComponent(name, ui);
		// The named example, or null when the user still needs to choose one.
		const resolvedExample = resolveSnippetExample(component);

		if (resolvedExample !== null) {
			printSnippet(component, resolvedExample, ui);

			return;
		}

		if (!process.stdin.isTTY) {
			console.error(
				`\n${errorBlock(`Name an example for ${name}.`, [`Usage: npx ${PACKAGE_NAME} snippet ${name} [example]`], ui.options)}`,
			);

			process.exit(1);
		}

		// The example the user picked.
		const exampleChoice = await promptExample(component);

		printSnippet(component, exampleChoice, ui);

		return;
	}

	if (!process.stdin.isTTY) {
		console.error(
			`\n${errorBlock("Name a component to print a snippet for.", [`Usage: npx ${PACKAGE_NAME} snippet [component] [example]`], ui.options)}`,
		);

		process.exit(1);
	}

	// The picked component and example, or null when none has examples.
	const selected = await promptSnippet(ui);

	if (selected === null) {
		cancel("No snippet examples available.");
		process.exit(1);
	}

	printSnippet(lookupComponent(selected.component, ui), selected.example, ui);
}

/**
 * Returns the only available example for a component, or null when the user
 * still needs to choose an example.
 *
 * @param  {object}  component
 *     Component metadata record.
 *
 * @returns  {string | null}
 */
function resolveSnippetExample(component) {
	if (component.examples?.length === 1) {
		return component.examples[0].name;
	}

	return null;
}

/**
 * Shows interactive prompts to pick a component and snippet example.
 *
 * @param  {object}  ui
 *     A cli-style instance from createCliStyle().
 *
 * @returns  {Promise<{component:string,example:string}|null>}
 *     The selected component and example names.
 */
async function promptSnippet(ui) {
	// Only components with snippet examples can be offered.
	const components = componentMetadata.filter((component) => component.examples?.length > 0);

	if (!components.length) {
		return null;
	}

	intro(PACKAGE_NAME);

	// The component the user picked.
	const componentChoice = await select({
		message: "Choose a component",
		options: components.map((component) => ({
			hint: component.summary,
			label: component.name,
			value: component.name,
		})),
	});

	if (isCancel(componentChoice)) {
		cancel("Cancelled.");
		process.exit(0);
	}

	// The picked component's metadata.
	const component = lookupComponent(componentChoice, ui);

	// The example the user picked.
	const exampleChoice = await select({
		message: `Choose a ${component.name} example`,
		options: component.examples.map((example) => ({
			hint: example.summary,
			label: example.name,
			value: example.name,
		})),
	});

	if (isCancel(exampleChoice)) {
		cancel("Cancelled.");
		process.exit(0);
	}

	return { component: component.name, example: exampleChoice };
}

/**
 * Shows an interactive prompt to pick an example for a known component.
 *
 * @param  {object}  component
 *     Component metadata record.
 *
 * @returns  {Promise<string>}
 *     The selected example name.
 */
async function promptExample(component) {
	intro(PACKAGE_NAME);

	// The example the user picked.
	const exampleChoice = await select({
		message: `Choose a ${component.name} example`,
		options: component.examples.map((example) => ({
			hint: example.summary,
			label: example.name,
			value: example.name,
		})),
	});

	if (isCancel(exampleChoice)) {
		cancel("Cancelled.");
		process.exit(0);
	}

	return exampleChoice;
}

/**
 * Prints the generated template snippet for a named component example.
 *
 * @param  {object}  component
 *     Component metadata record.
 * @param  {string}  exampleName
 *     The name of the example to generate.
 * @param  {object}  ui
 *     A cli-style instance from createCliStyle().
 */
function printSnippet(component, exampleName, ui) {
	console.log(generateSnippet(component, exampleName, ui));
}

// Private helpers, exported only for unit tests.
export const _test = { normaliseSourceSnippet, resolveSnippetExample };

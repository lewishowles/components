import { describe, expect, test } from "vite-plus/test";
import { generateForm } from "./form-generator.js";
import { parseForm } from "./form-parser.js";

describe("generateForm", () => {
	test("Places defaults, options and rules in one fields map", () => {
		const output = generateForm(parseForm('Role@role/s[Admin, Editor]=Editor!r"Choose one"'));

		expect(output).toContain(
			'<form-wrapper v-model="formData" v-bind="{ fields }" class="max-w-2xl" @submit="handleSubmit">',
		);
		expect(output).toContain("role: {");
		expect(output).toContain('options: ["Admin", "Editor"],');
		expect(output).toContain('default: "Editor",');
		expect(output).toContain('rules: [{ rule: "required", message: "Choose one" }],');
		expect(output).not.toContain(":rules=");
		expect(output).not.toContain('v-bind="{ options }"');
	});

	test("Emits typed defaults and a submit handler in full mode", () => {
		const output = generateForm(
			parseForm("News@news/cb=true\nTopics@topics/cbg[News, Events]=News,Events"),
		);

		expect(output).toContain('import { ref } from "vue";');
		expect(output).toContain("const formData = ref({});");
		expect(output).toContain("default: true,");
		expect(output).toContain('default: ["News", "Events"],');
		expect(output).toContain("function handleSubmit(submittedData) {");
		expect(output).toContain("<template #submit-button-label>Submit</template>");
		expect(output.indexOf("<template>")).toBeLessThan(output.indexOf("<script setup>"));
	});

	test("Formats JavaScript keys and trailing commas for field settings", () => {
		const output = generateForm(parseForm("First@first_name!r\nOther@other-name/s[One, Two]=One"));

		expect(output).toContain('first_name: {\n\t\trules: [{ rule: "required" }],');
		expect(output).toContain('"other-name": {');
		expect(output).toContain('options: ["One", "Two"],');
		expect(output).toContain('default: "One",\n\t},\n};');
	});

	test("Emits regular expressions as JavaScript literals", () => {
		const output = generateForm(parseForm("Code@code!regexp:a,b"));

		expect(output).toContain('rules: [{ rule: "regexp", regexp: /a,b/ }],');
	});

	test("Separates the submit button label from the fields", () => {
		const output = generateForm(parseForm("Name@name"));

		expect(output).toContain(
			"</form-field>\n\t\t\t</content-card-section>\n\t\t</content-card>\n\n\t\t<template #submit-button-label>Submit</template>",
		);
	});

	test("Renders sections, field attributes, text slots and icon slots", () => {
		const output = generateForm(
			parseForm(
				"Name@name|Your name#full-name\nDetails?A little more\nWeight@weight/i~In kg<icon-scale>kg?Help",
			),
		);

		expect(output).toContain(
			'<content-card-section class="p-8">\n\t\t\t\t<form-field type="text" name="name" placeholder="Your name" id="full-name">\n\t\t\t\t\tName\n\t\t\t\t</form-field>',
		);
		expect(output).toContain(
			'<content-card-section class="p-8">\n\t\t\t\t<form-fieldset>\n\t\t\t\t\t<template #title>Details</template>\n\n\t\t\t\t\t<template #introduction>\n\t\t\t\t\t\tA little more\n\t\t\t\t\t</template>',
		);
		expect(output).toContain("<template #introduction>\n\t\t\t\t\t\t\tIn kg\n");
		expect(output).toContain("<template #prefix>\n\t\t\t\t\t\t\t<icon-scale />\n");
		expect(output).toContain("<template #suffix>\n\t\t\t\t\t\t\tkg\n");
		expect(output).toContain("<template #help>\n\t\t\t\t\t\t\tHelp\n");
	});

	test("Separates a field label from its slot template in both output modes", () => {
		const records = parseForm("Name@name~About this field");

		for (const outputMode of ["full", "fields"]) {
			const output = generateForm(records, { outputMode });

			expect(output).toMatch(
				/<form-field type="text" name="name">\n\t+Name\n\n\t+<template #introduction>/,
			);
		}
	});

	test("Escapes user text in markup and keeps it as data in the fields map", () => {
		const output = generateForm(parseForm('A & B@name|a & b=\\<&!r"Say <yes> & retry"'));

		expect(output).toContain("A &amp; B");
		expect(output).toContain('placeholder="a &amp; b"');
		expect(output).toContain('message: "Say \\u003cyes> & retry" }],');
		expect(output).toContain('default: "\\u003c&",');
	});

	test("Keeps interpolation syntax from user text out of the generated template", () => {
		const output = generateForm(parseForm("{{run()}}@name"));

		expect(output).toContain("&#123;&#123;run()}}");
	});

	test("Emits field fragments without a wrapper in fields mode", () => {
		const output = generateForm(parseForm("Name@name!r"), { outputMode: "fields" });

		expect(output.indexOf("<template>")).toBeLessThan(output.indexOf("<script setup>"));
		expect(output).toContain(
			'<template>\n\t<content-card>\n\t\t<content-card-section class="p-8">',
		);
		expect(output).toContain(
			'<form-field type="text" name="name">\n\t\t\t\tName\n\t\t\t</form-field>',
		);
		expect(output).not.toContain("<form-wrapper");
		expect(output).not.toContain("const formData = ref({});");
		expect(output).not.toContain("function handleSubmit(");
	});

	test("Keeps sections around their fields in fields mode", () => {
		const output = generateForm(parseForm("Before@before\nDetails?More details\nName@name"), {
			outputMode: "fields",
		});

		expect(output).toContain('<form-field type="text" name="before">');
		expect(output).toContain(
			'<content-card-section class="p-8">\n\t\t\t<form-fieldset>\n\t\t\t\t<template #title>Details</template>\n\n\t\t\t\t<template #introduction>\n\t\t\t\t\tMore details\n\t\t\t\t</template>',
		);
		expect(output).toContain('<form-field type="text" name="name">');
		expect(output).not.toContain("<form-wrapper");
	});

	test("Places fields before the first heading in a card section without a fieldset", () => {
		const records = parseForm("Before@before\nDetails\nAfter@after");

		for (const outputMode of ["full", "fields"]) {
			const output = generateForm(records, { outputMode });
			const [leadingSection, namedSection] = output.split("</content-card-section>");

			expect(leadingSection).toContain('<form-field type="text" name="before">');
			expect(leadingSection).not.toContain("<form-fieldset>");
			expect(namedSection).toContain("<form-fieldset>");
			expect(namedSection).toContain('<form-field type="text" name="after">');
		}
	});

	test("Separates fields and uses tabs in both output modes", () => {
		const records = parseForm("One@one\nTwo@two\nDetails\nThree@three\nFour@four");

		for (const outputMode of ["full", "fields"]) {
			const output = generateForm(records, { outputMode });

			expect(output.match(/<content-card-section class="p-8">/g)).toHaveLength(2);
			expect(output.match(/<\/form-field>\n\n\t+<form-field/g)).toHaveLength(2);
			expect(output).toMatch(/<\/content-card-section>\n\n\t+<content-card-section/);
			expect(output).not.toMatch(/<form-field[^>]*>[^\n]/);
			expect(output).not.toMatch(/^ +\S/m);
		}
	});

	test("Rejects records without a field", () => {
		expect(() => generateForm([])).toThrow("At least one parsed field is required.");
		expect(() => generateForm([{ kind: "section", title: "Details" }])).toThrow(
			"At least one parsed field is required.",
		);
	});

	test("Rejects an unknown output mode", () => {
		expect(() => generateForm(parseForm("Name@name"), { outputMode: "markup" })).toThrow(
			"Unknown output mode: markup",
		);
	});
});

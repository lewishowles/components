import { describe, expect, test } from "vite-plus/test";
import { generateForm } from "./form-generator.js";
import { parseForm } from "./form-parser.js";

describe("generateForm", () => {
	test("Places defaults, options and rules in one fields map", () => {
		const output = generateForm(parseForm('Role@role/s[Admin, Editor]=Editor!r"Choose one"'));

		expect(output).toContain(
			'<form-wrapper v-model="formData" :fields="fields" @submit="onSubmit">',
		);
		expect(output).toContain("role: {");
		expect(output).toContain("options: [");
		expect(output).toContain('default: "Editor",');
		expect(output).toContain("rules: [");
		expect(output).toContain('message: "Choose one",');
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
		expect(output).toContain('default: [\n\t\t\t"News",\n\t\t\t"Events",');
		expect(output).toContain("function onSubmit(submittedData) {");
		expect(output).toContain("<template #submit-button-label>Submit</template>");
	});

	test("Formats JavaScript keys and trailing commas for field settings", () => {
		const output = generateForm(parseForm("First@first_name!r\nOther@other-name/s[One, Two]=One"));

		expect(output).toContain("first_name: {\n\t\trules: [");
		expect(output).toContain('"other-name": {');
		expect(output).toContain('"One",\n\t\t\t"Two",\n\t\t],');
		expect(output).toContain('default: "One",\n\t},\n};');
	});

	test("Emits regular expressions as JavaScript literals", () => {
		const output = generateForm(parseForm("Code@code!regexp:a,b"));

		expect(output).toContain("regexp: /a,b/,");
	});

	test("Separates the submit button label from the fields", () => {
		const output = generateForm(parseForm("Name@name"));

		expect(output).toContain(
			"</form-field>\n\n\t\t<template #submit-button-label>Submit</template>",
		);
	});

	test("Renders sections, field attributes, text slots and icon slots", () => {
		const output = generateForm(
			parseForm(
				"Name@name|Your name#full-name\nDetails?A little more\nWeight@weight/i~In kg<icon-scale>kg?Help",
			),
		);

		expect(output).toContain(
			'<form-field name="name" type="text" placeholder="Your name" id="full-name">',
		);
		expect(output).toContain("<form-fieldset>\n\t\t\t<template #title>Details</template>");
		expect(output).toContain("<template #introduction>A little more</template>");
		expect(output).toContain("<template #introduction>In kg</template>");
		expect(output).toContain("<template #prefix><icon-scale /></template>");
		expect(output).toContain("<template #suffix>kg</template>");
		expect(output).toContain("<template #help>Help</template>");
	});

	test("Escapes user text in markup and keeps it as data in the fields map", () => {
		const output = generateForm(parseForm('A & B@name|a & b=\\<&!r"Say <yes> & retry"'));

		expect(output).toContain("A &amp; B");
		expect(output).toContain('placeholder="a &amp; b"');
		expect(output).toContain('message: "Say \\u003cyes> & retry",');
		expect(output).toContain('default: "\\u003c&",');
	});

	test("Keeps interpolation syntax from user text out of the generated template", () => {
		const output = generateForm(parseForm("{{run()}}@name"));

		expect(output).toContain("&#123;&#123;run()}}");
	});

	test("Emits field fragments without a wrapper in fields mode", () => {
		const output = generateForm(parseForm("Name@name!r"), { outputMode: "fields" });

		expect(output).toContain("<script setup>");
		expect(output).toContain('<form-field name="name" type="text">');
		expect(output).not.toContain("<form-wrapper");
		expect(output).not.toContain("<template>\n");
		expect(output).not.toContain("const formData = ref({});");
		expect(output).not.toContain("function onSubmit(");
	});

	test("Keeps sections around their fields in fields mode", () => {
		const output = generateForm(parseForm("Before@before\nDetails?More details\nName@name"), {
			outputMode: "fields",
		});

		expect(output).toContain('<form-field name="before" type="text">');
		expect(output).toContain("<form-fieldset>\n\t<template #title>Details</template>");
		expect(output).toContain("<template #introduction>More details</template>");
		expect(output).toContain('<form-field name="name" type="text">');
		expect(output).not.toContain("<form-wrapper");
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

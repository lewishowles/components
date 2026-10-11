import { describe, expect, test } from "vite-plus/test";
import { parseForm } from "./form-parser.js";

describe("parseForm", () => {
	test("Parses fields, sections, blank lines and escaped markers", () => {
		const records = parseForm(
			"Before\\?@before\n\nDetails?Tell us more\nEmail\\@work@email/e?Help\\! me|you\\@example.com~Introduction<icon-user>kg#mail",
		);

		expect(records).toEqual([
			{ kind: "field", label: "Before?", name: "before", type: "text" },
			{ kind: "section", title: "Details", description: "Tell us more" },
			{
				kind: "field",
				label: "Email@work",
				name: "email",
				type: "email",
				help: "Help! me",
				placeholder: "you@example.com",
				introduction: "Introduction",
				prefix: "icon-user",
				suffix: "kg",
				id: "mail",
			},
		]);
	});

	test("Takes markers literally inside quoted field and section labels", () => {
		const records = parseForm(
			'  "What happened?" @what_happened/ta\n "Anything else?" ?Optional extras\n"Say \\"yes\\" @home"@answer',
		);

		expect(records[0].label).toBe("What happened?");
		expect(records[0].type).toBe("textarea");
		expect(records[1]).toEqual({
			kind: "section",
			title: "Anything else?",
			description: "Optional extras",
		});
		expect(records[2].label).toBe('Say "yes" @home');
	});

	test("Rejects a repeated single-value marker but accepts repeated rules", () => {
		for (const suffix of [
			"@first@second",
			"/i/e",
			"?one?two",
			"~one~two",
			"|one|two",
			"<one<two",
			">one>two",
			"#one#two",
			"=one=two",
			"[One][Two]",
		]) {
			expect(() => parseForm(`Field@field${suffix}`)).toThrow(/Line 1, token /);
		}

		expect(parseForm("Field@field!r!email")[0].rules).toHaveLength(2);
		expect(() => parseForm("Heading?One?Two\nField@field")).toThrow(/Line 1, token /);
	});

	test("Reports unclosed quoted labels and text after their closing quote", () => {
		expect(() => parseForm('"What happened?@what_happened/ta')).toThrow(
			/Line 1, token .*What happened/,
		);
		expect(() => parseForm('"What happened?"extra@what_happened/ta')).toThrow(
			'Line 1, token "extra"',
		);
	});

	test("Reports text after an options list separately from a missing bracket", () => {
		expect(() => parseForm("Role@role/s[A, B]x")).toThrow(
			'Line 1, token "[A, B]x": Text after an options list needs a marker.',
		);
		expect(() => parseForm("Role@role/s[A, B")).toThrow(
			"The options list needs a closing bracket.",
		);
	});

	test("Reports the whole invalid section marker", () => {
		expect(() => parseForm("Heading!r\nField@field")).toThrow('Line 1, token "!r"');
	});

	test("Accepts every type shortcut and its full type name", () => {
		const pairs = {
			i: "text",
			e: "email",
			pw: "password",
			ta: "textarea",
			d: "date",
			t: "time",
			s: "select",
			cb: "checkbox",
			cbg: "checkbox-group",
			rbg: "radio-group",
			bg: "button-group",
			co: "combo-box",
			f: "file",
		};

		const lines = Object.entries(pairs).flatMap(([shortcut, type], index) => [
			`Short@short${index}/${shortcut}`,
			`Long@long${index}/${type}`,
		]);

		const records = parseForm(lines.join("\n"));

		expect(records.map((record) => record.type)).toEqual(
			Object.values(pairs).flatMap((type) => [type, type]),
		);
		expect(() => parseForm("Wrong@wrong/form-button-group")).toThrow(/Line 1.*\/form-button-group/);
	});

	test("Parses options, a default and rule values with messages", () => {
		const [field] = parseForm(
			'Role@role/s[Admin, Editor]=Editor!r"Choose one"!required!min:2!max:8!size:5!between:1,10!in:a,b!not_in:c,d!regexp:a,b!same:other!different:third!email\nOther@other\nThird@third',
		);

		expect(field.options).toEqual(["Admin", "Editor"]);
		expect(field.default).toBe("Editor");
		expect(field.rules).toEqual([
			{ rule: "required", message: "Choose one" },
			{ rule: "required" },
			{ rule: "min", min: 2 },
			{ rule: "max", max: 8 },
			{ rule: "size", size: 5 },
			{ rule: "between", min: 1, max: 10 },
			{ rule: "in", options: ["a", "b"] },
			{ rule: "not_in", options: ["c", "d"] },
			{ rule: "regexp", regexp: /a,b/ },
			{ rule: "same", field: "other" },
			{ rule: "different", field: "third" },
			{ rule: "email" },
		]);
	});

	test("Accepts forward field references and trims their names", () => {
		const [field] = parseForm("Check@check!same: later!different: later\nLater@later");

		expect(field.rules).toEqual([
			{ rule: "same", field: "later" },
			{ rule: "different", field: "later" },
		]);
	});

	test("Rejects rules that name a field missing from the list", () => {
		for (const rule of ["same", "different"]) {
			expect(() => parseForm(`First@first\nCheck@check!${rule}:missing`)).toThrow(
				`Line 2, token "!${rule}:missing"`,
			);
		}
	});

	test("Rejects an invalid regular expression with its line and token", () => {
		expect(() => parseForm("Field@field!regexp:\\[")).toThrow(/Line 1, token .*regexp/);
	});

	test("Parses a regular expression with both brackets escaped", () => {
		const [field] = parseForm(
			' "Postcode?" @postcode!regexp:^\\[A-Z0-9 \\]+$"Use letters and numbers"',
		);

		expect(field.rules[0].regexp.source).toBe("^[A-Z0-9 ]+$");
		expect(field.rules[0].message).toBe("Use letters and numbers");
	});

	test("Only accepts placeholders on fields that render them", () => {
		for (const type of ["text", "email", "password", "textarea", "combo-box"]) {
			expect(parseForm(`Field@field/${type}|Hint`)[0].placeholder).toBe("Hint");
		}

		for (const type of [
			"date",
			"time",
			"select",
			"checkbox",
			"checkbox-group",
			"radio-group",
			"button-group",
			"file",
		]) {
			expect(() => parseForm(`Field@field/${type}|Hint`)).toThrow('Line 1, token "|Hint"');
		}
	});

	test("Rejects an empty quoted rule message", () => {
		expect(() => parseForm('Field@field!r""')).toThrow(/Line 1, token .*r/);
	});

	test("Accepts only the slots rendered by each field type", () => {
		const support = {
			text: ["~", "?", "<", ">"],
			email: ["~", "?", "<", ">"],
			password: ["~", "?", "<", ">"],
			textarea: ["~", "?"],
			date: ["~", "?"],
			time: ["~", "?", "<", ">"],
			select: ["~", "?"],
			checkbox: ["?"],
			"checkbox-group": ["~", "?"],
			"radio-group": ["~", "?"],
			"button-group": ["~", "?"],
			"combo-box": ["~", "?", "<", ">"],
			file: ["~", "?"],
		};

		for (const [type, markers] of Object.entries(support)) {
			for (const marker of ["~", "?", "<", ">"]) {
				const input = `Field@field/${type}${marker}Example`;

				if (markers.includes(marker)) {
					expect(parseForm(input)[0]).toHaveProperty(
						{ "~": "introduction", "?": "help", "<": "prefix", ">": "suffix" }[marker],
						"Example",
					);
				} else {
					expect(() => parseForm(input)).toThrow(`Line 1, token "${marker}Example"`);
				}
			}
		}
	});

	test("Converts checkbox defaults to booleans and checkbox-group defaults to arrays", () => {
		const records = parseForm(
			"Yes@yes/cb=true\nNo@no/cb=false\nTopics@topics/cbg[News, Events]=News,Events\nName@name=Alice",
		);

		expect(records.map((record) => record.default)).toEqual([
			true,
			false,
			["News", "Events"],
			"Alice",
		]);
	});

	test("Rejects defaults that do not match their field type or options", () => {
		for (const input of [
			"News@news/cb=yes",
			"Role@role/s[Admin, Editor]=Guest",
			"Role@role/rbg[Admin, Editor]=Guest",
			"Role@role/bg[Admin, Editor]=Guest",
			"Role@role/co[Admin, Editor]=Guest",
			"Topics@topics/cbg[News, Events]=News,Other",
			"Topics@topics/cbg=News,",
			"Attachment@attachment/f=report.pdf",
		]) {
			expect(() => parseForm(input)).toThrow(/Line 1, token "=/);
		}
	});

	test("Rejects a field name that would change the fields object's prototype", () => {
		expect(() => parseForm("Prototype@__proto__")).toThrow('Line 1, token "@__proto__"');
	});

	test("Rejects options on field types without options", () => {
		for (const type of [
			"text",
			"email",
			"password",
			"textarea",
			"date",
			"time",
			"checkbox",
			"file",
		]) {
			expect(() => parseForm(`Field@field/${type}[One, Two]`)).toThrow(
				/Line 1, token "\[One, Two\]"/,
			);
		}
	});

	test("Rejects text after a quoted rule message", () => {
		expect(() => parseForm('Name@name!r"Message"x')).toThrow(/Line 1, token .*r.*Message.*x/);
	});

	test("Reports an empty form without inventing a line number", () => {
		expect(() => parseForm("")).toThrow("No fields provided.");
		expect(() => parseForm("Details?More details")).toThrow("No fields provided.");
	});

	test("Names the line and token for invalid fields and rules", () => {
		for (const token of [
			"!url",
			"!custom",
			"!min",
			"!min:nope",
			"!between:1",
			"!in:a,",
			"!email:value",
			"!valid_date",
			"!required_if:enabled,yes",
		]) {
			expect(() => parseForm(`Good@good\nBad@bad${token}`)).toThrow(
				new RegExp(`Line 2, token .*${token}`),
			);
		}

		expect(() => parseForm("Name@name\nAgain@name")).toThrow(/Line 2, token .*@name/);
		expect(() => parseForm("File@file/f<icon-user")).toThrow(/Line 1, token .*<icon-user/);
		expect(() => parseForm("File@file/f>Suffix")).toThrow(/Line 1, token .*>Suffix/);
		expect(() => parseForm("Role@role/s[Admin,]")).toThrow(/Line 1, token .*Admin,/);
	});
});

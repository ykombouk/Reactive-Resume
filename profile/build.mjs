// Builds the static profile page and the printable CV from resume.json.
// It uses only Node.js built-ins and lives outside the pnpm workspace, so syncing the fork cannot break it.
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const source = new URL("./", import.meta.url);
const output = new URL("./dist/", import.meta.url);

const resume = JSON.parse(await readFile(new URL("resume.json", source), "utf8"));
const { basics, sections, metadata } = resume;

const escape = (value) =>
	String(value).replace(
		/[&<>"]/g,
		(character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[character],
	);
const visible = (section) => (section.visible ? section.items.filter((item) => item.visible) : []);
const list = (items, render) => items.map(render).join("\n");

// The repository and the site are public, so stop before publishing private fields.
if (basics.phone || metadata.notes) throw new Error("resume.json contains a phone number or private notes.");

const placed = new Set(metadata.layout.flat(2));
const missing = Object.values(sections).filter(
	(section) => Array.isArray(section.items) && visible(section).length > 0 && !placed.has(section.id),
);
if (missing.length > 0) {
	throw new Error(`Sections missing from metadata.layout: ${missing.map((section) => section.id).join(", ")}`);
}

const contacts = [
	...(basics.email ? [{ href: `mailto:${basics.email}`, label: basics.email }] : []),
	...basics.customFields.map((field) => ({ href: field.value, label: field.name })),
];
const contactLinks = list(contacts, ({ href, label }) => `<li><a href="${escape(href)}">${escape(label)}</a></li>`);

const page = ({ title, viewport, stylesheet, root, body }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${escape(title)}</title>
<meta name="description" content="${escape(basics.headline)}">
<meta name="viewport" content="${viewport}">
<meta property="og:type" content="profile">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(basics.headline)}">
<link rel="stylesheet" href="${root}assets/fonts.css">
<link rel="stylesheet" href="${root}assets/${stylesheet}">
</head>
<body>
${body}
</body>
</html>
`;

const entry = ({ when, where, title, subtitle, content }) => `<article class="entry">
<div class="when"><p>${escape(when)}</p>${where ? `<p>${escape(where)}</p>` : ""}</div>
<div><h3>${escape(title)}</h3>${subtitle ? `<p class="role">${escape(subtitle)}</p>` : ""}
<div class="prose">${content}</div></div>
</article>`;

const profile = page({
	title: basics.name,
	viewport: "width=device-width, initial-scale=1",
	stylesheet: "profile.css",
	root: "./",
	body: `<header class="hero"><div class="inner">
<div class="intro">
<h1>${escape(basics.name)}</h1>
<p class="headline">${escape(basics.headline)}</p>
<div class="prose">${sections.summary.content}</div>
<div class="actions"><a href="./cv/" class="button">Open CV</a><ul class="contacts">${contactLinks}</ul></div>
</div>
<section class="rack" aria-label="${escape(sections.skills.name)}"><ul>
${list(
	visible(sections.skills),
	(skill) => `<li><h2>${escape(skill.name)}</h2><p>${escape(skill.keywords.join(", "))}</p></li>`,
)}
</ul></section>
</div></header>
<main class="inner">
<section><h2>${escape(sections.experience.name)}</h2>
${list(visible(sections.experience), (job) =>
	entry({
		when: job.date,
		where: job.location,
		title: job.company,
		subtitle: job.position,
		content: job.summary,
	}),
)}
</section>
<section><h2>${escape(sections.education.name)}</h2>
${list(visible(sections.education), (course) =>
	entry({
		when: course.date,
		where: course.studyType,
		title: course.area,
		subtitle: course.institution,
		content: course.summary,
	}),
)}
${list(visible(sections.certifications), (certification) =>
	entry({
		when: certification.date,
		title: `${certification.name} certification`,
		subtitle: certification.issuer,
		content: certification.summary,
	}),
)}
</section>
</main>
<footer><div class="inner">
<section><h2>${escape(sections.languages.name)}</h2><ul>
${list(visible(sections.languages), (item) => `<li>${escape(item.name)}: ${escape(item.description)}</li>`)}
</ul></section>
<section><h2>${escape(sections.interests.name)}</h2><ul>
${list(visible(sections.interests), (item) => `<li>${escape(item.name)}</li>`)}
</ul></section>
<section><h2>Contact</h2><ul class="contacts">${contactLinks}</ul></section>
</div></footer>`,
});

const row = (title, subtitle, date, place, content = "") => `<article>
<div class="row"><h3>${escape(title)}</h3><b>${escape(date)}</b></div>
<div class="row"><span>${escape(subtitle)}</span><span>${escape(place)}</span></div>
${content}</article>`;

const cvItems = {
	experience: (item) => row(item.company, item.position, item.date, item.location, item.summary),
	education: (item) => row(item.institution, item.area, item.date, item.studyType, item.summary),
	certifications: (item) => row(item.name, item.issuer, item.date, "", item.summary),
	skills: (item) => `<article><h3>${escape(item.name)}</h3><p>${escape(item.keywords.join(", "))}</p></article>`,
	languages: (item) => `<article><h3>${escape(item.name)}</h3><p>${escape(item.description)}</p></article>`,
	interests: (item) => `<article><p>${escape(item.name)}</p></article>`,
};

const cvSection = (id) => {
	const section = sections[id];
	if (id === "summary") return `<section><h2>${escape(section.name)}</h2>${section.content}</section>`;
	if (visible(section).length === 0) return "";
	if (!cvItems[id]) throw new Error(`The CV cannot show the section "${id}" yet: add it to cvItems in build.mjs.`);
	return `<section><h2>${escape(section.name)}</h2>
<div class="items" style="--columns:${section.columns}">${list(visible(section), cvItems[id])}</div></section>`;
};

const cv = page({
	title: `CV ${basics.name}`,
	// The CV is a fixed A4 sheet: phones scale it to fit instead of reflowing it.
	viewport: "width=842",
	stylesheet: "cv.css",
	root: "../",
	body: `<nav><a href="../">Back to profile</a><button type="button" onclick="print()">Print or save as PDF</button></nav>
${list(
	metadata.layout,
	(columns, index) => `<div class="sheet">
${
	index === 0
		? `<header><h1>${escape(basics.name)}</h1><p>${escape(basics.headline)}</p>
<ul><li>${escape(basics.location)}</li>${contactLinks}</ul></header>`
		: ""
}
${list(columns.flat(), cvSection)}
</div>`,
)}`,
});

await rm(output, { recursive: true, force: true });
await mkdir(new URL("cv/", output), { recursive: true });
await cp(new URL("assets/", source), new URL("assets/", output), { recursive: true });
await writeFile(new URL("index.html", output), profile);
await writeFile(new URL("cv/index.html", output), cv);

process.stdout.write(`Built ${fileURLToPath(output)}\n`);

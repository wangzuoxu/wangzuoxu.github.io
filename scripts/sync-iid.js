const fs = require("node:fs");
const path = require("node:path");

const target = path.resolve(__dirname, "../data");
const locales = ["zh", "en"];
const read = (dir, name) => JSON.parse(fs.readFileSync(path.join(dir, name + ".json"), "utf8").replace(/^\uFEFF/, ""));
const normalizeName = (name) => name.normalize("NFKC").toLowerCase().replace(/[\s.,]/g, "");

const publicationKinds = {
  journalArticle: "article",
  conferencePaper: "conference",
  book: "book",
  bookSection: "book chapter",
  editorial: "editorial",
  preprint: "preprint",
  thesis: "thesis",
};

const patentStatuses = {
  authorized: "Granted",
  pending: "Pending",
};

function records(dir, name, isValid) {
  const source = read(dir, name);
  if (!Array.isArray(source) || !source.every((record) =>
    record && typeof record.id === "string" && record.id.trim() &&
    typeof record.title === "string" && record.title.trim() && isValid(record))) {
    throw new Error("Invalid IID " + name + ".json");
  }
  if (new Set(source.map(({ id }) => id)).size !== source.length) {
    throw new Error("Duplicate IDs in IID " + name + ".json");
  }
  return source;
}

function projectItem(project, lang, translations, baseUrl) {
  const years = [...new Set([project.startDate, project.endDate].filter(Boolean).map((date) => date.slice(0, 4)))];
  const translation = translations[project.id];
  const type = project.type || project.funder;
  const label = lang === "zh" ? type : project.typeEn || translation?.typeEn || type;
  return {
    meta: years.join(" - "),
    title: lang === "zh" ? project.title : project.titleEn || translation?.titleEn || project.title,
    tag: [label, lang === "zh" ? "主持" : "PI"].filter(Boolean).join(" · "),
    text: lang === "zh" ? project.summary || "" : project.summaryEn || translation?.summaryEn || project.summary || "",
    ...(project.detailUrl ? { href: new URL(project.detailUrl, baseUrl).href } : {}),
  };
}

function publicationItem(record, pdfs, baseUrl) {
  return {
    id: record.id,
    year: record.year,
    title: record.title,
    journal: record.journal || "",
    volume: record.volume || "",
    pages: record.pages || "",
    ...(record.doi ? { doi: record.doi } : {}),
    ...(record.pdf ? { pdf: new URL(record.pdf, baseUrl).href } : pdfs[record.id] ? { pdf: pdfs[record.id] } : {}),
    kind: publicationKinds[record.type] || record.type || "",
    authors: record.authors,
  };
}

function patentItem(patent, lang, translations) {
  const chinese = lang === "zh";
  const status = chinese ? patent.statusLabel || patent.status : patent.statusLabelEn || patentStatuses[patent.status] || patent.statusLabel;
  const title = chinese ? patent.title : patent.titleEn || translations[patent.id] || patent.title;
  const inventors = chinese ? patent.inventors : patent.inventorsEn || patent.inventors;
  return [title, patent.number, inventors.join(chinese ? "、" : ", "), patent.year, status]
    .filter(Boolean).join(chinese ? "，" : ", ") + (chinese ? "。" : ".");
}

function synchronize(source) {
  const settings = read(target, "iid-sync");
  const baseUrl = read(target, "site").researchGroupUrl;
  const names = new Set(settings.names.map(normalizeName));
  const isOwner = (name) => names.has(normalizeName(name));
  const isNameList = (list) => Array.isArray(list) && list.every((name) => typeof name === "string");
  const projects = records(source, "projects", ({ pi }) => typeof pi === "string")
    .filter(({ pi }) => isOwner(pi));
  const publications = records(source, "publications", ({ authors, year }) => isNameList(authors) && Number.isInteger(year))
    .filter(({ authors }) => authors.some(isOwner));
  const patents = records(source, "patents", ({ inventors, inventorsEn }) => isNameList(inventors) && (!inventorsEn || isNameList(inventorsEn)))
    .filter(({ inventors }) => inventors.some(isOwner));

  const output = {};
  for (const [name, selected] of Object.entries({ projects, publications, patents })) {
    if (!selected.length) throw new Error("No matching IID " + name + "; existing data was kept");
  }

  output.projects = read(target, "projects");
  output.patents = read(target, "patents");
  output.publications = publications.map((record) => publicationItem(record, settings.publicationPdfs, baseUrl))
    .sort((first, second) => second.year - first.year);

  for (const lang of locales) {
    output.projects[lang].items = projects.map((record) => projectItem(record, lang, settings.projectTranslations, baseUrl));
    output.patents[lang].panels[0].items = patents.map((record) => patentItem(record, lang, settings.patentTitles));
  }

  for (const [name, data] of Object.entries(output)) {
    const file = path.join(target, name + ".json");
    const json = JSON.stringify(data, null, 2) + "\n";
    if (fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n") !== json) fs.writeFileSync(file, json);
  }
  console.log("IID sync: " + projects.length + " projects, " + publications.length + " publications, " + patents.length + " patents");
}

try {
  if (!process.argv[2]) throw new Error("Usage: npm run sync:iid -- <IID data directory>");
  synchronize(path.resolve(process.argv[2]));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

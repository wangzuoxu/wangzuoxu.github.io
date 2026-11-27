const fs = require("fs");
const path = require("path");

const dataPath = path.resolve(__dirname, "../../data/projects.json");

module.exports = JSON.parse(fs.readFileSync(dataPath, "utf8"));

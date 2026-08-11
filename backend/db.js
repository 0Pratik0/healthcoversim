// db.js
// Opens (or creates) healthcoversim.db and makes sure the quotes table
// exists by running init.sql. Everything else in the app imports `db`
// from here rather than opening its own connection.

const path = require("path");
const fs = require("fs");
const { DatabaseSync } = require("node:sqlite");

const DB_PATH = path.join(__dirname, "healthcoversim.db");
const db = new DatabaseSync(DB_PATH);

const initSql = fs.readFileSync(path.join(__dirname, "init.sql"), "utf8");
db.exec(initSql);

module.exports = db;

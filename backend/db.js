// db.js
// Opens (or creates) healthcoversim.db and makes sure the quotes table
// exists by running init.sql. Everything else in the app imports `db`
// from here rather than opening its own connection.

const path = require("path");
const fs = require("fs");
const { DatabaseSync } = require("node:sqlite");

// node:sqlite is Node's built-in SQLite driver (stable enough for this
// project since Node 22.5+). We use it instead of a package like
// better-sqlite3 because that requires compiling a native addon, which
// needs Visual Studio's C++ build tools on Windows — an unnecessary
// multi-GB install for a university assignment. This way `npm install`
// only ever installs pure-JS packages.
const DB_PATH = path.join(__dirname, "healthcoversim.db");
const db = new DatabaseSync(DB_PATH);

const initSql = fs.readFileSync(path.join(__dirname, "init.sql"), "utf8");
db.exec(initSql);

module.exports = db;

// @ts-check

"use strict";

const { addError, forEachHeading } = require("markdownlint-rule-helpers");
const { titleCase } = require("title-case");

module.exports = {
  "names": [ "titlecase-rule" ],
  "description": "Titlecase rule",
  "tags": [ "titlecase" ],
  "function": function rule(params, onError) {
    forEachHeading(params, (heading) => {
        const { line, lineNumber } = heading;
        // Extract code spans and curly-brace spans into placeholders so
        // title-case does not alter their content, then restore them
        // afterward. Without this, spans are stripped entirely and the
        // suggested fix loses the original text.
        const placeholders = /** @type {string[]} */ ([]);
        const stripped = line
          .replace(/`[^`]*`/g, (match) => {
            placeholders.push(match);
            return "\x00" + (placeholders.length - 1) + "\x00";
          })
          .replace(/\{[^}]*\}/g, (match) => {
            placeholders.push(match);
            return "\x00" + (placeholders.length - 1) + "\x00";
          });
        const titled = titleCase(stripped)
          .replace(/\x00(\d+)\x00/g, (_, i) => placeholders[Number(i)]);
        if (titled !== line) {
          const column = 1;
          const length = line.length;
          addError(
            onError,
            lineNumber,
            `Title Case: 'Expected ${titled}, found ${line}'`,
            undefined,
            [ column, length ],
            { // delete the whole line and insert the changed one
              "editColumn": column,
              "deleteCount": length,
              "insertText": titled
            }
          );
        }
    });
  }
};

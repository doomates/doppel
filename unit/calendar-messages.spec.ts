import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import ts from "typescript";

import { zhCNMessages } from "../src/lib/calendar-messages";
import { generateMockEvents, getDemoCalendars } from "../src/lib/mock-events";
import { createSampleEvents } from "../src/lib/sample-events";

const ROOT = path.resolve(__dirname, "..");

/** Static maps whose values are translated at their point of use. */
const DYNAMIC_MAPS: Record<string, Record<string, "values" | "labels">> = {
  "src/lib/keyboard-shortcuts.ts": {
    SHORTCUTS: "labels",
    KEYBOARD_SHORTCUT_GROUPS: "labels",
  },
  "src/lib/recurrence.ts": {
    RECURRENCE_UNITS: "values",
    EVERY: "values",
    EVERY_INTERVAL: "values",
  },
  "src/lib/event-history.ts": {
    ACTION_ANNOUNCEMENTS: "values",
    HISTORY_ANNOUNCEMENTS: "values",
    ACTION_NOTICES: "values",
  },
  "src/lib/event-selection.ts": {
    GROUP_NOTICES: "values",
    GROUP_ANNOUNCEMENTS: "values",
  },
  "src/components/calendar-header.tsx": { PERIOD_NAVIGATION_LABELS: "values" },
  "src/components/view-dropdown.tsx": {
    VIEW_LABELS: "values",
    VIEW_OPTIONS: "labels",
  },
  "src/components/calendar-settings.tsx": {
    THEME_OPTIONS: "labels",
    HOUR_CYCLE_OPTIONS: "labels",
  },
  "src/components/command-menu.tsx": {
    GO_TO_DATE_PLACEHOLDER: "values",
    TIME_ZONE_COMMAND_LABELS: "values",
    CHOICE_LIST_LABELS: "values",
    WEEK_START_CHOICES: "labels",
    groups: "labels",
  },
  "src/components/people-picker.tsx": {
    PICKER_TITLES: "values",
    PICKER_DESCRIPTIONS: "values",
  },
  "src/components/event-detail-panel.tsx": {
    EVENT_KIND_LABELS: "values",
    EVENT_KIND_TOOLTIPS: "values",
  },
  "src/components/event-detail-availability.tsx": {
    AVAILABILITY_OPTIONS: "labels",
    VISIBILITY_OPTIONS: "labels",
  },
  "src/components/event-detail-participants.tsx": {
    EMPTY_PLACEHOLDER: "values",
    ADD_PLACEHOLDER: "values",
    ROLE_LABELS: "values",
    RESPONSE_BADGES: "labels",
  },
  "src/components/event-detail-reminders.tsx": { AT_START_LABEL: "values" },
  "src/components/event-detail-timezone.tsx": { CLOCK_SWITCH_LABELS: "values" },
  "src/components/scheduling-provider.tsx": {
    COPIED_MESSAGE: "values",
    COPY_FAILED_MESSAGE: "values",
    RANGE_DELETED_MESSAGE: "values",
  },
  "src/components/availability-panel.tsx": { AVAILABILITY_HINT: "values" },
  "src/components/event-series-scope-dialog.tsx": {
    SERIES_SCOPE_LABELS: "values",
    SERIES_SCOPE_TITLES: "values",
  },
};

function sourceFiles(directory: string): string[] {
  return readdirSync(path.join(ROOT, directory), {
    withFileTypes: true,
  }).flatMap((entry) => {
    const file = path.posix.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (file === "src/components/docs" || entry.name === "docs") return [];
      return sourceFiles(file);
    }
    return /\.tsx?$/.test(entry.name) ? [file] : [];
  });
}

/** Collect literal arguments and both static branches of conditional arguments. */
function staticMessages(node: ts.Expression): string[] {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node))
    return [node.text];
  if (ts.isConditionalExpression(node)) {
    return [
      ...staticMessages(node.whenTrue),
      ...staticMessages(node.whenFalse),
    ];
  }
  if (ts.isParenthesizedExpression(node))
    return staticMessages(node.expression);
  return [];
}

function readMessages(file: string): { message: string; file: string }[] {
  const source = ts.createSourceFile(
    file,
    readFileSync(path.join(ROOT, file), "utf8"),
    ts.ScriptTarget.Latest,
    true,
    file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const messages: { message: string; file: string }[] = [];
  const foundMaps = new Set<string>();
  const add = (message: string) => {
    if (message) messages.push({ message, file });
  };

  function visit(node: ts.Node) {
    if (
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === "t" &&
      node.arguments[0]
    ) {
      staticMessages(node.arguments[0]).forEach(add);
    }
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.initializer
    ) {
      const mode = DYNAMIC_MAPS[file]?.[node.name.text];
      if (mode) {
        foundMaps.add(node.name.text);
        if (mode === "values" && ts.isStringLiteral(node.initializer)) {
          add(node.initializer.text);
        }
        const visitMap = (child: ts.Node) => {
          if (
            ts.isPropertyAssignment(child) &&
            ts.isStringLiteral(child.initializer)
          ) {
            const name = child.name.getText(source).replace(/^['"]|['"]$/g, "");
            if (
              mode === "values" ||
              ["label", "heading", "help"].includes(name)
            )
              add(child.initializer.text);
          }
          ts.forEachChild(child, visitMap);
        };
        visitMap(node.initializer);
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  const missingMaps = Object.keys(DYNAMIC_MAPS[file] ?? {}).filter(
    (name) => !foundMaps.has(name),
  );
  if (missingMaps.length) {
    throw new Error(
      `${file}: translated maps not found: ${missingMaps.join(", ")}`,
    );
  }
  return messages;
}

function placeholders(message: string): string[] {
  return [
    ...new Set([...message.matchAll(/\{(\w+)\}/g)].map((match) => match[1])),
  ].sort();
}

test("Chinese messages cover static calls and translated option maps", () => {
  const messages = sourceFiles("src").flatMap(readMessages);
  const missing = messages
    .filter(({ message }) => !Object.hasOwn(zhCNMessages, message))
    .map(({ file, message }) => `${file}: ${message}`);
  expect(missing).toEqual([]);
});

test("translations preserve each named placeholder", () => {
  const mismatches = Object.entries(zhCNMessages)
    .filter(
      ([source, translated]) =>
        placeholders(source).join() !== placeholders(translated).join(),
    )
    .map(([source, translated]) => `${source} => ${translated}`);
  expect(mismatches).toEqual([]);
});

test("authored sample event titles and descriptions have translations", () => {
  const files = ["src/lib/mock-events.ts", "src/lib/sample-events.ts"];
  const missing: string[] = [];
  for (const file of files) {
    const source = ts.createSourceFile(
      file,
      readFileSync(path.join(ROOT, file), "utf8"),
      ts.ScriptTarget.Latest,
      true,
    );
    const check = (message: string) => {
      if (!Object.hasOwn(zhCNMessages, message)) {
        missing.push(`${file}: ${message}`);
      }
    };
    function visit(node: ts.Node) {
      if (
        ts.isPropertyAssignment(node) &&
        ["title", "description"].includes(node.name.getText(source)) &&
        ts.isStringLiteral(node.initializer)
      ) {
        check(node.initializer.text);
      }
      if (
        ts.isCallExpression(node) &&
        ts.isIdentifier(node.expression) &&
        node.expression.text === "ev" &&
        node.arguments[1] &&
        ts.isStringLiteral(node.arguments[1])
      ) {
        check(node.arguments[1].text);
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
  }
  expect(missing).toEqual([]);
});

test("demo localization preserves event identity and recurrence values", () => {
  const today = new Date(2026, 5, 1, 12);
  const english = generateMockEvents(today);
  const chinese = generateMockEvents(today, "zh-CN");
  expect(chinese.map((event) => event.id)).toEqual(
    english.map((event) => event.id),
  );
  expect(chinese.map((event) => event.recurrence)).toEqual(
    english.map((event) => event.recurrence),
  );

  const original = english.find((event) => event.id === "panel-every-field")!;
  const translated = chinese.find((event) => event.id === original.id)!;
  expect(translated.title).toBe("发布评审");
  expect(translated.description).toContain("发布清单");
  expect(translated.rooms?.[0].name).toBe("4B 会议室");
  expect(translated.start).toEqual(original.start);
  expect(translated.end).toEqual(original.end);
  expect(translated.calendarId).toBe(original.calendarId);
  expect(translated.recurrenceRule).toEqual(original.recurrenceRule);
  expect(translated.participants).toEqual(original.participants);

  const sample = createSampleEvents(today, 0, "zh-CN");
  const defaultSample = createSampleEvents(today);
  expect(sample[0].title).toBe("团队站会");
  expect(sample[0].recurrence).toBe(defaultSample[0].recurrence);
  expect(getDemoCalendars("zh-CN").map((calendar) => calendar.id)).toEqual(
    getDemoCalendars().map((calendar) => calendar.id),
  );
});

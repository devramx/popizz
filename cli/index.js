#!/usr/bin/env node

import { existsSync, mkdirSync, cpSync, readFileSync, writeFileSync } from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const HELP = `
  popizz CLI

  Usage:
    npx popizz init [--dir <path>]     Copy components into your project
    npx popizz init --css-only         Copy only the stylesheet
    npx popizz --help                  Show this message

  Options:
    --dir <path>   Target directory (default: ./components/quiz)
    --css-only     Only copy styles.css
    --typescript   Copy .tsx source files (default)
    --javascript   Copy compiled .js files instead

  Examples:
    npx popizz init
    npx popizz init --dir src/components/quiz
    npx popizz init --css-only --dir src/styles
`;

function main() {
  const args = process.argv.slice(2);

  if (args.includes("--help") || args.includes("-h") || args.length === 0) {
    console.log(HELP);
    process.exit(0);
  }

  if (args[0] !== "init") {
    console.error(`Unknown command: ${args[0]}`);
    console.log(HELP);
    process.exit(1);
  }

  const cssOnly = args.includes("--css-only");
  const dirIdx = args.indexOf("--dir");
  const targetDir = dirIdx !== -1 && args[dirIdx + 1]
    ? resolve(process.cwd(), args[dirIdx + 1])
    : resolve(process.cwd(), cssOnly ? "." : "components/quiz");

  const pkgRoot = resolve(__dirname, "..");
  const srcDir = join(pkgRoot, "src");

  if (!existsSync(targetDir)) {
    mkdirSync(targetDir, { recursive: true });
    console.log(`  Created ${targetDir}`);
  }

  if (cssOnly) {
    const cssSource = join(srcDir, "styles.css");
    const cssDest = join(targetDir, "popizz.css");
    cpSync(cssSource, cssDest);
    console.log(`  ✓ Copied styles → ${cssDest}`);
    console.log(`\n  Import in your project:\n    import './popizz.css'\n`);
    return;
  }

  // Copy component source files
  const componentFiles = [
    "components/Quiz.tsx",
    "components/MCQ.tsx",
    "components/TrueFalse.tsx",
    "components/FillIn.tsx",
    "components/Match.tsx",
    "components/Explanation.tsx",
    "components/ResultBadge.tsx",
    "components/context.ts",
    "components/index.ts",
    "storage/adapters.ts",
    "storage/index.ts",
    "utils/index.ts",
    "types.ts",
    "index.ts",
    "styles.css",
  ];

  let copied = 0;
  for (const file of componentFiles) {
    const source = join(srcDir, file);
    const dest = join(targetDir, file);
    const destDir = dirname(dest);

    if (!existsSync(destDir)) {
      mkdirSync(destDir, { recursive: true });
    }

    if (existsSync(source)) {
      // Rewrite imports to use relative paths
      let content = readFileSync(source, "utf-8");
      // No import rewriting needed — paths are already relative within src/
      writeFileSync(dest, content);
      copied++;
    }
  }

  console.log(`\n  ✓ Copied ${copied} files → ${targetDir}\n`);
  console.log(`  Next steps:`);
  console.log(`  1. Install peer dependency:  npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities`);
  console.log(`  2. Import in your MDX:\n`);
  console.log(`     import { Quiz, MCQ, Option } from './components/quiz'`);
  console.log(`     import './components/quiz/styles.css'\n`);
}

main();

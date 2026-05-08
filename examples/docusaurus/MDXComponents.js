// Docusaurus Integration Guide
// ─────────────────────────────
//
// 1. Install:
//    npm install popizz
//
// 2. Add to your MDX component scope.
//    In docusaurus.config.js, no config change needed —
//    Docusaurus supports direct imports in MDX files.
//
// 3. In any .mdx file:

// ```mdx
// ---
// title: React Hooks
// ---
//
// import { Quiz, MCQ, Option, TrueFalse, FillIn, Explanation } from 'popizz'
// import 'popizz/styles.css'
//
// ## Check Your Understanding
//
// <Quiz mode="instant">
//   <MCQ question="Which hook manages side effects?">
//     <Option>useState</Option>
//     <Option correct>useEffect</Option>
//     <Option>useRef</Option>
//     <Explanation>
//       useEffect runs after render for side effects.
//     </Explanation>
//   </MCQ>
// </Quiz>
// ```
//
// 4. (Optional) Register globally via MDXComponents wrapper.
//    Create src/theme/MDXComponents.js:

import MDXComponents from "@theme-original/MDXComponents";
import { Quiz, MCQ, Option, TrueFalse, FillIn, Match, Pair, Explanation } from "popizz";

export default {
  ...MDXComponents,
  Quiz,
  MCQ,
  Option,
  TrueFalse,
  FillIn,
  Match,
  Pair,
  Explanation,
};

// With this, authors don't need the import line in every MDX file.

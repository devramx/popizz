// Nextra Integration Guide
// ────────────────────────
//
// 1. Install:
//    npm install popizz
//
// 2. Add global components via mdx-components.tsx (Next.js 13+ / Nextra 4):
//    Create/edit mdx-components.tsx at your project root:

import type { MDXComponents } from "mdx/types";
import { Quiz, MCQ, Option, TrueFalse, FillIn, Match, Pair, Explanation } from "popizz";
import "popizz/styles.css";

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    ...components,
    Quiz,
    MCQ,
    Option,
    TrueFalse,
    FillIn,
    Match,
    Pair,
    Explanation,
  };
}

// 3. Now use directly in any .mdx page — no imports needed:
//
// ```mdx
// # JavaScript Basics
//
// <Quiz>
//   <MCQ question="What does typeof null return?">
//     <Option>"null"</Option>
//     <Option correct>"object"</Option>
//     <Option>"undefined"</Option>
//   </MCQ>
// </Quiz>
// ```
//
// 4. For Nextra 3 (pages router), add to theme.config.tsx:
//
//    components: {
//      Quiz, MCQ, Option, TrueFalse, FillIn, Match, Pair, Explanation
//    }

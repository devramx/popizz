// Astro MDX Integration Guide
// ────────────────────────────
//
// 1. Install:
//    npm install popizz @astrojs/mdx @astrojs/react
//
// 2. Configure Astro (astro.config.mjs):
//
//    import { defineConfig } from 'astro/config'
//    import mdx from '@astrojs/mdx'
//    import react from '@astrojs/react'
//
//    export default defineConfig({
//      integrations: [react(), mdx()],
//    })
//
// 3. Import directly in .mdx files:
//
// ```mdx
// ---
// title: Python Quiz
// ---
// import { Quiz, MCQ, Option, FillIn, Explanation } from 'popizz'
// import 'popizz/styles.css'
//
// <Quiz client:load mode="instant">
//   <MCQ question="What is the output of print(type([]))">
//     <Option correct>&lt;class 'list'&gt;</Option>
//     <Option>&lt;class 'array'&gt;</Option>
//     <Option>&lt;class 'tuple'&gt;</Option>
//   </MCQ>
// </Quiz>
// ```
//
// ⚠️  IMPORTANT: Use `client:load` on <Quiz> so React hydrates on the client.
//     Without it, the quiz renders as static HTML with no interactivity.
//
// 4. (Optional) Create a wrapper component to avoid repeating client:load:

// src/components/QuizWrapper.astro:
// ---
// import { Quiz } from 'popizz'
// import 'popizz/styles.css'
// const { mode = 'instant', ...props } = Astro.props
// ---
// <Quiz client:load mode={mode} {...props}>
//   <slot />
// </Quiz>

import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// Each project is one Markdown file in src/content/projects. The body is the
// write-up; the frontmatter picks which figure to draw.
const figure = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("runtime"),
    caption: z.string(),
    beforeMinutes: z.number(),
    afterMinutes: z.number(),
    afterLabel: z.string(),
    scribble: z.string().optional(),
  }),
  z.object({
    type: z.literal("pipeline"),
    caption: z.string(),
    steps: z.array(z.object({ label: z.string(), text: z.string() })),
    scribble: z.string().optional(),
  }),
]);

const projects = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/projects" }),
  schema: z.object({
    title: z.string(),
    context: z.string(),
    order: z.number(),
    stack: z.array(z.string()),
    links: z.array(z.object({ label: z.string(), href: z.string() })).default([]),
    marginNote: z.string().optional(),
    figure: figure.optional(),
  }),
});

export const collections = { projects };

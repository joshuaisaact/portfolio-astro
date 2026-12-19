import { defineCollection, reference, z } from "astro:content";
import { glob } from "astro/loaders";

const projects = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/data/projects" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      slug: z.string(),
      description: z.string(),
      order: z.number().optional(),
      imageSrc: image().optional(),
      imageAlt: z.string().optional(),
      links: z.array(
        z.object({
          type: z.enum(["live", "github", "blog", "submission"]),
          url: z.string().url(),
          label: z.string(),
        }),
      ),
    }),
});

const blog = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/data/blog" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      date: z.string(),
      featured_image: image().optional(),
      featured_video: z.string().optional(),
      hide_featured_image: z.boolean().optional(),
      external_url: z.string().url().optional(),
      featured: z.boolean().optional(),
      excerpt: z.string(),
      related: z.array(reference("blog")).min(2).max(3).optional(),
    }),
});

export const collections = { projects, blog };

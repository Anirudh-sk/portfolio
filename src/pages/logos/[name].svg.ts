/* Full colour logos are detailed drawings. Serving each as its own file keeps
   them out of the page, so they load only when scrolled to and stay cached.
   This writes one file for every "logos:" or "devicon:" icon named in src. */
import devicon from "@iconify-json/devicon/icons.json";
import logos from "@iconify-json/logos/icons.json";
import type { APIRoute } from "astro";

type Set = { icons: Record<string, { body: string; width?: number; height?: number }>; aliases?: Record<string, { parent: string }>; width?: number; height?: number };
const sets: Record<string, Set> = { logos, devicon };

const sources = import.meta.glob("/src/{components,data}/**/*.{astro,json}", { query: "?raw", import: "default", eager: true }) as Record<string, string>;

export function getStaticPaths() {
  const names = new globalThis.Set<string>();
  for (const text of Object.values(sources))
    for (const [, prefix, key] of text.matchAll(/["'](logos|devicon):([a-z0-9-]+)["']/g)) names.add(`${prefix}:${key}`);

  return [...names].map((name) => {
    const [prefix, key] = name.split(":");
    return { params: { name: `${prefix}-${key}` }, props: { prefix, key } };
  });
}

export const GET: APIRoute = ({ props }) => {
  const { prefix, key } = props as { prefix: string; key: string };
  const set = sets[prefix];
  const icon = set.icons[key] ?? set.icons[set.aliases?.[key]?.parent ?? ""];
  if (!icon) throw new Error(`Unknown icon: ${prefix}:${key}`);
  const width = icon.width ?? set.width ?? 16;
  const height = icon.height ?? set.height ?? 16;
  return new Response(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${icon.body}</svg>`, {
    headers: { "Content-Type": "image/svg+xml" },
  });
};

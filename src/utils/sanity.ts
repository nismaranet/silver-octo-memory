import { sanityClient } from "sanity:client";
import { defineQuery } from "groq";
import { createImageUrlBuilder } from "@sanity/image-url";

export const builder = createImageUrlBuilder(sanityClient);

export function urlFor(source: any) {
  return builder.image(source).auto('format');
}

export function portableTextToPlainText(blocks: unknown, maxLen?: number): string {
  let text = "";

  if (typeof blocks === "string") {
    text = blocks;
  } else if (Array.isArray(blocks)) {
    text = blocks
      .filter((block: any) => block?._type === "block" && Array.isArray(block.children))
      .map((block: any) =>
        block.children.map((child: any) => String(child?.text || "")).join("")
      )
      .filter(Boolean)
      .join(" ");
  }

  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return "";
  if (typeof maxLen === "number" && maxLen > 3 && clean.length > maxLen) {
    return `${clean.slice(0, maxLen - 3).trimEnd()}...`;
  }
  return clean;
}

export const ARTICLES_QUERY = defineQuery(`*[_type == "article" && defined(slug.current)] | order(publishedAt desc) {
  _id,
  _updatedAt,
  title,
  slug,
  publishedAt,
  mainImage,
  author->{
    name,
    image
  },
  categories[]->{
    title
  },
  seoDescription,
  body
}`);

export const ARTICLE_BY_SLUG_QUERY = defineQuery(`*[_type == "article" && slug.current == $slug][0] {
  _updatedAt,
  title,
  mainImage,
  publishedAt,
  author->{
    name,
    image
  },
  categories[]->{
    title
  },
  seoTitle,
  seoDescription,
  ogImage,
  body
}`);

export async function getArticles() {
  return await sanityClient.fetch(ARTICLES_QUERY);
}

export async function getArticle(slug: string) {
  return await sanityClient.fetch(ARTICLE_BY_SLUG_QUERY, { slug });
}

export const FLEET_QUERY = defineQuery(`*[_type == "fleet" && defined(slug.current)] | order(name asc) {
  _id,
  name,
  slug,
  manufacturer,
  mainImage,
  range,
  capacity
}`);

export const FLEET_BY_SLUG_QUERY = defineQuery(`*[_type == "fleet" && slug.current == $slug][0] {
  name,
  manufacturer,
  mainImage,
  gallery,
  range,
  capacity,
  cruisingSpeed,
  engineType,
  length,
  wingspan,
  description
}`);

export async function getFleet() {
  return await sanityClient.fetch(FLEET_QUERY);
}

export async function getFleetAircraft(slug: string) {
  return await sanityClient.fetch(FLEET_BY_SLUG_QUERY, { slug });
}

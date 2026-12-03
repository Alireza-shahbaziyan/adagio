import { timingSafeEqual } from "node:crypto";

import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";

import {
  blogPostPath,
  categoryPath,
  collectionPath,
  productPath,
} from "@/lib/seo/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(200)
  .refine(
    (slug) =>
      !slug.includes("/") &&
      !slug.includes("\\") &&
      !slug.includes("?") &&
      !slug.includes("#") &&
      !slug.includes(".."),
    { message: "Invalid slug" },
  );

const payloadSchema = z.object({
  type: z.enum([
    "product",
    "collection",
    "category",
    "post",
    "all",
  ]),
  slug: slugSchema.optional(),
  action: z
    .enum([
      "created",
      "updated",
      "deleted",
      "published",
      "unpublished",
    ])
    .optional(),
});

type Payload = z.infer<typeof payloadSchema>;

interface RevalidationPlan {
  tags: string[];
  paths: string[];
}

function getProvidedSecret(request: NextRequest): string | null {
  const authorization = request.headers.get("authorization");

  if (authorization?.startsWith("Bearer ")) {
    const token = authorization.slice("Bearer ".length).trim();
    return token || null;
  }

  const headerSecret = request.headers.get("x-revalidate-secret");
  return headerSecret?.trim() || null;
}

function secretsMatch(
  expected: string,
  provided: string,
): boolean {
  const expectedBuffer = Buffer.from(expected, "utf8");
  const providedBuffer = Buffer.from(provided, "utf8");

  if (expectedBuffer.length !== providedBuffer.length) {
    return false;
  }

  return timingSafeEqual(expectedBuffer, providedBuffer);
}

function legacyDetailPath(
  type: Exclude<Payload["type"], "all">,
  slug: string,
): string {
  switch (type) {
    case "product":
      return `/store/products/${encodeURIComponent(slug)}`;
    case "collection":
      return `/store/collections/${encodeURIComponent(slug)}`;
    case "category":
      return `/store/categories/${encodeURIComponent(slug)}`;
    case "post":
      return `/blog/${encodeURIComponent(slug)}`;
  }
}

function detailPath(
  type: Exclude<Payload["type"], "all">,
  slug: string,
): string {
  switch (type) {
    case "product":
      return productPath(slug);
    case "collection":
      return collectionPath(slug);
    case "category":
      return categoryPath(slug);
    case "post":
      return blogPostPath(slug);
  }
}

function buildRevalidationPlan(payload: Payload): RevalidationPlan {
  const baseTags = ["sitemap"];
  const basePaths = ["/sitemap.xml"];

  if (payload.type === "all") {
    return {
      tags: [
        ...baseTags,
        "products",
        "collections",
        "categories",
        "posts",
      ],
      paths: [
        ...basePaths,
        "/",
        "/store",
        "/store/collections",
        "/store/categories",
        "/blog",
      ],
    };
  }

  const entityTag =
    payload.type === "category"
      ? "categories"
      : `${payload.type}s`;
  const tags = [...baseTags, entityTag];
  const paths = [...basePaths, "/"];

  switch (payload.type) {
    case "product":
      paths.push("/store");
      break;
    case "collection":
      paths.push("/store", "/store/collections");
      break;
    case "category":
      paths.push("/store", "/store/categories");
      break;
    case "post":
      paths.push("/blog");
      break;
  }

  if (payload.slug) {
    tags.push(`${payload.type}:${payload.slug}`);
    paths.push(
      detailPath(payload.type, payload.slug),
      legacyDetailPath(payload.type, payload.slug),
    );
  }

  return { tags, paths };
}

export async function POST(request: NextRequest) {
  const expectedSecret = process.env.SEO_REVALIDATE_SECRET?.trim();

  if (!expectedSecret) {
    return NextResponse.json(
      { error: "Revalidation is not configured" },
      {
        status: 503,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }

  const providedSecret = getProvidedSecret(request);

  if (!providedSecret || !secretsMatch(expectedSecret, providedSecret)) {
    return NextResponse.json(
      { error: "Unauthorized" },
      {
        status: 401,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }

  let rawPayload: unknown;

  try {
    rawPayload = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      {
        status: 400,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }

  const parsed = payloadSchema.safeParse(rawPayload);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid payload",
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      {
        status: 400,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }

  const payload = parsed.data;
  const plan = buildRevalidationPlan(payload);

  for (const tag of plan.tags) {
    revalidateTag(tag);
  }

  for (const path of plan.paths) {
    revalidatePath(path);
  }

  return NextResponse.json(
    {
      revalidated: true,
      type: payload.type,
      slug: payload.slug ?? null,
      action: payload.action ?? null,
      tags: plan.tags,
      paths: plan.paths,
      timestamp: new Date().toISOString(),
    },
    {
      headers: { "Cache-Control": "no-store" },
    },
  );
}

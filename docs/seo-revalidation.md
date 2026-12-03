# ADAGIO SEO revalidation contract

The frontend sitemap is no longer frozen at build time. It has two refresh
paths:

1. **On demand (primary):** the backend calls the secured route below whenever
   catalog or editorial content changes.
2. **Time based (fallback):** sitemap data and the sitemap route revalidate
   every 300 seconds.

## Endpoint

```http
POST https://adagiostyle.ir/api/revalidate
Authorization: Bearer <SEO_REVALIDATE_SECRET>
Content-Type: application/json
```

`SEO_REVALIDATE_SECRET` is a **server-only** environment variable. It must
never be prefixed with `NEXT_PUBLIC_`, committed to Git, or sent from browser
code.

A missing or invalid secret returns `401 Unauthorized`. If the variable is not
configured on the server, the route returns `503` instead of allowing an empty
secret.

## Payload

```json
{
  "type": "product",
  "slug": "basic-black-tshirt",
  "action": "updated"
}
```

| Field | Required | Values |
| --- | --- | --- |
| `type` | yes | `product`, `collection`, `category`, `post`, `all` |
| `slug` | no | The entity slug. Required to revalidate the detail page as well as the shared catalog caches. |
| `action` | no | `created`, `updated`, `deleted`, `published`, `unpublished` (audit metadata only) |

Examples:

```bash
# Product created, updated, deleted, published or unpublished
curl -X POST https://adagiostyle.ir/api/revalidate \
  -H "Authorization: Bearer $SEO_REVALIDATE_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"type":"product","slug":"basic-black-tshirt","action":"updated"}'

# Collection updated
curl -X POST https://adagiostyle.ir/api/revalidate \
  -H "Authorization: Bearer $SEO_REVALIDATE_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"type":"collection","slug":"basic","action":"updated"}'

# Blog post published
curl -X POST https://adagiostyle.ir/api/revalidate \
  -H "Authorization: Bearer $SEO_REVALIDATE_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"type":"post","slug":"dream-pop","action":"published"}'

# Bulk migration / unknown change
curl -X POST https://adagiostyle.ir/api/revalidate \
  -H "Authorization: Bearer $SEO_REVALIDATE_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"type":"all"}'
```

## Cache tags

| Backend change | Tags invalidated |
| --- | --- |
| Any entity | `sitemap` |
| Product | `products`, `product:<slug>` |
| Collection | `collections`, `collection:<slug>` |
| Category | `categories`, `category:<slug>` |
| Post | `posts`, `post:<slug>` |
| `all` | all of the above |

Every successful call also runs `revalidatePath("/sitemap.xml")`, plus the
canonical detail path and the legacy `/store/...` detail path (when a slug is
provided). The sitemap itself calls the backend with the same entity tags, so a
single webhook invalidates both catalog data and sitemap data.

## Backend requirements

The backend must call the endpoint **after the database transaction commits**,
for every one of these events:

- product created / updated / deleted / published / unpublished
- collection created / updated / deleted / published / unpublished
- category created / updated / deleted / published / unpublished
- blog post created / updated / deleted / published / unpublished

A failed webhook should be retried with backoff. It is safe to call the endpoint
repeatedly; it only invalidates caches.

## Backend sitemap endpoint contract

`GET /api/seo/sitemap/{products|collections|categories|posts}/` must return only
publicly indexable, published entries:

```json
[
  { "slug": "basic-black-tshirt", "updated_at": "2026-12-01T19:18:06Z" }
]
```

Paginated responses are also supported:

```json
{
  "count": 2,
  "next": "https://api.example.com/api/seo/sitemap/products/?page=2",
  "results": [{ "slug": "a", "updated_at": "2026-12-01T19:18:06Z" }]
}
```

Rows that are drafts, unpublished, inactive or deleted must not be returned.
`updated_at` must be a real Gregorian ISO 8601 timestamp; the frontend also
normalizes Jalali dates defensively, but the backend should stop emitting them.

## Frontend environment

```bash
NEXT_PUBLIC_BACKEND_BASE_URL=https://api.adagiostyle.ir
NEXT_PUBLIC_REFERER=https://adagiostyle.ir
SEO_REVALIDATE_SECRET=<long-random-server-only-secret>
```

`NEXT_PUBLIC_SITE_URL` is optional and takes precedence over
`NEXT_PUBLIC_REFERER` when a separate canonical origin is needed.

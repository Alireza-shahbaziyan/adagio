import type { JsonLdGraph, JsonLdNode } from "@/lib/seo/schema";

const JSON_LD_ESCAPES: Record<string, string> = {
  "<": "\\u003c",
  ">": "\\u003e",
  "&": "\\u0026",
  "\u2028": "\\u2028",
  "\u2029": "\\u2029",
};

/**
 * Serializes JSON-LD safely inside a <script> element. Escaping `<`, `>` and
 * `&` prevents a value from closing the script tag or injecting markup.
 */
export function serializeJsonLd(
  data: JsonLdGraph | JsonLdNode,
): string {
  return JSON.stringify(data).replace(
    /[<>&\u2028\u2029]/g,
    (character) => JSON_LD_ESCAPES[character] ?? character,
  );
}

export function JsonLd({
  data,
  id,
  nonce,
}: {
  data: JsonLdGraph | JsonLdNode;
  id?: string;
  nonce?: string;
}) {
  return (
    <script
      id={id}
      nonce={nonce}
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: serializeJsonLd(data),
      }}
    />
  );
}

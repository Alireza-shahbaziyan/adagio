import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";

import { JsonLd, serializeJsonLd } from "./JsonLd";

describe("JsonLd", () => {
  it("keeps values from breaking out of the script element", () => {
    const payload = {
      "@context": "https://schema.org" as const,
      "@type": "Thing",
      name: "</script><script>alert(1)</script>",
    };

    const serialized = serializeJsonLd(payload);

    expect(serialized).not.toContain("</script>");
    expect(serialized).toContain("\\u003c/script\\u003e");
    expect(JSON.parse(serialized)).toEqual(payload);
  });

  it("renders a parseable application/ld+json script", () => {
    const { container } = render(
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Thing",
          name: "ADAGIO",
        }}
      />,
    );
    const script = container.querySelector(
      'script[type="application/ld+json"]',
    );

    expect(script).not.toBeNull();
    expect(JSON.parse(script?.textContent ?? "")).toMatchObject({
      "@context": "https://schema.org",
      "@type": "Thing",
      name: "ADAGIO",
    });
  });
});

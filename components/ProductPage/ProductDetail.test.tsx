import { describe, expect, it, vi } from "vitest";

import { render, screen } from "@testing-library/react";

import ProductDetail from "@/components/ProductPage/ProductDetail";
import { AppStateProvider } from "@/lib/app-state";
import { LocaleProvider } from "@/lib/i18n/client";
import { getMessages } from "@/lib/i18n/messages";
import type { Product } from "@/types/singleProduct";
import type { Product as ProductSummary, ProductImage } from "@/types/products";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }),
}));

vi.mock("@/components/Navbar/Navbar", () => ({
  default: () => <div data-testid="navbar" />,
}));
vi.mock("@/components/Footer", () => ({
  default: () => <div data-testid="footer" />,
}));
vi.mock("@/components/ProductPage/ProductBreadcrumb", () => ({
  default: () => null,
}));
vi.mock("@/components/ProductPage/ProductSizeSelector", () => ({
  default: () => null,
}));
vi.mock("@/components/ProductPage/ProductQuantityStepper", () => ({
  default: () => null,
}));
vi.mock("@/components/ProductPage/ProductActions", () => ({
  default: () => null,
}));
vi.mock("@/components/ProductPage/ProductAccordion", () => ({
  default: () => null,
}));
vi.mock("@/components/ProductPage/ProductMobileBar", () => ({
  default: () => null,
}));
vi.mock("@/components/ProductPage/ProductAudioTeaser", () => ({
  default: () => null,
}));
vi.mock("@/components/ProductPage/ProductGallery", () => ({
  default: ({ images }: { images: ProductImage[] }) => (
    <div data-testid="gallery">
      {images.map((image) => (
        <span key={image.id} data-testid="gallery-image">
          {image.image}
        </span>
      ))}
    </div>
  ),
}));
vi.mock("@/components/ProductPage/Recommended", () => ({
  default: ({ recommended }: { recommended: ProductSummary[] }) => (
    <div data-testid="recommended">
      {recommended.map((product) => (
        <span key={product.id} data-testid="recommended-item">
          {product.slug}
        </span>
      ))}
    </div>
  ),
}));
vi.mock("@/components/Reviews/ReviewsSection", () => ({
  default: () => <div data-testid="product-reviews" />,
}));
vi.mock("@/lib/cart", () => ({
  useAddCartItem: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock("@/lib/wishlist", () => ({
  useWishlistToggle: () => ({
    isWishlisted: false,
    toggle: vi.fn(),
    isPending: false,
  }),
}));
vi.mock("@/lib/hooks", () => ({
  useRecentlyViewed: () => [],
}));

function renderDetail(product: Product, recommended: ProductSummary[] = []) {
  return render(
    <LocaleProvider locale="fa" messages={getMessages("fa")}>
      <AppStateProvider>
        <ProductDetail product={product} recommended={recommended} />
      </AppStateProvider>
    </LocaleProvider>,
  );
}

function makeImage(id: number, name: string, isPrimary: boolean): ProductImage {
  return {
    id,
    image: `/${name}.jpg`,
    media_kind: "gallery",
    caption: "",
    alt_text: name,
    is_primary: isPrimary,
  };
}

describe("ProductDetail runtime safety", () => {
  it("renders instead of crashing when the product is undefined", () => {
    const unknownProduct = undefined as unknown as Product;

    expect(() => renderDetail(unknownProduct)).not.toThrow();
    expect(screen.getByTestId("navbar")).toBeInTheDocument();
  });

  it("renders safely when product fields are missing", () => {
    const incompleteProduct = { id: 1, slug: "partial", title: "Partial" } as unknown as Product;

    expect(() => renderDetail(incompleteProduct)).not.toThrow();
    // No images and no variants must produce an empty gallery, not a crash.
    expect(screen.queryAllByTestId("gallery-image")).toHaveLength(0);
  });

  it("sorts the primary image first and keeps the rest in order", () => {
    const product = {
      id: 1,
      slug: "sorted",
      title: "Sorted",
      images: [
        makeImage(1, "second", false),
        makeImage(2, "primary", true),
        makeImage(3, "third", false),
      ],
      variants: [],
    } as unknown as Product;

    renderDetail(product);

    expect(
      screen.getAllByTestId("gallery-image").map((node) => node.textContent),
    ).toEqual(["/primary.jpg", "/second.jpg", "/third.jpg"]);
  });

  it("renders the Recommended section with the localized products", () => {
    const product = {
      id: 1,
      slug: "current",
      title: "Current",
      images: [],
      variants: [],
    } as unknown as Product;
    const recommended = [
      {
        id: 2,
        slug: "recommended-a",
        title: "A",
        short_description: "",
        featured: false,
        published_at: null,
        images: [],
        variants: [],
      },
    ] as ProductSummary[];

    renderDetail(product, recommended);

    expect(screen.getByTestId("recommended")).toBeInTheDocument();
    expect(screen.getAllByTestId("recommended-item")).toHaveLength(1);
  });
});

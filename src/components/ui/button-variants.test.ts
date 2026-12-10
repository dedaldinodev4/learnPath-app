import { describe, expect, it } from "vitest";
import { buttonVariants } from "./button-variants";

describe("buttonVariants", () => {
  it("defaults to a primary, medium button", () => {
    const classes = buttonVariants();
    expect(classes).toContain("bg-accent");
    expect(classes).toContain("h-11");
  });

  it("uses dark text on accent and danger backgrounds for contrast", () => {
    expect(buttonVariants({ variant: "primary" })).toContain("text-accent-foreground");
    expect(buttonVariants({ variant: "danger" })).toContain("text-background");
  });

  it("applies the requested variant and size", () => {
    const classes = buttonVariants({ variant: "ghost", size: "sm" });
    expect(classes).toContain("hover:bg-elevated");
    expect(classes).toContain("h-9");
    expect(classes).not.toContain("bg-accent");
  });

  it("makes disabled buttons non-interactive", () => {
    expect(buttonVariants()).toContain("disabled:pointer-events-none");
  });

  it("keeps a 44px touch target for the default size", () => {
    expect(buttonVariants({ size: "md" })).toContain("h-11");
  });
});

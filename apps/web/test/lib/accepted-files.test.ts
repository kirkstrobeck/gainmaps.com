import { describe, expect, it } from "vitest";
import {
  ACCEPT_ATTRIBUTE,
  FORMAT_SENTENCE,
  isAcceptedFile,
  splitAcceptedFiles,
  takePickedFiles,
} from "@/lib/accepted-files";

const file = (name: string, type = "") => new File(["x"], name, { type });

describe("accepted files", () => {
  it("accepts by type or by extension, in any case", () => {
    for (const name of ["a.png", "a.JPG", "a.jpeg", "a.webp", "a.avif", "a.gif", "a.heic", "a.heif", "a.svg"]) {
      expect(isAcceptedFile(file(name))).toBe(true);
    }
    expect(isAcceptedFile(file("pasted", "image/png"))).toBe(true);
  });

  it("splits out what the converter cannot read", () => {
    const { accepted, rejected } = splitAcceptedFiles([file("a.png"), file("b.bmp", "image/bmp"), file("c.txt")]);
    expect(accepted.map((entry) => entry.name)).toEqual(["a.png"]);
    expect(rejected.map((entry) => entry.name)).toEqual(["b.bmp", "c.txt"]);
  });

  it("never asks pickers for every image type", () => {
    expect(ACCEPT_ATTRIBUTE).not.toContain("image/*");
    expect(FORMAT_SENTENCE).toBe("JPEG, PNG, WebP, AVIF, GIF, HEIC and SVG");
  });

  it("copies the selection before clearing the picker", () => {
    const input = { files: [file("a.png")], value: "C:\\fakepath\\a.png" };
    expect(takePickedFiles(input as unknown as HTMLInputElement)).toHaveLength(1);
    expect(input.value).toBe("");
    expect(takePickedFiles({ files: null, value: "" } as unknown as HTMLInputElement)).toEqual([]);
  });
});

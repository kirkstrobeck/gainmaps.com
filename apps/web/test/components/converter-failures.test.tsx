import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { HdrProcessor } from "@/components/hdr-processor";
import { WORKER_UNAVAILABLE_ERROR } from "@/components/use-worker-failure";
import { HomeDropZone } from "@/components/home-drop-zone";
import { dequeueFiles } from "@/lib/file-queue";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }), usePathname: () => "/convert" }));

const picker = () => document.querySelector("input[type=file]") as HTMLInputElement;
const pick = (...names: string[]) =>
  fireEvent.change(picker(), { target: { files: names.map((name) => new File(["x"], name)) } });

describe("converter failures are visible", () => {
  beforeEach(() => {
    push.mockReset();
    dequeueFiles();
    URL.createObjectURL = vi.fn(() => "blob:mock");
    URL.revokeObjectURL = vi.fn();
  });

  it("names refused files on the empty converter", () => {
    render(<HdrProcessor />);
    pick("scan.tiff");
    pick(); // a cancelled picker keeps the message
    pick("scan.tiff");
    expect(screen.getByRole("alert")).toHaveTextContent("Not added: scan.tiff");
  });

  it("fails queued jobs when the worker cannot be registered", async () => {
    // jsdom has no service worker, which is the real failure path.
    render(<HdrProcessor />);
    pick("a.png", "notes.txt");
    await waitFor(() => expect(screen.getAllByText(WORKER_UNAVAILABLE_ERROR).length).toBeGreaterThan(0));
    expect(screen.getByRole("alert")).toHaveTextContent("notes.txt");
    pick("b.png");
    await waitFor(() => expect(screen.getAllByTestId("job-row")[0]).toHaveTextContent(WORKER_UNAVAILABLE_ERROR));
    fireEvent.click(screen.getByRole("button", { name: "Clear queue" }));
    expect(screen.getByRole("alert")).toBeEmptyDOMElement();
  });

  it("stays on the home page and says why when nothing is usable", () => {
    render(<HomeDropZone />);
    pick("clip.mov");
    expect(screen.getByRole("alert")).toHaveTextContent("clip.mov");
    expect(push).not.toHaveBeenCalled();
  });

  it("hands refused files to the converter alongside good ones", () => {
    render(<HomeDropZone />);
    pick("a.png", "clip.mov");
    expect(push).toHaveBeenCalledWith("/convert");
    expect(dequeueFiles().map((file) => file.name)).toEqual(["a.png", "clip.mov"]);
  });
});

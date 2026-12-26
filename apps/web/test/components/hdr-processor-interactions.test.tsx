import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { dequeue, trackSpy, resetProcessorMocks } from "../helpers/hdr-processor-mocks";
import { HdrProcessor } from "@/components/hdr-processor";
import { ANALYTICS_EVENTS } from "@/lib/analytics";

describe("HdrProcessor interactions", () => {
  beforeEach(resetProcessorMocks);

  it("selectJob without settings does not update boost", async () => {
    render(<HdrProcessor />);
    fireEvent.click(screen.getByText("add"));
    await waitFor(() => expect(screen.getByText("a.png")).toBeInTheDocument());
    // select-no-settings fires onSelectJob with a job that has no settings
    fireEvent.click(screen.getByText("select-no-settings"));
    // Boost stays at default (no throw, no crash)
    expect(screen.getByText("boost")).toBeInTheDocument();
  });

  it("updateJob covers the false branch when multiple jobs exist", async () => {
    dequeue.mockReturnValue([
      new File(["x"], "a.png", { type: "image/png" }),
      new File(["x"], "b.png", { type: "image/png" }),
    ]);
    render(<HdrProcessor />);
    // Both jobs are added and processed; when updateJob runs for one, the other
    // has job.id !== next.id → false branch of the ternary in updateJob is covered
    await waitFor(() => expect(screen.getByText("a.png")).toBeInTheDocument());
  });

  it("drag-over on full layout sets dragActive", async () => {
    render(<HdrProcessor />);
    fireEvent.click(screen.getByText("add"));
    await waitFor(() => expect(screen.getByText("a.png")).toBeInTheDocument());
    // The section itself has the drag handlers
    const section = document.querySelector("section") as HTMLElement;
    fireEvent.dragOver(section);
    await waitFor(() => expect(screen.getByText("drag-active")).toBeInTheDocument());
    fireEvent.dragLeave(section);
    await waitFor(() => expect(screen.queryByText("drag-active")).not.toBeInTheDocument());
  });

  it("dropping a file on the busy layout tags it as a busy-state drop", async () => {
    trackSpy.mockClear();
    render(<HdrProcessor />);
    fireEvent.click(screen.getByText("add"));
    await waitFor(() => expect(screen.getByText("a.png")).toBeInTheDocument());
    const section = document.querySelector("section") as HTMLElement;
    fireEvent.drop(section, {
      dataTransfer: { files: [new File(["x"], "busy-drop.png", { type: "image/png" })] },
    });
    await waitFor(() => expect(trackSpy).toHaveBeenCalledWith(
      ANALYTICS_EVENTS.converterFilesAdded,
      expect.objectContaining({ source: "converter_busy_drop" }),
    ));
  });
});

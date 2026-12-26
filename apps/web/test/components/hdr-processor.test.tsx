import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { dequeue, ensure, resetProcessorMocks } from "../helpers/hdr-processor-mocks";
import { HdrProcessor } from "@/components/hdr-processor";

describe("HdrProcessor", () => {
  beforeEach(resetProcessorMocks);

  it("adds files from empty state and processes them", async () => {
    render(<HdrProcessor />);
    expect(ensure).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText("add"));
    await waitFor(() => expect(ensure).toHaveBeenCalledOnce());
    await waitFor(() => expect(screen.getByText("a.png")).toBeInTheDocument());
    fireEvent.click(screen.getByText("boost"));
    fireEvent.click(screen.getByText("auto"));
    fireEvent.click(screen.getByText("select"));
    fireEvent.click(screen.getByText("redo"));
    fireEvent.click(screen.getByText("dl"));
    fireEvent.click(screen.getByText("clear"));
    await waitFor(() => expect(screen.getByText("add")).toBeInTheDocument());
  });

  it("ignores rejected types and handles drop plus worker error", async () => {
    ensure.mockRejectedValue(new Error("no sw"));
    render(<HdrProcessor />);
    fireEvent.click(screen.getByText("skip"));
    expect(screen.getByText("add")).toBeInTheDocument();
    fireEvent.dragOver(screen.getByTestId("empty-drop"));
    fireEvent.dragLeave(screen.getByTestId("empty-drop"));
    fireEvent.drop(screen.getByTestId("empty-drop"));
    await waitFor(() => expect(screen.getByText("b.jpg")).toBeInTheDocument());
  });

  it("loads queued files on mount", async () => {
    dequeue.mockReturnValue([new File(["x"], "from-home.png", { type: "image/png" })]);
    render(<HdrProcessor />);
    await waitFor(() => expect(screen.getByText("from-home.png")).toBeInTheDocument());
  });

  it("clearJobs and redoSelected cover resultUrl-absent branch", async () => {
    ensure.mockReturnValue(new Promise(() => {})); // never resolves → workerState stays "checking"
    render(<HdrProcessor />);
    fireEvent.click(screen.getByText("add")); // job added in "queued" state, no resultUrl
    // redo: job has no resultUrl → if (job.resultUrl) false branch in redoSelected
    fireEvent.click(screen.getByText("redo"));
    // clear: redo'd job has no resultUrl → if (job.resultUrl) false branch in clearJobs
    fireEvent.click(screen.getByText("clear"));
    await waitFor(() => expect(screen.getByText("add")).toBeInTheDocument());
  });
});

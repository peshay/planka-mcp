import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../client.js", () => ({
  plankaClient: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
  },
}));

import { plankaClient } from "../client.js";
import { createCard, moveCard } from "./cards.js";

const mockCard = {
  id: "card-1",
  boardId: "board-1",
  listId: "list-1",
  name: "Card",
  position: 196608,
  type: "project" as const,
  createdAt: "2026-01-01T00:00:00.000Z",
};

describe("card position handling", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("computes append position for createCard when position is omitted", async () => {
    vi.mocked(plankaClient.get).mockResolvedValue({
      included: {
        cards: [{ position: 65536 }, { position: 131072 }],
      },
    } as never);
    vi.mocked(plankaClient.post).mockResolvedValue({ item: mockCard } as never);

    await createCard({ listId: "list-1", name: "Card" });

    expect(plankaClient.get).toHaveBeenCalledWith("/api/lists/list-1");
    expect(plankaClient.post).toHaveBeenCalledWith("/api/lists/list-1/cards", {
      name: "Card",
      description: undefined,
      position: 196608,
      type: "project",
      dueDate: undefined,
    });
  });

  it("computes append position for moveCard when position is omitted", async () => {
    vi.mocked(plankaClient.get).mockResolvedValue({
      included: {
        cards: [{ position: 32768 }, { position: 98304 }],
      },
    } as never);
    vi.mocked(plankaClient.patch).mockResolvedValue({ item: mockCard } as never);

    await moveCard({ cardId: "card-1", listId: "list-2" });

    expect(plankaClient.get).toHaveBeenCalledWith("/api/lists/list-2");
    expect(plankaClient.patch).toHaveBeenCalledWith("/api/cards/card-1", {
      listId: "list-2",
      position: 163840,
    });
  });

  it("preserves explicit position values", async () => {
    vi.mocked(plankaClient.patch).mockResolvedValue({ item: mockCard } as never);

    await moveCard({ cardId: "card-1", listId: "list-2", position: 42 });

    expect(plankaClient.get).not.toHaveBeenCalled();
    expect(plankaClient.patch).toHaveBeenCalledWith("/api/cards/card-1", {
      listId: "list-2",
      position: 42,
    });
  });
});

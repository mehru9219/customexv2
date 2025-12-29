import { describe, it, expect } from "vitest";

// Order state machine transitions as defined in convex/orders.ts
const validTransitions: Record<string, string[]> = {
  pending: ["accepted", "cancelled"],
  accepted: ["sent_to_manufacturer", "cancelled"],
  sent_to_manufacturer: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

// Helper function to check if transition is valid
function isValidTransition(fromStatus: string, toStatus: string): boolean {
  return validTransitions[fromStatus]?.includes(toStatus) ?? false;
}

// Get all possible next states from a given state
function getNextStates(currentStatus: string): string[] {
  return validTransitions[currentStatus] ?? [];
}

// Check if state is terminal (no further transitions)
function isTerminalState(status: string): boolean {
  return getNextStates(status).length === 0;
}

describe("Order State Machine", () => {
  describe("Valid Transitions", () => {
    it("allows pending → accepted", () => {
      expect(isValidTransition("pending", "accepted")).toBe(true);
    });

    it("allows pending → cancelled", () => {
      expect(isValidTransition("pending", "cancelled")).toBe(true);
    });

    it("allows accepted → sent_to_manufacturer", () => {
      expect(isValidTransition("accepted", "sent_to_manufacturer")).toBe(true);
    });

    it("allows accepted → cancelled", () => {
      expect(isValidTransition("accepted", "cancelled")).toBe(true);
    });

    it("allows sent_to_manufacturer → delivered", () => {
      expect(isValidTransition("sent_to_manufacturer", "delivered")).toBe(true);
    });

    it("allows sent_to_manufacturer → cancelled", () => {
      expect(isValidTransition("sent_to_manufacturer", "cancelled")).toBe(true);
    });
  });

  describe("Invalid Transitions", () => {
    it("rejects pending → delivered (skip states)", () => {
      expect(isValidTransition("pending", "delivered")).toBe(false);
    });

    it("rejects pending → sent_to_manufacturer (skip states)", () => {
      expect(isValidTransition("pending", "sent_to_manufacturer")).toBe(false);
    });

    it("rejects accepted → delivered (skip states)", () => {
      expect(isValidTransition("accepted", "delivered")).toBe(false);
    });

    it("rejects accepted → pending (backward)", () => {
      expect(isValidTransition("accepted", "pending")).toBe(false);
    });

    it("rejects sent_to_manufacturer → pending (backward)", () => {
      expect(isValidTransition("sent_to_manufacturer", "pending")).toBe(false);
    });

    it("rejects sent_to_manufacturer → accepted (backward)", () => {
      expect(isValidTransition("sent_to_manufacturer", "accepted")).toBe(false);
    });

    it("rejects delivered → any state (terminal)", () => {
      expect(isValidTransition("delivered", "pending")).toBe(false);
      expect(isValidTransition("delivered", "accepted")).toBe(false);
      expect(isValidTransition("delivered", "sent_to_manufacturer")).toBe(false);
      expect(isValidTransition("delivered", "cancelled")).toBe(false);
    });

    it("rejects cancelled → any state (terminal)", () => {
      expect(isValidTransition("cancelled", "pending")).toBe(false);
      expect(isValidTransition("cancelled", "accepted")).toBe(false);
      expect(isValidTransition("cancelled", "sent_to_manufacturer")).toBe(false);
      expect(isValidTransition("cancelled", "delivered")).toBe(false);
    });

    it("rejects same-state transitions", () => {
      expect(isValidTransition("pending", "pending")).toBe(false);
      expect(isValidTransition("accepted", "accepted")).toBe(false);
      expect(isValidTransition("sent_to_manufacturer", "sent_to_manufacturer")).toBe(false);
    });
  });

  describe("Terminal States", () => {
    it("delivered is a terminal state", () => {
      expect(isTerminalState("delivered")).toBe(true);
    });

    it("cancelled is a terminal state", () => {
      expect(isTerminalState("cancelled")).toBe(true);
    });

    it("pending is not a terminal state", () => {
      expect(isTerminalState("pending")).toBe(false);
    });

    it("accepted is not a terminal state", () => {
      expect(isTerminalState("accepted")).toBe(false);
    });

    it("sent_to_manufacturer is not a terminal state", () => {
      expect(isTerminalState("sent_to_manufacturer")).toBe(false);
    });
  });

  describe("Next States", () => {
    it("pending can go to accepted or cancelled", () => {
      const nextStates = getNextStates("pending");
      expect(nextStates).toContain("accepted");
      expect(nextStates).toContain("cancelled");
      expect(nextStates).toHaveLength(2);
    });

    it("accepted can go to sent_to_manufacturer or cancelled", () => {
      const nextStates = getNextStates("accepted");
      expect(nextStates).toContain("sent_to_manufacturer");
      expect(nextStates).toContain("cancelled");
      expect(nextStates).toHaveLength(2);
    });

    it("sent_to_manufacturer can go to delivered or cancelled", () => {
      const nextStates = getNextStates("sent_to_manufacturer");
      expect(nextStates).toContain("delivered");
      expect(nextStates).toContain("cancelled");
      expect(nextStates).toHaveLength(2);
    });

    it("delivered has no next states", () => {
      expect(getNextStates("delivered")).toHaveLength(0);
    });

    it("cancelled has no next states", () => {
      expect(getNextStates("cancelled")).toHaveLength(0);
    });
  });

  describe("Happy Path Flow", () => {
    it("supports complete order lifecycle: pending → accepted → sent_to_manufacturer → delivered", () => {
      let currentState = "pending";

      // Step 1: Accept the order
      expect(isValidTransition(currentState, "accepted")).toBe(true);
      currentState = "accepted";

      // Step 2: Send to manufacturer
      expect(isValidTransition(currentState, "sent_to_manufacturer")).toBe(true);
      currentState = "sent_to_manufacturer";

      // Step 3: Mark as delivered
      expect(isValidTransition(currentState, "delivered")).toBe(true);
      currentState = "delivered";

      // Verify terminal state
      expect(isTerminalState(currentState)).toBe(true);
    });
  });

  describe("Cancellation Flow", () => {
    it("allows cancellation from pending", () => {
      expect(isValidTransition("pending", "cancelled")).toBe(true);
    });

    it("allows cancellation from accepted", () => {
      expect(isValidTransition("accepted", "cancelled")).toBe(true);
    });

    it("allows cancellation from sent_to_manufacturer", () => {
      expect(isValidTransition("sent_to_manufacturer", "cancelled")).toBe(true);
    });

    it("does not allow cancellation from delivered", () => {
      expect(isValidTransition("delivered", "cancelled")).toBe(false);
    });
  });

  describe("Edge Cases", () => {
    it("handles unknown source state", () => {
      expect(isValidTransition("unknown", "accepted")).toBe(false);
    });

    it("handles unknown target state", () => {
      expect(isValidTransition("pending", "unknown")).toBe(false);
    });

    it("returns empty array for unknown state next states", () => {
      expect(getNextStates("unknown")).toEqual([]);
    });
  });
});

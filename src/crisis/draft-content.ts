import content from "../../crisis-layer/draft/content.json" with { type: "json" };

// The classic script also runs directly from disk in the simulator. Give it a
// separate home here so its data and replay functions cannot replace a legacy save's.
(globalThis as { sevenStepCouncil?: unknown }).sevenStepCouncil = {
  CONTENT: content,
};
export default content;

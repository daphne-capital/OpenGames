/**
 * Deterministic Branching Dialogue & Narrative State-Graph Runner (`createDialogueRunner`).
 * Pure TypeScript, JSON-serializable state for `SaveStore`, zero DOM dependencies.
 * Designed for `narrative-rpg`, `visual-novel-narrative`, `mystery-detective`, and tutorial beats.
 */

export type DialogueFlagValue = boolean | number | string;

export interface DialogueChoice {
  readonly id?: string;
  readonly label: string;
  readonly next: string | null;
  /** Declarative flag predicates that must match for this choice to appear. */
  readonly requireFlags?: Readonly<Record<string, DialogueFlagValue>>;
  /** Declarative flags that must NOT be truthy for this choice to appear. */
  readonly forbidFlags?: readonly string[];
  /** Flags applied when the player selects this choice. */
  readonly setFlags?: Readonly<Record<string, DialogueFlagValue>>;
  /** Optional custom predicate for dynamic runtime conditions. */
  readonly when?: (flags: Readonly<Record<string, DialogueFlagValue>>) => boolean;
}

export interface DialogueNode {
  readonly id: string;
  readonly speaker?: string;
  readonly portrait?: string;
  readonly mood?: string;
  readonly text: string;
  /** Next node ID for linear narration when `choices` is omitted or empty (`null` ends dialogue). */
  readonly next?: string | null;
  readonly choices?: readonly DialogueChoice[];
  /** Flags automatically set upon entering this node. */
  readonly onEnterFlags?: Readonly<Record<string, DialogueFlagValue>>;
}

export interface DialogueGraph {
  readonly start: string;
  readonly nodes: Readonly<Record<string, DialogueNode>>;
}

export interface DialogueSnapshot {
  readonly currentId: string | null;
  readonly flags: Readonly<Record<string, DialogueFlagValue>>;
  readonly visited: readonly string[];
}

export interface DialogueRunner {
  current(): DialogueNode | null;
  availableChoices(): readonly DialogueChoice[];
  choose(choiceIndex: number): DialogueNode | null;
  advance(): DialogueNode | null;
  jump(nodeId: string | null): DialogueNode | null;
  getFlag(key: string): DialogueFlagValue | undefined;
  setFlag(key: string, value: DialogueFlagValue): void;
  flags(): Readonly<Record<string, DialogueFlagValue>>;
  snapshot(): DialogueSnapshot;
  restore(snap: DialogueSnapshot): void;
  readonly isEnded: boolean;
}

function matchesChoice(choice: DialogueChoice, flags: Record<string, DialogueFlagValue>): boolean {
  if (choice.requireFlags) {
    for (const [k, expected] of Object.entries(choice.requireFlags)) {
      if (flags[k] !== expected) return false;
    }
  }
  if (choice.forbidFlags) {
    for (const k of choice.forbidFlags) {
      if (flags[k]) return false;
    }
  }
  if (choice.when && !choice.when(flags)) return false;
  return true;
}

export function createDialogueRunner(
  graph: DialogueGraph,
  initialFlags?: Readonly<Record<string, DialogueFlagValue>>,
): DialogueRunner {
  let flagMap: Record<string, DialogueFlagValue> = { ...(initialFlags ?? {}) };
  let visited = new Set<string>();
  let currentId: string | null = null;

  const enterNode = (nodeId: string | null): DialogueNode | null => {
    if (!nodeId || !(nodeId in graph.nodes)) {
      currentId = null;
      return null;
    }
    currentId = nodeId;
    visited.add(nodeId);
    const node = graph.nodes[nodeId]!;
    if (node.onEnterFlags) {
      for (const [k, v] of Object.entries(node.onEnterFlags)) {
        flagMap[k] = v;
      }
    }
    return node;
  };

  enterNode(graph.start);

  const current = (): DialogueNode | null => (currentId ? (graph.nodes[currentId] ?? null) : null);

  const availableChoices = (): readonly DialogueChoice[] => {
    const node = current();
    if (!node?.choices || node.choices.length === 0) return [];
    return node.choices.filter((c) => matchesChoice(c, flagMap));
  };

  return {
    current,
    availableChoices,
    choose(choiceIndex: number): DialogueNode | null {
      const choices = availableChoices();
      const picked = choices[choiceIndex];
      if (!picked) return current();
      if (picked.setFlags) {
        for (const [k, v] of Object.entries(picked.setFlags)) {
          flagMap[k] = v;
        }
      }
      return enterNode(picked.next);
    },
    advance(): DialogueNode | null {
      const node = current();
      if (!node) return null;
      if (node.choices && node.choices.length > 0) return node;
      return enterNode(node.next ?? null);
    },
    jump(nodeId: string | null): DialogueNode | null {
      return enterNode(nodeId);
    },
    getFlag(key: string): DialogueFlagValue | undefined {
      return flagMap[key];
    },
    setFlag(key: string, value: DialogueFlagValue): void {
      flagMap[key] = value;
    },
    flags(): Readonly<Record<string, DialogueFlagValue>> {
      return { ...flagMap };
    },
    snapshot(): DialogueSnapshot {
      return {
        currentId,
        flags: { ...flagMap },
        visited: Array.from(visited),
      };
    },
    restore(snap: DialogueSnapshot): void {
      flagMap = { ...snap.flags };
      visited = new Set(snap.visited);
      currentId = snap.currentId && snap.currentId in graph.nodes ? snap.currentId : null;
    },
    get isEnded(): boolean {
      return currentId === null;
    },
  };
}

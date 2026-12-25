export type Selection = ReturnType<typeof createSelection>;

/** The player picked out, if any. `onChange` is called whenever that changes. */
export function createSelection(onChange: () => void) {
  let name: string | null = null;

  return {
    get name() {
      return name;
    },

    /** Picks the player, or unpicks them if they were already picked. */
    toggle(next: string) {
      name = next === name ? null : next;
      onChange();
    },

    clear() {
      name = null;
      onChange();
    },
  };
}

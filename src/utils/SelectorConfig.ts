/**
 * Configuration for selector generation strategies
 */

export interface SelectorPreference {
  enabled: boolean;
  priority: number;
  strategyName: string;
  description: string;
}

export const DEFAULT_SELECTOR_PREFERENCES: SelectorPreference[] = [
  {
    strategyName: "data-testid",
    priority: 1,
    enabled: true,
    description: "Test IDs (data-testid, data-test, data-qa)",
  },
  {
    strategyName: "id",
    priority: 2,
    enabled: true,
    description: "Unique ID attribute",
  },
  {
    strategyName: "aria-label",
    priority: 3,
    enabled: true,
    description: "ARIA labels (aria-label, aria-labelledby)",
  },
  {
    strategyName: "role",
    priority: 4,
    enabled: true,
    description: "ARIA role with accessible name",
  },
  {
    strategyName: "title",
    priority: 5,
    enabled: true,
    description: "Title attribute",
  },
  {
    strategyName: "placeholder",
    priority: 6,
    enabled: true,
    description: "Placeholder text (for inputs)",
  },
  {
    strategyName: "name",
    priority: 7,
    enabled: true,
    description: "Name attribute",
  },
  {
    strategyName: "text",
    priority: 8,
    enabled: true,
    description: "Text content (for buttons, links)",
  },
  {
    strategyName: "class",
    priority: 9,
    enabled: true,
    description: "CSS class combinations",
  },
];

export class SelectorConfig {
  private static readonly STORAGE_KEY = "selectorPreferences";

  /**
   * Load selector preferences from chrome storage
   */
  static async loadPreferences(): Promise<SelectorPreference[]> {
    try {
      const result = await chrome.storage.sync.get(this.STORAGE_KEY);
      if (result[this.STORAGE_KEY]) {
        return result[this.STORAGE_KEY] as SelectorPreference[];
      }
    } catch (error) {
      console.warn("Failed to load selector preferences:", error);
    }
    return DEFAULT_SELECTOR_PREFERENCES;
  }

  /**
   * Save selector preferences to chrome storage
   */
  static async savePreferences(
    preferences: SelectorPreference[]
  ): Promise<void> {
    try {
      await chrome.storage.sync.set({
        [this.STORAGE_KEY]: preferences,
      });
      console.log("✅ Selector preferences saved:", preferences);
    } catch (error) {
      console.error("Failed to save selector preferences:", error);
      throw error;
    }
  }

  /**
   * Reset preferences to defaults
   */
  static async resetToDefaults(): Promise<void> {
    await this.savePreferences(DEFAULT_SELECTOR_PREFERENCES);
  }

  /**
   * Get ordered strategies based on preferences
   * Returns only enabled strategies, sorted by priority
   */
  static getOrderedStrategies(
    preferences: SelectorPreference[]
  ): SelectorPreference[] {
    return preferences
      .filter((pref) => pref.enabled)
      .sort((a, b) => a.priority - b.priority);
  }
}

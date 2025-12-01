/**
 * Strategy interface for selector generation
 */
export interface SelectorStrategy {
  name: string;
  priority: number;
  generate: (element: Element, doc?: Document) => string | null;
}

/**
 * Generate a robust CSS selector for a given element
 * Prioritizes: data-testid > id > aria-label > role > title > placeholder > name > text > class > nth-child
 */
export const generateSelector = (element: Element, doc?: Document): string => {
  const targetDoc = doc || document;
  const strategies = getOrderedStrategies();

  // Try each strategy in priority order
  for (const strategy of strategies) {
    const selector = strategy.generate(element, targetDoc);
    if (selector && isUniqueSelector(selector, targetDoc)) {
      return selector;
    }
  }

  // Fallback to path-based selector
  return generatePathSelector(element);
};

/**
 * Get ordered selector strategies (Playwright-compatible)
 */
function getOrderedStrategies(): SelectorStrategy[] {
  return [
    // Priority 1: data-testid (most stable for automation)
    {
      name: "data-testid",
      priority: 1,
      generate: (element) => {
        const testId =
          element.getAttribute("data-testid") ||
          element.getAttribute("data-test") ||
          element.getAttribute("data-qa");
        if (testId) {
          const attr = element.getAttribute("data-testid")
            ? "data-testid"
            : element.getAttribute("data-test")
            ? "data-test"
            : "data-qa";
          return `[${attr}="${CSS.escape(testId)}"]`;
        }
        return null;
      },
    },

    // Priority 2: ID (unique identifier)
    {
      name: "id",
      priority: 2,
      generate: (element) => {
        if (element.id && !element.id.match(/^[0-9]/)) {
          // Avoid auto-generated numeric IDs
          return `#${CSS.escape(element.id)}`;
        }
        return null;
      },
    },

    // Priority 3: aria-label (accessibility)
    {
      name: "aria-label",
      priority: 3,
      generate: (element) => {
        const ariaLabel = element.getAttribute("aria-label");
        if (ariaLabel) {
          const tag = element.tagName.toLowerCase();
          return `${tag}[aria-label="${CSS.escape(ariaLabel)}"]`;
        }

        // Check aria-labelledby
        const labelledBy = element.getAttribute("aria-labelledby");
        if (labelledBy) {
          const tag = element.tagName.toLowerCase();
          return `${tag}[aria-labelledby="${CSS.escape(labelledBy)}"]`;
        }

        return null;
      },
    },

    // Priority 4: role + accessible name
    {
      name: "role",
      priority: 4,
      generate: (element) => {
        const role = element.getAttribute("role");
        if (role) {
          const ariaLabel = element.getAttribute("aria-label");
          if (ariaLabel) {
            return `[role="${CSS.escape(role)}"][aria-label="${CSS.escape(
              ariaLabel
            )}"]`;
          }

          // Try with name attribute for inputs
          const name = element.getAttribute("name");
          if (name) {
            return `[role="${CSS.escape(role)}"][name="${CSS.escape(name)}"]`;
          }

          // Role alone if unique
          return `[role="${CSS.escape(role)}"]`;
        }
        return null;
      },
    },

    // Priority 5: title attribute
    {
      name: "title",
      priority: 5,
      generate: (element) => {
        const title = element.getAttribute("title");
        if (title) {
          const tag = element.tagName.toLowerCase();
          return `${tag}[title="${CSS.escape(title)}"]`;
        }
        return null;
      },
    },

    // Priority 6: placeholder (for inputs)
    {
      name: "placeholder",
      priority: 6,
      generate: (element) => {
        const placeholder = element.getAttribute("placeholder");
        if (placeholder && element.tagName.toLowerCase() === "input") {
          const type = element.getAttribute("type") || "text";
          return `input[type="${type}"][placeholder="${CSS.escape(
            placeholder
          )}"]`;
        }
        return null;
      },
    },

    // Priority 7: name attribute
    {
      name: "name",
      priority: 7,
      generate: (element) => {
        const name = element.getAttribute("name");
        if (name) {
          const tag = element.tagName.toLowerCase();
          const selector = `${tag}[name="${CSS.escape(name)}"]`;
          return selector;
        }
        return null;
      },
    },

    // Priority 8: text content (for buttons, links, labels)
    {
      name: "text",
      priority: 8,
      generate: (element) => {
        const tag = element.tagName.toLowerCase();
        if (["button", "a", "label", "span"].includes(tag)) {
          const text = element.textContent?.trim();
          if (text && text.length > 0 && text.length < 50) {
            // Playwright-style text selector
            return `${tag}:has-text("${CSS.escape(text)}")`;
          }
        }
        return null;
      },
    },

    // Priority 9: unique class combination
    {
      name: "class",
      priority: 9,
      generate: (element) => {
        if (element.className && typeof element.className === "string") {
          const classes = element.className
            .trim()
            .split(/\s+/)
            .filter((c) => c && !c.match(/^(focus|hover|active|disabled)/)); // Avoid state classes
          if (classes.length > 0) {
            const classSelector = `.${classes
              .map((c) => CSS.escape(c))
              .join(".")}`;
            const tag = element.tagName.toLowerCase();
            return `${tag}${classSelector}`;
          }
        }
        return null;
      },
    },
  ];
}

/**
 * Check if a selector uniquely identifies an element
 */
function isUniqueSelector(selector: string, doc: Document): boolean {
  try {
    // Handle Playwright-style :has-text() selectors
    if (selector.includes(":has-text(")) {
      // Convert to CSS contains selector for validation
      const match = selector.match(/^(\w+):has-text\("(.+)"\)$/);
      if (match) {
        const [, tag, text] = match;
        const elements = Array.from(doc.querySelectorAll(tag));
        const matchingElements = elements.filter((el) =>
          el.textContent?.trim().includes(text)
        );
        return matchingElements.length === 1;
      }
    }

    const elements = doc.querySelectorAll(selector);
    return elements.length === 1;
  } catch {
    return false;
  }
}

/**
 * Generate path-based selector as fallback
 */
function generatePathSelector(element: Element): string {
  const path: string[] = [];
  let current: Element | null = element;

  while (current && current !== document.body) {
    let selector = current.tagName.toLowerCase();

    if (current.id && !current.id.match(/^[0-9]/)) {
      selector = `#${CSS.escape(current.id)}`;
      path.unshift(selector);
      break;
    }

    // Calculate nth-of-type position
    if (current.parentElement) {
      const siblings = Array.from(current.parentElement.children);
      const sameTagSiblings = siblings.filter(
        (sibling) => sibling.tagName === current!.tagName
      );

      if (sameTagSiblings.length > 1) {
        const index = sameTagSiblings.indexOf(current) + 1;
        selector += `:nth-of-type(${index})`;
      }
    }

    path.unshift(selector);
    current = current.parentElement;
  }

  return path.join(" > ");
}

/**
 * Generate XPath for an element (alternative to CSS selector)
 */
export const generateXPath = (element: Element): string => {
  if (element.id) {
    return `//*[@id="${element.id}"]`;
  }

  const parts: string[] = [];
  let current: Element | null = element;

  while (current && current.nodeType === Node.ELEMENT_NODE) {
    let index = 0;
    let sibling: Element | null = current;

    while (sibling) {
      if (
        sibling.nodeType === Node.ELEMENT_NODE &&
        sibling.tagName === current.tagName
      ) {
        index++;
      }
      sibling = sibling.previousElementSibling;
    }

    const tagName = current.tagName.toLowerCase();
    const pathIndex = index > 1 ? `[${index}]` : "";
    parts.unshift(`${tagName}${pathIndex}`);

    current = current.parentElement;
  }

  return `/${parts.join("/")}`;
};

/**
 * Get element attributes as a record
 */
export const getElementAttributes = (
  element: Element
): Record<string, string> => {
  const attributes: Record<string, string> = {};

  for (let i = 0; i < element.attributes.length; i++) {
    const attr = element.attributes[i];
    // Store important attributes for Playwright compatibility
    if (
      [
        "id",
        "name",
        "class",
        "type",
        "placeholder",
        "aria-label",
        "aria-labelledby",
        "aria-describedby",
        "role",
        "title",
        "data-testid",
        "data-test",
        "data-qa",
        "data-cy", // Cypress compatibility
        "value",
        "href",
        "src",
        "alt",
      ].includes(attr.name) ||
      attr.name.startsWith("data-") // Capture all data attributes
    ) {
      attributes[attr.name] = attr.value;
    }
  }

  return attributes;
};

/**
 * Get visible text content (truncated)
 */
export const getElementText = (element: Element): string => {
  const text = element.textContent?.trim() || "";
  return text.length > 50 ? text.substring(0, 50) + "..." : text;
};

/**
 * Verify if a selector still works
 */
export const verifySelectorWorks = (selector: string): boolean => {
  try {
    const elements = document.querySelectorAll(selector);
    return elements.length > 0;
  } catch {
    return false;
  }
};

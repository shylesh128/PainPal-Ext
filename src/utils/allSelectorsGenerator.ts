/**
 * Generate ALL possible selectors for an element
 * Used by the advanced step editor to show all selector options
 */

import { SelectorStrategy } from './selectorGenerator';

export interface SelectorOption {
  strategy: string; // 'data-testid', 'aria-label', etc.
  selector: string; // '[data-testid="submit"]'
  priority: number;
  isUnique: boolean; // Does it match exactly one element?
  matchCount: number; // How many elements match?
  description: string; // Human-readable description
}

/**
 * Check if a selector is unique in the document
 */
function isUniqueSelector(selector: string, doc: Document): { isUnique: boolean; matchCount: number } {
  try {
    // Handle Playwright-style :has-text() selectors
    if (selector.includes(':has-text(')) {
      const match = selector.match(/^(\w+):has-text\("(.+)"\)$/);
      if (match) {
        const [, tag, text] = match;
        const elements = Array.from(doc.querySelectorAll(tag));
        const matchingElements = elements.filter((el) =>
          el.textContent?.trim().includes(text)
        );
        return {
          isUnique: matchingElements.length === 1,
          matchCount: matchingElements.length,
        };
      }
    }

    const elements = doc.querySelectorAll(selector);
    return {
      isUnique: elements.length === 1,
      matchCount: elements.length,
    };
  } catch {
    return { isUnique: false, matchCount: 0 };
  }
}

/**
 * Generate all possible selectors for an element
 */
export function generateAllSelectors(
  element: Element,
  doc?: Document
): SelectorOption[] {
  const targetDoc = doc || document;
  const options: SelectorOption[] = [];

  // Define all selector strategies
  const strategies: Array<{
    name: string;
    priority: number;
    description: string;
    generate: (element: Element) => string | null;
  }> = [
    {
      name: 'data-testid',
      priority: 1,
      description: 'Test ID (data-testid, data-test, data-qa)',
      generate: (element) => {
        const testId =
          element.getAttribute('data-testid') ||
          element.getAttribute('data-test') ||
          element.getAttribute('data-qa');
        if (testId) {
          const attr = element.getAttribute('data-testid')
            ? 'data-testid'
            : element.getAttribute('data-test')
            ? 'data-test'
            : 'data-qa';
          return `[${attr}="${CSS.escape(testId)}"]`;
        }
        return null;
      },
    },
    {
      name: 'id',
      priority: 2,
      description: 'ID Attribute',
      generate: (element) => {
        if (element.id && !element.id.match(/^[0-9]/)) {
          return `#${CSS.escape(element.id)}`;
        }
        return null;
      },
    },
    {
      name: 'aria-label',
      priority: 3,
      description: 'ARIA Label',
      generate: (element) => {
        const ariaLabel = element.getAttribute('aria-label');
        if (ariaLabel) {
          const tag = element.tagName.toLowerCase();
          return `${tag}[aria-label="${CSS.escape(ariaLabel)}"]`;
        }

        const labelledBy = element.getAttribute('aria-labelledby');
        if (labelledBy) {
          const tag = element.tagName.toLowerCase();
          return `${tag}[aria-labelledby="${CSS.escape(labelledBy)}"]`;
        }

        return null;
      },
    },
    {
      name: 'role',
      priority: 4,
      description: 'ARIA Role',
      generate: (element) => {
        const role = element.getAttribute('role');
        if (role) {
          const ariaLabel = element.getAttribute('aria-label');
          if (ariaLabel) {
            return `[role="${CSS.escape(role)}"][aria-label="${CSS.escape(
              ariaLabel
            )}"]`;
          }

          const name = element.getAttribute('name');
          if (name) {
            return `[role="${CSS.escape(role)}"][name="${CSS.escape(name)}"]`;
          }

          return `[role="${CSS.escape(role)}"]`;
        }
        return null;
      },
    },
    {
      name: 'title',
      priority: 5,
      description: 'Title Attribute',
      generate: (element) => {
        const title = element.getAttribute('title');
        if (title) {
          const tag = element.tagName.toLowerCase();
          return `${tag}[title="${CSS.escape(title)}"]`;
        }
        return null;
      },
    },
    {
      name: 'placeholder',
      priority: 6,
      description: 'Placeholder (for inputs)',
      generate: (element) => {
        const placeholder = element.getAttribute('placeholder');
        if (placeholder && element.tagName.toLowerCase() === 'input') {
          const type = element.getAttribute('type') || 'text';
          return `input[type="${type}"][placeholder="${CSS.escape(
            placeholder
          )}"]`;
        }
        return null;
      },
    },
    {
      name: 'name',
      priority: 7,
      description: 'Name Attribute',
      generate: (element) => {
        const name = element.getAttribute('name');
        if (name) {
          const tag = element.tagName.toLowerCase();
          return `${tag}[name="${CSS.escape(name)}"]`;
        }
        return null;
      },
    },
    {
      name: 'text',
      priority: 8,
      description: 'Text Content',
      generate: (element) => {
        const tag = element.tagName.toLowerCase();
        if (['button', 'a', 'label', 'span'].includes(tag)) {
          const text = element.textContent?.trim();
          if (text && text.length > 0 && text.length < 50) {
            return `${tag}:has-text("${CSS.escape(text)}")`;
          }
        }
        return null;
      },
    },
    {
      name: 'class',
      priority: 9,
      description: 'CSS Classes',
      generate: (element) => {
        if (element.className && typeof element.className === 'string') {
          const classes = element.className
            .trim()
            .split(/\s+/)
            .filter((c) => c && !c.match(/^(focus|hover|active|disabled)/));
          if (classes.length > 0) {
            const classSelector = `.${classes
              .map((c) => CSS.escape(c))
              .join('.')}`;
            const tag = element.tagName.toLowerCase();
            return `${tag}${classSelector}`;
          }
        }
        return null;
      },
    },
  ];

  // Try each strategy and collect results
  for (const strategy of strategies) {
    const selector = strategy.generate(element);
    if (selector) {
      const { isUnique, matchCount } = isUniqueSelector(selector, targetDoc);
      options.push({
        strategy: strategy.name,
        selector,
        priority: strategy.priority,
        isUnique,
        matchCount,
        description: strategy.description,
      });
    }
  }

  // Always add XPath as fallback
  const xpath = generateXPath(element);
  options.push({
    strategy: 'xpath',
    selector: xpath,
    priority: 10,
    isUnique: true, // XPath is always unique if generated correctly
    matchCount: 1,
    description: 'XPath (Fallback)',
  });

  return options;
}

/**
 * Generate XPath for an element
 */
function generateXPath(element: Element): string {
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
    const pathIndex = index > 1 ? `[${index}]` : '';
    parts.unshift(`${tagName}${pathIndex}`);

    current = current.parentElement;
  }

  return `/${parts.join('/')}`;
}

/**
 * Get the best selector from all options (highest priority unique selector)
 */
export function getBestSelector(options: SelectorOption[]): SelectorOption | null {
  // Find unique selectors only
  const uniqueOptions = options.filter((opt) => opt.isUnique);
  
  if (uniqueOptions.length === 0) {
    // No unique selector, return lowest priority (most specific)
    return options.sort((a, b) => b.priority - a.priority)[0] || null;
  }

  // Return highest priority unique selector
  return uniqueOptions.sort((a, b) => a.priority - b.priority)[0];
}

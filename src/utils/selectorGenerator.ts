/**
 * Generate a robust CSS selector for a given element
 * Prioritizes: id > name > unique class > tag + nth-child
 */
export const generateSelector = (element: Element): string => {
  // Check for ID (most specific)
  if (element.id) {
    return `#${CSS.escape(element.id)}`;
  }

  // Check for unique name attribute (common in forms)
  const nameAttr = element.getAttribute("name");
  if (nameAttr) {
    const selector = `${element.tagName.toLowerCase()}[name="${CSS.escape(
      nameAttr
    )}"]`;
    if (document.querySelectorAll(selector).length === 1) {
      return selector;
    }
  }

  // Check for unique data attributes
  const dataTestId =
    element.getAttribute("data-testid") || element.getAttribute("data-test");
  if (dataTestId) {
    const selector = `[data-testid="${CSS.escape(dataTestId)}"]`;
    if (document.querySelectorAll(selector).length === 1) {
      return selector;
    }
  }

  // Try to find unique class combination
  if (element.className && typeof element.className === "string") {
    const classes = element.className
      .trim()
      .split(/\s+/)
      .filter((c) => c);
    if (classes.length > 0) {
      const classSelector = `.${classes.map((c) => CSS.escape(c)).join(".")}`;
      const tagWithClass = `${element.tagName.toLowerCase()}${classSelector}`;
      if (document.querySelectorAll(tagWithClass).length === 1) {
        return tagWithClass;
      }
    }
  }

  // Build path from parent to child using nth-child
  const path: string[] = [];
  let current: Element | null = element;

  while (current && current !== document.body) {
    let selector = current.tagName.toLowerCase();

    if (current.id) {
      selector = `#${CSS.escape(current.id)}`;
      path.unshift(selector);
      break;
    }

    // Calculate nth-child position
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
};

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
    // Store important attributes
    if (
      [
        "id",
        "name",
        "class",
        "type",
        "placeholder",
        "aria-label",
        "data-testid",
        "data-test",
        "role",
      ].includes(attr.name)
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

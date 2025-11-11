/**
 * Shadow DOM Helper Utilities
 * Handles element capture and playback within Shadow DOMs
 */

export interface ShadowPath {
  /** CSS selector for each shadow host in the path */
  shadowHosts: string[];
  /** Final selector for the target element within the deepest shadow root */
  finalSelector: string;
}

/**
 * Get the actual target element from an event, even if inside shadow DOM
 * Uses composedPath() which provides the full event path through shadow boundaries
 */
export const getEventTarget = (event: Event): Element => {
  const path = event.composedPath();
  return path[0] as Element;
};

/**
 * Check if an element is inside a shadow root
 */
export const isInShadowRoot = (element: Element): boolean => {
  return element.getRootNode() !== document;
};

/**
 * Get the shadow host chain for an element inside shadow DOM
 * Returns array of shadow hosts from outermost to innermost
 */
export const getShadowHostChain = (element: Element): Element[] => {
  const hosts: Element[] = [];
  let current = element.getRootNode();

  while (current instanceof ShadowRoot) {
    hosts.unshift(current.host);
    current = current.host.getRootNode();
  }

  return hosts;
};

/**
 * Generate a selector path that includes shadow DOM traversal
 * Returns both the shadow host path and the final selector
 */
export const generateShadowSelector = (
  element: Element,
  generateSelector: (el: Element) => string
): ShadowPath | null => {
  if (!isInShadowRoot(element)) {
    return null; // Not in shadow DOM, use regular selector
  }

  const hosts = getShadowHostChain(element);
  const shadowHosts = hosts.map((host) => generateSelector(host));
  const finalSelector = generateSelector(element);

  return {
    shadowHosts,
    finalSelector,
  };
};

/**
 * Find an element using a shadow path
 * Traverses through shadow roots to find the target element
 */
export const findElementInShadow = (shadowPath: ShadowPath): Element | null => {
  let currentRoot: Document | ShadowRoot = document;

  // Traverse through each shadow host
  for (const hostSelector of shadowPath.shadowHosts) {
    const host: Element | null = currentRoot.querySelector(hostSelector);
    if (!host || !host.shadowRoot) {
      console.warn(`Shadow host not found: ${hostSelector}`);
      return null;
    }
    currentRoot = host.shadowRoot;
  }

  // Find the final element in the deepest shadow root
  return currentRoot.querySelector(shadowPath.finalSelector);
};

/**
 * Find all shadow roots in the document recursively
 * Useful for debugging and testing
 */
export const findAllShadowRoots = (
  root: Document | ShadowRoot = document
): ShadowRoot[] => {
  const shadowRoots: ShadowRoot[] = [];
  const walker = document.createTreeWalker(
    root,
    NodeFilter.SHOW_ELEMENT,
    null
  );

  let node: Node | null;
  while ((node = walker.nextNode())) {
    if (node instanceof Element && node.shadowRoot) {
      shadowRoots.push(node.shadowRoot);
      // Recursively find shadow roots within shadow roots
      shadowRoots.push(...findAllShadowRoots(node.shadowRoot));
    }
  }

  return shadowRoots;
};

/**
 * Get a human-readable description of shadow path for debugging
 */
export const describeShadowPath = (shadowPath: ShadowPath): string => {
  if (shadowPath.shadowHosts.length === 0) {
    return shadowPath.finalSelector;
  }

  const hostPath = shadowPath.shadowHosts
    .map((host, idx) => `Shadow[${idx + 1}]: ${host}`)
    .join(" → ");
  return `${hostPath} → Target: ${shadowPath.finalSelector}`;
};

/**
 * Attach event listeners to all shadow roots recursively
 * This ensures events are captured even in nested shadow DOMs
 */
export const attachListenersToShadowRoots = (
  root: Document | ShadowRoot,
  eventType: string,
  handler: EventListener,
  options?: AddEventListenerOptions
): void => {
  // Attach to current root
  root.addEventListener(eventType, handler, options);

  // Find all shadow roots and attach listeners
  const walker = document.createTreeWalker(
    root,
    NodeFilter.SHOW_ELEMENT,
    null
  );

  let node: Node | null;
  while ((node = walker.nextNode())) {
    if (node instanceof Element && node.shadowRoot) {
      // Recursively attach to this shadow root
      attachListenersToShadowRoots(
        node.shadowRoot,
        eventType,
        handler,
        options
      );
    }
  }
};

/**
 * Remove event listeners from all shadow roots
 */
export const removeListenersFromShadowRoots = (
  root: Document | ShadowRoot,
  eventType: string,
  handler: EventListener,
  options?: EventListenerOptions
): void => {
  root.removeEventListener(eventType, handler, options);

  const walker = document.createTreeWalker(
    root,
    NodeFilter.SHOW_ELEMENT,
    null
  );

  let node: Node | null;
  while ((node = walker.nextNode())) {
    if (node instanceof Element && node.shadowRoot) {
      removeListenersFromShadowRoots(
        node.shadowRoot,
        eventType,
        handler,
        options
      );
    }
  }
};

/**
 * Query selector that works with shadow DOM
 * Searches through all shadow roots to find matching elements
 */
export const querySelectorDeep = (selector: string): Element | null => {
  // Try regular document first
  const element = document.querySelector(selector);
  if (element) return element;

  // Search in all shadow roots
  const shadowRoots = findAllShadowRoots();
  for (const shadowRoot of shadowRoots) {
    const element = shadowRoot.querySelector(selector);
    if (element) return element;
  }

  return null;
};

/**
 * Query all selector that works with shadow DOM
 */
export const querySelectorAllDeep = (selector: string): Element[] => {
  const elements: Element[] = [];

  // Add from regular document
  elements.push(...Array.from(document.querySelectorAll(selector)));

  // Add from all shadow roots
  const shadowRoots = findAllShadowRoots();
  for (const shadowRoot of shadowRoots) {
    elements.push(...Array.from(shadowRoot.querySelectorAll(selector)));
  }

  return elements;
};


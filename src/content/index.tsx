import React from "react";
import ReactDOM from "react-dom/client";
import "./recordingScript";

// Function to extract text from the DOM and shadow DOM
const extractTextFromNode = (node: Node): string => {
  let text = "";

  // Process text node
  if (node.nodeType === Node.TEXT_NODE && node.textContent) {
    const trimmedText = node.textContent.trim();
    if (trimmedText) {
      text += trimmedText + " ";
    }
  }

  // Process element node
  else if (node.nodeType === Node.ELEMENT_NODE) {
    const element = node as Element;

    // Skip script, style, and hidden elements
    const tagName = element.tagName.toLowerCase();
    const isHidden =
      element.getAttribute("aria-hidden") === "true" ||
      window.getComputedStyle(element).display === "none" ||
      window.getComputedStyle(element).visibility === "hidden";

    if (
      tagName !== "script" &&
      tagName !== "style" &&
      tagName !== "noscript" &&
      !isHidden
    ) {
      // Access shadow DOM if it exists
      if (element.shadowRoot) {
        // Process shadow DOM
        for (const childNode of Array.from(element.shadowRoot.childNodes)) {
          text += extractTextFromNode(childNode);
        }
      }

      // Process child nodes
      for (const childNode of Array.from(element.childNodes)) {
        text += extractTextFromNode(childNode);
      }
    }
  }

  return text;
};

// Extract text from the entire document
const extractAllText = (): string => {
  return extractTextFromNode(document.documentElement).trim();
};

// Function to extract Google search results
const extractGoogleResults = (): Array<{
  title: string;
  link: string;
  snippet: string;
}> => {
  const results: Array<{ title: string; link: string; snippet: string }> = [];
  // Check if we're on a Google search page
  if (
    !window.location.hostname.includes("google.com") ||
    !window.location.pathname.includes("/search")
  ) {
    return results;
  }

  try {
    // Different versions of Google search results have different structures
    // This tries to handle most common layouts

    // Try to find all search result containers
    // Modern Google layout
    const resultElements = document.querySelectorAll(
      "div[data-sokoban-container]"
    );

    if (resultElements.length > 0) {
      for (const element of Array.from(resultElements)) {
        try {
          // Find title and link
          const titleElement = element.querySelector("h3");
          if (!titleElement) continue;

          const title = titleElement.textContent || "";

          // Find the link - usually it's the first <a> with href in the parent of h3
          const linkElement =
            titleElement.closest("a") || element.querySelector("a[href]");
          const link = linkElement
            ? linkElement.getAttribute("href") || ""
            : "";

          // Clean the link (remove Google redirects)
          const cleanLink = link.startsWith("/url?q=")
            ? decodeURIComponent(link.substring(7).split("&")[0])
            : link;

          // Find snippet
          // The snippet is usually in the element following the title or within the same parent
          let snippetElement = null;

          // First, try to find it within the closest common container
          const container = titleElement.closest("div[data-sokoban-container]");
          if (container) {
            // Find all text containers after the title
            const allElements = Array.from(
              container.querySelectorAll("div, span, p")
            );
            const titleIndex = allElements.indexOf(titleElement);

            if (titleIndex !== -1 && allElements.length > titleIndex + 1) {
              // Look for the first element after the title that has substantial text
              for (let i = titleIndex + 1; i < allElements.length; i++) {
                const el = allElements[i];
                if (el.textContent && el.textContent.trim().length > 20) {
                  snippetElement = el;
                  break;
                }
              }
            }
          }

          if (!snippetElement) {
            // Fallback: try to find any div with substantial text in the result element
            const potentialSnippets = Array.from(
              element.querySelectorAll("div, span")
            ).filter((el) => {
              const text = el.textContent || "";
              return text.length > 40 && text !== title;
            });

            if (potentialSnippets.length > 0) {
              snippetElement = potentialSnippets[0];
            }
          }

          const snippet = snippetElement
            ? snippetElement.textContent || ""
            : "";

          // Only add results with all three components
          if (title && cleanLink && snippet) {
            results.push({
              title: title.trim(),
              link: cleanLink,
              snippet: snippet.trim(),
            });
          }
        } catch (err) {
          console.error("Error parsing search result:", err);
          continue;
        }
      }
    } else {
      // Fallback for older Google layouts or if the above selector doesn't work
      const resultDivs = document.querySelectorAll(
        "#search .g, #rso .g, #search [data-hveid]"
      );

      for (const div of Array.from(resultDivs)) {
        try {
          const titleEl =
            div.querySelector("h3") || div.querySelector(".LC20lb");
          const linkEl = div.querySelector("a");
          const snippetEl = div.querySelector(".VwiC3b, .st");

          if (titleEl && linkEl && snippetEl) {
            const title = titleEl.textContent || "";
            const link = linkEl.getAttribute("href") || "";
            const snippet = snippetEl.textContent || "";

            // Only add results with all three components
            if (title && link && snippet) {
              results.push({
                title: title.trim(),
                link: link,
                snippet: snippet.trim(),
              });
            }
          }
        } catch (err) {
          console.error("Error parsing search result with fallback:", err);
          continue;
        }
      }
    }
  } catch (error) {
    console.error("Error extracting Google results:", error);
  }

  // Return unique results
  const uniqueResults = [];
  const urls = new Set();

  for (const result of results) {
    if (!urls.has(result.link)) {
      urls.add(result.link);
      uniqueResults.push(result);
    }
  }

  return uniqueResults.slice(0, 10); // Limit to 10 results
};

// Handle response to ping message (used to check if content script is loaded)
const handlePing = (sendResponse: Function) => {
  sendResponse({ status: "alive" });
};

// Listen for messages from the popup or background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "extractText") {
    try {
      const extractedText = extractAllText();
      sendResponse({ text: extractedText });
    } catch (error) {
      console.error("Error extracting text:", error);
      sendResponse({
        text:
          "Error: " + (error instanceof Error ? error.message : String(error)),
      });
    }
  } else if (request.action === "extractGoogleResults") {
    try {
      const results = extractGoogleResults();
      sendResponse({ results });
    } catch (error) {
      console.error("Error extracting Google results:", error);
      sendResponse({ results: [] });
    }
  } else if (request.action === "extractPdfText") {
    try {
      // This would normally use PDF.js to extract text from PDF
      // For demo purposes, we're just sending back a confirmation
      sendResponse({
        success: true,
        message: "PDF extraction would happen here in a full implementation.",
      });
    } catch (error) {
      console.error("Error with PDF extraction:", error);
      sendResponse({
        success: false,
        message:
          "Error processing PDF: " +
          (error instanceof Error ? error.message : String(error)),
      });
    }
  } else if (request.action === "ping") {
    handlePing(sendResponse);
  }
  return true; // Keep the message channel open for async response
});

// Log when the content script loads
console.log("PainPal content script loaded.");

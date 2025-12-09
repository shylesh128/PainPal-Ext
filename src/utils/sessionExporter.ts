/**
 * Export and Import utilities for test sessions
 */

import { StoredTestSession } from '../types';

/**
 * Export a single session to JSON file
 */
export function exportSessionToJSON(session: StoredTestSession): void {
  const json = JSON.stringify(session, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `${sanitizeFilename(session.name)}_${Date.now()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Export multiple sessions to JSON file
 */
export function exportAllSessions(sessions: StoredTestSession[]): void {
  const json = JSON.stringify(sessions, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `all_sessions_${Date.now()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Export selected steps to JSON file
 */
export function exportSelectedSteps(session: StoredTestSession, stepIds: string[]): void {
  const selectedSteps = session.steps.filter(step => stepIds.includes(step.id));
  const exportData = {
    ...session,
    steps: selectedSteps,
    name: `${session.name} (${selectedSteps.length} steps)`,
  };
  
  const json = JSON.stringify(exportData, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `${sanitizeFilename(session.name)}_selected_${Date.now()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Import session from JSON file
 */
export async function importSessionFromJSON(file: File): Promise<StoredTestSession> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const session = JSON.parse(content) as StoredTestSession;
        
        // Validate session structure
        if (!session.name || !session.steps || !Array.isArray(session.steps)) {
          throw new Error('Invalid session format');
        }
        
        // Generate new ID to avoid conflicts
        const importedSession: StoredTestSession = {
          ...session,
          id: `session-${Date.now()}-${Math.random().toString(36).substring(7)}`,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          name: `${session.name} (Imported)`,
        };
        
        resolve(importedSession);
      } catch (error) {
        reject(new Error(`Failed to parse JSON: ${error}`));
      }
    };
    
    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };
    
    reader.readAsText(file);
  });
}

/**
 * Import multiple sessions from JSON file
 */
export async function importMultipleSessions(file: File): Promise<StoredTestSession[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const data = JSON.parse(content);
        
        // Check if it's an array of sessions or single session
        const sessions = Array.isArray(data) ? data : [data];
        
        // Validate and generate new IDs
        const importedSessions: StoredTestSession[] = sessions.map((session, index) => {
          if (!session.name || !session.steps || !Array.isArray(session.steps)) {
            throw new Error(`Invalid session format at index ${index}`);
          }
          
          return {
            ...session,
            id: `session-${Date.now()}-${Math.random().toString(36).substring(7)}`,
            createdAt: Date.now(),
            updatedAt: Date.now(),
            name: `${session.name} (Imported)`,
          };
        });
        
        resolve(importedSessions);
      } catch (error) {
        reject(new Error(`Failed to parse JSON: ${error}`));
      }
    };
    
    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };
    
    reader.readAsText(file);
  });
}

/**
 * Export session as Playwright code (future feature)
 */
export function exportToPlaywright(session: StoredTestSession): string {
  let code = `// Playwright test generated from: ${session.name}\n`;
  code += `import { test, expect } from '@playwright/test';\n\n`;
  code += `test('${session.name}', async ({ page }) => {\n`;
  code += `  // Navigate to starting URL\n`;
  code += `  await page.goto('${session.url}');\n\n`;
  
  session.steps.forEach((step, index) => {
    code += `  // Step ${index + 1}: ${step.context || step.eventType}\n`;
    
    switch (step.eventType) {
      case 'click':
        code += `  await page.locator('${step.selector}').click();\n`;
        break;
      case 'input':
        code += `  await page.locator('${step.selector}').fill('${step.value || ''}');\n`;
        break;
      case 'change':
        if (step.value) {
          code += `  await page.locator('${step.selector}').selectOption('${step.value}');\n`;
        }
        break;
      case 'navigation':
        code += `  await page.goto('${step.url}');\n`;
        break;
    }
    
    code += '\n';
  });
  
  code += `});\n`;
  
  return code;
}

/**
 * Download Playwright code as file
 */
export function downloadPlaywrightCode(session: StoredTestSession): void {
  const code = exportToPlaywright(session);
  const blob = new Blob([code], { type: 'text/javascript' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `${sanitizeFilename(session.name)}.spec.ts`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Sanitize filename for download
 */
function sanitizeFilename(name: string): string {
  return name
    .replace(/[^a-z0-9]/gi, '_')
    .replace(/_+/g, '_')
    .toLowerCase();
}

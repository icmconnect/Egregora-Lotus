/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Sanitizes user input before injecting into LLM prompts or processing in backend.
 * - Strips control characters (\x00-\x1F, preserving \n, \r, \t)
 * - Escapes prompt injection tokens (```, <system>, </system>, [INST], [/INST], ###)
 * - Truncates input to maximum allowed length
 */
export function sanitizeUserInput(input: unknown, maxLength: number = 4000): string {
  if (input === null || input === undefined) {
    return '';
  }

  let text = typeof input === 'string' ? input : String(input);

  // 1. Remove non-printable control characters (keep \r, \n, \t)
  text = text.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');

  // 2. Escape prompt boundary injections
  text = text
    .replace(/```/g, "'''")
    .replace(/<system>/gi, '&lt;system&gt;')
    .replace(/<\/system>/gi, '&lt;/system&gt;')
    .replace(/\[INST\]/gi, '&#91;INST&#93;')
    .replace(/\[\/INST\]/gi, '&#91;/INST&#93;')
    .replace(/###/g, '##&#35;');

  // 3. Enforce maximum length
  if (text.length > maxLength) {
    text = text.slice(0, maxLength);
  }

  return text.trim();
}

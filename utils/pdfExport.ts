/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GeneratedNotes, SummaryResult, UserProfile } from '../types';

export interface PdfExportOptions {
  fontFamily?: 'serif' | 'sans' | 'mono';
  fontSize?: 'compact' | 'standard' | 'large';
  columns?: 'single' | 'two';
  themeMode?: 'inkSaver' | 'academic' | 'clean';
  includeMarginNotes?: boolean;
}

/**
 * Triggers the browser's native high-fidelity PDF printer/exporter.
 * Uses the @media print styles from index.css for sharp, vector-quality PDF generation.
 */
export const triggerBrowserPdfExport = (documentTitle?: string): void => {
  const originalTitle = document.title;
  
  if (documentTitle) {
    // Sanitize title for filename
    const cleanTitle = documentTitle.replace(/[^a-zA-Z0-9_-]/g, '_');
    document.title = `MasterStudy_${cleanTitle}`;
  }

  // Small delay to ensure DOM and fonts are stable before opening system print/PDF dialog
  setTimeout(() => {
    window.print();
    
    // Restore original page title after print dialog closes
    setTimeout(() => {
      document.title = originalTitle;
    }, 1000);
  }, 100);
};

/**
 * Formats a clean default PDF filename for Notes
 */
export const getNotesPdfFilename = (notes: GeneratedNotes, user?: UserProfile): string => {
  const subject = notes.subject ? notes.subject.replace(/[^a-zA-Z0-9]/g, '') : 'General';
  const topic = notes.title ? notes.title.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 30) : 'Study_Notes';
  return `MasterStudy_Notes_${subject}_${topic}`;
};

/**
 * Formats a clean default PDF filename for Summaries
 */
export const getSummaryPdfFilename = (summary: SummaryResult, user?: UserProfile): string => {
  const topic = summary.title ? summary.title.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 30) : 'Chapter_Summary';
  return `MasterStudy_Summary_${topic}`;
};

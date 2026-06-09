# EdgeQuity Header UI Refresh Design Spec

**Date:** 2026-06-09
**Status:** Approved

## Goal

Refresh the global EdgeQuity header so brand identity is clearer and navigation sits next to the logo in quiet button shapes. Use `logo.png` for both the header mark and favicon. Remove the footer disclaimer sentence. Remove all emdash and endash characters from project text and source files.

## Approved Direction

Use visual option B: quiet outline buttons.

The header keeps a restrained research-tool feel. The brand group includes the logo image and `EdgeQuity` wordmark. The navigation group sits immediately beside the brand instead of being pushed to the far right. Each nav item has a button shape with a border, fixed padding, subtle hover treatment, and an active page fill.

## Architecture

This is a focused App Router change. The global shell lives in `app/layout.tsx`, so the header, metadata title, icons, and footer removal belong there. Page-level punctuation cleanup happens in `app/page.tsx`, `app/methodology/page.tsx`, `components/FinancialsTable.tsx`, `lib/format.ts`, docs, and README files found by search.

`logo.png` currently exists at repository root. Next public assets should live in `public`, so the implementation copies the file to `public/logo.png` and references `/logo.png` from the layout metadata and `Image` component.

## Components

`app/layout.tsx` owns the shared header. Add `Image` from `next/image`, render a linked brand cluster with `/logo.png`, and render nav links beside it using quiet outline button classes. Remove the footer element because its only content is the sentence requested for deletion.

No new reusable component is required. The nav has two links and no current route state in the existing layout, so implementation can use static styles for both links with hover states. Active route styling can be skipped to avoid adding a client component solely for pathname detection.

## Data Flow

No runtime data changes. Logo is served as a static public asset. Metadata icons point to the same public image. Existing pages and content render normally after punctuation replacement.

## Text Rules

All emdash and endash characters must be replaced by ASCII-safe alternatives. Use `N/A` for missing values that currently display as an emdash. Use comma, colon, parentheses, or hyphen-minus for prose where needed.

## Testing

Run lint and tests after edits. Run a literal character search for emdash and endash characters across the project excluding `node_modules` and build output. The search must return no matches in project-owned files.


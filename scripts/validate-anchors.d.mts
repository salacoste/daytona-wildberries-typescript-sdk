export interface AnchorIssue {
  file: string;
  line: number;
  href: string;
  fragment: string;
  target: string;
}

export interface AnchorValidationOptions {
  repositoryRoot: string;
  /** Markdown files relative to `repositoryRoot` (or absolute). */
  markdownFiles: string[];
}

export interface AnchorValidationResult {
  /** Number of distinct pages rendered by the docs site that were scanned. */
  sitePages: number;
  /** Fragment links resolved against the ids of a site page. */
  checked: number;
  /** Fragment links to or from a file the docs site does not render (not checked). */
  outOfScope: number;
  dangling: AnchorIssue[];
}

export function vitePressSlugify(value: string): string;
export function extractSrcExclude(configSource: string): string[];
export function isSitePage(relativePath: string, srcExclude: string[]): boolean;
export function validateAnchors(options: AnchorValidationOptions): AnchorValidationResult;

"use client";

type InlineScriptProps = {
  /** JavaScript to run while the page loads, before it is painted. Never pass visitor input. */
  code: string;
};

/**
 * A script that runs as the browser reads the page, ahead of React. On the client it is plain
 * text: it has already run, and React warns about scripts it is asked to render.
 */
export function InlineScript({ code }: InlineScriptProps) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: code }}
    />
  );
}

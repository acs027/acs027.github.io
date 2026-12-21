import { ScrollViewStyleReset } from "expo-router/html";
import type { PropsWithChildren } from "react";

import { LoadingSkeleton } from "@/components/skeleton/LoadingSkeleton";
import { SKELETON_CSS, SKELETON_SCRIPT } from "@/components/skeleton/skeletonHead";

// The HTML around every statically rendered web page. Only used on the web.
export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: SKELETON_CSS }} />
        <script dangerouslySetInnerHTML={{ __html: SKELETON_SCRIPT }} />
      </head>
      <body>
        <LoadingSkeleton />
        {children}
      </body>
    </html>
  );
}

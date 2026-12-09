"use client";

import { useState } from "react";

export function SiteIcon({ favicon, site }: { favicon: string; site: string }) {
  const [broken, setBroken] = useState(false);
  if (favicon && !broken) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- remote favicon of any host
      <img
        src={favicon}
        alt=""
        className="size-4 rounded-sm"
        // A server-rendered image can fail before hydration attaches onError.
        ref={(img) => {
          if (img?.complete && img.naturalWidth === 0) setBroken(true);
        }}
        onError={() => setBroken(true)}
      />
    );
  }
  return (
    <span className="grid size-4 place-items-center rounded-sm bg-muted text-[10px] font-semibold text-foreground">
      {site.charAt(0).toUpperCase()}
    </span>
  );
}

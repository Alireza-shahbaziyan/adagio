import * as React from "react";

import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn("field-input flex min-h-20 w-full py-2.5", className)}
      {...props}
    />
  );
}

export { Textarea };

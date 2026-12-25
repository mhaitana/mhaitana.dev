"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PrintButton() {
  return (
    <Button type="button" variant="outline" onClick={() => window.print()} aria-label="Print résumé">
      <Printer aria-hidden="true" />
      Print
    </Button>
  );
}

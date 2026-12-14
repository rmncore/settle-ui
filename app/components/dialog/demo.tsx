"use client";

import { useState } from "react";
import { Button } from "@/components/button";
import { Dialog } from "@/components/dialog";

export function DialogDemo() {
  const [status, setStatus] = useState("Q3 Roadmap · 24 files");
  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-sm text-su-muted">{status}</p>
      <Dialog
        title="Archive this project?"
        description="Q3 Roadmap and its 24 files move to Archive. You can restore them for 30 days."
        trigger={(p) => (
          <Button variant="secondary" {...p}>
            Archive project
          </Button>
        )}
        actions={(close) => (
          <>
            <Button variant="ghost" onClick={close}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setStatus("Q3 Roadmap · archived");
                close();
              }}
            >
              Archive
            </Button>
          </>
        )}
      />
    </div>
  );
}

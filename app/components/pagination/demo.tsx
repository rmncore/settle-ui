"use client";

import { useState } from "react";
import { Pagination } from "@/components/pagination";

/** Demo data: 468 orders, 20 per page. */
const TOTAL = 468;
const PER_PAGE = 20;

export function PaginationDemo() {
  const [page, setPage] = useState(1);
  return (
    <div className="flex flex-col items-center gap-4">
      <Pagination count={Math.ceil(TOTAL / PER_PAGE)} page={page} onPageChange={setPage} />
      <p className="text-sm text-su-muted tabular-nums">
        Showing orders {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, TOTAL)} of {TOTAL}
      </p>
    </div>
  );
}

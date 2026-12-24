"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { isInterviewSection, isWidePage } from "@/lib/page-layout-utils";
import { cn } from "@/lib/utils";

interface MainLayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const pathname = usePathname();
  const isInterview = isInterviewSection(pathname);

  return (
    <div
      className={cn(
        "relative max-w-[700px] mx-auto md:mt-24",
        isWidePage(pathname) && "pc:max-w-[1120px]",
        // インタビューのエラー表示や本文下の余白も従来の地色を保つ
        isInterview && "[&>main]:bg-mirai-surface",
        // インタビューページ以外ではshadowを表示
        !isInterview && "sm:shadow-lg"
      )}
    >
      {children}
    </div>
  );
}

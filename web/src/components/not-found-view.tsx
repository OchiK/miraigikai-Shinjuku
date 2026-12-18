import Link from "next/link";
import { Button } from "@/components/ui/button";
import { routes } from "@/lib/routes";

export function NotFoundView() {
  return (
    <section className="mx-auto w-full max-w-xl rounded-xl bg-card p-8 text-mirai-text shadow-mirai-sm">
      <p className="mb-3 font-display text-mirai-text-muted">404</p>
      <h1 className="mb-4 font-bold font-heading text-2xl">
        ページが見つかりません
      </h1>
      <p className="mb-6 text-base leading-[1.9]">
        お探しのページは存在しないか、移動した可能性があります。
      </p>
      <Button asChild className="min-h-11 rounded-full">
        <Link href={routes.home()}>ホームに戻る</Link>
      </Button>
    </section>
  );
}

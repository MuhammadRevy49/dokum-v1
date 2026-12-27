import type { Metadata } from "next";
import { Suspense } from "react";
import { JoinPortalClient } from "@/components/join/JoinPortalClient";

export const metadata: Metadata = {
  title: "Portal Fotografer",
};

async function JoinPortalLoader({
  params,
}: {
  params: Promise<{ inviteCode: string }>;
}) {
  const { inviteCode } = await params;
  return <JoinPortalClient inviteCode={inviteCode} />;
}

export default function JoinPage({ params }: PageProps<"/join/[inviteCode]">) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
          Memuat portal fotografer...
        </div>
      }
    >
      <JoinPortalLoader params={params} />
    </Suspense>
  );
}

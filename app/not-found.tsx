import type { Metadata } from "next";
import { Container } from "@/components/container";
import { LinkButton } from "@/components/link-button";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
  alternates: { canonical: null },
};

export default function NotFound() {
  return (
    <>
      <PageHeader label="404" title="Page not found" description="That page doesn’t exist, or it has moved." />
      <Container className="flex flex-wrap gap-3 py-10">
        <LinkButton href="/">Back to home</LinkButton>
        <LinkButton href="/github" variant="outline">See projects</LinkButton>
      </Container>
    </>
  );
}

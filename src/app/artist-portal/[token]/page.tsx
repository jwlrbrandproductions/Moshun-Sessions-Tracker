import { redirect } from "next/navigation";
import { getPortalContext } from "@/lib/actions/portal";
import { PortalAccessError } from "@/lib/portal-auth";
import { PortalWizard } from "@/components/portal/portal-wizard";
import { Logo } from "@/components/ui/logo";
import type { AppSettings } from "@/lib/types/database";

export default async function ArtistPortalPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;

  try {
    const { invitation, artist, submission, sections, settings, agreement, questions, files } = await getPortalContext(token);

    if (submission.status === "submitted" || submission.status === "approved" || submission.status === "declined") {
      redirect(`/artist-portal/${token}/status`);
    }

    return (
      <PortalWizard
        token={token}
        artist={artist}
        submission={submission}
        sections={sections}
        agreement={agreement}
        questions={questions}
        settings={settings as AppSettings | null}
        initialFiles={files}
        welcomeMessage={invitation.welcome_message}
      />
    );
  } catch (err) {
    if (err instanceof PortalAccessError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
          <Logo size="lg" />
          <h1 className="mt-8 text-xl font-semibold text-foreground">This link isn&apos;t available</h1>
          <p className="mt-3 max-w-sm text-sm text-muted">{err.message}</p>
          <p className="mt-6 text-xs text-muted-foreground">
            If you believe this is a mistake, please reach out to the Moshun Sessions team who invited you.
          </p>
        </div>
      );
    }
    throw err;
  }
}

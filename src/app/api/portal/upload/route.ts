import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { loadInvitationByToken, PortalAccessError } from "@/lib/portal-auth";
import type { FilePurpose } from "@/lib/types/database";

export const runtime = "nodejs";

const VALID_PURPOSES: FilePurpose[] = [
  "performance_track", "clean_version_track", "instrumental", "performance_track_only", "acapella",
  "profile_image", "press_photo", "artwork", "lyrics_document", "epk", "press_kit",
  "reference_video", "stage_plot", "brand_assets", "manager_approval", "licensing_document", "other",
];

const DEFAULT_MAX_BYTES = 300 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const token = formData.get("token");
    const submissionId = formData.get("submissionId");
    const purpose = formData.get("purpose");
    const file = formData.get("file");

    if (typeof token !== "string" || typeof submissionId !== "string" || typeof purpose !== "string" || !(file instanceof File)) {
      return NextResponse.json({ error: "Missing required upload fields." }, { status: 400 });
    }
    if (!VALID_PURPOSES.includes(purpose as FilePurpose)) {
      return NextResponse.json({ error: "Unrecognized file purpose." }, { status: 400 });
    }

    const invitation = await loadInvitationByToken(token);
    const supabase = createAdminClient();

    const { data: submission } = await supabase
      .from("artist_submissions")
      .select("id, invitation_id")
      .eq("id", submissionId)
      .maybeSingle();
    if (!submission || submission.invitation_id !== invitation.id) {
      return NextResponse.json({ error: "This submission does not belong to your invitation." }, { status: 403 });
    }

    const { data: settings } = await supabase.from("app_settings").select("uploads").eq("id", 1).maybeSingle();
    const maxBytes = ((settings?.uploads as { maxFileSizeMb?: number } | null)?.maxFileSizeMb ?? 300) * 1024 * 1024 || DEFAULT_MAX_BYTES;
    if (file.size > maxBytes) {
      return NextResponse.json({ error: `File exceeds the ${Math.round(maxBytes / 1024 / 1024)}MB limit.` }, { status: 413 });
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const storagePath = `submissions/${submissionId}/${purpose}/${Date.now()}-${safeName}`;

    const arrayBuffer = await file.arrayBuffer();
    const { error: uploadError } = await supabase.storage
      .from("moshun-uploads")
      .upload(storagePath, arrayBuffer, { contentType: file.type || "application/octet-stream", upsert: false });

    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 500 });
    }

    const { data: fileRow, error: dbError } = await supabase
      .from("files")
      .insert({
        bucket: "moshun-uploads",
        storage_path: storagePath,
        file_name: file.name,
        mime_type: file.type || null,
        size_bytes: file.size,
        purpose: purpose as FilePurpose,
        uploaded_by_artist: true,
        submission_id: submissionId,
      })
      .select("*")
      .single();

    if (dbError) {
      await supabase.storage.from("moshun-uploads").remove([storagePath]);
      return NextResponse.json({ error: dbError.message }, { status: 500 });
    }

    return NextResponse.json({ file: fileRow });
  } catch (err) {
    if (err instanceof PortalAccessError) {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }
    return NextResponse.json({ error: "Upload failed. Please try again." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token");
    const fileId = searchParams.get("fileId");
    if (!token || !fileId) {
      return NextResponse.json({ error: "Missing fileId or token." }, { status: 400 });
    }

    const invitation = await loadInvitationByToken(token);
    const supabase = createAdminClient();

    const { data: fileRow } = await supabase.from("files").select("*, artist_submissions:submission_id(invitation_id)").eq("id", fileId).maybeSingle();
    if (!fileRow) return NextResponse.json({ error: "File not found." }, { status: 404 });

    const owningSubmission = await supabase.from("artist_submissions").select("invitation_id").eq("id", fileRow.submission_id).maybeSingle();
    if (owningSubmission.data?.invitation_id !== invitation.id) {
      return NextResponse.json({ error: "This file does not belong to your invitation." }, { status: 403 });
    }

    await supabase.storage.from(fileRow.bucket).remove([fileRow.storage_path]);
    await supabase.from("files").update({ deleted_at: new Date().toISOString() }).eq("id", fileId);

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof PortalAccessError) {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }
    return NextResponse.json({ error: "Delete failed. Please try again." }, { status: 500 });
  }
}

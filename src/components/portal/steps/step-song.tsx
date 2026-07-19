"use client";

import { useFormContext, Controller } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label, FieldError } from "@/components/ui/label";
import { FileUploadField } from "@/components/portal/file-upload-field";
import type { PortalFormValues } from "@/lib/validations/portal";
import type { FileRecord } from "@/lib/types/database";

const AUDIO_ACCEPT = { "audio/*": [".wav", ".mp3", ".m4a", ".aac"] };
const IMAGE_ACCEPT = { "image/*": [".jpg", ".jpeg", ".png", ".webp"] };
const DOC_ACCEPT = { "application/pdf": [".pdf"], "image/*": [".jpg", ".jpeg", ".png"] };
const VIDEO_ACCEPT = { "video/*": [".mp4", ".mov"] };

export function StepSong({
  token,
  submissionId,
  filesMap,
  onFileUploaded,
  maxSizeMb,
}: {
  token: string;
  submissionId: string;
  filesMap: Record<string, FileRecord>;
  onFileUploaded: (file: FileRecord) => void;
  maxSizeMb: number;
}) {
  const { register, control, formState: { errors } } = useFormContext<PortalFormValues>();
  const e = errors.song;
  const ue = errors.uploads;

  function uploadField(name: `uploads.${keyof PortalFormValues["uploads"] & string}`, purpose: Parameters<typeof FileUploadField>[0]["purpose"], label: string, opts: { required?: boolean; accept?: Record<string, string[]>; hint?: string } = {}) {
    return (
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState }) => (
          <FileUploadField
            token={token}
            submissionId={submissionId}
            purpose={purpose}
            label={label}
            required={opts.required}
            hint={opts.hint}
            accept={opts.accept}
            maxSizeMb={maxSizeMb}
            value={typeof field.value === "string" && field.value ? filesMap[field.value] : null}
            onChange={(file) => {
              field.onChange(file?.id ?? "");
              if (file) onFileUploaded(file);
            }}
            error={fieldState.error?.message as string | undefined}
          />
        )}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Your performance song</h1>
        <p className="text-sm text-muted mt-1">Tell us about the song you&apos;ll perform and upload your files.</p>
      </div>

      <Card>
        <CardHeader><CardTitle>Song details</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label required>Song title</Label>
            <Input {...register("song.title")} />
            <FieldError>{e?.title?.message}</FieldError>
          </div>
          <div><Label>Version</Label><Input {...register("song.version_label")} placeholder="Acoustic, live edit…" /></div>
          <div>
            <Label>Release status</Label>
            <Select {...register("song.release_status")} defaultValue="">
              <option value="">Select…</option>
              <option value="unreleased">Unreleased</option>
              <option value="released">Released</option>
              <option value="upcoming">Upcoming release</option>
            </Select>
          </div>
          <div><Label>Release date</Label><Input type="date" {...register("song.release_date")} /></div>
          <div className="sm:col-span-2"><Label>Public song link (if released)</Label><Input {...register("song.public_link")} /></div>
          <div><Label>Producer name</Label><Input {...register("song.producer_name")} /></div>
          <div><Label>Featured artists</Label><Input {...register("song.featured_artists")} /></div>
          <div><Label>Songwriters</Label><Input {...register("song.songwriters")} /></div>
          <div><Label>Genre</Label><Input {...register("song.genre")} /></div>
          <div><Label>Mood</Label><Input {...register("song.mood")} /></div>
          <div>
            <Label>Energy level</Label>
            <Select {...register("song.energy_level")} defaultValue="">
              <option value="">Select…</option>
              <option value="Low">Low</option>
              <option value="Mid">Mid</option>
              <option value="High">High</option>
            </Select>
          </div>
          <div className="flex items-center pt-6"><Checkbox {...register("song.explicit")} label="Contains explicit content" /></div>
          <div className="sm:col-span-2"><Label>Song summary</Label><Textarea rows={2} {...register("song.song_summary")} /></div>
          <div className="sm:col-span-2"><Label>Meaning behind the song</Label><Textarea rows={2} {...register("song.meaning")} /></div>
          <div className="sm:col-span-2"><Label>Why did you select this song?</Label><Textarea rows={2} {...register("song.selection_reason")} /></div>
          <div className="sm:col-span-2"><Label>Important lyrics or themes</Label><Textarea rows={2} {...register("song.important_lyrics")} /></div>
          <div className="sm:col-span-2"><Label>Performance notes</Label><Textarea rows={2} {...register("song.performance_notes")} /></div>
          <div className="sm:col-span-2"><Label>Censored words / clean-version instructions</Label><Textarea rows={2} {...register("song.clean_version_instructions")} /></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Performance setup</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Checkbox {...register("song.has_backing_vocals")} label="Backing vocals are included" />
          <Checkbox {...register("song.needs_playback")} label="I need playback" />
          <Checkbox {...register("song.live_vocals_over_track")} label="I'll perform live vocals over a track" />
          <div>
            <Label>Microphone preference</Label>
            <Select {...register("song.mic_preference")} defaultValue="handheld">
              <option value="handheld">Handheld mic</option>
              <option value="stand">Mic stand</option>
            </Select>
          </div>
          <div className="sm:col-span-2">
            <Label>Special technical requirements</Label>
            <Textarea rows={2} {...register("song.special_technical_requirements")} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Required uploads</CardTitle>
            <CardDescription>WAV or high-quality MP3 performance track, plus your profile or press photo.</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {uploadField("uploads.performance_track_file_id", "performance_track", "Performance track (WAV or high-quality MP3)", { required: true, accept: AUDIO_ACCEPT })}
          {uploadField("uploads.profile_image_file_id", "profile_image", "Profile photo or press photo", { required: true, accept: IMAGE_ACCEPT })}
          {uploadField("uploads.clean_version_file_id", "clean_version_track", "Clean version (if needed)", { accept: AUDIO_ACCEPT })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Optional uploads</CardTitle>
            <CardDescription>Add anything else that helps us prepare your session.</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {uploadField("uploads.instrumental_file_id", "instrumental", "Instrumental", { accept: AUDIO_ACCEPT })}
          {uploadField("uploads.performance_track_only_file_id", "performance_track_only", "Performance track (instruments only)", { accept: AUDIO_ACCEPT })}
          {uploadField("uploads.acapella_file_id", "acapella", "Acapella", { accept: AUDIO_ACCEPT })}
          {uploadField("uploads.lyrics_document_file_id", "lyrics_document", "Lyrics document", { accept: DOC_ACCEPT })}
          {uploadField("uploads.epk_file_id", "epk", "EPK", { accept: DOC_ACCEPT })}
          {uploadField("uploads.press_kit_file_id", "press_kit", "Press kit", { accept: DOC_ACCEPT })}
          {uploadField("uploads.artwork_file_id", "artwork", "Album or single artwork", { accept: IMAGE_ACCEPT })}
          {uploadField("uploads.reference_video_file_id", "reference_video", "Reference performance video", { accept: VIDEO_ACCEPT })}
          {uploadField("uploads.stage_plot_file_id", "stage_plot", "Stage plot", { accept: DOC_ACCEPT })}
          {uploadField("uploads.brand_assets_file_id", "brand_assets", "Brand assets", { accept: DOC_ACCEPT })}
          {uploadField("uploads.manager_approval_file_id", "manager_approval", "Manager approval document", { accept: DOC_ACCEPT })}
          {uploadField("uploads.licensing_document_file_id", "licensing_document", "Song ownership / licensing documents", { accept: DOC_ACCEPT })}
        </CardContent>
      </Card>
      {(ue?.performance_track_file_id || ue?.profile_image_file_id) && (
        <p className="text-xs text-danger">Please upload both required files above to continue.</p>
      )}
    </div>
  );
}

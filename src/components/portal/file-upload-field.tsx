"use client";

import * as React from "react";
import { useDropzone } from "react-dropzone";
import { UploadCloud, FileAudio, FileImage, FileText, File as FileIcon, X, RotateCw, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Label, FieldError, FieldHint } from "@/components/ui/label";
import type { FileRecord, FilePurpose } from "@/lib/types/database";

function iconFor(mime?: string | null) {
  if (!mime) return FileIcon;
  if (mime.startsWith("audio/")) return FileAudio;
  if (mime.startsWith("image/")) return FileImage;
  if (mime === "application/pdf") return FileText;
  return FileIcon;
}

function formatBytes(bytes?: number | null) {
  if (!bytes) return "";
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
}

export function FileUploadField({
  token,
  submissionId,
  purpose,
  label,
  required,
  hint,
  accept,
  maxSizeMb = 300,
  value,
  onChange,
  error,
}: {
  token: string;
  submissionId: string;
  purpose: FilePurpose;
  label: string;
  required?: boolean;
  hint?: string;
  accept?: Record<string, string[]>;
  maxSizeMb?: number;
  value?: FileRecord | null;
  onChange: (file: FileRecord | null) => void;
  error?: string;
}) {
  const [progress, setProgress] = React.useState<number | null>(null);
  const [uploadError, setUploadError] = React.useState<string | null>(null);
  const [pendingFile, setPendingFile] = React.useState<File | null>(null);

  function upload(file: File) {
    setUploadError(null);
    setPendingFile(file);
    setProgress(0);

    const formData = new FormData();
    formData.append("token", token);
    formData.append("submissionId", submissionId);
    formData.append("purpose", purpose);
    formData.append("file", file);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/portal/upload");
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      setProgress(null);
      setPendingFile(null);
      try {
        const body = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300) {
          onChange(body.file as FileRecord);
        } else {
          setUploadError(body.error || "Upload failed. Please try again.");
        }
      } catch {
        setUploadError("Upload failed. Please try again.");
      }
    };
    xhr.onerror = () => {
      setProgress(null);
      setPendingFile(null);
      setUploadError("Network error during upload. Please retry.");
    };
    xhr.send(formData);
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept,
    maxSize: maxSizeMb * 1024 * 1024,
    multiple: false,
    onDropRejected: (rejections) => {
      const message = rejections[0]?.errors[0]?.message ?? "That file could not be accepted.";
      setUploadError(message);
    },
    onDropAccepted: (files) => upload(files[0]),
  });

  async function remove() {
    if (!value) return;
    await fetch(`/api/portal/upload?token=${encodeURIComponent(token)}&fileId=${value.id}`, { method: "DELETE" });
    onChange(null);
  }

  const Icon = iconFor(value?.mime_type ?? pendingFile?.type);

  return (
    <div>
      <Label required={required}>{label}</Label>

      {value ? (
        <div className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary-light shrink-0">
            <CheckCircle2 className="size-4.5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-foreground truncate">{value.file_name}</p>
            <p className="text-xs text-muted-foreground">{formatBytes(value.size_bytes)}</p>
          </div>
          <button type="button" onClick={remove} className="text-muted hover:text-danger shrink-0">
            <X className="size-4" />
          </button>
        </div>
      ) : progress !== null ? (
        <div className="rounded-xl border border-border bg-surface p-3">
          <div className="flex items-center gap-3">
            <Icon className="size-5 text-primary-light shrink-0" />
            <p className="text-sm text-foreground truncate flex-1">{pendingFile?.name}</p>
            <span className="text-xs text-muted-foreground">{progress}%</span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-elevated">
            <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
      ) : (
        <div
          {...getRootProps()}
          className={cn(
            "flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-6 text-center cursor-pointer transition-colors",
            isDragActive ? "border-primary bg-primary/5" : "border-border hover:border-border-strong",
            (error || uploadError) && "border-danger/50"
          )}
        >
          <input {...getInputProps()} />
          <UploadCloud className="size-6 text-muted-foreground" />
          <p className="text-sm text-muted">Drag & drop, or click to choose a file</p>
          <p className="text-xs text-muted-foreground">Max {maxSizeMb}MB</p>
        </div>
      )}

      {uploadError && (
        <div className="mt-1.5 flex items-center gap-2">
          <FieldError>{uploadError}</FieldError>
          {pendingFile && (
            <button type="button" onClick={() => pendingFile && upload(pendingFile)} className="text-xs text-primary-light inline-flex items-center gap-1">
              <RotateCw className="size-3" /> Retry
            </button>
          )}
        </div>
      )}
      {!uploadError && error && <FieldError>{error}</FieldError>}
      {hint && <FieldHint>{hint}</FieldHint>}
    </div>
  );
}

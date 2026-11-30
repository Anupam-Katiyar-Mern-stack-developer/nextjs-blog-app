"use client";

import { useState, useRef } from "react";
import { UploadCloud, X, Loader2 } from "lucide-react";

interface ImageUploadProps {
    initialUrl?: string;
}

export function ImageUpload({ initialUrl = "" }: ImageUploadProps) {
    const [imageUrl, setImageUrl] = useState(initialUrl);
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState("");
    const fileInputRef = useRef<HTMLInputElement>(null);

    async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;

        setError("");
        setIsUploading(true);

        try {
            const formData = new FormData();
            formData.append("file", file);

            const res = await fetch("/api/upload", {
                method: "POST",
                body: formData,
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || "Upload failed");
                return;
            }

            setImageUrl(data.url);
        } catch {
            setError("Network error while uploading image");
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    }

    return (
        <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">
                Cover Image{" "}
                <span className="text-slate-400 font-normal">(Optional)</span>
            </label>

            {/* Hidden input jo Supabase Public URL ko createPost Server Action mein bhejega */}
            <input type="hidden" name="coverImage" value={imageUrl} />

            {imageUrl ? (
                <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                    <img
                        src={imageUrl}
                        alt="Cover preview"
                        className="w-full h-56 object-cover"
                    />
                    <button
                        type="button"
                        onClick={() => setImageUrl("")}
                        className="absolute top-3 right-3 inline-flex items-center gap-1 bg-slate-900/80 hover:bg-red-600 text-white text-xs font-medium px-2.5 py-1.5 rounded-lg backdrop-blur-xs transition cursor-pointer"
                    >
                        <X className="w-3.5 h-3.5" />
                        Remove
                    </button>
                </div>
            ) : (
                <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-slate-200 hover:border-slate-400 rounded-xl bg-slate-50/70 hover:bg-slate-50 transition cursor-pointer">
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileChange}
                        disabled={isUploading}
                        className="sr-only"
                    />

                    {isUploading ? (
                        <div className="flex flex-col items-center gap-2 text-slate-600">
                            <Loader2 className="w-6 h-6 animate-spin text-slate-900" />
                            <span className="text-sm font-medium">Uploading image...</span>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-1.5 text-center px-4">
                            <div className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 shadow-xs">
                                <UploadCloud className="w-5 h-5" />
                            </div>
                            <p className="text-sm font-medium text-slate-700">
                                Click to upload cover image
                            </p>
                            <p className="text-xs text-slate-400">
                                PNG, JPG or WEBP (max 5MB)
                            </p>
                        </div>
                    )}
                </label>
            )}

            {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
    );
}
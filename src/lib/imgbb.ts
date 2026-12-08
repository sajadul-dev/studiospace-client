/**
 * Uploads an image File to ImgBB using NEXT_PUBLIC_IMGBB_API_KEY and returns its display URL.
 */
export async function uploadToImgBB(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please select a valid image file (JPG, PNG, or WebP).");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image file size must be 5 MB or less.");
  }

  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      "ImgBB API key (NEXT_PUBLIC_IMGBB_API_KEY) is not configured. Paste an image URL directly instead."
    );
  }

  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(
    `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      body: formData,
    }
  );

  const json = (await response.json()) as {
    success?: boolean;
    data?: { display_url?: string; url?: string };
    error?: { message?: string };
  };

  const displayUrl = json.data?.display_url || json.data?.url;
  if (!response.ok || !json.success || !displayUrl) {
    throw new Error(
      json.error?.message || "ImgBB upload failed. Please try pasting a URL."
    );
  }

  return displayUrl;
}

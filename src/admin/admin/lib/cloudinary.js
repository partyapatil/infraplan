const CLOUDINARY_CLOUD_NAME = "mf9dwa3m";

const IMAGE_UPLOAD_PRESET =
  import.meta.env.VITE_CLOUDINARY_IMAGE_PRESET;

const PDF_UPLOAD_PRESET =
  import.meta.env.VITE_CLOUDINARY_PDF_PRESET;


/* ============================================================
   COMMON UPLOAD FUNCTION
   ============================================================ */

const uploadAssetToCloudinary = async (
  file,
  uploadPreset,
  resourceType,
  folder
) => {
  if (!CLOUDINARY_CLOUD_NAME) {
    throw new Error(
      "Cloudinary cloud name is missing."
    );
  }

  if (!uploadPreset) {
    throw new Error(
      "Cloudinary upload preset is missing."
    );
  }

  const formData = new FormData();

  formData.append("file", file);
  formData.append(
    "upload_preset",
    uploadPreset
  );
  formData.append(
    "folder",
    folder
  );

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/${resourceType}/upload`,
    {
      method: "POST",
      body: formData,
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result?.error?.message ||
        "Cloudinary upload failed."
    );
  }

  return {
    url: result.secure_url,
    publicId: result.public_id,
    format: result.format,
    originalFilename:
      result.original_filename,
  };
};


/* ============================================================
   IMAGE UPLOAD
   ============================================================ */

export const uploadToCloudinary = async (
  file,
  folder = "infraplan/projects"
) => {
  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

  if (!allowedTypes.includes(file.type)) {
    throw new Error("Only JPG, PNG and WEBP images are allowed.");
  }

  if (file.size > 10 * 1024 * 1024) {
    throw new Error("Image must be smaller than 10 MB.");
  }

  return uploadAssetToCloudinary(file, IMAGE_UPLOAD_PRESET, "image", folder);
};


/* ============================================================
   PDF UPLOAD
   ============================================================ */

export const uploadPdfToCloudinary = async (file) => {
  if (file.type !== "application/pdf") {
    throw new Error("Only PDF files are allowed.");
  }

  if (file.size > 20 * 1024 * 1024) {
    throw new Error("PDF must be smaller than 20 MB.");
  }

  return uploadAssetToCloudinary(
    file,
    PDF_UPLOAD_PRESET,
    "image",
    "infraplan/publications"
  );
};

/* ============================================================
   VIDEO UPLOAD
   ============================================================ */

export const uploadVideoToCloudinary = async (file) => {
  const allowedTypes = ["video/mp4", "video/webm", "video/quicktime"];

  if (!allowedTypes.includes(file.type)) {
    throw new Error("Only MP4, WebM and MOV videos are allowed.");
  }

  if (file.size > 100 * 1024 * 1024) {
    throw new Error("Video must be smaller than 100 MB.");
  }

  return uploadAssetToCloudinary(
    file,
    IMAGE_UPLOAD_PRESET,
    "video", // resource type: video, not image
    "infraplan/projects"
  );
};



export const uploadPosterRender = async (blob) => {
  if (blob.size > 10 * 1024 * 1024) {
    throw new Error("Rendered poster is larger than 10 MB.");
  }
  return uploadAssetToCloudinary(
    blob,
    IMAGE_UPLOAD_PRESET,
    "image",
    "infraplan/posters/rendered"
  );
};

/** Ask Cloudinary for a smaller, compressed copy of an image. */
export const optimizeImage = (url, width = 1200) =>
  typeof url === "string" && url.includes("res.cloudinary.com")
    ? url.replace(
        /\/image\/upload\/(?=v\d+\/)/,
        `/image/upload/f_auto,q_auto,c_limit,w_${width}/`
      )
    : url;
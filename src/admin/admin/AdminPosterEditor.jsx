import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import PosterBuilder from "./PosterBuilder";
import { postersApi } from "./lib/adminApi";
import { uploadToCloudinary } from "./lib/cloudinary";
export default function AdminPosterEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [poster, setPoster] = useState(null);
  const [state, setState] = useState(id ? "loading" : "ready");

useEffect(() => {
  if (!id) return;
  let cancelled = false;
  postersApi
    .getById(id)
    .then((p) => {
      if (cancelled) return;
      setPoster(p);
      setState(p ? "ready" : "missing");
    })
    .catch(() => { if (!cancelled) setState("missing"); });
  return () => { cancelled = true; };
}, [id]);

  if (state === "loading") return <p className="p-6 text-sm text-slate-500">Loading...</p>;
  if (state === "missing") return <p className="p-6 text-sm">Poster not found.</p>;

const onSave = async (p) => {
  await postersApi.save({ ...p, id }); // id undefined => Insert, otherwise Update
  navigate("/admin/posters");
};

  return (
 <PosterBuilder
  key={id ?? "new"}
  initialData={poster?.data}
  onUploadImage={async (file) =>
    (await uploadToCloudinary(file, "infraplan/posters")).url
  }
  onSave={onSave}
  onBack={() => navigate("/admin/posters")}
/>
  );
}
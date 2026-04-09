import { useState } from "react";
import api from "../api/axios";

export default function FileUpload() {
  const [file, setFile] = useState(null);

  const upload = async () => {
    const formData = new FormData();
    formData.append("file", file);

    const res = await api.post("/documents/upload", formData);
    alert("Uploaded! ID: " + res.data.data.id);
  };

  return (
    <div className="bg-white/10 p-6 rounded-xl">
      <input
        type="file"
        onChange={(e) => setFile(e.target.files[0])}
        className="mb-4"
      />

      <button
        onClick={upload}
        className="bg-blue-500 px-4 py-2 rounded-lg hover:bg-blue-600"
      >
        Upload
      </button>
    </div>
  );
}
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';

export default function UploadFortunePage() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [question, setQuestion] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleFileChange(e) {
    const selected = e.target.files[0];
    setFile(selected);
    setPreview(selected ? URL.createObjectURL(selected) : null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!file) {
      setError('Lütfen bir kahve fincanı fotoğrafı seç.');
      return;
    }
    setError('');
    setLoading(true);

    const formData = new FormData();
    formData.append('image', file);
    if (question) formData.append('question', question);

    try {
      const res = await apiClient.post('/fortunes/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      navigate(`/fortune/${res.data.data.fortune_id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Yükleme başarısız oldu');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-lg mx-auto mt-10 p-6 bg-mystic-900/70 border border-gold-500/20 rounded-xl shadow-lg backdrop-blur">
      <h1 className="text-2xl font-bold text-gold-300 mb-4">Kahve Falı Baktır</h1>
      {error && <p className="text-red-400 mb-4">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} className="text-gold-100" />
        {preview && (
          <img src={preview} alt="önizleme" className="w-full max-h-80 object-contain rounded" />
        )}
        <textarea
          placeholder="Sormak istediğin bir soru var mı? (opsiyonel)"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          className="w-full border border-gold-500/30 bg-mystic-950/60 text-gold-100 placeholder-gold-200/40 rounded px-3 py-2"
          rows={3}
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gold-600 text-mystic-950 font-semibold rounded py-2 disabled:opacity-50 hover:bg-gold-500"
        >
          {loading ? 'Geleceğiniz şekilleniyor...' : 'Falımı Göster'}
        </button>
      </form>
    </div>
  );
}

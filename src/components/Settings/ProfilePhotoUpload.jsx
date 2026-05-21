import React, { useRef, useState, useCallback } from 'react';
import { Camera, Upload, Trash2, CheckCircle2, AlertCircle, ImageIcon } from 'lucide-react';
import { processProfilePhoto, PHOTO_CONSTRAINTS } from '../../utils/profilePhoto';
import UserAvatar from '../Common/UserAvatar';

export default function ProfilePhotoUpload({ user, onPhotoUpdate }) {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState(user?.photoUrl || null);
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [meta, setMeta] = useState(null);

  const displayUser = { ...user, photoUrl: preview };

  const handleFile = useCallback(
    async (file) => {
      setError('');
      setSuccess('');
      setLoading(true);

      try {
        const result = await processProfilePhoto(file);
        setPreview(result.dataUrl);
        setMeta({ width: result.width, height: result.height, size: result.sizeLabel });
        onPhotoUpdate(result.dataUrl);
        setSuccess('Profile photo updated successfully.');
        setTimeout(() => setSuccess(''), 4000);
      } catch (err) {
        setError(err.message || 'Upload failed.');
      } finally {
        setLoading(false);
      }
    },
    [onPhotoUpdate]
  );

  const onInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = '';
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const onRemove = () => {
    setPreview(null);
    setMeta(null);
    setError('');
    setSuccess('');
    onPhotoUpdate(null);
    setSuccess('Profile photo removed.');
    setTimeout(() => setSuccess(''), 4000);
  };

  return (
    <div className="profile-photo-section">
      <div className="profile-photo-header">
        <h3>
          <Camera size={20} />
          Profile photo
        </h3>
        <p>Upload a professional photo for your operator account. Shown in the navbar and settings.</p>
      </div>

      <div className="profile-photo-layout">
        <div className="profile-photo-preview-wrap">
          <div className="profile-photo-preview-ring">
            <UserAvatar user={displayUser} size="lg" />
            {loading && (
              <div className="profile-photo-preview-overlay">
                <span className="profile-photo-spinner" />
                <span>Processing…</span>
              </div>
            )}
          </div>
          <p className="profile-photo-preview-name">{user?.name}</p>
          <p className="profile-photo-preview-role">{user?.roleLabel}</p>
        </div>

        <div className="profile-photo-upload-panel">
          <div
            className={`profile-photo-dropzone ${dragOver ? 'profile-photo-dropzone--active' : ''} ${loading ? 'profile-photo-dropzone--disabled' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              if (!loading) setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            onClick={() => !loading && inputRef.current?.click()}
            onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
            role="button"
            tabIndex={0}
            aria-label="Upload profile photo"
          >
            <input
              ref={inputRef}
              type="file"
              accept={PHOTO_CONSTRAINTS.acceptedTypes.join(',')}
              onChange={onInputChange}
              className="profile-photo-input-hidden"
              disabled={loading}
            />
            <ImageIcon size={32} className="profile-photo-dropzone-icon" />
            <p className="profile-photo-dropzone-title">
              Drag & drop your photo here
            </p>
            <p className="profile-photo-dropzone-sub">
              or <span>browse files</span> from your device
            </p>
            <p className="profile-photo-dropzone-hint">
              {PHOTO_CONSTRAINTS.acceptedExtensions} · Max 5 MB · Recommended square image
            </p>
          </div>

          <div className="profile-photo-actions">
            <button
              type="button"
              className="btn-premium flex-center"
              disabled={loading}
              onClick={() => inputRef.current?.click()}
            >
              <Upload size={16} />
              Upload new photo
            </button>
            {preview && (
              <button
                type="button"
                className="btn-outline flex-center profile-photo-remove-btn"
                disabled={loading}
                onClick={onRemove}
              >
                <Trash2 size={16} />
                Remove photo
              </button>
            )}
          </div>

          {meta && (
            <p className="profile-photo-meta">
              Optimized: {meta.width}×{meta.height}px · ~{meta.size}
            </p>
          )}

          {error && (
            <div className="profile-photo-message profile-photo-message--error">
              <AlertCircle size={16} />
              {error}
            </div>
          )}
          {success && (
            <div className="profile-photo-message profile-photo-message--success">
              <CheckCircle2 size={16} />
              {success}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

'use client';
import { startTransition, useActionState, useState } from 'react';
import { Notice } from './Forms';
import { Dropzone } from '@/tools/shared/fields';
import { readImage, render } from '@/tools/shared/image';
import { uploadMedia } from '@/app/(admin)/admin/actions';

export default function MediaUpload() {
  const [state, action, busy] = useActionState(uploadMedia, null);
  const [error, setError] = useState('');
  async function add(files: File[]) {
    setError('');
    for (const file of files.slice(0, 1)) {
      try {
        const img = await readImage(file), scale = Math.min(1, 1600 / img.width);
        const blob = await render(img, Math.round(img.width * scale), Math.round(img.height * scale), 'image/webp', 0.82);
        const data = new FormData();
        data.set('file', new File([blob], 'image.webp', { type: 'image/webp' }));
        data.set('name', file.name);
        startTransition(() => action(data));
      } catch (e) { setError((e as Error).message); }
    }
  }
  return (
    <div className="well">
      <Dropzone accept="image/jpeg,image/png,image/webp" onFiles={add} title={busy ? 'Uploading...' : 'Drop an image here'} hint="Auto compressed to WebP" />
      {error && <p className="error">{error}</p>}
      <Notice state={state} />
    </div>
  );
}

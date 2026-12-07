'use client';
import { useState } from 'react';
import Icon from '../ui/Icon';
import { saveMessage } from '@/app/(admin)/admin/actions';

// There is no mail server yet: the reply is saved and opened in your own mail app to send.
export default function ReplyForm({ id, email, reply }: { id: number; email: string; reply: string }) {
  const [text, setText] = useState(reply);
  return (
    <form action={saveMessage} onSubmit={() => { window.location.href = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent('Re: your message')}&body=${encodeURIComponent(text)}`; }}>
      <input type="hidden" name="id" value={id} />
      <textarea name="reply" className="input" placeholder="Write a reply" aria-label="Reply" required value={text} onChange={(e) => setText(e.target.value)} />
      <div className="actions" style={{ justifyContent: 'flex-end', marginTop: 12 }}><button type="button" className="btn" onClick={() => setText(reply)}>Cancel</button><button className="btn primary"><Icon name="mail" /> Send reply</button></div>
    </form>
  );
}

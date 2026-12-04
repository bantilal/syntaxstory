'use client';
// Maps component_key (set in the admin) to the tool component. Tool code loads only on its own page.
import dynamic from 'next/dynamic';
import type { Preset } from './photo-signature/PhotoSignatureTool';

const loading = () => <div className="card lg section muted">Loading tool...</div>;
const TOOLS = {
  emi: dynamic(() => import('./emi/EmiTool'), { loading }),
  sip: dynamic(() => import('./sip/SipTool'), { loading }),
  gst: dynamic(() => import('./gst/GstTool'), { loading }),
  fd: dynamic(() => import('./fd/FdTool'), { loading }),
  age: dynamic(() => import('./age/AgeTool'), { loading }),
  percentage: dynamic(() => import('./percentage/PercentageTool'), { loading }),
  'word-counter': dynamic(() => import('./word-counter/WordCounterTool'), { loading }),
  'image-resize': dynamic(() => import('./image-resize/ImageResizeTool'), { loading }),
  'image-compress': dynamic(() => import('./image-compress/ImageCompressTool'), { loading }),
  'pdf-merge': dynamic(() => import('./pdf-merge/PdfMergeTool'), { loading }),
};
const PhotoSignature = dynamic(() => import('./photo-signature/PhotoSignatureTool'), { loading });

export default function ToolRunner({ componentKey, presets }: { componentKey: string; presets: Preset[] }) {
  if (componentKey === 'photo-signature') return <PhotoSignature presets={presets} />;
  const Tool = TOOLS[componentKey as keyof typeof TOOLS];
  return Tool ? <Tool /> : <div className="well empty section">This tool is coming soon.</div>;
}

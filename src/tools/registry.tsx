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
const ImageConvert = dynamic(() => import('./image-convert/ImageConvertTool'), { loading });
const PdfToImage = dynamic(() => import('./pdf-to-image/PdfToImageTool'), { loading });
const ImageToPdf = dynamic(() => import('./image-to-pdf/ImageToPdfTool'), { loading });
const Currency = dynamic(() => import('./currency/CurrencyTool'), { loading });
const Qr = dynamic(() => import('./qr/QrTool'), { loading });
const QrDesign = dynamic(() => import('./qr-design/QrDesignTool'), { loading });
const QrStudio = dynamic(() => import('./qr-design/QrStudioTool'), { loading });
const LinkHub = dynamic(() => import('@/components/site/AccountApp'), { loading });
const PhotoSignature = dynamic(() => import('./photo-signature/PhotoSignatureTool'), { loading });

export default function ToolRunner({ componentKey, presets }: { componentKey: string; presets: Preset[] }) {
  // Keys can carry a setting after a colon, e.g. image-convert:jpg>png or qr:wifi.
  const [base, arg = ''] = componentKey.split(':');
  if (base === 'image-convert') { const [from, to] = arg.includes('>') ? arg.split('>') : ['', arg]; return <ImageConvert from={from} to={(to || 'png') as 'png'} />; }
  if (base === 'pdf-to-image') return <PdfToImage to={(arg || 'jpg') as 'jpg'} />;
  if (base === 'image-to-pdf') return <ImageToPdf from={arg} />;
  if (base === 'currency') { const [from, to] = arg.split('>'); return <Currency from={from || 'USD'} to={to || 'INR'} />; }
  if (base === 'qr') return <Qr type={(arg || undefined) as undefined} />;
  if (base === 'qr-design') return <QrDesign />;
  if (base === 'qr-studio') return <QrStudio />;
  if (base === 'link-hub') return <LinkHub />;
  if (componentKey === 'photo-signature') return <PhotoSignature presets={presets} />;
  const Tool = TOOLS[componentKey as keyof typeof TOOLS];
  return Tool ? <Tool /> : <div className="well empty section">This tool is coming soon.</div>;
}

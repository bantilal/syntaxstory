// Component key -> the website's tool component. Each tool loads only when opened.
import { lazy, Suspense } from 'react';
import { PRESETS, SITE } from './data';
import { openOutside } from './native';

const TOOLS = {
  emi: lazy(() => import('@/tools/emi/EmiTool')),
  sip: lazy(() => import('@/tools/sip/SipTool')),
  gst: lazy(() => import('@/tools/gst/GstTool')),
  fd: lazy(() => import('@/tools/fd/FdTool')),
  age: lazy(() => import('@/tools/age/AgeTool')),
  percentage: lazy(() => import('@/tools/percentage/PercentageTool')),
  'word-counter': lazy(() => import('@/tools/word-counter/WordCounterTool')),
  'image-resize': lazy(() => import('@/tools/image-resize/ImageResizeTool')),
  'image-compress': lazy(() => import('@/tools/image-compress/ImageCompressTool')),
  'pdf-merge': lazy(() => import('@/tools/pdf-merge/PdfMergeTool')),
};
const ImageConvert = lazy(() => import('@/tools/image-convert/ImageConvertTool'));
const PdfToImage = lazy(() => import('@/tools/pdf-to-image/PdfToImageTool'));
const ImageToPdf = lazy(() => import('@/tools/image-to-pdf/ImageToPdfTool'));
const Currency = lazy(() => import('@/tools/currency/CurrencyTool'));
const Qr = lazy(() => import('@/tools/qr/QrTool'));
const QrDesign = lazy(() => import('@/tools/qr-design/QrDesignTool'));
const QrStudio = lazy(() => import('@/tools/qr-design/QrStudioTool'));
const PhotoSignature = lazy(() => import('@/tools/photo-signature/PhotoSignatureTool'));

export function LinkPageCard() {
  return (
    <section className="card lg section">
      <h2>Your link page</h2>
      <p className="muted">One page and one QR code for your phone, WhatsApp, map and links. It needs an account and lives on the website.</p>
      <button type="button" className="btn primary block" onClick={() => openOutside(`${SITE}/account/`)}>Open on the website</button>
    </section>
  );
}

function pick(key: string) {
  // Keys can carry a setting after a colon, e.g. image-convert:jpg>png or qr:wifi.
  const [base, arg = ''] = key.split(':');
  if (base === 'image-convert') { const [from, to] = arg.includes('>') ? arg.split('>') : ['', arg]; return <ImageConvert from={from} to={(to || 'png') as 'png'} />; }
  if (base === 'pdf-to-image') return <PdfToImage to={(arg || 'jpg') as 'jpg'} />;
  if (base === 'image-to-pdf') return <ImageToPdf from={arg} />;
  if (base === 'currency') { const [from, to] = arg.split('>'); return <Currency from={from || 'USD'} to={to || 'INR'} />; }
  if (base === 'qr') return <Qr type={(arg || undefined) as undefined} />;
  if (base === 'qr-design') return <QrDesign />;
  if (base === 'qr-studio') return <QrStudio />;
  if (base === 'link-hub') return <LinkPageCard />;
  if (key === 'photo-signature') return <PhotoSignature presets={PRESETS as never} />;
  const Tool = TOOLS[key as keyof typeof TOOLS];
  return Tool ? <Tool /> : <p className="empty">This tool is coming soon.</p>;
}

export default function Runner({ toolKey }: { toolKey: string }) {
  return <Suspense fallback={<div className="card lg section muted">Loading tool...</div>}>{pick(toolKey)}</Suspense>;
}

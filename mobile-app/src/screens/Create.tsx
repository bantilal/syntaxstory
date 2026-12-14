import Runner from '../runner';
import { TopBar } from '../ui';

export default function Create() {
  return (
    <>
      <TopBar title="Create QR code" sub="Link, WhatsApp, Wi-Fi, location and more" />
      <div className="m-tool"><Runner toolKey="qr" /></div>
      <div className="m-list"><a className="m-row" href="#/tool/qr-template-studio"><span className="m-grow"><b>Design a QR poster</b><small>Templates, colours and print sizes</small></span></a></div>
    </>
  );
}

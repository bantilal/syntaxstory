// What is different on a real phone: saving files, the back button, outside links and the live rates.
// Uses the plugins of the Capacitor shell when the app runs inside it; in a browser it does nothing special.
import { SITE } from './data';
import { addFile } from './store';

const cap = () => (window as any).Capacitor;
export const isPhone = () => Boolean(cap()?.isNativePlatform?.());

const toBase64 = (blob: Blob) => new Promise<string>((ok, no) => {
  const r = new FileReader();
  r.onload = () => ok(String(r.result).split(',')[1]);
  r.onerror = () => no(r.error);
  r.readAsDataURL(blob);
});

/** Saves a made file and opens the share sheet, so it can go to Downloads, Drive, WhatsApp and so on. */
async function saveOnPhone(href: string, name: string) {
  const { Filesystem, Share } = cap().Plugins;
  const blob = await (await fetch(href)).blob();
  const saved = await Filesystem.writeFile({ path: name, data: await toBase64(blob), directory: 'CACHE' });
  addFile({ name, size: blob.size, at: Date.now() });
  await Share.share({ title: name, url: saved.uri }).catch(() => { /* share sheet closed */ });
}

export function setupNative() {
  // Every tool saves a file by clicking a hidden <a download>. Catch that in one place.
  const click = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function (this: HTMLAnchorElement) {
    if (this.download && /^(blob|data):/.test(this.href)) {
      if (isPhone()) { void saveOnPhone(this.href, this.download).catch(() => alert('The file could not be saved.')); return; }
      void fetch(this.href).then((r) => r.blob()).then((b) => addFile({ name: this.download, size: b.size, at: Date.now() })).catch(() => {});
    }
    click.call(this);
  };
  if (!isPhone()) return;
  // Currency rates come from the website; inside the app a relative address would not reach it.
  const original = window.fetch.bind(window);
  window.fetch = (input, init) => original(typeof input === 'string' && input.startsWith('/api/rates') ? SITE + input : input, init);
  cap().Plugins.App?.addListener('backButton', () => {
    if (location.hash && location.hash !== '#/home') history.back(); else cap().Plugins.App.exitApp();
  });
}

export function openOutside(url: string) {
  if (isPhone() && cap().Plugins.Browser) void cap().Plugins.Browser.open({ url });
  else window.open(url, '_blank', 'noopener');
}

// Extra content added on top of the first-run seed: QR tools, converters and guides.
// ensureContent() adds only what is missing (matched by slug), so it is safe on every start
// and never overwrites anything edited in /admin/.
import type { Query } from '../lib/db';

type Cat = [name: string, slug: string, h1: string, desc: string, seoTitle: string, seoDesc: string, icon: string, note: string];
export type PackTool = { cat: string; name: string; slug: string; key: string; icon: string; promise: string; title: string; desc: string; tag?: string; related: string; guide: string; faqs: [string, string][] };

const CATS: Cat[] = [
  ['QR Code', 'qr-code', 'QR code tools', 'Make QR codes for links, WhatsApp, Wi-Fi, UPI payments and contact cards, or build one page that holds all your links.',
    'Free QR Code Generator - WhatsApp, Wi-Fi, UPI, URL and More', 'Create free QR codes for websites, WhatsApp, Wi-Fi, UPI, email and contact cards. Download PNG or SVG. No sign-up, made in your browser.', 'qr',
    'QR codes here are static: the data is stored inside the picture, so they never expire and need no account. Test-scan every code before you print it.'],
];

/* ---------- picture converters ---------- */
const FMT: Record<string, { name: string; use: string; trait: string; caveat: string }> = {
  jpg: { name: 'JPG', use: 'photos and anything that must stay small', trait: 'JPG squeezes photos into small files by dropping detail the eye rarely notices', caveat: 'JPG has no transparency, so see-through areas become white, and every save loses a little quality' },
  png: { name: 'PNG', use: 'logos, screenshots, text and pictures with see-through areas', trait: 'PNG keeps every pixel exactly as it is and supports transparency', caveat: 'PNG files of photos can be several times bigger than JPG' },
  webp: { name: 'WebP', use: 'websites that want small, sharp pictures', trait: 'WebP is a newer format that usually makes smaller files than JPG or PNG at the same look, and it supports transparency', caveat: 'a few older apps, printers and government forms still do not accept WebP' },
};
const PAIRS: [string, string][] = [['jpg', 'png'], ['png', 'jpg'], ['webp', 'jpg'], ['webp', 'png'], ['jpg', 'webp'], ['png', 'webp']];

function convertTool(from: string, to: string): PackTool {
  const a = FMT[from], b = FMT[to], pair = `${a.name} to ${b.name}`;
  const others = PAIRS.filter(([f, t]) => !(f === from && t === to)).slice(0, 2).map(([f, t]) => `${f}-to-${t}`);
  return {
    cat: 'image', name: `${pair} converter`, slug: `${from}-to-${to}`, key: `image-convert:${from}>${to}`, icon: 'swap',
    promise: `Turn ${a.name} pictures into ${b.name} in one click.`, tag: 'New',
    title: `${pair} Converter - Free, No Upload, No Watermark`, desc: `Convert ${a.name} to ${b.name} online for free. Many files at once, no sign-up and no upload: pictures are converted inside your browser.`,
    related: `${others.join(',')},compress-image`,
    guide: `## How to convert ${pair}
1. Press the box above or drop your ${a.name} files on it. You can add up to 30 at once.
2. ${b.name === 'JPG' || b.name === 'WebP' ? 'Choose the quality. 90 percent looks the same as the original for most photos and keeps the file small.' : 'The output is lossless, so there is no quality setting to worry about.'}
3. Each converted picture appears in a list with its new size. Press **Download**, or **Download all** for the whole batch.

## Why people convert ${a.name} to ${b.name}
${b.name} is best for ${b.use}. ${b.trait}. If your picture is ${a.name} and a form, website or app asks for ${b.name}, this is the quickest fix.

## Good to know
- ${a.name}: ${a.trait}.
- Watch out: ${b.caveat}.
- Converting does not add detail. A blurry picture stays blurry in any format.
- Your files are never uploaded. The conversion uses your own device, so it is private and works even on a slow connection.

## Need something else?
Shrink the result with the [image compressor](/image/compress-image/), change its pixels with the [image resizer](/image/resize-image/), or put several pictures into one file with [image to PDF](/pdf/image-to-pdf/).`,
    faqs: [[`Is ${pair} conversion free?`, 'Yes. It is free, has no watermark and needs no sign-up.'], ['Are my pictures uploaded?', 'No. Conversion happens in your browser, so the files stay on your device.'], [`Will the ${b.name} look different?`, to === 'png' ? 'No. PNG is lossless, so you get the same pixels. The file may be larger.' : 'At 90 percent quality the difference is hard to see. Lower quality gives a smaller file.']],
  };
}

const imageConverter: PackTool = {
  cat: 'image', name: 'Image format converter', slug: 'image-converter', key: 'image-convert:png', icon: 'swap', tag: 'New',
  promise: 'Convert between JPG, PNG, WebP and BMP.',
  title: 'Image Converter - JPG, PNG, WebP, BMP Online Free', desc: 'Convert any picture to JPG, PNG, WebP or BMP for free. Batch convert, adjust quality, and keep your files private in your browser.',
  related: 'jpg-to-png,png-to-jpg,compress-image',
  guide: `## How to convert an image format
1. Pick the format you want under **Convert to**: JPG, PNG, WebP or BMP.
2. For JPG and WebP, set the quality. Higher quality means a bigger file.
3. Drop your pictures in the box. The tool opens JPG, PNG, WebP, GIF, BMP and AVIF files.
4. Download each result, or use **Download all**.

## Which format should you choose?
- **JPG** for photos, social media and email. Small files, no transparency.
- **PNG** for logos, screenshots and graphics with sharp text or see-through areas.
- **WebP** for websites. Smaller than both, but a few older apps cannot open it.
- **BMP** only when an old program asks for it. BMP is not compressed, so files are very large.

## Private by design
Everything runs inside your browser tab. Nothing is sent to a server, which makes this safe for ID cards, certificates and other personal pictures.

## Related tools
Reduce the size with the [image compressor](/image/compress-image/), change pixels with the [image resizer](/image/resize-image/), or build a PDF with [image to PDF](/pdf/image-to-pdf/).`,
  faqs: [['Which image formats can I convert?', 'You can open JPG, PNG, WebP, GIF, BMP and AVIF files, and save as JPG, PNG, WebP or BMP.'], ['Can I convert many files together?', 'Yes. Add up to 30 at once and download them one by one or all together.'], ['Is the quality reduced?', 'PNG and BMP keep every pixel. JPG and WebP let you choose the quality.']],
};

/* ---------- PDF and picture tools ---------- */
const pdfToImage = (to: 'jpg' | 'png'): PackTool => {
  const N = to.toUpperCase(), other = to === 'jpg' ? 'png' : 'jpg';
  return {
    cat: 'pdf', name: `PDF to ${N}`, slug: `pdf-to-${to}`, key: `pdf-to-image:${to}`, icon: 'image', tag: 'New',
    promise: `Save every PDF page as a ${N} picture.`,
    title: `PDF to ${N} Converter - Free, Private, No Upload`, desc: `Convert each page of a PDF to a ${N} picture for free. High quality, no watermark, and your PDF never leaves your device.`,
    related: `pdf-to-${other},image-to-pdf,merge-pdf`,
    guide: `## How to convert a PDF to ${N}
1. Drop your PDF on the box above, or press it to browse.
2. Choose the quality. **High** is a good default. Pick **Very high** if you will print the pictures or need small text to stay sharp.
3. Press **Convert to ${N}**. Pages appear one by one as they finish.
4. Download a single page, or use **Download all** to save every page.

## What you get
Each PDF page becomes one ${N} picture with a white background. A 10 page PDF gives 10 pictures named after your file, for example *report-page-1.${to}*.

## When to use ${N}
${to === 'jpg' ? 'JPG files are small, so they are easy to share on WhatsApp, upload to forms or add to a presentation. Choose this for pages with photos.' : 'PNG keeps text and lines crisp, so it suits scanned forms, certificates and pages that are mostly text. Files are larger than JPG.'}

## Tips
- Large scans can take a few seconds per page on a phone. Keep the tab open until it finishes.
- Password protected PDFs must be unlocked first.
- Limits: 150 pages and 60 MB per file, so your device does not run out of memory.
- Nothing is uploaded. The PDF is read with your browser, which keeps private documents private.

## Related tools
Need the opposite? Use [image to PDF](/pdf/image-to-pdf/). To join files first, try the [PDF merger](/pdf/merge-pdf/). To make the pictures smaller, use the [image compressor](/image/compress-image/).`,
    faqs: [[`How do I save a PDF as ${N}?`, `Drop the PDF here, press Convert to ${N} and download the pages.`], ['Is there a page limit?', 'You can convert up to 150 pages and 60 MB at a time.'], ['Is my PDF uploaded anywhere?', 'No. The conversion runs entirely in your browser.']],
  };
};

const imageToPdf = (from = ''): PackTool => {
  const N = from ? from.toUpperCase() : 'Image';
  return {
    cat: 'pdf', name: `${N} to PDF`, slug: from ? `${from}-to-pdf` : 'image-to-pdf', key: from ? `image-to-pdf:${from}` : 'image-to-pdf', icon: 'file', tag: 'New',
    promise: from ? `Turn ${N} pictures into one PDF.` : 'Combine pictures into one PDF, in your order.',
    title: from ? `${N} to PDF Converter - Free, Merge Many, No Upload` : 'Image to PDF Converter - JPG, PNG to PDF Free', desc: `Convert ${from ? N : 'JPG, PNG and WebP'} pictures into one PDF for free. Choose page size and order. No watermark, no upload.`,
    related: from ? 'pdf-to-jpg,merge-pdf,compress-image' : 'jpg-to-pdf,png-to-pdf,pdf-to-jpg',
    guide: `## How to make a PDF from ${from ? `${N} pictures` : 'pictures'}
1. Add your ${from ? N : 'JPG, PNG or WebP'} pictures. You can add more at any time.
2. Drag them into the order you want, or use the arrow buttons. One picture becomes one page.
3. Choose the page size: **A4**, **Letter** or **Same as picture**. Add a margin if you like a border.
4. Press **Create PDF**. The file downloads straight to your device.

## Common uses
- Scanned documents from your phone camera, joined into one file for an online form.
- Certificates, ID proofs and mark sheets that a website wants as a single PDF.
- Photos for a school or office project, ready to print.

## Tips for a clean PDF
- Photograph documents in good light, flat, with the whole page in view.
- Use **A4** for official forms in India. **Same as picture** keeps the exact shape of each photo.
- If the PDF is too big for an upload limit, shrink each picture first with the [image compressor](/image/compress-image/).
- Your pictures are never uploaded. The PDF is built on your device.

## Related tools
Join PDFs with the [PDF merger](/pdf/merge-pdf/), or turn pages back into pictures with [PDF to JPG](/pdf/pdf-to-jpg/).`,
    faqs: [[`How do I convert ${from ? N : 'a photo'} to PDF?`, 'Add the pictures, set the order and page size, then press Create PDF.'], ['Can I put many pictures in one PDF?', 'Yes. Each picture becomes one page, in the order you set.'], ['Is the PDF watermarked?', 'No. There is no watermark and no sign-up.']],
  };
};

/* ---------- QR tools ---------- */
type Q = { slug: string; name: string; key: string; icon: string; promise: string; what: string; steps: string[]; uses: string[]; tip: string; faq: [string, string][] };
const QRS: Q[] = [
  { slug: 'qr-code-generator', name: 'QR code generator', key: 'qr', icon: 'qr', promise: 'One tool for every kind of QR code.', what: 'any kind of QR code',
    steps: ['Choose what the QR should open: a website, WhatsApp chat, phone call, email, Wi-Fi, UPI payment, contact card, map location or social profile.', 'Fill in the details. The QR code updates as you type.', 'Open **Colours and size** if you want your own colours, a bigger picture or stronger error correction.', 'Download the **PNG** for screens and print, or the **SVG** for banners and visiting cards.'],
    uses: ['A link on a poster, menu or flyer.', 'A WhatsApp chat button on a shop counter.', 'A Wi-Fi code for guests.', 'A UPI payment code for a small business.'], tip: 'Make the code at least 2 cm wide when printed and keep a plain border around it.',
    faq: [['Is the QR code free?', 'Yes. There is no limit, no watermark and no sign-up.'], ['Does the QR code expire?', 'No. The information is stored inside the picture itself, so it works for as long as the destination exists.']] },
  { slug: 'website-qr-code', name: 'Website QR code generator', key: 'qr:url', icon: 'link', promise: 'Make a QR code for any web link.', what: 'a website link',
    steps: ['Paste or type the web address. If you leave out https://, it is added for you.', 'Check the preview. Long links make dense codes, so use a short link if you can.', 'Pick a colour if you want, then download PNG or SVG.'],
    uses: ['Menus, posters and shop windows.', 'Visiting cards that open your portfolio.', 'Presentation slides that link to extra material.'], tip: 'Open the link yourself before printing, because the code cannot be changed later.',
    faq: [['Can I make a QR code for a Google Form or Drive file?', 'Yes. Paste the share link. Make sure the file is shared as "anyone with the link".'], ['Why does a long link make a crowded QR?', 'More characters need more squares. Shorten the link to get a simpler, easier to scan code.']] },
  { slug: 'whatsapp-qr-code-generator', name: 'WhatsApp QR code generator', key: 'qr:whatsapp', icon: 'phone', promise: 'Open a WhatsApp chat with one scan.', what: 'a WhatsApp chat',
    steps: ['Enter the WhatsApp number with country code and no plus sign or spaces. For India that is 91 followed by the ten digit number.', 'Add a ready message if you like, such as "Hi, I want to order".', 'Download the QR. Anyone who scans it opens a chat with you, with your message filled in.'],
    uses: ['Shops and salons taking orders or bookings.', 'Visiting cards and pamphlets.', 'Product packaging for support.'], tip: 'Use a business number you are happy to share publicly, because anyone can message it.',
    faq: [['Does the person need to save my number?', 'No. The chat opens directly, without saving the contact.'], ['Can I change the message later?', 'Not in the same code. Make a new QR if the number or message changes.']] },
  { slug: 'wifi-qr-code-generator', name: 'Wi-Fi QR code generator', key: 'qr:wifi', icon: 'bolt', promise: 'Let guests join Wi-Fi without typing.', what: 'Wi-Fi login details',
    steps: ['Type the exact network name (SSID). Capital letters matter.', 'Choose the security type. Most home routers use WPA / WPA2.', 'Enter the password, or choose **No password** for an open network.', 'Print the QR and place it where guests sit. They scan it with their phone camera and tap Join.'],
    uses: ['Homes, cafes and offices that share Wi-Fi.', 'Rental rooms and guest houses.', 'Events and co-working spaces.'], tip: 'The password is stored inside the QR in plain form, so anyone who scans it can read it. Use a guest network for public places.',
    faq: [['Does it work on iPhone and Android?', 'Yes. Both open the camera or Google Lens and offer to join the network.'], ['If I change the password, does the QR still work?', 'No. Make a new QR after changing the Wi-Fi password.']] },
  { slug: 'upi-qr-code-generator', name: 'UPI payment QR code generator', key: 'qr:upi', icon: 'rupee', promise: 'A QR that opens any UPI app to pay you.', what: 'a UPI payment request',
    steps: ['Enter your UPI ID (for example name@bank) and the name that should appear to the payer.', 'Add an amount if every payment is the same, or leave it empty so the payer types it.', 'Add a short note if you want, such as "Order 24".', 'Download and print. Customers scan it with any UPI app.'],
    uses: ['Small shops, tea stalls and tuition teachers.', 'Collecting a fixed fee or donation.', 'Rent and club payments.'], tip: 'Test with a one rupee payment first and check the name shown. This tool only builds the code and never touches your money.',
    faq: [['Is this an official bank QR?', 'No. It is a standard UPI payment link in QR form. Businesses that need settlement reports should use the QR from their bank.'], ['Does the payment go through this website?', 'No. The payment happens in your UPI app and bank. This site only creates the picture.']] },
  { slug: 'vcard-qr-code-generator', name: 'vCard QR code generator', key: 'qr:vcard', icon: 'users', promise: 'Share your contact card with a scan.', what: 'a contact card',
    steps: ['Enter your name, then add phone, email, company, title, website and address as needed.', 'Check that the details are right. They are stored in the QR itself.', 'Download the QR and place it on your visiting card or email signature.', 'Phones show a **Save contact** option after scanning.'],
    uses: ['Visiting cards and conference badges.', 'Email signatures.', 'Shop and office counters.'], tip: 'More details make a denser QR. Keep to the essentials so it scans quickly.',
    faq: [['Can I update the contact later?', 'Not in the same code. For a page you can edit, use the [contact links page](/qr-code/link-hub/).'], ['Which fields are required?', 'Only the name. Add the rest as you like.']] },
  { slug: 'email-qr-code-generator', name: 'Email QR code generator', key: 'qr:email', icon: 'mail', promise: 'Open a ready email with one scan.', what: 'an email',
    steps: ['Enter the email address.', 'Add a subject and message if you want them filled in for the sender.', 'Download the QR. Scanning opens the email app with everything ready.'],
    uses: ['Feedback and support requests.', 'Job applications.', 'Event registration by email.'], tip: 'A clear subject line helps you sort the replies.',
    faq: [['Which email app opens?', 'The one set as default on the phone, such as Gmail or Mail.']] },
  { slug: 'phone-qr-code-generator', name: 'Phone number QR code generator', key: 'qr:phone', icon: 'phone', promise: 'Start a call with one scan.', what: 'a phone number',
    steps: ['Type the phone number with country code, for example +91 98765 43210.', 'Download the QR.', 'Scanning opens the dialer with your number ready to call.'],
    uses: ['Emergency or helpline numbers on notice boards.', 'Delivery and taxi stands.', 'Lost and found tags.'], tip: 'Print the number in words next to the QR for people without a scanner.',
    faq: [['Does it call automatically?', 'No. It opens the dialer and the person presses call.']] },
  { slug: 'sms-qr-code-generator', name: 'SMS QR code generator', key: 'qr:sms', icon: 'bell', promise: 'Open a ready text message with one scan.', what: 'a text message',
    steps: ['Enter the phone number.', 'Type the message you want filled in.', 'Download the QR. Scanning opens the messages app with your text ready to send.'],
    uses: ['Missed-call or keyword campaigns.', 'Opt-in for updates.', 'Quick booking requests.'], tip: 'Keep the message short and tell people to press send.',
    faq: [['Does it send the message by itself?', 'No. The person must press send.']] },
  { slug: 'text-qr-code-generator', name: 'Text QR code generator', key: 'qr:text', icon: 'text', promise: 'Turn any text into a QR code.', what: 'plain text',
    steps: ['Type or paste your text, up to 1000 characters.', 'Download the QR.', 'Scanning shows the text on the phone.'],
    uses: ['Short notes, serial numbers and codes.', 'Treasure hunts and classroom activities.', 'Labels for boxes and shelves.'], tip: 'Short text gives a simple, fast QR.',
    faq: [['How much text fits?', 'Up to 1000 characters here. Shorter is easier to scan.']] },
  { slug: 'location-qr-code-generator', name: 'Location QR code generator', key: 'qr:location', icon: 'home', promise: 'Open a place in the map app.', what: 'a map location',
    steps: ['Find the latitude and longitude. In Google Maps, press and hold on the spot and copy the two numbers shown.', 'Enter them in the boxes.', 'Download the QR. Scanning opens the map app at that point.'],
    uses: ['Shop and event venue directions.', 'Meeting points and parking spots.', 'Field survey markers.'], tip: 'India is roughly latitude 8 to 37 and longitude 68 to 97, so check the numbers are in order.',
    faq: [['What if I only have an address?', 'Use the website QR with a Google Maps link to the place instead.']] },
  { slug: 'social-media-qr-code-generator', name: 'Social media QR code generator', key: 'qr:social', icon: 'share', promise: 'Link to your Instagram, YouTube and more.', what: 'a social profile',
    steps: ['Choose the network, such as Instagram, YouTube, Facebook or Snapchat.', 'Type your username only, without the @ sign.', 'Download the QR. Scanning opens your profile in the app or browser.'],
    uses: ['Visiting cards and stickers.', 'Shop counters and packaging.', 'Streams, videos and posters.'], tip: 'Want several profiles behind one code? Use the [contact links page](/qr-code/link-hub/).',
    faq: [['Can I put many profiles in one QR?', 'Yes. Use the contact links page, which gives one link and one QR for all your profiles.']] },
];

function qrTool(x: Q): PackTool {
  const generic = x.slug === 'qr-code-generator';
  return {
    cat: 'qr-code', name: x.name, slug: x.slug, key: x.key, icon: x.icon, tag: 'New', promise: x.promise,
    title: `${x.name} - Free, No Sign-up, PNG and SVG`, desc: `Create a free QR code for ${x.what}. Download PNG or SVG, pick your colours, and make it in your browser with no sign-up.`,
    related: generic ? 'link-hub,whatsapp-qr-code-generator,wifi-qr-code-generator' : `qr-code-generator,link-hub,${['whatsapp', 'wifi', 'upi'].map((k) => `${k}-qr-code-generator`).filter((s) => s !== x.slug).slice(0, 1).join('')}`,
    guide: `## How to make ${generic ? 'a QR code' : `a QR code for ${x.what}`}
${x.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}

## Where it helps
${x.uses.map((u) => `- ${u}`).join('\n')}

## Tips for a QR that always scans
- Dark code on a light background works best. Avoid light colours on dark.
- Keep a plain border of at least four squares around the code.
- Print it at 2 cm or larger, and test-scan with two phones before you print many copies.
- ${x.tip}
- Choose higher **error correction** if the code will be scratched, folded or printed on a rough surface.

## PNG or SVG?
**PNG** is a normal picture, ideal for screens, WhatsApp and documents. **SVG** is drawn with lines, so it stays sharp at any size, which is best for banners, boards and professional printing.

## Private and free
The code is made inside your browser. What you type is never sent to our servers. These are static QR codes: the information lives inside the picture, so they do not expire and there is nothing to subscribe to.

## More QR tools
Try the [QR code generator](/qr-code/qr-code-generator/) for every type, or build one page for all your links with the [contact links page](/qr-code/link-hub/).`,
    faqs: x.faq,
  };
}

const linkHub: PackTool = {
  cat: 'qr-code', name: 'Contact links page and QR', slug: 'link-hub', key: 'link-hub', icon: 'link', tag: 'New',
  promise: 'One link and one QR for WhatsApp, calls, Instagram and more, with tracking.',
  title: 'One Link for All Social Media and Contacts - Free Link in Bio, QR and Tracking', desc: 'Make one page with your WhatsApp, phone, Instagram, Snapchat and website links, a QR that can open WhatsApp directly, and see views, scans and taps. Free.',
  related: 'qr-code-designer,qr-code-generator,vcard-qr-code-generator',
  guide: `## What is a contact links page?
It is one small web page that holds all the ways to reach you: WhatsApp, phone call, email, Instagram, Snapchat, Facebook, LinkedIn, YouTube, Telegram, your website and a map location. You share a single link or QR code, and the visitor taps the option they want.

## How to create yours
1. **Create a free account.** Enter your name, email and password. We send a 6 digit code to your email. Only verified, real email addresses can sign in.
2. Press **New page**, add your name and a short headline.
3. Choose a **page name**. It becomes your link, for example *quicktoolbox.numskillz.in/u/ravi/*.
4. Add your links. Pick the type, then type only the number or username. The tool builds a safe, correct link for you.
5. Choose what happens when someone scans your QR: open your page, or go **straight to WhatsApp**, a call or any other link.
6. Press **Save page**, then design a printable QR poster in the next step.

## Track what happens
Your dashboard shows page views, QR scans and link taps, a 14 day chart, and how many taps each link got. You can see whether customers prefer WhatsApp, calls or Instagram.

## Edit any time
Change links, colours or the QR behaviour whenever you like. The link and the QR code stay the same, so printed posters never go out of date.

## What visitors see
A clean mobile page with big buttons. They can tap **WhatsApp** to start a chat, **Call** to dial, **Save contact** to store your number, or **Share** to pass your page on.

## Who it is for
- Shops, salons, clinics and freelancers who want customers to reach them in one tap.
- Creators who want one link for every platform.
- Students and job seekers who want a simple digital visiting card.

## Privacy
Pages are public by design, so add only what you want to share. Your email is used only for sign-in and is never shown. Pages are not listed in search engines.

## Related tools
Make a banner or stand with the [QR code designer](/qr-code/qr-code-designer/). For a one-time contact card, use the [vCard QR generator](/qr-code/vcard-qr-code-generator/).`,
  faqs: [['Is it free?', 'Yes. You need a free account with a verified email, and you can make up to 5 pages.'], ['Why do I need a verified email?', 'It keeps pages safe from spam and lets you recover your account. We send a 6 digit code once.'], ['Can the QR open WhatsApp directly?', 'Yes. In the page settings, choose "Go straight to WhatsApp". Every scan is still counted.'], ['Does the QR change when I edit?', 'No. The QR always opens the latest version of your page, so you can update links without reprinting.']],
};

const qrStudio: PackTool = {
  cat: 'qr-code', name: 'QR code template studio: design your own poster, stand and banner', slug: 'qr-template-studio', key: 'qr-studio', icon: 'image', tag: 'New',
  promise: 'Pick a template, see your design live, then download a print-ready QR poster.',
  title: 'QR Code Template Maker - Design Poster, Table Stand and Banner Online', desc: 'Choose from ready QR code templates, add your shop photo, text and colours, preview live and download a print-ready PDF, PNG, JPG or WebP. Free, no upload.',
  related: 'qr-code-designer,link-hub,whatsapp-qr-code-generator,upi-qr-code-generator',
  guide: `## How to design your own QR template
1. Paste the link the QR should open, for example your website, menu, Google Maps or WhatsApp link. The preview works before you paste it, so you can look at the templates first.
2. In the **Template** tab choose a **print size** and one of the layouts. Every layout is drawn live with your own text, colours and picture, so you see the real result before you pick.
3. In the **Text** tab type your shop name, a short heading such as "Scan to order", one small line and the words near the QR. Choose modern, classic, friendly or techy lettering.
4. In the **Colours** tab pick a ready colour set or set your own background, accent and text colours. Choose a square or dotted QR.
5. In the **Photo** tab add a picture of your shop or product. JPG, PNG, WebP, GIF and BMP all work.
6. Download the **PDF** for the print shop, or PNG, JPG and WebP for WhatsApp and screens.

## The five templates
- **Classic**: a wide picture on top, your heading, then the QR. Works for almost every shop.
- **Full photo**: your picture fills the page under a soft colour layer. Good for food, salons and showrooms.
- **Clean**: a round badge with your picture or first letter, lots of space and a thin border. Good for offices and visiting cards.
- **Frame**: a coloured border with a button under the QR. Strong on a counter or a window.
- **Side QR**: text on the left, QR on the right. Easy to read from a distance on A5 and A4.

## Which size should I print?
- **Sticker (5 × 5 cm)** for packaging, bills and bottles.
- **Visiting card (9 × 5.5 cm)** for your contact details.
- **Table stand (10 × 15 cm)** for cafe and restaurant tables.
- **A5 and A4** for counters, notice boards and walls.
- **Wide banner (60 × 20 cm)** for shop fronts and stalls.

## Make the QR easy to scan
- Keep the QR at least 2 cm wide on print.
- Do not cover the white border around the QR.
- Use strong contrast between the text and the background.
- Order one test print and scan it with two phones before printing many.

## Want to count scans?
This studio works for any link, and the QR is fixed once printed. If you want to see how many people scanned, change where it goes later, or open WhatsApp directly, make a free account. The same templates are inside your account, and the QR opens our address first, counts the scan and sends people on.

## Private
Your picture and text stay in your browser. Nothing is uploaded.`,
  faqs: [['Is the template studio free?', 'Yes. There is no sign-up and no watermark.'], ['Can I use my own shop photo?', 'Yes. Add a JPG, PNG, WebP, GIF or BMP picture. It stays on your device and is never uploaded.'], ['Which file should I give the print shop?', 'Give them the PDF. It is made at the exact paper size you chose.'], ['Why can I not download before I paste a link?', 'Until then the QR is only a sample. The download unlocks as soon as you paste a real web link, so you never print the wrong QR by mistake.'], ['Can I change the design later?', 'In a free account your design is saved with each page, and the QR keeps working when you change your links.']],
};

const qrDesigner: PackTool = {
  cat: 'qr-code', name: 'QR code designer for posters, stands and banners', slug: 'qr-code-designer', key: 'qr-design', icon: 'image', tag: 'New',
  promise: 'Add your shop picture and print a QR poster, stand, card or banner.',
  title: 'QR Code Poster and Banner Maker - Add Your Shop Photo, Print Ready', desc: 'Design a printable QR code poster, table stand, visiting card or banner with your shop or product picture. Download PNG, JPG, WebP or PDF.',
  related: 'qr-template-studio,link-hub,qr-code-generator,whatsapp-qr-code-generator',
  guide: `## How to design a QR poster
1. Paste the link the QR should open, for example your website, menu or WhatsApp link.
2. Choose a **print size**: sticker (5 cm), visiting card, table stand (10 × 15 cm), A5 flyer, A4 poster or a wide banner (60 × 20 cm).
3. Type your shop name, a big heading such as "Scan to order", and a small line.
4. Press **Add picture** and choose a photo of your shop or product. JPG, PNG, WebP, GIF, BMP and more all work.
5. Pick a colour set or your own colours, and a square or dotted QR style.
6. Download as **PDF** for the print shop, or PNG, JPG or WebP for screens and WhatsApp.

## Printing it well
- Table stands and cards are small, so they print cheaply at any local shop.
- Use the PDF: it is saved at the real paper size.
- Order one test copy and scan it with two phones before printing many.
- Keep the QR at least 2 cm wide, and do not cover its white border.

## Want scans counted?
This designer works for any link. If you want to see how many people scanned, or have the QR open WhatsApp directly, make a free account and use the [contact links page](/qr-code/link-hub/). Its QR goes through our address, counts every scan, then sends people on.

## Private
Your picture and text stay in your browser. Nothing is uploaded.`,
  faqs: [['Which picture formats can I use?', 'JPG, PNG, WebP, GIF, BMP and other formats your browser can open.'], ['Which size should I choose?', 'Use the table stand or A5 for counters, A4 for walls, a sticker for packaging, and the wide banner for shop fronts.'], ['Can the print shop use the file?', 'Yes. The PDF is made at the exact paper size, ready to print.']],
};

/* ---------- richer guides for the first tools ---------- */
const GUIDE_UPDATES: Record<string, string> = {
  'resize-image': `## How to resize an image
1. Press the box above and choose a JPG, PNG or WebP picture, or drop it in.
2. Type the new **width** or **height** in pixels, or choose a percent. Keep the link button on so the picture is not stretched.
3. Press **Resize** and download the new file.

## Pixels, not KB
Resizing changes the number of pixels (for example 4000 × 3000 down to 1200 × 900). A smaller picture almost always has a smaller file size too. If you need an exact size in KB, use the [image compressor](/image/compress-image/).

## Common sizes
- WhatsApp status and Instagram posts: 1080 pixels wide.
- Website banners: 1200 to 1920 pixels wide.
- Passport style photos and exam forms: see the [photo and signature resizer](/student/photo-signature-resizer/).

## Quality
Making an image smaller keeps it sharp. Making it larger than the original cannot add detail and may look soft.

## Privacy
The picture is drawn on a canvas inside your browser. It is not sent to any server. Need another format? Try the [image converter](/image/image-converter/).`,
  'compress-image': `## How target-size compression works
1. Add a JPG, PNG or WebP picture.
2. Set the **target size** in KB with the slider or by typing, for example 50 or 100.
3. Press **Compress** and download the result.

The tool saves the picture as JPEG at many quality levels and picks the best one that fits your limit. If quality alone is not enough, it also reduces the dimensions step by step until it fits.

## Tips for a better result
- Start from the original photo, not a screenshot of it.
- Crop extra background first so more detail survives.
- Transparent areas become white in JPEG output.
- For exact pixel sizes as well as KB, use the [photo and signature resizer](/student/photo-signature-resizer/).

## Common limits
Many forms ask for photos under 50 KB, 100 KB or 200 KB, and signatures under 20 KB. Always check the notice for your form.

## Privacy
Compression happens in your browser, so your photo never leaves your device. To change the file type instead, use the [image converter](/image/image-converter/).`,
  'merge-pdf': `## How to merge PDF files
1. Press the box above and add two or more PDF files, or drop them in.
2. Drag the rows, or use the arrow buttons, to set the order. The first row becomes the first pages.
3. Press **Merge PDFs**. The combined file downloads to your device.

## Handy uses
- Join an application form with its supporting documents.
- Combine scanned pages into one file.
- Put invoices for a month into a single PDF.
Have photos instead of PDFs? Use [image to PDF](/pdf/image-to-pdf/) first.

## Limits
Each file can be up to 50 MB. Very large files use a lot of memory on phones. Password protected PDFs need to be unlocked first.

## Privacy
The merge runs entirely on your device, so bank statements and ID proofs are never uploaded. To turn pages into pictures, use [PDF to JPG](/pdf/pdf-to-jpg/).`,
};

/* ---------- guides (blog) ---------- */
type Post = { title: string; slug: string; cat: string; tool: string; excerpt: string; body: string };
const POSTS: Post[] = [
  { title: 'How to convert JPG to PNG without losing quality', slug: 'convert-jpg-to-png', cat: 'Image', tool: 'jpg-to-png', excerpt: 'When PNG is the right choice, and how to convert in a few seconds.', body: `JPG and PNG are the two most common picture formats. They work in different ways, so it helps to know when to switch.

## What is the difference?
**JPG** shrinks a photo by throwing away detail you rarely notice. **PNG** keeps every pixel and can have a see-through background. That is why logos, screenshots and pictures with text are usually PNG, and holiday photos are usually JPG.

## When should you convert JPG to PNG?
- A website or app asks for a PNG file.
- You want to edit a picture many times without losing quality on each save.
- You need a transparent background after removing the background in another app.

## Steps
1. Open the [JPG to PNG converter](/image/jpg-to-png/).
2. Drop your pictures in the box.
3. Press **Download** next to each result.

## One honest warning
Converting a JPG to PNG does not bring back detail that JPG already removed. It only stops further loss. The PNG will also be bigger, sometimes three to five times. If size matters, go the other way with [PNG to JPG](/image/png-to-jpg/) or shrink the file with the [image compressor](/image/compress-image/).

## Keep it private
The converter works in your browser, so personal pictures such as ID cards are never uploaded.` },
  { title: 'JPG vs PNG vs WebP: which image format should you use?', slug: 'jpg-vs-png-vs-webp', cat: 'Image', tool: 'image-converter', excerpt: 'A plain comparison of the three formats, with a quick rule for each situation.', body: `Picking the wrong picture format can make a website slow or a logo blurry. Here is the short version.

## JPG
Best for **photos**. Files are small and every phone and app opens them. Downsides: no transparency, and each re-save loses a little quality.

## PNG
Best for **logos, screenshots, icons and text**. It is lossless and supports transparent backgrounds. Downside: photos make big files.

## WebP
Best for **websites**. At the same look, WebP files are often 25 to 35 percent smaller than JPG or PNG, and it handles transparency. Downside: some older apps, printers and government forms do not accept it.

## A simple rule
- Sending a photo on WhatsApp or email: JPG.
- Uploading a logo or screenshot: PNG.
- Publishing pictures on your own website: WebP, with JPG as backup.
- A form says "JPG only": convert with the [image converter](/image/image-converter/).

## How to switch formats
Use the [WebP to JPG converter](/image/webp-to-jpg/) when a download will not open, or [JPG to WebP](/image/jpg-to-webp/) to make website pictures lighter. Both run on your device and add no watermark.` },
  { title: 'How to convert a PDF to JPG on mobile and laptop', slug: 'convert-pdf-to-jpg', cat: 'PDF', tool: 'pdf-to-jpg', excerpt: 'Save PDF pages as pictures in a minute, without installing anything.', body: `Sometimes a form asks for a JPG, but all you have is a PDF. You can fix that without installing software.

## Steps
1. Open [PDF to JPG](/pdf/pdf-to-jpg/) in your browser.
2. Drop the PDF in the box.
3. Choose **High** quality and press **Convert to JPG**.
4. Download one page, or all pages.

## Which quality should I pick?
- **Normal** is fine for reading on a screen.
- **High** is the best default for forms and sharing.
- **Very high** is for printing or tiny text, but files are bigger.

## JPG or PNG?
JPG makes smaller files and suits pages with photos. PNG keeps text sharper, so try [PDF to PNG](/pdf/pdf-to-png/) for scanned forms that are mostly text.

## If the file is too big
Shrink each picture with the [image compressor](/image/compress-image/), or put them back together in one smaller file with [image to PDF](/pdf/image-to-pdf/).

## Is it safe?
Yes. The PDF is read by your browser and not uploaded, so bank statements and certificates stay on your device.` },
  { title: 'How to combine photos into a single PDF', slug: 'combine-photos-into-pdf', cat: 'PDF', tool: 'image-to-pdf', excerpt: 'Turn phone photos of documents into one tidy PDF for online forms.', body: `Online applications often want one PDF, but your documents are photos on your phone. Here is how to join them.

## Before you start
- Take photos in good light, with the whole page in view.
- Keep the phone flat above the page to avoid slanted edges.
- Rename the files 1, 2, 3 so they are easy to order.

## Steps
1. Open [image to PDF](/pdf/image-to-pdf/).
2. Add all the photos.
3. Drag them into the right order.
4. Choose **A4** for official forms, with a small margin.
5. Press **Create PDF**.

## Fixing a PDF that is too large
Many portals have a size limit such as 200 KB or 1 MB. Shrink each photo first with the [image compressor](/image/compress-image/), then create the PDF. If you already have several PDFs, join them with the [PDF merger](/pdf/merge-pdf/).

## Privacy
The PDF is made on your device. Nothing is uploaded, which matters for Aadhaar copies, mark sheets and other personal documents.` },
  { title: 'How to make a WhatsApp QR code for your business', slug: 'whatsapp-qr-code-for-business', cat: 'QR Code', tool: 'whatsapp-qr-code-generator', excerpt: 'Let customers start a chat with you by scanning a code.', body: `A WhatsApp QR code opens a chat with your number as soon as someone scans it. Customers do not need to type or save your number.

## Steps
1. Open the [WhatsApp QR code generator](/qr-code/whatsapp-qr-code-generator/).
2. Enter your number with country code, for India 91 then ten digits.
3. Add a ready message, for example "Hi, I want to place an order".
4. Download the PNG or SVG.

## Where to put it
- On your shop counter, door or window.
- On packaging, bills and pamphlets.
- On your visiting card, next to your name.
- On social media posters.

## Tips
- Print at 2 cm or more with a plain border.
- Write "Scan to chat on WhatsApp" under the code.
- Use a business number, because anyone can message it.

## Want more than WhatsApp?
Put WhatsApp, call, Instagram and your website behind one code with the [contact links page](/qr-code/link-hub/), so customers choose how to reach you.` },
  { title: 'How to share your Wi-Fi password with a QR code', slug: 'share-wifi-with-qr-code', cat: 'QR Code', tool: 'wifi-qr-code-generator', excerpt: 'Guests scan once and join. No more spelling out long passwords.', body: `Reading out a long Wi-Fi password is slow and easy to get wrong. A QR code lets guests join in one tap.

## Steps
1. Open the [Wi-Fi QR code generator](/qr-code/wifi-qr-code-generator/).
2. Type the exact network name. Capital letters matter.
3. Choose the security type, usually WPA / WPA2.
4. Enter the password and download the code.
5. Print it and stick it on a frame or the fridge.

## How guests use it
On most phones, the camera app recognises the code and shows a **Join network** button. No typing is needed.

## Keep it safe
The password is inside the QR in readable form. Anyone who scans it learns the password. At a cafe or office, make a **guest network** with its own password and use that one in the code.

## When you change the password
The old QR stops working. Make a new one and replace the printout.` },
  { title: 'How to create a UPI payment QR code for your shop', slug: 'upi-qr-code-for-shop', cat: 'QR Code', tool: 'upi-qr-code-generator', excerpt: 'Build a QR that opens any UPI app with your ID filled in.', body: `If you are a small seller or teacher, a printed UPI QR lets people pay you without typing your ID.

## Steps
1. Open the [UPI QR code generator](/qr-code/upi-qr-code-generator/).
2. Enter your UPI ID and your name.
3. Leave the amount empty so the payer can type it, or set a fixed fee.
4. Add a note if needed, and download.

## Test before you print
Scan the code with a different phone. Check that the name and ID are right and pay one rupee to yourself. If something looks wrong, fix it before you print many copies.

## What this QR is not
It is a standard UPI link in QR form. It does not give you settlement reports or soundbox alerts. Businesses that need those should ask their bank for a merchant QR.

## Safety
Keep the printed QR where you can see it, so no one can stick another QR over it, which is a known fraud.` },
  { title: 'Static vs dynamic QR codes: what is the difference?', slug: 'static-vs-dynamic-qr-codes', cat: 'QR Code', tool: 'qr-code-generator', excerpt: 'Why a printed QR code sometimes cannot be changed, and what to do about it.', body: `Every QR code is either static or dynamic. Knowing which you have saves reprinting.

## Static QR codes
The information is stored **inside the picture**. A website link, a Wi-Fi password or a phone number is written straight into the squares. Pros: free, never expires, works offline, nothing to maintain. Cons: if the link changes, you must print a new code. The [QR code generator](/qr-code/qr-code-generator/) here makes static codes.

## Dynamic QR codes
The code holds a short web address that forwards to your real destination. You can change the destination later, and some services count scans. Pros: edit without reprinting. Cons: if the service stops, the code stops.

## A free way to get the best of both
Make a static QR that points to a page you can edit. The [contact links page](/qr-code/link-hub/) works like this: the QR always opens your page, and you can change the links on that page any time from your account.

## Which one should you use?
- Wi-Fi, phone, text, UPI, vCard: static.
- Printed material that must last for years, with details that may change: a page you control.` },
  { title: 'One link for all your social media: build your contact page', slug: 'one-link-for-all-social-media', cat: 'QR Code', tool: 'link-hub', excerpt: 'Share one link and one QR for WhatsApp, calls, Instagram, Snapchat and more.', body: `Putting five different links on a visiting card is messy. One page that lists all of them is cleaner and easier to share.

## What you can add
WhatsApp, phone call, email, Instagram, Snapchat, Facebook, LinkedIn, YouTube, Telegram, X, GitHub, your website and a map location.

## Steps
1. Open the [contact links page](/qr-code/link-hub/) tool and create a free account. A 6 digit code confirms your email.
2. Press **New page** and fill in your name and headline.
3. Pick a page name. It becomes your link.
4. Add your links. Type only the number or username.
5. Save, then design your QR poster and download it.

## Why it is useful
- Customers choose how to reach you: chat, call or email.
- You share one link in your bio, on cards and on posters.
- You can change links later without reprinting the QR.

## Good habits
- Add only what you want public.
- Check your dashboard to see which link people tap the most.
- Test the page on a phone before you print.

For a plain contact card instead, try the [vCard QR generator](/qr-code/vcard-qr-code-generator/).` },
  { title: 'QR code size, colour and print tips so it always scans', slug: 'qr-code-print-tips', cat: 'QR Code', tool: 'qr-code-generator', excerpt: 'Small choices that decide whether people can scan your QR.', body: `A QR code that does not scan is worse than none. These checks prevent most problems.

## Size
Print at **2 cm or larger**. For posters, scan distance matters: a code should be about one tenth as wide as the distance people scan from. A 1 metre distance needs a 10 cm code.

## Colour and contrast
Use a dark code on a light background. Black, navy or dark green on white are the safest. Light codes on dark backgrounds, or two similar colours, fail on many phones.

## Quiet zone
Leave a plain border of at least four squares around the code. Do not put text or pictures too close.

## Error correction
Higher levels let a code survive scratches, but make it denser. Use **Medium** for screens and **High** for stickers, packaging or outdoor boards.

## Format
Use **PNG** for screens and documents, and **SVG** for large prints.

## Always test
Scan with an Android and an iPhone before printing. Make your code in the [QR code generator](/qr-code/qr-code-generator/) and check the link works too.` },
  { title: 'Why browser-based tools are safer for your documents', slug: 'private-browser-based-tools', cat: 'PDF', tool: 'merge-pdf', excerpt: 'How to tell if a PDF or image tool uploads your files.', body: `Many free tools ask you to upload your files to their server. For ID proofs, bank statements and certificates, that is a real risk.

## Two kinds of tools
- **Upload tools** send your file to a server, process it there, and send it back. You rely on them to delete it.
- **Browser tools** do the work on your own device. The file never leaves it.

## How to check any tool
1. Open the tool page and let it load.
2. Turn off your internet.
3. Use the tool. If it still works, it is processing locally.

## Our approach
The [PDF merger](/pdf/merge-pdf/), [PDF to JPG](/pdf/pdf-to-jpg/), [image to PDF](/pdf/image-to-pdf/), [image converter](/image/image-converter/) and [image compressor](/image/compress-image/) all run in your browser.

## Good habits
- Avoid tools that need a login for a simple task.
- Be careful with unknown tools for sensitive files.
- Delete downloaded copies you no longer need.` },
];

POSTS.push({ title: 'How to make a printable QR poster with your shop photo', slug: 'qr-poster-for-shop', cat: 'QR Code', tool: 'qr-code-designer', excerpt: 'Design a table stand, flyer or banner with your own picture and QR code, ready for any print shop.', body: `A QR code on its own looks plain. A poster with your shop picture, name and a clear message gets more scans.

## Pick the right size
- **Sticker (5 cm)** for packaging and bills.
- **Visiting card (9 × 5.5 cm)** and **table stand (10 × 15 cm)** for counters. These are small and cheap to print.
- **A5 and A4** for notice boards and walls.
- **Wide banner (60 × 20 cm)** for the shop front.

## Steps
1. Open the [QR code designer](/qr-code/qr-code-designer/).
2. Paste the link the QR should open.
3. Add your shop name, a heading like "Scan to order on WhatsApp" and a short line.
4. Add a photo of your shop or product.
5. Choose colours that match your brand, then download the PDF.

## Make scans count
For tracking, create a [contact links page](/qr-code/link-hub/) first. Its QR counts every scan and can open WhatsApp directly. Then design the poster for that page from your account.

## Before you print
Scan the preview with two phones. Print one test copy, then order the rest at your local print shop.` });
const CAT_FAQS: Record<string, [string, string][]> = {
  'qr-code': [['Are these QR codes free?', 'Yes. They are free, with no watermark and no sign-up.'], ['Will my QR code expire?', 'No. These are static codes, so the data is stored in the picture itself.'], ['Which format should I download?', 'Use PNG for screens and documents, and SVG for large prints.']],
  image: [['Do these image tools upload my pictures?', 'No. They run in your browser, so your files stay on your device.'], ['Which formats can I convert?', 'JPG, PNG, WebP and BMP, and you can open GIF and AVIF too.']],
  pdf: [['Are my PDFs uploaded?', 'No. Every PDF tool here runs on your device.'], ['Is there a file size limit?', 'Yes. Limits depend on the tool, for example 50 MB for merging and 60 MB for PDF to image.']],
};
const CAT_UPDATES: Record<string, { h1: string; description: string; title: string; seoDesc: string; note: string }> = {
  image: { h1: 'Image tools', description: 'Convert JPG, PNG and WebP, resize and compress pictures for forms and websites. Files never leave your device.', title: 'Free Image Tools - Convert JPG PNG WebP, Resize, Compress', seoDesc: 'Convert images between JPG, PNG and WebP, resize pictures and compress them to a target KB. Free, private, no upload.', note: 'Pictures are processed inside your browser. Nothing is uploaded to a server.' },
  pdf: { h1: 'PDF tools', description: 'Merge PDFs, turn PDF pages into JPG or PNG, and turn pictures into one PDF. Private and free.', title: 'Free PDF Tools - Merge, PDF to JPG, Image to PDF', seoDesc: 'Merge PDF files, convert PDF to JPG or PNG, and turn images into a PDF. Free tools that run in your browser without uploads.', note: 'Everything happens on your device. Password protected PDFs must be unlocked first.' },
};

/* ---------- currency converter ---------- */
const CUR: Record<string, { name: string; country: string }> = {
  USD: { name: 'US dollar', country: 'the United States' }, EUR: { name: 'euro', country: 'Europe' }, GBP: { name: 'British pound', country: 'the United Kingdom' },
  AED: { name: 'UAE dirham', country: 'the UAE' }, SAR: { name: 'Saudi riyal', country: 'Saudi Arabia' }, AUD: { name: 'Australian dollar', country: 'Australia' },
};
const currencyRelated = (skip: string) => ['currency-converter', ...Object.keys(CUR).map((c) => `${c.toLowerCase()}-to-inr`)].filter((s) => s !== skip).slice(0, 3).join(',') + ',gst-calculator';
const CUR_FAQS: [string, string][] = [
  ['Are these live exchange rates?', 'They come from a daily market rate feed and are refreshed every hour on this site. The feed itself updates once a day, so the time shown under the result is the real update time.'],
  ['Why is the rate at my bank different?', 'Banks, cards and transfer apps add a margin or fee on top of the market rate. The amount you receive is usually a little lower than the figure here.'],
  ['Is the converter free?', 'Yes. It is free and needs no sign-up.'],
];
const currencyGuide = (title: string, intro: string) => `## ${title}
${intro}

## How to use it
1. Type the amount you want to convert.
2. Pick the **From** and **To** currencies. More than 150 currencies are in the list.
3. The result and the current rate appear at once. Press **Swap** to reverse the direction, or **Copy** to share the figure.

## Reading the result
- The rate is the **market (mid) rate**. It is what banks trade at between themselves.
- Below the result you see how much 1 unit is worth both ways, the time the rate was updated, and a quick table for common amounts.
- Banks, cards and money transfer apps keep a small margin, so you receive a little less than the figure shown. Compare the final amount before you send or pay.

## Good to know
- Rates move every day, so a figure from last week can be wrong today. Always check the update time.
- For large payments, ask your bank for its own buying or selling rate.
- Import duty, GST and fees are not included. Add them with the [GST calculator](/finance/gst-calculator/).`;
const currencyTool = (from: string, to: string): PackTool => {
  const f = CUR[from], pair = `${from} to ${to}`;
  return {
    cat: 'finance', name: `${from} to ${to} converter`, slug: `${from.toLowerCase()}-to-${to.toLowerCase()}`, key: `currency:${from}>${to}`, icon: 'swap', tag: 'New',
    promise: `Live ${f.name} to Indian rupee rate and converter.`,
    title: `${from} to ${to} - ${f.name[0].toUpperCase() + f.name.slice(1)} to Indian Rupee Today`, desc: `Convert ${f.name} (${from}) to Indian rupees (INR) with today's live rate. Free ${pair} converter with a quick table and no sign-up.`,
    related: currencyRelated(`${from.toLowerCase()}-to-inr`),
    guide: currencyGuide(`How to convert ${pair}`, `Use this page to see what ${f.name}s are worth in Indian rupees right now. It is handy for money sent from ${f.country}, online shopping, study fees, travel and freelance payments.`),
    faqs: [[`What is the ${from} to INR rate today?`, `The current rate is shown at the top of the converter, with the time it was last updated.`], ...CUR_FAQS],
  };
};
const currencyConverter: PackTool = {
  cat: 'finance', name: 'Currency converter', slug: 'currency-converter', key: 'currency', icon: 'swap', tag: 'New',
  promise: 'Convert dollars, euros, rupees and 150+ currencies at today\'s rate.',
  title: 'Currency Converter - Live Exchange Rates, USD to INR and More', desc: 'Free currency converter with live exchange rates for USD, EUR, GBP, AED, INR and over 150 currencies. Swap in one tap, no sign-up.',
  related: 'usd-to-inr,eur-to-inr,gbp-to-inr,gst-calculator',
  guide: currencyGuide('How to convert currency online', 'This converter shows today\'s exchange rate between any two currencies, for example US dollar to Indian rupee, euro to rupee or UAE dirham to rupee.'),
  faqs: CUR_FAQS,
};
POSTS.push({ title: 'How to check the real dollar to rupee rate before you send or spend', slug: 'dollar-to-rupee-rate-guide', cat: 'Finance', tool: 'usd-to-inr', excerpt: 'Why the rate on Google, your bank and a transfer app all differ, and a simple way to compare them.', body: `If you have ever sent money abroad or paid for something in dollars, you have seen three different rates for the same day. Here is why, and how to compare them.

## The market rate
The **market rate** (also called the mid rate) is the middle price at which banks trade a currency. It is the cleanest number to start from. Check it with the [USD to INR converter](/finance/usd-to-inr/), which shows the time it was last updated.

## Why your bank shows a different number
Banks and apps earn money in two ways: a **margin** added to the rate, and a **fee** on the transfer. A rate that looks only slightly worse can still cost you a lot on a big payment.

## A simple way to compare
1. Note the market rate from the converter.
2. Ask your bank or app how many rupees you will actually receive for your amount.
3. Divide the rupees you receive by your dollar amount. That is your **real rate**.
4. The gap between your real rate and the market rate is the cost of the transfer.

## Tips
- For small amounts, a fixed fee matters more than the rate.
- For large amounts, a small difference in rate matters more than the fee.
- Rates change daily. Check again on the day you send.
- Other pairs: [EUR to INR](/finance/eur-to-inr/), [GBP to INR](/finance/gbp-to-inr/), [AED to INR](/finance/aed-to-inr/).

## Disclaimer
Figures on this site are for information only and are not financial advice.` });
const PACK_VERSION = 'v3'; // bump when this file adds new content, so it runs once more
export async function ensureContent(q: Query) {
  // Fast path: one cheap query on every cold start once the pack is in.
  if ((await q("select 1 from site_settings where key='content_pack' and value=$1", [PACK_VERSION])).length) return;
  if (!(await q('select 1 from categories limit 1')).length) return; // first run is handled by the seed
  let order = Number((await q('select coalesce(max(sort_order),0) as m from categories'))[0].m);
  const cats: Record<string, number> = {};
  for (const c of await q('select id, slug from categories')) cats[c.slug] = c.id;
  for (const c of CATS) {
    if (cats[c[1]]) continue;
    const [row] = await q('insert into categories (name,slug,h1,description,seo_title,seo_description,icon,note,sort_order) values ($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id', [...c, ++order]);
    cats[c[1]] = row.id;
  }
  const tools: PackTool[] = [
    ...QRS.map(qrTool), linkHub, qrDesigner, qrStudio,
    imageConverter, ...PAIRS.map(([f, t]) => convertTool(f, t)),
    pdfToImage('jpg'), pdfToImage('png'), imageToPdf(), imageToPdf('jpg'), imageToPdf('png'),
    currencyConverter, ...Object.keys(CUR).map((c) => currencyTool(c, 'INR')),
  ];
  const have = new Set((await q('select category_id, slug from tools')).map((t) => `${t.category_id}/${t.slug}`));
  let n = Number((await q('select coalesce(max(sort_order),0) as m from tools'))[0].m);
  const ids: Record<string, number> = {};
  for (const t of await q('select id, slug from tools')) ids[t.slug] = t.id;
  const fresh: string[] = [];
  for (const t of tools) {
    if (have.has(`${cats[t.cat]}/${t.slug}`)) continue;
    const [row] = await q('insert into tools (category_id,name,slug,component_key,icon,short_promise,seo_title,seo_description,status,tag,formula_text,related,guide_body,sort_order) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) returning id',
      [cats[t.cat], t.name, t.slug, t.key, t.icon, t.promise, t.title, t.desc, 'live', t.tag ?? '', '', t.related, t.guide, ++n]);
    ids[t.slug] = row.id; fresh.push(t.slug);
    for (const [i, f] of t.faqs.entries()) await q("insert into faqs (scope,ref_id,question,answer,sort_order) values ('tool',$1,$2,$3,$4)", [row.id, f[0], f[1], i]);
  }
  // Longer how-to text for the first tools, only if nobody has edited them in the admin (version 1).
  for (const [slug, body] of Object.entries(GUIDE_UPDATES)) await q('update tools set guide_body=$1 where slug=$2 and version=1 and length(guide_body) < $3', [body, slug, body.length]);
  // Category text is replaced only while it still has the original seed title (nobody edited it).
  const ORIGINAL_TITLE: Record<string, string> = { image: 'Free Image Tools - Resize and Compress Online', pdf: 'Free PDF Tools - Merge PDF Without Uploading' };
  for (const [slug, c] of Object.entries(CAT_UPDATES)) await q('update categories set h1=$1, description=$2, seo_title=$3, seo_description=$4, note=$5 where slug=$6 and seo_title=$7', [c.h1, c.description, c.title, c.seoDesc, c.note, slug, ORIGINAL_TITLE[slug]]);
  for (const [slug, faqs] of Object.entries(CAT_FAQS)) {
    if (!cats[slug] || (await q("select 1 from faqs where scope='category' and ref_id=$1 limit 1", [cats[slug]])).length) continue;
    for (const [i, f] of faqs.entries()) await q("insert into faqs (scope,ref_id,question,answer,sort_order) values ('category',$1,$2,$3,$4)", [cats[slug], f[0], f[1], i]);
  }
  let age = 0;
  const posted = new Set((await q('select slug from posts')).map((r) => r.slug));
  for (const p of POSTS) {
    if (posted.has(p.slug)) continue;
    await q("insert into posts (title,slug,category,tool_id,excerpt,body,status,author,updated_at) values ($1,$2,$3,$4,$5,$6,'live','Editorial team', now() - make_interval(mins => $7))", [p.title, p.slug, p.cat, ids[p.tool] ?? null, p.excerpt, p.body, age++]);
  }
  // Link the older tools to the new ones so visitors discover them.
  const links: Record<string, string> = { 'resize-image': 'image-converter,compress-image,photo-signature-resizer', 'compress-image': 'image-converter,resize-image,photo-signature-resizer', 'merge-pdf': 'image-to-pdf,pdf-to-jpg,compress-image' };
  for (const [slug, rel] of Object.entries(links)) if (fresh.length) await q("update tools set related=$1 where slug=$2 and version=1", [rel, slug]);
  await q("insert into site_settings (key,value) values ('content_pack',$1) on conflict (key) do update set value=$1", [PACK_VERSION]);
}

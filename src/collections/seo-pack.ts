// Search pack: brand keywords, home page text and guides written to help people find
// QuickToolBox by NumSkillz. It adds only what is missing, so it is safe on every start.
// Bump SEO_PACK_VERSION when this file adds new content, so it runs once more.
import type { Query } from '../lib/db';
import { GUIDES, POST_TAGS } from './guides-pack';
import { NEWS } from './news-pack';

const SEO_PACK_VERSION = 'v6';

/** Old default keyword list; a saved value equal to it (or empty) is replaced by the new one. */
const OLD_KEYWORDS = 'QuickToolBox, QuickToolBox by NumSkillz, NumSkillz, numskillz.in, free online tools, QR code generator, QR code designer, link in bio page, PDF to JPG, image to PDF, image converter, currency converter, EMI calculator, SIP calculator, GST calculator, online calculators India';

const KEYWORDS_V2 = [
  'QuickToolBox', 'QuickToolBox by NumSkillz', 'Quick Tool Box', 'Quick ToolBox', 'quicktoolbox numskillz', 'quick tool box by numskillz',
  'NumSkillz', 'NumSkillz tools', 'numskillz.in', 'quicktoolbox.numskillz.in', 'free online tools', 'free online tools India',
  'online tools for students', 'tools for small business', 'QR code generator', 'free QR code generator no sign up', 'WhatsApp QR code',
  'UPI QR code generator', 'QR code designer', 'link in bio page', 'digital visiting card', 'PDF to JPG', 'image to PDF', 'merge PDF',
  'compress image', 'resize image', 'photo and signature resizer', 'JPG to PNG', 'currency converter', 'dollar to rupee',
  'EMI calculator', 'SIP calculator', 'GST calculator', 'percentage calculator', 'word counter', 'online calculators India',
].join(', ');

const KEYWORDS_V4 = [
  'NumSkillz Tools', 'NumSkillz online tools', 'NumSkillz free tools', 'NumSkillz tool box', 'NumSkillz ToolBox', 'NumSkillz tools website',
  'NumSkillz QR code generator', 'NumSkillz PDF tools', 'NumSkillz image tools', 'NumSkillz calculator', 'NumSkillz EMI calculator',
  'QuickToolBox', 'QuickToolBox by NumSkillz', 'Quick Tool Box', 'Quick ToolBox', 'quicktoolbox numskillz', 'quick tool box by numskillz',
  'NumSkillz', 'numskillz.in', 'quicktoolbox.numskillz.in', 'free online tools', 'free online tools India',
  'online tools for students', 'tools for small business', 'QR code generator', 'free QR code generator no sign up', 'WhatsApp QR code',
  'UPI QR code generator', 'QR code designer', 'link in bio page', 'digital visiting card', 'PDF to JPG', 'image to PDF', 'merge PDF',
  'compress image', 'resize image', 'photo and signature resizer', 'JPG to PNG', 'currency converter', 'dollar to rupee',
  'EMI calculator', 'SIP calculator', 'GST calculator', 'percentage calculator', 'word counter', 'online calculators India',
].join(', ');

/** Version 5 adds the location, link page and poster searches. */
export const BRAND_KEYWORDS = `${KEYWORDS_V4}, ${[
  'location QR code', 'Google Maps QR code', 'latitude longitude finder', 'link in bio with map location', 'QR poster maker',
  'visiting card with QR code', 'FD calculator', 'age calculator', 'NumSkillz link page', 'NumSkillz location QR code', 'NumSkillz students tools', 'NumSkillz business tools',
].join(', ')}`;

const HOME_TITLE_V2 = 'QuickToolBox by NumSkillz - Free Online Tools: QR Code, PDF, Image and Calculators';
const HOME_DESCRIPTION_V2 = 'QuickToolBox by NumSkillz: free QR code generator, PDF and image tools, EMI, SIP and GST calculators. No sign-up, files stay on your device.';
export const HOME_TITLE = 'NumSkillz Tools | QuickToolBox - Free QR, PDF and Image Tools';
export const HOME_DESCRIPTION = 'NumSkillz Tools (QuickToolBox by NumSkillz): free QR code generator, PDF and image tools, EMI, SIP and GST calculators. No sign-up, files stay on your device.';

export type SeoPost = { title: string; slug: string; cat: string; tool: string; excerpt: string; seo_title: string; seo_description: string; tags: string; body: string; faqs: [string, string][] };

const POSTS: SeoPost[] = [
  {
    title: 'NumSkillz Tools: every free online tool by NumSkillz',
    slug: 'numskillz-tools',
    cat: 'Guides', tool: 'qr-code-generator',
    excerpt: 'NumSkillz Tools is the free tools website of NumSkillz, also called QuickToolBox. Here is the full list of QR, PDF, image and calculator tools.',
    seo_title: 'NumSkillz Tools - Free Online Tools by NumSkillz',
    seo_description: 'NumSkillz Tools (QuickToolBox): free QR code generator, PDF and image tools, EMI, SIP and GST calculators by NumSkillz. No sign-up, works on phone.',
    tags: 'NumSkillz Tools, NumSkillz online tools, NumSkillz free tools, NumSkillz tool box, QuickToolBox by NumSkillz, numskillz.in',
    body: `**NumSkillz Tools** is the free online tools website of **NumSkillz**. The same site is also called **QuickToolBox**, and it lives at **quicktoolbox.numskillz.in**. If you searched for NumSkillz tools, NumSkillz online tools or the NumSkillz tool box, you are in the right place.

The name is spelled **NumSkillz**, with a z at the end.

## What you can do with NumSkillz Tools

- **QR codes:** make a [free QR code](/qr-code/qr-code-generator/) for a website, WhatsApp, UPI payment, location or phone number. Download PNG or SVG, no sign-up.
- **QR posters:** design a print ready shop poster or table stand with the [QR code designer](/qr-code/qr-code-designer/).
- **Link page:** put all your social links, contacts and a QR code on [one link in bio page](/qr-code/link-hub/).
- **PDF tools:** convert PDF to JPG, image to PDF and merge PDF files in your browser.
- **Image tools:** resize, compress and convert photos, and make the photo and signature sizes exam forms ask for.
- **Calculators:** EMI, SIP, GST, percentage and more, with the steps shown.
- **Text tools:** word and character counter for essays, posts and assignments.

Browse every tool on the [home page](/).

## Why use NumSkillz Tools

- **Free:** every tool is free, with no watermark and no account.
- **Private:** image and PDF tools run on your own device, so your files are not uploaded.
- **Fast on phones:** pages are light and work on slow connections.
- **Made in India:** rupee, GST, UPI and exam form sizes are built in.

## How to find NumSkillz Tools again

Search **NumSkillz Tools** or **QuickToolBox by NumSkillz** on Google, or open quicktoolbox.numskillz.in directly. You can also add the site to your phone home screen from the browser menu so it opens like an app.

## About NumSkillz

NumSkillz builds simple, useful products for students and small businesses. NumSkillz Tools is one of them. Read more [about QuickToolBox](/blog/quicktoolbox-by-numskillz/).`,
    faqs: [
      ['What is NumSkillz Tools?', 'NumSkillz Tools is the free online tools website of NumSkillz, also called QuickToolBox. It has QR code, PDF, image and calculator tools at quicktoolbox.numskillz.in.'],
      ['Are NumSkillz Tools free?', 'Yes. Every tool is free to use, with no sign-up and no watermark.'],
      ['Is NumSkillz Tools the same as QuickToolBox?', 'Yes. QuickToolBox is the name of the NumSkillz tools website. Both names point to quicktoolbox.numskillz.in.'],
      ['How do I spell NumSkillz?', 'NumSkillz is spelled N-u-m-S-k-i-l-l-z, with a z at the end.'],
    ],
  },
  {
    title: 'QuickToolBox by NumSkillz: free online tools in one place',
    slug: 'quicktoolbox-by-numskillz',
    cat: 'Guides', tool: 'qr-code-generator',
    excerpt: 'What QuickToolBox is, who makes it, and the free QR, PDF, image and calculator tools you can use without signing up.',
    seo_title: 'QuickToolBox by NumSkillz - Free Online Tools Website',
    seo_description: 'QuickToolBox is a free online tools website by NumSkillz: QR codes, PDF and image tools, EMI, SIP and GST calculators. No sign-up needed.',
    tags: 'QuickToolBox, QuickToolBox by NumSkillz, Quick Tool Box, NumSkillz, numskillz.in, free online tools',
    body: `**QuickToolBox** is a free online tools website made by **NumSkillz**. It brings the small tools people search for every day into one place: QR codes, PDF and image converters, and money and study calculators. You open a tool, use it, and you are done. There is no sign-up and no watermark.

The site lives at **quicktoolbox.numskillz.in**. The brand name is spelled **NumSkillz**, with a z at the end.

## Why we built QuickToolBox

Most tool websites ask you to upload files, create an account or wait through pop-ups. We wanted tools that open fast on a phone, work on a slow connection and keep your files private. That is why the image and PDF tools run inside your browser: your photo or document is processed on your own device and is not uploaded to a server.

## What you can do on QuickToolBox

### QR code tools
- Make a QR code for a website, WhatsApp chat, Wi-Fi password, phone number or contact card with the [QR code generator](/qr-code/qr-code-generator/).
- Create a payment QR for your shop with the [UPI QR code generator](/qr-code/upi-qr-code-generator/).
- Design a printable poster, table stand or banner with your photo in the [QR code designer](/qr-code/qr-code-designer/).
- Build one page with all your links and a QR for it using the [contact links page](/qr-code/link-hub/).

### PDF and image tools
- Turn PDF pages into pictures with [PDF to JPG](/pdf/pdf-to-jpg/), or join photos into one file with [image to PDF](/pdf/image-to-pdf/).
- Join several files with the [PDF merger](/pdf/merge-pdf/).
- Make photos smaller with the [image compressor](/image/compress-image/) and the [image resizer](/image/resize-image/).
- Prepare exam form uploads with the [photo and signature resizer](/student/photo-signature-resizer/).

### Calculators
- Plan loans with the [EMI calculator](/finance/emi-calculator/) and investments with the [SIP calculator](/finance/sip-calculator/).
- Add or remove tax with the [GST calculator](/finance/gst-calculator/).
- Check today's rates with the [currency converter](/finance/currency-converter/).
- Work out marks with the [percentage calculator](/student/percentage-calculator/) and count words with the [word counter](/text/word-counter/).

## Who it is for

- **Students** filling online forms, converting documents and checking marks.
- **Shop owners and small businesses** who need a UPI or WhatsApp QR code and a simple poster.
- **Anyone** who needs a quick conversion or calculation without installing an app.

## How to find us again

Search for **QuickToolBox**, **Quick Tool Box by NumSkillz** or open **quicktoolbox.numskillz.in** directly. You can also add the site to your phone's home screen from the browser menu so it opens like an app.

## Our promise

Every tool is free. Calculators show the formula they use, and results are estimates for planning, so always confirm important numbers with your bank or the official source. If something does not work, tell us through the [contact page](/contact/) and we will fix it.`,
    faqs: [
      ['What is QuickToolBox?', 'QuickToolBox is a free online tools website by NumSkillz with QR code, PDF, image and calculator tools. It works in the browser with no sign-up.'],
      ['Who makes QuickToolBox?', 'QuickToolBox is made by NumSkillz (numskillz.in). The brand is spelled NumSkillz, with a z.'],
      ['Is QuickToolBox free?', 'Yes. Every tool is free to use, with no account and no watermark.'],
      ['Are my files uploaded?', 'No. The image and PDF tools run in your browser, so your files stay on your device.'],
    ],
  },
  {
    title: 'Best free online tools for students and small businesses in India',
    slug: 'best-free-online-tools-india',
    cat: 'Guides', tool: 'image-to-pdf',
    excerpt: 'A practical list of free tools for forms, documents, QR payments and money planning, and when to use each one.',
    seo_title: 'Best Free Online Tools in India for Students and Shops',
    seo_description: 'Free online tools for students and small businesses in India: QR codes, PDF converters, photo resizer, EMI, SIP and GST calculators. No sign-up.',
    tags: 'free online tools India, online tools for students, tools for small business, QuickToolBox, NumSkillz',
    body: `Students and small business owners in India run into the same small jobs again and again: resize a photo for a form, convert a PDF, make a payment QR, or check a loan EMI. Here is a short list of free tools that handle these jobs, all available on **QuickToolBox by NumSkillz**.

## For students

### 1. Photo and signature resizer
Government and college forms ask for a photo and signature in an exact size, often under 50 KB or 20 KB. The [photo and signature resizer](/student/photo-signature-resizer/) has ready presets, so you pick the form and download the right file.

### 2. Image to PDF
Many portals accept only one PDF. Combine your mark sheets or ID photos with [image to PDF](/pdf/image-to-pdf/), then join other files with the [PDF merger](/pdf/merge-pdf/).

### 3. Percentage calculator
Check marks percentage, increase or decrease and discounts with the [percentage calculator](/student/percentage-calculator/).

### 4. Word counter
Essays, SOPs and assignments often have word limits. Paste your text into the [word counter](/text/word-counter/) to see words, characters and reading time.

## For shops and small businesses

### 5. UPI payment QR code
Print a QR that opens any UPI app with your UPI ID filled in, using the [UPI QR code generator](/qr-code/upi-qr-code-generator/).

### 6. WhatsApp QR code
Let customers start a chat in one scan with a [WhatsApp QR code](/qr-code/whatsapp-qr-code-generator/).

### 7. QR poster designer
Put your shop photo, name and QR on one printable poster with the [QR code designer](/qr-code/qr-code-designer/).

### 8. GST calculator
Add GST to a price or find the base price from a GST-inclusive amount with the [GST calculator](/finance/gst-calculator/).

## For money planning

### 9. EMI calculator
See the monthly payment and total interest before you take a loan with the [EMI calculator](/finance/emi-calculator/).

### 10. SIP calculator
Estimate how a monthly investment could grow with the [SIP calculator](/finance/sip-calculator/).

## Why use browser-based tools

The image and PDF tools on QuickToolBox run in your browser. Your files are not uploaded, which matters for ID cards, mark sheets and bank documents. Read more in [why browser-based tools are safer](/blog/private-browser-based-tools/).

## Quick tip

Bookmark **quicktoolbox.numskillz.in** or add it to your home screen. Next time you need a tool, search for **QuickToolBox** and it is one tap away.`,
    faqs: [
      ['Which tool should I use for exam form photos?', 'Use the photo and signature resizer. It has presets for common form sizes and file limits.'],
      ['Do I need to sign up?', 'No. All tools on QuickToolBox work without an account.'],
      ['Can I use these tools on my phone?', 'Yes. Every tool works in a mobile browser.'],
    ],
  },
  {
    title: 'Free QR code generator with no sign-up: make any QR code in a minute',
    slug: 'free-qr-code-generator-no-sign-up',
    cat: 'QR Code', tool: 'qr-code-generator',
    excerpt: 'Make QR codes for links, WhatsApp, Wi-Fi, UPI and contact cards for free, with no account and no expiry.',
    seo_title: 'Free QR Code Generator, No Sign-up, No Expiry | QuickToolBox',
    seo_description: 'Make a free QR code for a link, WhatsApp, Wi-Fi, UPI or contact card. No sign-up, no expiry, download PNG or SVG. QuickToolBox by NumSkillz.',
    tags: 'free QR code generator, QR code generator no sign up, QR code for link, QuickToolBox QR code',
    body: `A QR code turns a link, phone number or payment ID into a square people can scan with their camera. With the free [QR code generator](/qr-code/qr-code-generator/) on QuickToolBox you can make one in under a minute, without an account.

## Steps to make a QR code

1. Open the [QR code generator](/qr-code/qr-code-generator/).
2. Pick the type: website link, WhatsApp, Wi-Fi, phone, SMS, email, UPI or contact card.
3. Fill in the details. The preview updates as you type.
4. Choose colours and size if you like.
5. Download the QR as PNG for sharing or SVG for printing.

## Do these QR codes expire?

No. These are **static QR codes**: the information is stored inside the code itself, so it keeps working for as long as the information is correct. There is no subscription that can switch it off. Learn more in [static vs dynamic QR codes](/blog/static-vs-dynamic-qr-codes/).

## Popular QR code types

- **Website**: send people to your site, menu or form.
- **WhatsApp**: open a chat with your number and a ready message. See the [WhatsApp QR code guide](/blog/whatsapp-qr-code-for-business/).
- **Wi-Fi**: guests join your network without typing the password. See [share Wi-Fi with a QR code](/blog/share-wifi-with-qr-code/).
- **UPI**: customers pay with any UPI app. See [UPI QR code for your shop](/blog/upi-qr-code-for-shop/).
- **Contact card**: save your name, phone and email in one scan.

## Make it scan every time

- Keep strong contrast: a dark code on a light background.
- Leave a white border around the code.
- Print it at least 2 cm wide, bigger for posters.
- Always test with two different phones before printing many copies.

For more, read the [QR code print tips](/blog/qr-code-print-tips/). To place your QR on a poster with your photo and shop name, use the [QR code designer](/qr-code/qr-code-designer/).`,
    faqs: [
      ['Is the QR code generator really free?', 'Yes. You can make and download unlimited QR codes for free, with no sign-up.'],
      ['Will my QR code stop working?', 'No. The codes are static, so they keep working as long as the link or details inside are correct.'],
      ['Which file should I download for printing?', 'Download SVG for printing because it stays sharp at any size. Use PNG for sharing on phones.'],
    ],
  },
  {
    title: 'How to resize photo and signature for exam and job forms',
    slug: 'resize-photo-signature-for-exam-forms',
    cat: 'Student', tool: 'photo-signature-resizer',
    excerpt: 'Get the exact pixel size and KB limit that SSC, UPSC, bank and university forms ask for, without losing clarity.',
    seo_title: 'Resize Photo and Signature for Exam Forms (KB and Pixels)',
    seo_description: 'Resize your photo and signature to the exact size and KB limit for exam and job forms. Free photo and signature resizer, no upload.',
    tags: 'photo resizer for exam form, signature resizer, resize photo to 20kb, resize photo to 50kb, QuickToolBox',
    body: `Online application forms for exams, jobs and admissions usually reject photos that are the wrong size. The form may ask for a fixed size in pixels or centimetres and a file limit such as 20 KB to 50 KB. The [photo and signature resizer](/student/photo-signature-resizer/) on QuickToolBox handles both in one step.

## Read the form notice first

Every form lists its own rules. Note down:
- **Dimensions**: for example 200 x 230 pixels for a photo, 140 x 60 pixels for a signature.
- **File size**: minimum and maximum, for example 20 KB to 50 KB.
- **Format**: almost always JPG or JPEG.
- **Background**: often plain white or light.

Always follow the notice of your exam, because sizes change between forms and years.

## Steps to resize

1. Take a clear photo against a plain, light wall, in good light.
2. Sign on white paper with a dark pen and photograph it from straight above.
3. Open the [photo and signature resizer](/student/photo-signature-resizer/).
4. Pick a preset or type the size from your form.
5. Crop so your face or signature fills the frame.
6. Download the file and check that the size in KB is inside the limit.

## If the file is still too big

Use the [image compressor](/image/compress-image/) to bring it under the limit. Our guide on how to [reduce a photo to 50 KB](/blog/reduce-photo-to-50kb/) explains the steps.

## Is it safe?

Yes. The resizer runs in your browser, so your photo and signature are not uploaded anywhere.

## Common mistakes

- Using a selfie with a busy background.
- Cropping the signature too tightly so the edges are cut.
- Saving as PNG when the form wants JPG. Convert it with the [image format converter](/image/image-converter/).`,
    faqs: [
      ['What size should my exam photo be?', 'It depends on the form. Check the notice for pixel size and KB limit, then enter those values in the resizer.'],
      ['How do I make a photo under 50 KB?', 'Resize it to the required pixels first, then use the image compressor if the file is still above 50 KB.'],
      ['Is my photo uploaded?', 'No. The tool works inside your browser and your photo stays on your device.'],
    ],
  },
  {
    title: 'EMI vs SIP: plan a loan and an investment with free calculators',
    slug: 'emi-vs-sip-calculator-guide',
    cat: 'Finance', tool: 'emi-calculator',
    excerpt: 'What EMI and SIP mean, how each is calculated, and how to use both calculators to plan your monthly budget.',
    seo_title: 'EMI vs SIP Explained with Free EMI and SIP Calculators',
    seo_description: 'Understand EMI and SIP, see the formulas and plan your monthly budget with the free EMI calculator and SIP calculator on QuickToolBox.',
    tags: 'EMI calculator, SIP calculator, EMI vs SIP, loan EMI, mutual fund SIP, QuickToolBox',
    body: `**EMI** and **SIP** are both fixed monthly amounts, but they work in opposite directions. An EMI pays back money you borrowed. A SIP puts money aside so it can grow. Planning both together helps you see what you can really afford each month.

## What is an EMI?

An EMI (equated monthly instalment) is the fixed amount you pay every month on a loan. It covers interest and part of the principal. Early payments are mostly interest; later ones are mostly principal.

The formula is: EMI = P x r x (1 + r)^n / ((1 + r)^n - 1), where P is the loan amount, r is the monthly interest rate and n is the number of months. You do not need to work it out by hand: the [EMI calculator](/finance/emi-calculator/) shows the EMI, total interest and the full schedule. For a worked example, read [how EMI is calculated](/blog/how-emi-is-calculated/).

## What is a SIP?

A SIP (systematic investment plan) is a fixed amount you invest every month, usually in a mutual fund. Because returns compound, the value can grow faster in later years. The [SIP calculator](/finance/sip-calculator/) estimates the final value for an expected yearly return.

Returns from market investments are not guaranteed. Treat the calculator result as an estimate, not a promise.

## Use both to plan your month

1. Write down your monthly take-home pay. The salary breakup calculator (coming soon) helps if you only know your CTC.
2. Use the EMI calculator to find a loan EMI that leaves room for savings.
3. Use the SIP calculator to see how much a monthly investment could add up to.
4. Keep an emergency fund aside before increasing either.

## Quick comparison

- **Purpose**: an EMI repays a loan; a SIP builds savings.
- **Direction**: an EMI sends money out with interest; a SIP puts money in that may grow.
- **Amount**: an EMI is fixed for a fixed-rate loan; a SIP amount is your choice and can change.
- **Risk**: a missed EMI hurts your credit score; a SIP's market value can go up or down.

## Other useful calculators

- [FD calculator](/finance/fd-calculator/) for fixed deposits.
- Simple interest calculator (coming soon) for quick checks.
- [GST calculator](/finance/gst-calculator/) for prices with tax.`,
    faqs: [
      ['What is the difference between EMI and SIP?', 'An EMI repays a loan with interest. A SIP is a regular investment that may grow over time.'],
      ['Are the calculator results exact?', 'They follow the standard formulas, but they are estimates. Confirm final numbers with your bank or fund house.'],
      ['Can I pay a loan EMI and run a SIP together?', 'Yes. Many people do. Use both calculators to keep the total within your monthly budget.'],
    ],
  },
  {
    title: 'GST calculation explained: add or remove GST in seconds',
    slug: 'gst-calculation-explained',
    cat: 'Finance', tool: 'gst-calculator',
    excerpt: 'The simple formulas to add GST to a price or remove it from a GST-inclusive amount, with examples for 5, 12, 18 and 28 percent.',
    seo_title: 'GST Calculation Formula: Add or Remove GST (with Examples)',
    seo_description: 'Learn the GST formula to add GST to a price or remove it from an inclusive amount. Examples for 5%, 12%, 18% and 28%, plus a free GST calculator.',
    tags: 'GST calculator, GST formula, how to calculate GST, remove GST from price, QuickToolBox',
    body: `GST (Goods and Services Tax) is added to the price of most goods and services in India. Shop owners, freelancers and buyers often need to know two things: the price after adding GST, and the base price hidden inside a GST-inclusive amount. The [GST calculator](/finance/gst-calculator/) does both instantly, and the formulas below show how.

## Add GST to a price

- **GST amount** = Price x GST rate / 100
- **Final price** = Price + GST amount

Example at 18 percent: a price of 1,000 rupees has GST of 180 rupees, so the final price is 1,180 rupees.

## Remove GST from an inclusive price

- **Base price** = Inclusive price x 100 / (100 + GST rate)
- **GST amount** = Inclusive price - Base price

Example at 18 percent: if you paid 1,180 rupees, the base price is 1,180 x 100 / 118 = 1,000 rupees, and GST is 180 rupees.

## Examples at common rates

For a base price of 1,000 rupees:
- **5%**: GST 50, final price 1,050.
- **12%**: GST 120, final price 1,120.
- **18%**: GST 180, final price 1,180.
- **28%**: GST 280, final price 1,280.

## CGST and SGST

For a sale inside one state, GST is split equally into CGST and SGST. At 18 percent, that is 9 percent CGST and 9 percent SGST. For a sale between states, the full rate is charged as IGST.

## Tips

- Check the correct GST rate for your product or service on the official GST portal, because rates are revised from time to time.
- Use the [percentage calculator](/student/percentage-calculator/) for discounts before tax.
- Shops can print a [UPI payment QR code](/qr-code/upi-qr-code-generator/) for quick payments.`,
    faqs: [
      ['How do I remove 18% GST from a price?', 'Multiply the inclusive price by 100 and divide by 118. The result is the base price.'],
      ['Is GST split into CGST and SGST?', 'Yes, for sales within a state the rate is split equally. Sales between states use IGST.'],
      ['Is the GST calculator free?', 'Yes. It is free on QuickToolBox and needs no sign-up.'],
    ],
  },
  {
    title: 'How to make a digital visiting card with a QR code',
    slug: 'digital-visiting-card-with-qr-code',
    cat: 'QR Code', tool: 'link-hub',
    excerpt: 'Share your phone, WhatsApp, email, social links and location from one page and one QR code, for free.',
    seo_title: 'Make a Free Digital Visiting Card with QR Code | QuickToolBox',
    seo_description: 'Create a free digital visiting card: one page with your phone, WhatsApp, email and social links, plus a QR code to print. By QuickToolBox by NumSkillz.',
    tags: 'digital visiting card, QR code visiting card, link in bio page, contact QR code, QuickToolBox',
    body: `A paper visiting card runs out, gets lost and cannot be updated. A **digital visiting card** is a small web page with all your contact details and a QR code people can scan. With the free [contact links page](/qr-code/link-hub/) on QuickToolBox you can make one in a few minutes.

## What to put on your card

- Your name, business name and a short line about what you do.
- Phone number with a call button.
- WhatsApp chat button.
- Email address.
- Website, Instagram, Facebook, YouTube or LinkedIn links.
- Shop location on the map.
- A "save contact" button so people can add you to their phone.

## Steps

1. Open the [contact links page](/qr-code/link-hub/) and create a free account.
2. Pick a short page address, for example your shop name.
3. Add your links and choose a colour theme.
4. Save the page and download its QR code.
5. Put the QR on your counter, bill book, packaging or old visiting cards.

## Make a printable poster

Use the [QR code designer](/qr-code/qr-code-designer/) to place the QR with your photo, name and a message like "Scan to save my number". Read [how to make a printable QR poster](/blog/qr-poster-for-shop/) for layout tips.

## Why it works better than paper

- You can change your number or links any time; the QR stays the same.
- One scan gives customers every way to reach you.
- It costs nothing to share on WhatsApp or social media.

## Related guides

- [One link for all your social media](/blog/one-link-for-all-social-media/)
- [WhatsApp QR code for business](/blog/whatsapp-qr-code-for-business/)
- [QR code print tips](/blog/qr-code-print-tips/)`,
    faqs: [
      ['Is the digital visiting card free?', 'Yes. You can create your contact page and QR code for free.'],
      ['Can I change my details later?', 'Yes. Edit the page any time; the QR code keeps pointing to the same page.'],
      ['Can people save my number from the card?', 'Yes. The page has a save contact button that adds your details to their phone.'],
    ],
  },
  {
    title: 'Percentage calculator guide: marks, increase, decrease and discount',
    slug: 'percentage-calculator-guide',
    cat: 'Student', tool: 'percentage-calculator',
    excerpt: 'Simple formulas for marks percentage, percentage change and discounts, with worked examples you can check in the calculator.',
    seo_title: 'How to Calculate Percentage: Marks, Change and Discount',
    seo_description: 'Easy formulas to calculate marks percentage, percentage increase or decrease and discounts, with examples and a free percentage calculator.',
    tags: 'percentage calculator, how to calculate percentage, marks percentage, percentage increase, discount calculator, QuickToolBox',
    body: `Percentages come up everywhere: exam marks, salary hikes, price changes and sale discounts. These four formulas cover almost every case, and the [percentage calculator](/student/percentage-calculator/) gives the answer instantly.

## 1. Marks percentage

Formula: **Percentage = Marks obtained / Total marks x 100**

Example: 432 out of 500 is 432 / 500 x 100 = 86.4 percent.

## 2. Percentage of a number

Formula: **Value = Number x Percentage / 100**

Example: 15 percent of 2,400 is 2,400 x 15 / 100 = 360.

## 3. Percentage increase or decrease

Formula: **Change = (New value - Old value) / Old value x 100**

Example: a salary going from 30,000 to 33,000 is a (33,000 - 30,000) / 30,000 x 100 = 10 percent increase. A negative result means a decrease.

## 4. Discount

Formula: **Sale price = Price - (Price x Discount / 100)**

Example: 20 percent off 1,500 rupees is 1,500 - 300 = 1,200 rupees.

## Common mistakes

- Using the new value instead of the old value as the base for percentage change.
- Adding two discounts directly. 20 percent and then 10 percent off is 28 percent in total, not 30 percent.
- Forgetting GST after a discount. Use the [GST calculator](/finance/gst-calculator/) for the final price.

## More tools for students

- [Age calculator](/student/age-calculator/) for exact age on a form's cut-off date.
- [Word counter](/text/word-counter/) for essays and assignments.
- [Photo and signature resizer](/student/photo-signature-resizer/) for form uploads.`,
    faqs: [
      ['How do I calculate my marks percentage?', 'Divide your marks by the total marks and multiply by 100.'],
      ['How do I calculate percentage increase?', 'Subtract the old value from the new value, divide by the old value and multiply by 100.'],
      ['Are two discounts added together?', 'No. Apply them one after another. 20% then 10% off equals 28% in total.'],
    ],
  },
  {
    title: 'Word counter: how many words for essays, SOPs and blog posts',
    slug: 'word-count-guide',
    cat: 'Text', tool: 'word-counter',
    excerpt: 'Typical word limits for school essays, statements of purpose, cover letters and blog posts, and how to stay within them.',
    seo_title: 'Word Count Guide: Essays, SOP, Cover Letter and Blog Posts',
    seo_description: 'Typical word limits for essays, SOPs, cover letters and blog posts, plus tips to cut words. Count words free with the QuickToolBox word counter.',
    tags: 'word counter, word count, SOP word limit, essay word count, character counter, QuickToolBox',
    body: `Word limits are part of the task. Going far over or under can cost marks or get an application skipped. Paste your text into the free [word counter](/text/word-counter/) to see words, characters, sentences and reading time as you type.

## Typical lengths

These are common ranges. Always follow the exact limit your school, university or employer gives.

- **School essay**: 250 to 500 words.
- **Statement of purpose (SOP)**: 800 to 1,000 words.
- **Cover letter**: 250 to 400 words.
- **Personal statement**: 500 to 650 words.
- **Blog post**: 800 to 1,500 words.
- **Social media caption**: under 150 characters works best.

## How to cut words

- Remove filler words such as "very", "really" and "basically".
- Replace long phrases: "due to the fact that" becomes "because".
- Keep one idea per paragraph and delete repeated points.
- Read it aloud. Sentences that feel long usually are.

## How to add words without padding

- Add a specific example or result.
- Explain why something matters, not only what happened.
- Answer the question "so what?" at the end of each paragraph.

## Characters vs words

Some forms count **characters** instead of words, often including spaces. The word counter shows both, so you can check either limit.

## Related tools

- [Percentage calculator](/student/percentage-calculator/) for marks.
- [Image to PDF](/pdf/image-to-pdf/) to submit handwritten work as one file.`,
    faqs: [
      ['How many words should an SOP have?', 'Most SOPs are 800 to 1,000 words, but follow the limit given by the university.'],
      ['Does the word counter count characters?', 'Yes. It shows characters with and without spaces, words, sentences and reading time.'],
      ['Is my text saved?', 'No. The text is counted in your browser and is not stored.'],
    ],
  },
];

const HOME_FAQS: [string, string][] = [
  ['What is QuickToolBox by NumSkillz?', 'QuickToolBox is a free online tools website by NumSkillz with QR code, PDF, image and calculator tools that work in your browser.'],
  ['How do I find QuickToolBox again?', 'Search for QuickToolBox or Quick Tool Box by NumSkillz, or open quicktoolbox.numskillz.in. You can also add it to your phone home screen.'],
];

/** Shorter tool titles so Google shows them in full. Changed only if the admin has not edited them. */
const TOOL_TITLES: [string, string, string][] = [
  ['currency-converter', 'Currency Converter - Live Exchange Rates, USD to INR and More', 'Currency Converter: Live Rates, USD to INR'],
  ['link-hub', 'One Link for All Social Media and Contacts - Free Link in Bio, QR and Tracking', 'Free Link in Bio Page with QR Code'],
  ['location-qr-code-generator', 'Location QR code generator - Free, No Sign-up, PNG and SVG', 'Location QR Code Generator - Free, No Sign-up'],
  ['phone-qr-code-generator', 'Phone number QR code generator - Free, No Sign-up, PNG and SVG', 'Phone Number QR Code Generator - Free'],
  ['qr-code-designer', 'QR Code Poster and Banner Maker - Add Your Shop Photo, Print Ready', 'QR Code Poster Maker with Your Shop Photo'],
  ['qr-template-studio', 'QR Code Template Maker - Design Poster, Table Stand and Banner Online', 'QR Code Template Maker: Poster and Table Stand'],
  ['social-media-qr-code-generator', 'Social media QR code generator - Free, No Sign-up, PNG and SVG', 'Social Media QR Code Generator - Free'],
  ['upi-qr-code-generator', 'UPI payment QR code generator - Free, No Sign-up, PNG and SVG', 'UPI Payment QR Code Generator - Free'],
  ['website-qr-code', 'Website QR code generator - Free, No Sign-up, PNG and SVG', 'Website QR Code Generator - Free, No Sign-up'],
  ['whatsapp-qr-code-generator', 'WhatsApp QR code generator - Free, No Sign-up, PNG and SVG', 'WhatsApp QR Code Generator - Free, No Sign-up'],
];

export async function ensureSeoPack(q: Query) {
  if ((await q("select 1 from site_settings where key='seo_pack' and value=$1", [SEO_PACK_VERSION])).length) return;
  if (!(await q('select 1 from categories limit 1')).length) return; // first run is handled by the seed

  // Brand keywords and home text: fill only when empty or still the old default.
  const saved = Object.fromEntries((await q("select key, value from site_settings where key in ('seo_keywords','home_title','home_description')")).map((r) => [r.key, r.value]));
  const put = (key: string, value: string) => q('insert into site_settings (key,value) values ($1,$2) on conflict (key) do update set value=$2', [key, value]);
  if (!saved.seo_keywords || saved.seo_keywords === OLD_KEYWORDS || saved.seo_keywords === KEYWORDS_V2 || saved.seo_keywords === KEYWORDS_V4) await put('seo_keywords', BRAND_KEYWORDS);
  if (!saved.home_title || saved.home_title === HOME_TITLE_V2) await put('home_title', HOME_TITLE);
  if (!saved.home_description || saved.home_description === HOME_DESCRIPTION_V2) await put('home_description', HOME_DESCRIPTION);

  const ids: Record<string, number> = {};
  for (const t of await q('select id, slug from tools')) ids[t.slug] = t.id;
  const posted = new Set((await q('select slug from posts')).map((r) => r.slug));
  let age = 0;
  for (const p of [...POSTS, ...GUIDES, ...NEWS]) {
    if (posted.has(p.slug)) continue;
    const [row] = await q(
      "insert into posts (title,slug,category,tool_id,excerpt,body,tags,seo_title,seo_description,status,author,updated_at) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,'live','NumSkillz team', now() - make_interval(mins => $10)) returning id",
      [p.title, p.slug, p.cat, ids[p.tool] ?? null, p.excerpt, p.body, p.tags, p.seo_title, p.seo_description, age++]);
    for (const [i, [question, answer]] of p.faqs.entries()) await q("insert into faqs (scope,ref_id,question,answer,sort_order) values ('post',$1,$2,$3,$4)", [row.id, question, answer, i]);
  }
  // Guides published without tags get them now; tags typed in the admin are kept.
  for (const [slug, tags] of Object.entries(POST_TAGS)) await q("update posts set tags=$1 where slug=$2 and coalesce(tags,'')=''", [tags, slug]);
  const homeFaqs = new Set((await q("select question from faqs where scope='home'")).map((r) => r.question));
  let order = 100;
  for (const [question, answer] of HOME_FAQS) if (!homeFaqs.has(question)) await q("insert into faqs (scope,ref_id,question,answer,sort_order) values ('home',0,$1,$2,$3)", [question, answer, order++]);
  // v4: links to tools that are not live yet show as broken in the admin; make them plain text.
  for (const [from, to] of [['[salary breakup calculator](/finance/salary-breakup/)', 'salary breakup calculator (coming soon)'], ['[Simple interest calculator](/finance/simple-interest/)', 'Simple interest calculator (coming soon)']])
    await q("update posts set body=replace(body,$1,$2) where slug='emi-vs-sip-calculator-guide' and position($1 in body) > 0", [from, to]);
  for (const [slug, from, to] of TOOL_TITLES) await q('update tools set seo_title=$1 where slug=$2 and seo_title=$3', [to, slug, from]);
  await q("insert into site_settings (key,value) values ('seo_pack',$1) on conflict (key) do update set value=$1", [SEO_PACK_VERSION]);
}

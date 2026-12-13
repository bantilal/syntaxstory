// More guides, one for each search people type, plus tags for the guides that had none.
// seo-pack.ts inserts these; a post that already exists is never changed (only empty tags are filled).
import type { SeoPost } from './seo-pack';

export const GUIDES: SeoPost[] = [
  {
    title: 'Location QR code: open your shop on the map with one scan', slug: 'location-qr-code-google-maps', cat: 'QR Code', tool: 'location-qr-code-generator',
    excerpt: 'Make a QR code that opens your exact location. Paste a map link, type the coordinates or use your phone.',
    seo_title: 'Location QR Code for Google Maps - Free | NumSkillz Tools',
    seo_description: 'Make a free location QR code for your shop or event. Paste a Google Maps link or enter latitude and longitude. By NumSkillz Tools.',
    tags: 'location QR code, Google Maps QR code, map QR code generator, shop location QR, NumSkillz Tools, QuickToolBox',
    body: `A location QR code saves your customers from typing an address. They scan it and the map opens at your door.

## Three ways to set the spot

Open the [location QR code generator](/qr-code/location-qr-code-generator/) and pick one:

- **Paste a map link** from Google Maps or Apple Maps. For a short share link, press **Get latitude and longitude**.
- **Type the latitude and longitude** if you already have them.
- **Use my location** while standing at the shop. Allow the location request in your browser.

Press **Check on map** before you print, so you know the pin is in the right place.

## Where to put the code

Print it on your visiting card, invoice, wedding or event invitation, parcel label and the board outside your shop. Write "Scan for directions" under it, so people know what it does.

## Which phones can open it

The code holds a normal web address, so Android phones and iPhones can both open it from the camera app. If the Google Maps app is not installed, the location opens in the browser.`,
    faqs: [
      ['Does the location QR code expire?', 'No. It is a static code, so it keeps working as long as the map address works.'],
      ['Can I use a Google Maps share link?', 'Yes. Paste the link and press Get latitude and longitude to read the exact spot.'],
    ],
  },
  {
    title: 'How to find latitude and longitude on Google Maps', slug: 'find-latitude-longitude-google-maps', cat: 'Guides', tool: 'location-qr-code-generator',
    excerpt: 'Get the exact coordinates of any place on a computer, Android phone or iPhone.',
    seo_title: 'Find Latitude and Longitude on Google Maps (Phone and PC)',
    seo_description: 'Simple steps to get latitude and longitude from Google Maps on PC, Android and iPhone, and how to share the exact location.',
    tags: 'latitude longitude, Google Maps coordinates, find coordinates, share exact location, NumSkillz',
    body: `Coordinates are two numbers that mark one exact spot, such as **28.6139, 77.2090** (central New Delhi). The first is latitude, the second longitude.

## On a computer

Open Google Maps, right-click the place and click the two numbers at the top of the menu. They are copied.

## On Android or iPhone

Press and hold on the place until a red pin appears. The coordinates show in the search box or in the place details. Tap them to copy.

## From a link someone sent you

Paste the link into the [location QR code generator](/qr-code/location-qr-code-generator/). Full links contain the numbers already. For short links, press **Get latitude and longitude**.

## Use them

- Make a location QR code for your shop.
- Add a **Location** button to your [link page](/qr-code/link-hub/), so visitors get directions in one tap.

Keep at least five digits after the decimal point for a doorstep-level pin.`,
    faqs: [
      ['Which number is latitude?', 'The first one. Latitude is between -90 and 90, longitude between -180 and 180. In India both are positive.'],
      ['How accurate are five decimals?', 'About one metre.'],
    ],
  },
  {
    title: 'Add your shop location and your own button names to a link page', slug: 'link-page-location-and-custom-buttons', cat: 'QR Code', tool: 'link-hub',
    excerpt: 'Name each button your way, add an exact map location and arrange your page by press and hold.',
    seo_title: 'Link in Bio with Map Location and Custom Buttons - Free',
    seo_description: 'Make a free link page with your own button names, an exact map location, WhatsApp, call and QR code. NumSkillz Tools.',
    tags: 'link in bio with location, custom link buttons, digital visiting card, shop link page, NumSkillz link page',
    body: `A [link page](/qr-code/link-hub/) puts all your contacts behind one address and one QR code.

## Your own button names

Every link has a **name** box. Write "Order on WhatsApp", "See our menu" or "Book a class" instead of the plain app name. Choose **Custom link** for any other web address.

## Add your location

Choose **Location** as the link type. Paste a map link, type latitude and longitude, or press **Use my location** at your shop. On Android and Windows it opens Google Maps. With exact coordinates, iPhones open Apple Maps.

## Arrange the page

In the page builder, drag a block by its dots, or press and hold its name, and drop it where you want. Start from a ready page design and change the colours and text.

## Share it

Put the address in your Instagram bio and WhatsApp profile, and print the QR code on your counter.`,
    faqs: [
      ['Can I rename the WhatsApp button?', 'Yes. Type any name in the box under the link.'],
      ['Do I need to pay?', 'No. You need a free account with a verified email.'],
    ],
  },
  {
    title: 'QR code for your website: a simple guide', slug: 'website-qr-code-guide', cat: 'QR Code', tool: 'website-qr-code',
    excerpt: 'Turn any web address into a QR code that is easy to scan from paper.',
    seo_title: 'Website QR Code Guide - Make and Print a URL QR Code',
    seo_description: 'How to make a QR code for a website link, choose colours and size, and print it so it scans first time. Free on NumSkillz Tools.',
    tags: 'website QR code, URL QR code, link to QR, free QR code generator, NumSkillz QR',
    body: `The [website QR code generator](/qr-code/website-qr-code/) turns a link into a picture that any phone camera can open.

## Steps

1. Paste the full address.
2. Press **Generate QR code**.
3. Download PNG for screens or SVG for printing.

## Make it scan well

- Use a **dark code on a light background**.
- Print at least **2 x 2 cm** for a card, larger for a wall poster.
- Keep the white border around the code.
- Test with two different phones before printing many copies.

## Keep the link alive

The code holds the address itself. If the page moves, the printed code still points to the old address, so use a page you control. If you expect changes, use a [link page](/qr-code/link-hub/) and edit its links later.`,
    faqs: [
      ['Is the QR code free?', 'Yes, with no sign-up and no watermark.'],
      ['PNG or SVG?', 'SVG stays sharp at any print size. PNG is fine for documents and screens.'],
    ],
  },
  {
    title: 'vCard QR code: share your contact without typing', slug: 'vcard-qr-code-contact-card', cat: 'QR Code', tool: 'vcard-qr-code-generator',
    excerpt: 'One scan saves your name, number and email to the other person\'s phone.',
    seo_title: 'vCard QR Code Generator Guide - Digital Visiting Card',
    seo_description: 'Make a contact QR code for your visiting card: name, phone, email, company and website. Free on NumSkillz Tools.',
    tags: 'vCard QR code, contact QR code, visiting card QR, digital business card, NumSkillz',
    body: `A vCard QR code holds your contact card. After scanning, the phone offers to save you as a contact.

## What to fill in

Open the [vCard QR code generator](/qr-code/vcard-qr-code-generator/) and add your name, phone, email, company, job title, website and address. Only the name is needed; the rest is your choice.

## Tips

- Fewer details make a simpler code that scans faster.
- Include the country code in your phone number.
- Print it on your visiting card with the words "Scan to save my contact".

The details live inside the code. If your number changes, make a new code and reprint.`,
    faqs: [
      ['Does it need internet?', 'No. The contact is stored inside the code itself.'],
      ['Are my details saved on a server?', 'No. The code is made on your device.'],
    ],
  },
  {
    title: 'Phone, SMS and email QR codes: which one to use', slug: 'phone-sms-email-qr-codes', cat: 'QR Code', tool: 'sms-qr-code-generator',
    excerpt: 'Let people call, text or email you with one scan.',
    seo_title: 'Phone, SMS and Email QR Code Guide - Free Generators',
    seo_description: 'When to use a call, SMS or email QR code, and how to make each one free with a ready message.',
    tags: 'phone QR code, SMS QR code, email QR code, call QR code, NumSkillz Tools',
    body: `Each of these codes opens a different app on the phone.

## Call

The [phone QR code](/qr-code/phone-qr-code-generator/) opens the dialler with your number. Good for delivery boards, service stickers and "call for help" signs.

## SMS

The [SMS QR code](/qr-code/sms-qr-code-generator/) opens a new message with your number and a ready text, such as "JOIN". It works without internet.

## Email

The [email QR code](/qr-code/email-qr-code-generator/) opens a draft with the address, subject and message filled in. Good for feedback and job applications.

## Which should you choose?

For quick chats in India, a [WhatsApp QR code](/qr-code/whatsapp-qr-code-generator/) is often easier than all three. To offer several ways at once, use a [link page](/qr-code/link-hub/).`,
    faqs: [
      ['Is anything sent automatically?', 'No. The person always presses send or call themselves.'],
      ['Can I add a ready message?', 'Yes, for SMS and email.'],
    ],
  },
  {
    title: 'Instagram and social media QR codes for your shop', slug: 'social-media-qr-code-instagram', cat: 'QR Code', tool: 'social-media-qr-code-generator',
    excerpt: 'Get more followers from people who visit you in person.',
    seo_title: 'Instagram QR Code for Shop - Social Media QR Generator',
    seo_description: 'Make a free QR code for Instagram, Facebook, YouTube, Telegram or LinkedIn and place it where customers wait.',
    tags: 'Instagram QR code, social media QR code, YouTube QR code, follow us QR, NumSkillz',
    body: `People rarely remember a username. A QR code takes them to your profile while they are still with you.

## Make it

Open the [social media QR code generator](/qr-code/social-media-qr-code-generator/), pick the network, type the username and generate.

## Where it works best

- On the billing counter and table stands.
- On packaging and thank-you cards.
- On the last slide of a class or presentation.

Say why they should follow: "New designs every Friday" gets more scans than "Follow us".

## More than one network?

Use a [link page](/qr-code/link-hub/) so one code shows them all, or design a printed stand in the [template studio](/qr-code/qr-template-studio/).`,
    faqs: [
      ['Which networks are supported?', 'Instagram, Facebook, Snapchat, YouTube, Telegram, X, LinkedIn and GitHub.'],
      ['Can I change the username later?', 'A static code cannot change. A link page can.'],
    ],
  },
  {
    title: 'Design a QR poster or visiting card in three steps', slug: 'qr-poster-visiting-card-three-steps', cat: 'QR Code', tool: 'qr-template-studio',
    excerpt: 'Pick a design, fill your details and download a print file.',
    seo_title: 'QR Code Poster and Visiting Card Maker in 3 Steps',
    seo_description: 'Free QR poster, table stand and visiting card maker: ready designs, logo, contact details and PDF download. NumSkillz Tools.',
    tags: 'QR poster maker, visiting card with QR, table stand design, shop QR poster, NumSkillz design',
    body: `The [QR template studio](/qr-code/qr-template-studio/) needs only three steps.

## 1. Design

Choose a size (table stand, A4, visiting card, Instagram post and more) and tap a ready design.

## 2. Your details

Type your shop name, heading and small line. Business designs also take a logo, website, phone and three features.

## 3. Download

Save as PDF for a print shop, or PNG for WhatsApp and Instagram.

Colours are optional. You can drag any text or the QR on the preview and resize it; parts stay inside the card. Your picture and logo stay on your device.`,
    faqs: [
      ['Which file should I give the printer?', 'The PDF. It has the exact size you picked.'],
      ['Can I move the QR code?', 'Yes. Drag it on the preview, and drag the corner dot to resize.'],
    ],
  },
  {
    title: 'FD interest explained: monthly, quarterly or yearly compounding', slug: 'fd-interest-compounding-explained', cat: 'Finance', tool: 'fd-calculator',
    excerpt: 'Why the same rate gives a slightly different maturity amount.',
    seo_title: 'FD Calculator Guide - How Compounding Changes Maturity',
    seo_description: 'Understand fixed deposit compound interest with a simple example and check your maturity value free.',
    tags: 'FD calculator, fixed deposit interest, compound interest, maturity value, NumSkillz calculator',
    body: `A fixed deposit earns interest on your money, and then on the interest already added. How often it is added is called **compounding**.

## The formula

Maturity = P x (1 + r/n)^(n x t), where P is the deposit, r the yearly rate as a decimal, n the number of times interest is added each year and t the years.

## Example

₹1,00,000 at 7% for one year gives about **₹1,07,000** with yearly compounding and about **₹1,07,186** with quarterly compounding.

## Check your own

Use the [FD calculator](/finance/fd-calculator/) and switch between monthly, quarterly and yearly.

Banks may deduct tax at source, and premature withdrawal usually lowers the rate, so confirm the final figure with your bank.`,
    faqs: [
      ['Which compounding is better for me?', 'At the same rate, more frequent compounding gives a slightly higher amount.'],
      ['Is this the exact bank figure?', 'It is an estimate. Banks use exact day counts and their own rounding.'],
    ],
  },
  {
    title: 'Step-up SIP: what a small yearly increase can do', slug: 'step-up-sip-explained', cat: 'Finance', tool: 'sip-calculator',
    excerpt: 'Raise your SIP each year along with your income.',
    seo_title: 'Step-up SIP Calculator Guide - Increase SIP Every Year',
    seo_description: 'What a step-up SIP is, how to try it with a free calculator and what the result does and does not promise.',
    tags: 'SIP calculator, step up SIP, top up SIP, mutual fund calculator, NumSkillz',
    body: `In a step-up SIP your monthly amount grows by a fixed percentage every year. A ₹5,000 SIP with a 10% step-up becomes ₹5,500 in the second year and ₹6,050 in the third.

## Why people use it

Income usually rises with time. Raising the SIP with it puts more money to work without a big jump in one month.

## Try it

Open the [SIP calculator](/finance/sip-calculator/), enter the amount, expected yearly return and years, then add a step-up. Compare it with 0% to see the difference.

## Read the result carefully

The return is your assumption, not a promise. Market returns go up and down, and this calculator is for planning only, not investment advice.`,
    faqs: [
      ['What return should I enter?', 'Try a lower and a higher figure to see a range. No return is guaranteed.'],
      ['Is step-up compulsory?', 'No. Leave it at 0 for a normal SIP.'],
    ],
  },
  {
    title: 'Calculate your age on a cut-off date for exam forms', slug: 'age-on-cut-off-date-for-exams', cat: 'Student', tool: 'age-calculator',
    excerpt: 'Check eligibility by finding your exact age "as on" the date in the notification.',
    seo_title: 'Age Calculator for Exam Cut-off Date - Years, Months, Days',
    seo_description: 'Find your exact age as on any date for government exam and admission forms. Free age calculator.',
    tags: 'age calculator, age as on date, exam eligibility age, date of birth calculator, NumSkillz students',
    body: `Job and admission notices often say "age between 18 and 27 years **as on** 1 January". Your age today is not what counts.

## Steps

1. Open the [age calculator](/student/age-calculator/).
2. Enter your date of birth.
3. Set the **As on** date to the cut-off in the notice.

## Check the rules too

Some categories get age relaxation, and notices differ on whether the date of birth itself is counted. Always read the official notification.

Also preparing the form? The [photo and signature resizer](/student/photo-signature-resizer/) makes files in the size forms ask for.`,
    faqs: [
      ['What does "as on" mean?', 'The date on which your age is measured for that form.'],
      ['Is my date of birth saved?', 'No. It is calculated in your browser.'],
    ],
  },
  {
    title: 'Resize a photo to exact pixels without uploading it', slug: 'resize-image-to-exact-pixels', cat: 'Image', tool: 'resize-image',
    excerpt: 'Set the width and height you need, on your own device.',
    seo_title: 'Resize Image to Exact Pixels Online - Free and Private',
    seo_description: 'Resize JPG, PNG or WebP to the pixel size you need. The photo stays on your device. Free on NumSkillz Tools.',
    tags: 'resize image, photo resize online, image pixels, resize for Instagram, NumSkillz image tools',
    body: `Forms, websites and social apps often ask for an exact size.

## Common sizes

- Instagram square post: **1080 x 1080**
- Story or status: **1080 x 1920**
- Website banner: often **1200 x 630**

## Steps

Open [resize image](/image/resize-image/), drop your photo, enter the width or height and download. Keep the shape locked so faces are not stretched.

Need a smaller **file size** instead? Use [compress image](/image/compress-image/) and set a target in KB.

Making a picture much bigger than the original will look soft, so start from the largest copy you have.`,
    faqs: [
      ['Is my photo uploaded?', 'No. Resizing happens in your browser.'],
      ['Resize or compress?', 'Resize changes the pixels. Compress lowers the file size.'],
    ],
  },
  {
    title: 'Save PDF pages as PNG or JPG pictures', slug: 'pdf-pages-to-png-or-jpg', cat: 'PDF', tool: 'pdf-to-png',
    excerpt: 'Turn each page into a picture you can share or paste.',
    seo_title: 'PDF to PNG or JPG - Which to Choose and How',
    seo_description: 'Convert PDF pages to PNG or JPG in your browser, free and private, up to 150 pages.',
    tags: 'PDF to PNG, PDF to JPG, convert PDF pages to images, private PDF tool, NumSkillz PDF tools',
    body: `Pictures of pages are easy to share on WhatsApp or place inside a slide.

## PNG or JPG?

**PNG** keeps text and lines sharp, with a bigger file. **JPG** makes smaller files and suits scanned photos.

## Steps

Open [PDF to PNG](/pdf/pdf-to-png/) or [PDF to JPG](/pdf/pdf-to-jpg/), drop the file, choose the quality and download the pages. Files up to 150 pages and 60 MB work, and nothing is uploaded.

To go the other way, use [image to PDF](/pdf/image-to-pdf/) and drag the pages into order.`,
    faqs: [
      ['Is my PDF uploaded?', 'No. It is converted on your device.'],
      ['Which quality should I pick?', 'Use a higher quality when the page has small text.'],
    ],
  },
  {
    title: 'Free online tools for shop owners and small businesses', slug: 'free-tools-for-shop-owners', cat: 'Guides', tool: 'qr-template-studio',
    excerpt: 'QR posters, payment codes, GST sums and product photos without paid software.',
    seo_title: 'Free Tools for Shop Owners - QR, GST, Photos | NumSkillz',
    seo_description: 'Free NumSkillz Tools for small businesses: UPI QR, shop posters, link page with location, GST calculator and photo tools.',
    tags: 'tools for small business, shop tools free, UPI QR for shop, GST calculator, NumSkillz business tools',
    body: `**NumSkillz Tools** covers the small jobs a shop does every week.

## Get paid and get found

- [UPI QR code](/qr-code/upi-qr-code-generator/) for the counter.
- [QR poster and table stand designer](/qr-code/qr-template-studio/).
- [Link page](/qr-code/link-hub/) with WhatsApp, call, menu and your map location.

## Bills and money

- [GST calculator](/finance/gst-calculator/) to add or remove tax.
- [EMI calculator](/finance/emi-calculator/) before taking a loan.

## Photos and papers

- [Compress](/image/compress-image/) and [resize](/image/resize-image/) product photos.
- [Merge PDFs](/pdf/merge-pdf/) to send quotations as one file.

All tools are free and work on a phone.`,
    faqs: [
      ['Do I need to install an app?', 'No. Everything runs in the browser.'],
      ['Are the tools free for business use?', 'Yes.'],
    ],
  },
  {
    title: 'Free online tools for students by NumSkillz', slug: 'free-tools-for-students', cat: 'Student', tool: 'percentage-calculator',
    excerpt: 'Marks, age, word limits, exam photos and PDF files in one place.',
    seo_title: 'Free Online Tools for Students - NumSkillz Tools',
    seo_description: 'Percentage and age calculators, word counter, exam photo resizer and PDF tools for students, free from NumSkillz.',
    tags: 'student tools, percentage calculator, word counter, exam photo resizer, NumSkillz students',
    body: `**NumSkillz Tools** has the things students search for during exam and admission season.

## Forms

- [Photo and signature resizer](/student/photo-signature-resizer/) for upload limits.
- [Age calculator](/student/age-calculator/) with an "as on" date.

## Marks and writing

- [Percentage calculator](/student/percentage-calculator/) for marks.
- [Word counter](/text/word-counter/) for essays and SOPs.

## Submitting work

- [Image to PDF](/pdf/image-to-pdf/) for handwritten pages.
- [Merge PDF](/pdf/merge-pdf/) for one final file.

Your files and text stay on your device.`,
    faqs: [
      ['Is there any sign-up?', 'No, these tools work straight away.'],
      ['Do they work on a phone?', 'Yes, in any modern browser.'],
    ],
  },
];

/** Tags for guides that were published without any. */
export const POST_TAGS: Record<string, string> = {
  'how-emi-is-calculated': 'EMI calculator, loan EMI formula, home loan EMI, NumSkillz calculator',
  'reduce-photo-to-50kb': 'reduce photo to 50 KB, compress image for exam form, NumSkillz image tools',
  'merge-pdf-without-uploading': 'merge PDF, combine PDF privately, NumSkillz PDF tools',
  'convert-jpg-to-png': 'JPG to PNG, image converter, NumSkillz image tools',
  'jpg-vs-png-vs-webp': 'JPG vs PNG, WebP format, best image format',
  'convert-pdf-to-jpg': 'PDF to JPG, PDF to image, NumSkillz PDF tools',
  'combine-photos-into-pdf': 'image to PDF, photos to PDF, JPG to PDF',
  'whatsapp-qr-code-for-business': 'WhatsApp QR code, WhatsApp for business, NumSkillz QR',
  'share-wifi-with-qr-code': 'Wi-Fi QR code, share Wi-Fi password, NumSkillz QR',
  'upi-qr-code-for-shop': 'UPI QR code, payment QR for shop, NumSkillz QR',
  'static-vs-dynamic-qr-codes': 'static QR code, dynamic QR code, QR code expiry',
  'one-link-for-all-social-media': 'link in bio, one link for all social media, NumSkillz link page',
  'qr-code-print-tips': 'QR code print size, QR not scanning, print QR code',
  'private-browser-based-tools': 'private online tools, no upload tools, NumSkillz Tools',
  'qr-poster-for-shop': 'QR poster, shop poster maker, NumSkillz design',
  'dollar-to-rupee-rate-guide': 'dollar to rupee, USD to INR, currency converter',
};

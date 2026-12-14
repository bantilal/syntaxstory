// Guides added on 14 Dec 2026: new technology topics that touch our tools, and posts about NumSkillz.
// News items say what was reported and tell the reader to check the official source.
// seo-pack.ts inserts these; a post that already exists is never changed.
import type { SeoPost } from './seo-pack';

export const NEWS: SeoPost[] = [
  {
    title: 'UPI complaints from 23 December 2026: what changes for payers and shops', slug: 'upi-dispute-rules-23-december-2026', cat: 'Finance', tool: 'upi-qr-code-generator',
    excerpt: 'Reports say NPCI is changing where some failed or disputed UPI merchant payments are handled. Here is what to keep ready.',
    seo_title: 'UPI Dispute Rules From 23 December 2026, Explained Simply',
    seo_description: 'What is reported to change for UPI merchant payment complaints from 23 December 2026, and what payers and shop owners should save.',
    tags: 'UPI dispute rules, UPI new rules 2026, failed UPI payment, UPI complaint, shop UPI QR',
    body: `Trade and finance sites report that from **23 December 2026** some disputes about UPI payments to merchants will go to the company that provides the merchant's UPI service, when that is different from the merchant's bank. New complaint reason codes were reported from late November.

Rules like this can change, so confirm the details with your bank, your UPI app or NPCI before you act.

## If money left your account

- Note the **UPI transaction ID** and take a screenshot.
- Raise the complaint inside the same UPI app first.
- Do not pay a second time until you have checked your bank statement.
- Never share a PIN or one-time code with anyone who calls to "help".

## If you run a shop

- Know which company provides your QR or payment app and how to reach its support.
- Check the money in your own app before handing over goods. A customer's screenshot is not proof.
- Keep one clear printed QR at the counter, and look at it often to see nobody has stuck another over it.

You can make a clean [UPI QR code](/qr-code/upi-qr-code-generator/) for your counter for free.`,
    faqs: [['Is UPI payment charged to customers because of this?', 'These reports are about how complaints are handled, not about a charge to payers. Check your app for current terms.'], ['What should I save for a UPI complaint?', 'The transaction ID, date, amount, the name shown for the receiver and a screenshot.']],
  },
  {
    title: 'UPI merchant charge: what small shop owners should watch for', slug: 'upi-merchant-charge-small-shops', cat: 'Finance', tool: 'upi-qr-code-generator',
    excerpt: 'A charge on some larger UPI payments to merchants has been reported, but the start date was not announced. How to stay prepared.',
    seo_title: 'UPI Merchant Charge: What Small Shop Owners Should Know',
    seo_description: 'Reports describe a merchant charge on larger UPI payments. What is unconfirmed, and simple steps shop owners can take.',
    tags: 'UPI MDR, UPI merchant charge, UPI charges shop, UPI new rules, small business payments',
    body: `Several news sites have reported a merchant charge (often called **MDR**) on some UPI payments to shops above a set amount. When we checked in December 2026, the reports did not agree on the start date, and we could not confirm a final one.

So treat it as **not yet settled** and read the notice from your own payment provider.

## What to do now

- Ask your provider in writing whether any charge will apply to your account type.
- Look at your last month of sales: how many payments were large?
- Do not add an extra fee to customers on the strength of a forwarded message.
- Keep your records monthly, so you can compare statements once a charge starts.

## Keep payments simple

A single printed [UPI QR code](/qr-code/upi-qr-code-generator/) with your shop name under it helps customers check they are paying the right person. Design a stand for the counter with the [QR code designer](/qr-code/qr-code-designer/).`,
    faqs: [['Has the UPI merchant charge started?', 'We could not confirm a start date. Check NPCI and your payment provider.'], ['Do person to person UPI payments change?', 'The reports we read were about payments to merchants, not between people.']],
  },
  {
    title: 'QR codes on product packs: what GS1 Sunrise 2027 means', slug: 'gs1-sunrise-2027-qr-codes-on-products', cat: 'QR Code', tool: 'qr-code-generator',
    excerpt: 'Retailers are preparing to scan 2D codes at the till by the end of 2027. A plain guide for small brands.',
    seo_title: 'GS1 Sunrise 2027: QR Codes on Product Packaging',
    seo_description: 'What GS1 Sunrise 2027 is, whether old barcodes stop working, and what a small brand can do now.',
    tags: 'GS1 Sunrise 2027, 2D barcode, QR code on packaging, GS1 Digital Link, product QR code',
    body: `**Sunrise 2027** is a readiness goal led by GS1 US: shop tills should be able to read two-dimensional codes, including QR codes, by the end of 2027. It is a target for the retail industry, not a law in India.

## Do old barcodes stop working?

No. The familiar line barcode is not being switched off. Many packs are expected to carry both for a long time.

## Why it matters

One square code can hold more than a number, and can link to product details such as batch information, expiry or instructions.

## What a small brand can do now

- Ask your retailers and marketplaces what they need. For retail tills you need a proper GS1 product number, which a free generator cannot give you.
- Leave room on new packaging for a square code with a clear white border.
- For leaflets, manuals and offers, a normal web [QR code](/qr-code/qr-code-generator/) is enough today.`,
    faqs: [['Can I make a GS1 barcode with a free QR generator?', 'You can draw a QR code, but the product number must come from GS1. Follow their rules for retail codes.'], ['Is Sunrise 2027 compulsory in India?', 'It is an industry readiness goal led by GS1 US, not an Indian law. Ask your buyers what they require.']],
  },
  {
    title: 'QR code scams: five checks before you scan and pay', slug: 'qr-code-scams-how-to-stay-safe', cat: 'QR Code', tool: 'upi-qr-code-generator',
    excerpt: 'Fake stickers and "scan to receive money" tricks are common. Five quick checks keep you safe.',
    seo_title: 'QR Code Scams: How to Scan and Pay Safely',
    seo_description: 'Spot fake QR stickers and payment tricks. Five simple checks before you scan, for customers and shop owners.',
    tags: 'QR code scam, UPI fraud, safe QR scanning, fake QR code, quishing',
    body: `A QR code is only a way to carry a link or a payment address. You cannot tell by looking whether it is honest, so check what it does.

## Five checks

1. **You never scan or enter a PIN to receive money.** If someone says you do, stop.
2. **Read the name** your UPI app shows before paying. It should match the shop or person.
3. **Look for stickers** pasted over the real code on parking meters, counters and posters.
4. **Read the web address** that opens. Odd spellings and unexpected sign-in pages are warnings.
5. **Do not install apps** from a page a code opened.

## For shop owners

Print your name large under your code, keep it behind glass or in a stand you watch, and scan it yourself every morning. Make a clear stand with the [QR code designer](/qr-code/qr-code-designer/).`,
    faqs: [['Can scanning a QR code alone take money?', 'Scanning opens a link or a payment screen. Money moves only when you approve a payment, so never approve one you did not start.'], ['What if I paid a wrong code?', 'Report it at once in your UPI app and to your bank, and call the national cyber crime helpline 1930.']],
  },
  {
    title: 'Passkeys explained: signing in without typing a password', slug: 'passkeys-explained-simple', cat: 'Guides', tool: 'qr-code-generator',
    excerpt: 'Passkeys use your phone lock instead of a password. What they are and how to start safely.',
    seo_title: 'What Are Passkeys? Sign In Without a Password',
    seo_description: 'Passkeys in plain words: how they work, why they resist phishing and how to set one up without locking yourself out.',
    tags: 'passkeys, passwordless sign in, phishing protection, account security, new technology',
    body: `A **passkey** lets you sign in with your fingerprint, face or screen lock. Your device holds a secret key, and the website holds only the matching public part.

## Why it is safer

- There is no password to guess or reuse.
- A passkey works only on the real website it was made for, so a copy-cat page cannot collect it.
- Your fingerprint stays on your device.

## Start safely

- Turn it on for your email account first, because other accounts are reset through it.
- Keep a second way in: another device or recovery codes.
- Do not create a passkey on a shared or borrowed computer.

## Sign in on another screen

Some sites show a QR code on a computer that you scan with your phone to use the passkey there. Only scan a sign-in code that **you** asked for a moment ago.`,
    faqs: [['Does the website get my fingerprint?', 'No. Your device checks it and only proves to the site that the check passed.'], ['What if I lose my phone?', 'Use your other device or recovery method, then remove the lost phone from your account.']],
  },
  {
    title: 'Before you upload a file to an AI tool, check these', slug: 'private-files-and-ai-tools', cat: 'Guides', tool: 'merge-pdf',
    excerpt: 'AI chat tools are useful, but ID cards, marksheets and bank statements need care.',
    seo_title: 'AI Tools and Private Files: What Not to Upload',
    seo_description: 'A short safety list for students and small businesses before uploading documents to AI tools, plus private alternatives.',
    tags: 'AI tools privacy, safe AI use, private documents, on device tools, students AI',
    body: `AI assistants can summarise, translate and draft. A file you upload, though, leaves your device and follows that company's rules.

## Do not upload without thinking

- ID cards, passports and PAN or Aadhaar copies
- Bank statements, salary slips and tax papers
- Other people's marksheets, addresses or phone numbers
- Company documents you are not allowed to share

## Safer habits

- Read the data settings and switch off training on your chats if you can.
- Cover numbers and names before sharing a sample.
- For simple file work you do not need AI. Our [merge PDF](/pdf/merge-pdf/), [image to PDF](/pdf/image-to-pdf/) and [compress image](/image/compress-image/) tools work in your browser, so the file is not uploaded.`,
    faqs: [['Are QuickToolBox PDF and image tools AI tools?', 'No. They do the job on your own device and do not upload your files.'], ['Is it safe to paste a password into an AI chat?', 'No. Never paste passwords, one-time codes or keys anywhere you do not have to.']],
  },
  {
    title: 'AVIF and WebP: newer image formats and when to use JPG', slug: 'avif-webp-jpg-which-to-use', cat: 'Guides', tool: 'image-converter',
    excerpt: 'Newer formats make smaller pictures, but some forms still accept only JPG.',
    seo_title: 'AVIF vs WebP vs JPG: Which Image Format to Use',
    seo_description: 'When to use AVIF, WebP or JPG for websites, forms and sharing, and how to convert a picture that will not open.',
    tags: 'AVIF, WebP, JPG converter, image formats 2027, smaller images',
    body: `Newer formats store a picture in fewer bytes at a similar quality, which makes pages load faster.

## Which one

- **WebP:** a good default for your own website. Current browsers open it.
- **AVIF:** often smaller still, though some older apps cannot open it.
- **JPG:** the safe choice for forms, print shops and email.
- **PNG:** for logos, screenshots and transparency.

## A file will not upload?

Most application forms ask for JPG. Change it with the [image converter](/image/image-converter/), then check the size limit with the [image compressor](/image/compress-image/).

Keep your original photo. Converting again and again can lose detail.`,
    faqs: [['Is WebP accepted by exam forms?', 'Usually not. Read the form; most ask for JPG.'], ['Does converting improve quality?', 'No. It changes the container and size, it cannot add detail.']],
  },
  {
    title: 'Is this picture made by AI? Simple ways to check', slug: 'how-to-check-ai-generated-images', cat: 'Guides', tool: 'image-converter',
    excerpt: 'No single test is certain. Use a few checks together before you share.',
    seo_title: 'How to Check if an Image Is AI Generated',
    seo_description: 'Practical checks for AI-made pictures: source, details, reverse image search and content credentials.',
    tags: 'AI generated image, fake photo check, content credentials, C2PA, digital literacy',
    body: `AI pictures are getting harder to spot, so do not rely on your eyes alone.

## Check in this order

1. **Source:** who posted it first, and does a trusted outlet show it too?
2. **Reverse image search:** an old photo is often reused with a new story.
3. **Details:** signs, hands, reflections and repeated patterns can still give it away.
4. **Content credentials:** some cameras and apps attach a record (the C2PA standard) of how a picture was made. A missing record proves nothing, because sharing apps often remove it.

If you cannot confirm it, do not forward it, especially when it asks for money or stirs anger.`,
    faqs: [['Can any website detect AI images for sure?', 'No. Detectors make mistakes both ways.'], ['Do converted images keep content credentials?', 'Often not. Converting or screenshotting can remove the record.']],
  },
  {
    title: 'Digital visiting card or paper card: use both', slug: 'digital-vs-paper-visiting-card-2027', cat: 'QR Code', tool: 'link-hub',
    excerpt: 'A paper card with a QR code gives people your latest details without reprinting.',
    seo_title: 'Digital Visiting Card vs Paper Card in 2027',
    seo_description: 'Compare digital and paper visiting cards, and make a free link page with a QR code for your printed card.',
    tags: 'digital visiting card, QR visiting card, networking, link page, small business',
    body: `A paper card is easy to hand over. A digital page is easy to keep up to date. Together they work best.

## Put on the paper card

Your name, what you do, one phone number and a QR code with the words "Scan for all details".

## Put on the digital page

WhatsApp, email, website, social profiles and your shop location. Make it free with the [link page](/qr-code/link-hub/), then design the printed card with the [QR code designer](/qr-code/qr-code-designer/).

Change a number on the page and the card in your customer's drawer still leads to the right place. Keep the page name the same, because the printed code points to it.`,
    faqs: [['Do I need to reprint when my number changes?', 'Not if the card carries the QR code of your link page. Edit the page instead.'], ['Can people save my contact?', 'Yes, the link page has a save contact button.']],
  },
  {
    title: 'Scan documents with your phone and send one neat PDF', slug: 'scan-documents-with-phone-to-pdf', cat: 'Student', tool: 'image-to-pdf',
    excerpt: 'Take clear photos, put them in order and make a single PDF without installing a scanner app.',
    seo_title: 'Phone Photos to PDF: Scan Documents Without an App',
    seo_description: 'Take sharp document photos, arrange pages and create one PDF in your browser. Free and nothing is uploaded.',
    tags: 'scan to PDF, photo to PDF, document scanner phone, image to PDF, admission documents',
    body: `## Take better photos

- Use daylight and lay the paper flat on a dark table.
- Hold the phone straight above the page, not at an angle.
- Fill the frame and check every word is sharp before moving on.

## Make the PDF

Open [image to PDF](/pdf/image-to-pdf/), add the photos, press and hold to drag them into order, choose A4 and create the file.

## Too large to upload?

Make the photos smaller first with the [image compressor](/image/compress-image/). To join two PDF files, use [merge PDF](/pdf/merge-pdf/).`,
    faqs: [['Are my documents uploaded?', 'No. The PDF is created on your device.'], ['Can I change the page order?', 'Yes. Drag the pages or use the arrow buttons.']],
  },
  {
    title: 'Exam form photos for 2027: size, signature and file limits', slug: 'exam-form-photo-signature-2027', cat: 'Student', tool: 'photo-signature-resizer',
    excerpt: 'A checklist to avoid the most common reason a form rejects your photo.',
    seo_title: 'Exam Form Photo and Signature Size Checklist 2027',
    seo_description: 'Check pixel size, file size and format before uploading photo and signature to 2027 exam and admission forms.',
    tags: 'exam form photo size, signature resize, 2027 exams, photo under 50kb, admission form',
    body: `Every exam sets its own numbers, so read the official notification for this year. Do not copy last year's limits.

## Checklist

- Format asked for (usually JPG)
- Width and height in pixels or centimetres
- Smallest and largest file size in KB
- Background colour and whether a date or name is needed on the photo
- Signature ink colour

Then use the [photo and signature resizer](/student/photo-signature-resizer/). Open the finished file once and make sure your face and signature are clear before you upload.`,
    faqs: [['What size do most forms ask?', 'There is no single size. Always follow the notification of that exam.'], ['My file is below the minimum size. What now?', 'Use a clearer, larger original photo and export at higher quality.']],
  },
  {
    title: 'A New Year money plan for 2027 with three calculators', slug: 'new-year-money-plan-2027', cat: 'Finance', tool: 'sip-calculator',
    excerpt: 'Know your EMI load, start a small monthly saving and write one goal.',
    seo_title: 'Money Plan for 2027: EMI, SIP and Budget Basics',
    seo_description: 'A simple 2027 money plan using EMI, SIP and percentage calculators. Estimates for planning, not financial advice.',
    tags: 'money plan 2027, EMI calculator, SIP calculator, budgeting, savings goal',
    body: `This is a planning habit, not financial advice.

## 1. Add up what you already owe

Put each loan into the [EMI calculator](/finance/emi-calculator/) and write down the monthly total and the interest you will pay.

## 2. See what a small habit becomes

Try a monthly amount in the [SIP calculator](/finance/sip-calculator/). Returns are not guaranteed, so look at a low figure as well as a hopeful one.

## 3. Check your split

Use the [percentage calculator](/student/percentage-calculator/) to see what share of income goes to needs, wants and saving.

Write one goal with a date and review it on the first of every month.`,
    faqs: [['Are calculator results guaranteed?', 'No. They are estimates from the numbers you enter.'], ['Should I invest before clearing loans?', 'It depends on your rates and needs. Ask a registered adviser for your case.']],
  },
  {
    title: 'QR menu for a small cafe: set it up in an afternoon', slug: 'qr-menu-for-small-cafe', cat: 'QR Code', tool: 'link-hub',
    excerpt: 'One page with your menu, order number and location, and a table stand to scan.',
    seo_title: 'Free QR Menu for Small Cafes and Food Stalls',
    seo_description: 'Make a simple QR menu page with prices, WhatsApp ordering and location, then print a table stand.',
    tags: 'QR menu, cafe QR code, food stall, digital menu free, WhatsApp order',
    body: `## Build the page

Open the [link page](/qr-code/link-hub/). Add your name, then in the Design step add a **Text** block with items and prices, or a **Picture** block with a photo of your menu. Add a WhatsApp link for orders and a location link.

## Print the stand

Use the [QR code designer](/qr-code/qr-code-designer/), choose the table stand size and write "Scan for menu".

## Keep it honest

Update prices the day they change, keep one printed menu for guests without data, and test the code at the table under your own lights.`,
    faqs: [['Can I change the menu after printing?', 'Yes. Edit the page; the QR code stays the same.'], ['Do guests need an app?', 'No. The phone camera opens the page.']],
  },
  {
    title: 'What is NumSkillz? Practice for maths, aptitude and English', slug: 'what-is-numskillz-learning', cat: 'Guides', tool: 'word-counter',
    excerpt: 'NumSkillz is the learning side of the same team that makes these tools.',
    seo_title: 'What Is NumSkillz? Learning and Practice Platform',
    seo_description: 'NumSkillz offers courses and practice for maths, aptitude and English, with worksheets, word lists and cheat sheets.',
    tags: 'NumSkillz, numskillz.in, NumSkillz courses, aptitude practice, maths practice online',
    body: `**NumSkillz** is a learning and practice platform. QuickToolBox is its free tools website.

## What you will find on numskillz.in

- [Courses](https://numskillz.in/courses) to learn a topic step by step
- [Maths practice](https://numskillz.in/math-practice)
- [Online aptitude tests](https://numskillz.in/online-aptitude-test)
- [Worksheets](https://numskillz.in/worksheets), [word lists](https://numskillz.in/word-lists) and [cheat sheets](https://numskillz.in/cheat-sheets)

## How to start

Visit [numskillz.in](https://numskillz.in), pick one subject and practise a little every day. Short, regular sessions beat one long night before a test.`,
    faqs: [['Is NumSkillz the same as QuickToolBox?', 'They come from the same team. NumSkillz is for learning; QuickToolBox is for free tools.'], ['Where do I create a learning account?', 'On numskillz.in.']],
  },
  {
    title: 'A four week aptitude plan for placements with NumSkillz', slug: 'four-week-aptitude-plan-numskillz', cat: 'Student', tool: 'percentage-calculator',
    excerpt: 'One theme a week, short daily practice and a weekly timed test.',
    seo_title: '4 Week Aptitude Preparation Plan for Placements',
    seo_description: 'A simple four week aptitude study plan: arithmetic, reasoning, mixed practice and timed tests, using NumSkillz.',
    tags: 'aptitude preparation, placement preparation, NumSkillz, quantitative aptitude plan, timed test',
    body: `Give it 30 to 40 minutes a day.

| Week | Focus |
|---|---|
| 1 | Percentages, ratio, average |
| 2 | Time and work, speed, profit and loss |
| 3 | [Logical reasoning](https://numskillz.in/logical-reasoning) |
| 4 | Mixed sets and timed tests |

## Every day

Revise one rule, solve ten questions, then write down why each mistake happened.

## Every week

Take one [timed test](https://numskillz.in/online-aptitude-test) and repeat the two weakest topics. More help is on the [placement preparation](https://numskillz.in/placement-preparation) page.`,
    faqs: [['Is four weeks enough?', 'It is a good revision start. Add weeks if the basics are new to you.'], ['Should I use a calculator while practising?', 'Practise without one, because most aptitude tests do not allow it.']],
  },
  {
    title: 'Free worksheets, word lists and cheat sheets on NumSkillz', slug: 'numskillz-worksheets-cheat-sheets', cat: 'Student', tool: 'word-counter',
    excerpt: 'Quick revision material for students, parents and teachers.',
    seo_title: 'Free Worksheets and Cheat Sheets from NumSkillz',
    seo_description: 'Use NumSkillz worksheets for practice, word lists for vocabulary and cheat sheets for quick revision.',
    tags: 'free worksheets, cheat sheets, word lists, NumSkillz, revision for students',
    body: `## Use each for its job

- [Worksheets](https://numskillz.in/worksheets): practise a topic on paper.
- [Word lists](https://numskillz.in/word-lists): learn a few words a day and use each in a sentence.
- [Cheat sheets](https://numskillz.in/cheat-sheets): revise rules just before a test.
- [Glossary](https://numskillz.in/glossary): look up a term you do not understand.

## A 20 minute routine

Five minutes of cheat sheet, ten minutes of worksheet, five minutes of new words. Count the words in your practice paragraph with the [word counter](/text/word-counter/).`,
    faqs: [['Can teachers use these in class?', 'Read the terms on numskillz.in before copying material for a class.'], ['Where are they?', 'On numskillz.in, under worksheets, word lists and cheat sheets.']],
  },
  {
    title: 'A student study desk in the browser: NumSkillz plus free tools', slug: 'student-study-desk-numskillz-tools', cat: 'Student', tool: 'image-to-pdf',
    excerpt: 'Learn on NumSkillz and finish the paperwork with QuickToolBox.',
    seo_title: 'Study Online: NumSkillz Practice and Free Student Tools',
    seo_description: 'Combine NumSkillz practice with free PDF, image and calculator tools for assignments and applications.',
    tags: 'student tools, online study, NumSkillz, assignment PDF, free tools for students',
    body: `## Learn

Practise maths and aptitude on [NumSkillz](https://numskillz.in) and keep a small error notebook.

## Submit

- Photograph your pages and make one file with [image to PDF](/pdf/image-to-pdf/).
- Check your length with the [word counter](/text/word-counter/).
- Shrink large photos with the [image compressor](/image/compress-image/).

## Apply

Prepare your photo with the [photo and signature resizer](/student/photo-signature-resizer/) and check your age on the cut-off date with the [age calculator](/student/age-calculator/).`,
    faqs: [['Do the tools need an account?', 'No. File tools and calculators work without signing in.'], ['Is NumSkillz needed to use the tools?', 'No. Use either on its own or both together.']],
  },
];

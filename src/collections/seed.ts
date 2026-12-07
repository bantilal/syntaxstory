// First-run content. Runs only when the categories table is empty. Edit everything later in /admin/.
import type { Query } from '../lib/db';

const categories = [
  ['Finance', 'finance', 'Finance calculators', 'Plan loans, savings and tax. Every calculator shows the formula and a worked example.', 'Finance Calculators - EMI, SIP, GST and FD Online', 'Free finance calculators for EMI, SIP, GST and fixed deposits. See the formula, a schedule and an example. No sign-up.', 'calculator', 'Results are estimates for planning, not financial advice. Confirm final numbers with your bank or advisor.'],
  ['Image', 'image', 'Image tools', 'Resize and compress images in your browser. Your files are never uploaded.', 'Free Image Tools - Resize and Compress Online', 'Resize and compress JPG, PNG and WebP images free. Everything runs in your browser, so files stay on your device.', 'image', 'Images are processed with your browser canvas. Nothing is sent to a server.'],
  ['PDF', 'pdf', 'PDF tools', 'Combine PDF files privately, without uploading them.', 'Free PDF Tools - Merge PDF Without Uploading', 'Merge PDF files in the order you choose, free and private. Your documents never leave your device.', 'file', 'Merging happens on your device. Password-protected files cannot be merged.'],
  ['Text', 'text', 'Text tools', 'Count words, characters and reading time as you type.', 'Free Text Tools - Word and Character Counter', 'Free online text tools to count words, characters, sentences and reading time. No sign-up.', 'text', 'Your text stays in your browser and is not stored.'],
  ['Student', 'student', 'Student tools', 'Age, percentage and exam form helpers for students and job applicants.', 'Student Tools - Age, Percentage and Photo Resizer', 'Free student tools: age calculator, percentage calculator and photo or signature resizer for exam forms.', 'users', 'Always check the size and date rules printed in your official exam notice.'],
];

type T = { cat: string; name: string; slug: string; key: string; icon: string; promise: string; title: string; desc: string; status?: string; tag?: string; formula?: string; related?: string; guide?: string; faqs?: [string, string][] };

const tools: T[] = [
  { cat: 'finance', name: 'EMI calculator', slug: 'emi-calculator', key: 'emi', icon: 'calculator', promise: 'Find your monthly loan payment in seconds.',
    title: 'EMI Calculator - Monthly Loan EMI in Seconds', desc: 'Find your monthly loan EMI with total interest and a year-wise schedule. Free, no sign-up, runs in your browser.',
    formula: 'EMI = P x r x (1+r)^n / ((1+r)^n - 1)', related: 'sip-calculator,gst-calculator,fd-calculator',
    guide: `## How the EMI formula works
An EMI (equated monthly instalment) is a fixed monthly payment that covers the interest for that month and repays part of the loan. **P** is the amount borrowed, **r** is the yearly rate divided by 12 and by 100, and **n** is the number of months.

Interest is charged on the balance that is still unpaid. Early instalments are therefore mostly interest, and later ones are mostly principal.

## Using the result
- Compare two tenures: a longer one lowers the EMI but raises the total interest.
- Compare two rates before you choose a lender.
- Download the schedule to see the balance at the end of every month.

Lenders may add processing fees or use a different rounding rule, so their figure can differ slightly from this estimate.`,
    faqs: [['How is EMI calculated?', 'EMI uses the loan amount, monthly interest rate and number of months in a standard reducing-balance formula.'], ['Does a lower rate always lower EMI?', 'Yes, if the amount and tenure stay the same. A longer tenure also lowers EMI but increases total interest.']] },
  { cat: 'finance', name: 'SIP calculator', slug: 'sip-calculator', key: 'sip', icon: 'chart', promise: 'Future value with yearly step-up.',
    title: 'SIP Calculator with Yearly Step-Up - Free Online', desc: 'Estimate SIP maturity value with an optional yearly step-up. See invested amount, returns and a growth table.',
    formula: 'Each month: value = (value + SIP) x (1 + yearly return / 12)', related: 'emi-calculator,fd-calculator,gst-calculator',
    guide: `## What this calculator does
A SIP (systematic investment plan) puts the same amount into a fund every month. The calculator adds each instalment and applies the expected monthly return, month after month.

## Step-up
With a yearly step-up, the monthly amount rises by the chosen percent after every 12 months. This is useful when your income grows each year.

## Please remember
The return you enter is an assumption. Market-linked investments can fall as well as rise, so treat the result as an illustration and not a promise.`,
    faqs: [['Are SIP returns guaranteed?', 'No. The result assumes a steady return, which real markets do not give.'], ['What is a step-up SIP?', 'A SIP where the monthly amount increases by a set percent every year.']] },
  { cat: 'finance', name: 'GST calculator', slug: 'gst-calculator', key: 'gst', icon: 'percent', promise: 'Add or remove GST, with CGST and SGST.',
    title: 'GST Calculator India - Add or Remove GST Online', desc: 'Add GST to an amount or remove it from a total. See net amount, GST, CGST and SGST split. Custom rates supported.',
    formula: 'Add: GST = amount x rate / 100.  Remove: net = total x 100 / (100 + rate)', related: 'emi-calculator,sip-calculator,percentage-calculator',
    guide: `## Adding and removing GST
Choose **Add GST** when your price does not include tax. Choose **Remove GST** when the price already includes tax and you want the original value.

## CGST and SGST
For a sale within one state, the tax is split equally into CGST and SGST. For a sale between states, the full amount is charged as IGST.

## Check the rate
GST rates are changed by the GST Council from time to time. Confirm the current rate for your goods or service, and type it in the custom box if it is not listed.`,
    faqs: [['How do I remove GST from a total?', 'Multiply the total by 100 and divide by 100 plus the GST rate.'], ['Which rate should I use?', 'Use the rate that currently applies to your item. Check the official GST rate notification.']] },
  { cat: 'finance', name: 'FD calculator', slug: 'fd-calculator', key: 'fd', icon: 'rupee', tag: 'New', promise: 'Maturity value of a fixed deposit.',
    title: 'FD Calculator - Fixed Deposit Maturity Value', desc: 'Calculate fixed deposit maturity value and interest with quarterly, monthly or yearly compounding. Free online.',
    formula: 'Maturity = P x (1 + rate / m)^(m x years)', related: 'sip-calculator,emi-calculator,gst-calculator',
    guide: `## Compounding
A fixed deposit adds interest to the balance at regular intervals, and the next interest is earned on that bigger balance. **m** is the number of times interest is added in a year. Many Indian banks compound quarterly.

## Tax
Interest from deposits is usually taxable and the bank may deduct TDS. The figure shown here is before tax.`,
    faqs: [['Is this the amount after tax?', 'No. It is the maturity value before any tax or TDS.']] },
  { cat: 'finance', name: 'Simple interest', slug: 'simple-interest', key: '', icon: 'calculator', status: 'soon', promise: 'Interest on a fixed amount.', title: '', desc: '' },
  { cat: 'finance', name: 'Salary breakup', slug: 'salary-breakup', key: '', icon: 'users', status: 'soon', promise: 'Basic, HRA and in-hand pay.', title: '', desc: '' },
  { cat: 'image', name: 'Image resizer', slug: 'resize-image', key: 'image-resize', icon: 'image', promise: 'Change width and height without uploading.',
    title: 'Image Resizer - Resize Photo Online Free', desc: 'Resize JPG, PNG or WebP images by pixels or percent, keeping the ratio. Files stay on your device.',
    related: 'compress-image,photo-signature-resizer,merge-pdf',
    guide: `## How to resize an image
Choose a file, type the new width or height, and download. Keep the link button on so the picture is not stretched.

## Quality
Making an image smaller keeps it sharp. Making it larger than the original cannot add detail and may look soft.

## Privacy
The picture is drawn on a canvas inside your browser. It is not sent to any server.`,
    faqs: [['Do you upload my photo?', 'No. Resizing happens in your browser.']] },
  { cat: 'image', name: 'Image compressor', slug: 'compress-image', key: 'image-compress', icon: 'image', promise: 'Shrink an image to a target size in KB.',
    title: 'Compress Image to 50KB or 100KB Online Free', desc: 'Reduce image size to a target in KB for forms and uploads. Free and private, processed in your browser.',
    related: 'resize-image,photo-signature-resizer,merge-pdf',
    guide: `## How target-size compression works
The tool saves the picture as JPEG at different quality levels and picks the best one that fits your limit. If that is not enough, it also reduces the dimensions step by step.

## Tips
- Start from the original photo, not a screenshot of it.
- Crop extra background first so more detail survives.
- Transparent areas become white in JPEG output.`,
    faqs: [['Why did the dimensions change?', 'Quality alone could not reach the target, so the image was also scaled down.']] },
  { cat: 'pdf', name: 'PDF merger', slug: 'merge-pdf', key: 'pdf-merge', icon: 'file', promise: 'Combine files in the order you choose.',
    title: 'Merge PDF Files Without Uploading - Free', desc: 'Combine several PDF files into one in your browser. Drag to reorder. Nothing is uploaded, no watermark.',
    related: 'compress-image,resize-image,word-counter',
    guide: `## Merge in three steps
Add your PDF files, drag them into the right order, and press **Merge PDFs**. The merged file downloads to your device.

## Limits
Very large files use a lot of memory on phones. Password-protected PDFs need to be unlocked first.`,
    faqs: [['Is there a watermark?', 'No watermark is added.'], ['Are my files uploaded?', 'No. The merge runs entirely on your device.']] },
  { cat: 'text', name: 'Word counter', slug: 'word-counter', key: 'word-counter', icon: 'text', promise: 'Words, characters, sentences and reading time.',
    title: 'Word Counter - Count Words and Characters', desc: 'Count words, characters, sentences and reading time as you type. Free and private.',
    related: 'percentage-calculator,age-calculator,merge-pdf',
    guide: `## What is counted
Words are groups of letters or numbers separated by spaces. Characters are shown with and without spaces. Reading time assumes about 200 words a minute.

## When it helps
Use it to stay inside essay limits, meta description lengths or form character limits.`,
    faqs: [['Is my text saved?', 'No. It stays in your browser.']] },
  { cat: 'student', name: 'Age calculator', slug: 'age-calculator', key: 'age', icon: 'users', promise: 'Exact age in years, months and days.',
    title: 'Age Calculator - Exact Age in Years and Days', desc: 'Calculate exact age on any date in years, months and days, with total days and next birthday.',
    related: 'percentage-calculator,photo-signature-resizer,word-counter',
    guide: `## Age on a cut-off date
Exam and job notices often ask for your age on a fixed date. Enter your date of birth and set that date in **As on**.

## Leap years
Month lengths and leap years are handled. If you were born on 29 February, the birthday in other years is taken as 1 March.`,
    faqs: [['Can I find my age on a future date?', 'Yes. Choose that date in the As on box.']] },
  { cat: 'student', name: 'Percentage calculator', slug: 'percentage-calculator', key: 'percentage', icon: 'percent', promise: 'Percentages with the working shown.',
    title: 'Percentage Calculator with Steps - Free', desc: 'Find X% of Y, what percent X is of Y, and percentage change, with the steps shown.',
    related: 'age-calculator,gst-calculator,word-counter',
    guide: `## Three common questions
- **X% of Y**: multiply Y by X and divide by 100.
- **X is what % of Y**: divide X by Y and multiply by 100.
- **Change from X to Y**: subtract X from Y, divide by X and multiply by 100.`,
    faqs: [['How do I calculate exam percentage?', 'Use "X is what % of Y" with marks scored as X and total marks as Y.']] },
  { cat: 'student', name: 'Photo and signature resizer', slug: 'photo-signature-resizer', key: 'photo-signature', icon: 'image', promise: 'Match exam form pixel and KB limits.',
    title: 'Photo and Signature Resizer for Exam Forms', desc: 'Resize a photo or signature to exact pixels and a KB limit for online exam forms. Free and private.',
    related: 'compress-image,resize-image,age-calculator',
    guide: `## Use the official numbers
Pick a preset or type the width, height and maximum KB printed in your exam notice. The image is centre-cropped to that shape and then compressed.

## Presets are examples
The built-in presets are common sizes, not official rules for any particular exam. Always follow your notice.`,
    faqs: [['Will the form accept the file?', 'It matches the numbers you enter. Check the notice for format and background rules too.']] },
];

const posts = [
  ['How EMI is calculated, with a worked example', 'how-emi-is-calculated', 'Finance', 'emi-calculator', 'The formula, a real loan and what changes when the rate moves.', `An **EMI** is a fixed monthly payment that covers interest and part of the principal. Early payments are mostly interest, later ones mostly principal.

## The formula
EMI = P x r x (1+r)^n / ((1+r)^n - 1). Here P is the loan, r the monthly rate and n the number of months.

## A worked example
Borrow Rs 5,00,000 at 8.5% a year for 5 years. The monthly rate is 0.085 / 12 and n is 60. The EMI is about Rs 10,258. Over five years you pay about Rs 6,15,500, of which about Rs 1,15,500 is interest.

## What changes the EMI
- A higher loan amount raises it.
- A higher rate raises it.
- A longer tenure lowers it but costs more interest in total.`],
  ['Reduce a photo to 50 KB for exam forms', 'reduce-photo-to-50kb', 'Image', 'compress-image', 'Get under the limit without ruining the face.', `Online forms often set a strict file size limit.

## Steps
- Start with a clear, well-lit original photo.
- Crop to head and shoulders.
- Open the image compressor, set the target to 50 KB and download.

## Check before uploading
Open the result and zoom in. The face should be clear. Also confirm the pixel size and format named in your notice.`],
  ['Merge PDFs without uploading them', 'merge-pdf-without-uploading', 'PDF', 'merge-pdf', 'Keep private documents on your own device.', `Bank statements, ID proofs and certificates are private. A browser-based merger joins them without sending them anywhere.

## How to check it is private
Load the tool page, turn off your internet connection, then merge. A tool that works on your device will still work.`],
];

export async function seed(q: Query) {
  if ((await q('select 1 from categories limit 1')).length) return;
  const catIds: Record<string, number> = {};
  for (const [i, c] of categories.entries()) {
    const [row] = await q('insert into categories (name,slug,h1,description,seo_title,seo_description,icon,note,sort_order) values ($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id', [...c, i]);
    catIds[c[1]] = row.id;
  }
  const toolIds: Record<string, number> = {};
  for (const [i, t] of tools.entries()) {
    const [row] = await q(
      'insert into tools (category_id,name,slug,component_key,icon,short_promise,seo_title,seo_description,status,tag,formula_text,related,guide_body,sort_order) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) returning id',
      [catIds[t.cat], t.name, t.slug, t.key, t.icon, t.promise, t.title, t.desc, t.status ?? 'live', t.tag ?? '', t.formula ?? '', t.related ?? '', t.guide ?? '', i]);
    toolIds[t.slug] = row.id;
    for (const [n, f] of (t.faqs ?? []).entries()) await q("insert into faqs (scope,ref_id,question,answer,sort_order) values ('tool',$1,$2,$3,$4)", [row.id, f[0], f[1], n]);
  }
  for (const [i, p] of posts.entries()) {
    await q("insert into posts (title,slug,category,tool_id,excerpt,body,status,author,updated_at) values ($1,$2,$3,$4,$5,$6,'live','Editorial team', now() - make_interval(mins => $7))", [p[0], p[1], p[2], toolIds[p[3]], p[4], p[5], i]);
  }
  const faqs: [string, number, string, string][] = [
    ['home', 0, 'Are the tools really free?', 'Yes. Every tool here is free to use with no sign-up.'],
    ['home', 0, 'Do you upload my files?', 'No. Image and PDF tools run in your browser.'],
    ['home', 0, 'Can I rely on the calculators?', 'Formulas are tested, but results are estimates. Confirm important figures with the official source.'],
    ['category', catIds.finance, 'Are these results exact?', 'They are estimates for planning. Always confirm final numbers with your bank or advisor.'],
    ['category', catIds.finance, 'Do I need an account?', 'No.'],
  ];
  for (const [n, f] of faqs.entries()) await q('insert into faqs (scope,ref_id,question,answer,sort_order) values ($1,$2,$3,$4,$5)', [...f, n]);
  for (const [name, w, h, kb] of [['Photo (example)', 200, 230, 50], ['Signature (example)', 140, 60, 20], ['Passport style (example)', 413, 531, 100]] as const) {
    await q('insert into presets (tool_id,name,width,height,max_kb) values ($1,$2,$3,$4,$5)', [toolIds['photo-signature-resizer'], name, w, h, kb]);
  }
  for (const s of [['A', 'Above tool', '728x90', '300x50', 'tool', true, 'tool-top'], ['B', 'After result', '336x280', '300x250', 'tool', true, 'tool-middle'], ['C', 'Below guide', '300x250', '300x250', 'tool', true, 'tool-bottom'], ['H', 'Hub page', '970x90', '300x100', 'hub', true, 'hub-top'], ['G', 'Guide bottom', '300x250', '300x250', 'guide', false, 'guide-bottom']]) {
    await q('insert into ad_slots (code,name,size,mobile_size,page_type,is_enabled,placement) values ($1,$2,$3,$4,$5,$6,$7) on conflict (code) do nothing', s);
  }
}

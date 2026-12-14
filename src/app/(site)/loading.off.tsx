// Old: was loading.tsx. Switched off on 14 Dec 2026: with it, the server HTML of every page showed only this
// skeleton inside <main>, so crawlers that do not run JavaScript (ad review bots) saw an empty page.
// Shown at once while the next page loads, so a click always gives instant feedback.
export default function Loading() {
  return (
    <main className="container skeleton" aria-busy="true" aria-label="Loading">
      <i style={{ height: 34, width: '55%' }} /><i style={{ height: 18, width: '75%' }} />
      <i style={{ height: 300 }} />
      <div className="grid"><i style={{ height: 120 }} /><i style={{ height: 120 }} /><i style={{ height: 120 }} /></div>
    </main>
  );
}

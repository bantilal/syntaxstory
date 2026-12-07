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

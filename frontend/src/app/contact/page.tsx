export default function ContactPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-3xl font-bold">Contact</h1>
      <div className="mt-6 space-y-4 rounded-2xl bg-white p-6 shadow-sm">
        <p>Need help with an order? Reach the restaurant team directly.</p>
        <p><strong>Phone:</strong> <a href="tel:+15550100">+1 555 0100</a></p>
        <p><strong>Email:</strong> <a href="mailto:hello@tiowaldners.com">hello@tiowaldners.com</a></p>
        <p><strong>Hours:</strong> Daily 11:00 - 22:00</p>
        <p><strong>Pickup:</strong> 120 Grill Street</p>
      </div>
    </main>
  );
}

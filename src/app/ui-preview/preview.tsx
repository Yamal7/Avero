'use client';
import { Button } from '@/components/ui/button';

export function Preview() {
  return (
    <main className="bg-app text-primary p-6">
      <h1 className="text-title font-semibold">Podgląd interfejsu</h1>
      <p className="mt-2 text-body text-secondary">Stany wspólnych elementów. Motyw bierze się z data-theme.</p>
      <div className="mt-6 flex gap-2">
        <Button variant="pri">Zapisz</Button>
        <Button variant="sec">Anuluj</Button>
        <Button loading>Zapisuję</Button>
        <Button disabled>Wyłączony</Button>
      </div>
      <section className="mt-6 rounded-lg bg-surface p-4">
        <h2 className="text-heading font-medium">Pusto</h2>
        <p className="mt-2 text-secondary">Brak zleceń w tym widoku.</p>
      </section>
      <section className="mt-4 rounded-lg bg-subtle p-4">
        <h2 className="text-heading font-medium text-danger">Błąd</h2>
        <p className="mt-2 text-secondary">Nie udało się wczytać listy. Spróbuj ponownie.</p>
      </section>
    </main>
  );
}

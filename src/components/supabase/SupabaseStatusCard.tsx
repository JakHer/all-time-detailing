import { useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';

type ConnectionState = 'checking' | 'ready' | 'misconfigured' | 'error';

export const SupabaseStatusCard = () => {
  const [connectionState, setConnectionState] = useState<ConnectionState>(
    isSupabaseConfigured ? 'checking' : 'misconfigured',
  );

  useEffect(() => {
    if (!isSupabaseConfigured) {
      return;
    }

    let isMounted = true;

    const checkConnection = async () => {
      const { error } = await supabase.auth.getSession();

      if (!isMounted) {
        return;
      }

      if (error) {
        setConnectionState('error');
        return;
      }

      setConnectionState('ready');
    };

    void checkConnection();

    return () => {
      isMounted = false;
    };
  }, []);

  const content = getContent(connectionState);

  return (
    <article className="rounded-lg border border-ink/10 bg-paper p-6 shadow-[0_1px_2px_rgba(31,41,51,0.08)] md:p-7">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-400">
        Supabase
      </p>
      <h3 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-ink">
        Połączenie backendowe
      </h3>
      <p className="mt-3 text-sm leading-7 text-stone-600">
        {content.description}
      </p>

      <div className="mt-6 flex items-center justify-between gap-4 rounded-lg border border-ink/8 bg-paper px-4 py-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-stone-500">
            Status
          </p>
          <p className="mt-2 text-sm font-medium text-ink">{content.label}</p>
        </div>
        <span
          className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${content.tone}`}
        >
          {content.badge}
        </span>
      </div>
    </article>
  );
};

const getContent = (connectionState: ConnectionState) => {
  switch (connectionState) {
    case 'ready':
      return {
        label: 'Klient Supabase został poprawnie zainicjalizowany.',
        description:
          'Frontend jest już gotowy do pobierania i zapisywania danych. Następny krok to schema i przepięcie rezerwacji na prawdziwe tabele.',
        badge: 'Połączono',
        tone: 'border-emerald-200 bg-emerald-50 text-emerald-800',
      };
    case 'error':
      return {
        label:
          'Klient został skonfigurowany, ale odpowiedź z Supabase zwróciła błąd.',
        description:
          'Sprawdź klucz publishable i ustawienia projektu. Sam frontend jest już przygotowany pod integrację.',
        badge: 'Błąd',
        tone: 'border-rose-200 bg-rose-50 text-rose-800',
      };
    case 'misconfigured':
      return {
        label: 'Brakuje zmiennych środowiskowych dla Supabase.',
        description:
          'Uzupełnij .env, a aplikacja od razu przejdzie do kolejnego etapu integracji.',
        badge: 'Brak configu',
        tone: 'border-accent-300/20 bg-accent-300/12 text-accent-700',
      };
    default:
      return {
        label: 'Sprawdzam połączenie z projektem Supabase.',
        description:
          'Po starcie aplikacja wykonuje lekki check klienta, żeby potwierdzić gotowość backendu.',
        badge: 'Sprawdzanie',
        tone: 'border-sky-200 bg-sky-50 text-sky-800',
      };
  }
};

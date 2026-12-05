import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import AveroKlient from '../examples/avero-klient'

function Page() {
  const [run, setRun] = useState(0)
  return (
    <>
      <AveroKlient key={run} />
      <div className="bar"><button type="button" onClick={() => setRun((n) => n + 1)}>Odtwórz od początku</button></div>
      <p className="note">Panel główny aplikacji klienta Avero (marka firmy serwisowej). Klient otwiera nadchodzący przegląd, potwierdza termin i widzi, który technik przyjedzie. Makieta animowana według stageshow.</p>
    </>
  )
}
createRoot(document.getElementById('root')!).render(<Page />)

import { Stage, Phone, Expand, Avatar, Check, States, Row, Text, type Act } from '../../kit'
import { House, CalendarBlank, Receipt, UserCircle, Thermometer, Fan, Wind, Flame, Drop, CaretRight, X, Info } from '@phosphor-icons/react'
import './klient.css'

// Avero, the client app (white-labelled for the service company): the home
// screen, phone only. The card-to-screen mechanics come from the `phone-touch`
// gold; the screen is the client's own: the next visit on top, then the
// devices the company looks after. Story in three beats and a payoff:
//   context  the client's home: next visit, their heat pump, AC, ventilation
//   action   a tap on the visit opens it as one object
//   action   "Potwierdź termin" confirms the slot on the button itself
//   payoff   the technician who will come appears, the button reads Potwierdzono
// It loops by being put back: close, the card folds into the home screen, and
// the confirmation resets while the detail is hidden behind the card's clip.
//
// Fidelity is realistic (a named product): real words everywhere, the focal
// strings are the visit, the button and the technician.

type Phase = 'idle' | 'pending' | 'done'
type S = { open: boolean; phase: Phase }

const START: S = { open: false, phase: 'idle' }

// Screen points. The visit card is the one that opens.
const CARD = { x: 16, h: 152, top: 140 }
const HEADER = 200
const REST = { x: 200, y: 300 }

const DEVICES = [
  { icon: Thermometer, name: 'Pompa ciepła', model: 'Daikin Altherma 3' },
  { icon: Fan, name: 'Klimatyzacja · salon', model: 'Mitsubishi MSZ-LN35' },
  { icon: Wind, name: 'Rekuperacja', model: 'Zehnder ComfoAir Q350' },
  { icon: Flame, name: 'Kocioł gazowy', model: 'Vaillant ecoTEC plus' },
  { icon: Drop, name: 'Zasobnik c.w.u.', model: 'Daikin EKHWS 200 l' },
]

const STEPS = [
  { name: 'Zgłoszenie przeglądu', when: '2 gru', state: 'done' },
  { name: 'Potwierdzenie terminu', when: 'dziś', state: 'now' },
  { name: 'Wizyta technika', when: '9 gru', state: 'next' },
  { name: 'Protokół i faktura', when: 'po wizycie', state: 'next' },
] as const

const TABS = [
  { icon: House, label: 'Dom' },
  { icon: CalendarBlank, label: 'Wizyty' },
  { icon: Receipt, label: 'Faktury' },
  { icon: UserCircle, label: 'Konto' },
]

const script = async (a: Act<S>) => {
  await a.wait(1400)
  a.mark('tap')
  await a.click('card')
  a.put({ open: true })
  await a.wait(1900)
  a.mark('confirm')
  await a.click('confirm')
  a.put({ phase: 'pending' })
  await a.wait(800)
  a.mark('done')
  a.put({ phase: 'done' })
  await a.wait(2800)
  a.mark('close')
  await a.click('close')
  a.put({ open: false })
  await a.wait(900)
  // Hidden behind the card's clip now: the confirmation resets unseen
  await a.snap({ phase: 'idle' })
  await a.move(REST)
  await a.wait(300)
}

export default function AveroKlient() {
  return (
    <Stage<S>
      width={400}
      height={480}
      compact={{ below: 400, width: 358, height: 480 }}
      initial={START}
      poster={{ open: true, phase: 'done' }}
      script={script}
      fidelity="realistic"
      cursor={{ at: REST, style: 'touch' }}
      className="kl"
    >
      {(s, rect, layout) => {
        const confirmed = s.phase === 'done'
        return (
          <>
            <Phone width={layout === 'compact' ? 326 : 300} className="kl-phone" data-open={s.open || undefined}>
              <div className="kl-home" data-back={s.open || undefined}>
                <header className="kl-head">
                  <Text filler className="kl-head__eyebrow">ul. Lipowa 12, Kraków</Text>
                  <div className="kl-head__row">
                    <span className="kl-title">Twój dom</span>
                    <Avatar name="Anna Nowak" size={36} />
                  </div>
                </header>

                <span className="kl-slot" data-target="card" style={{ top: CARD.top, height: CARD.h }} />

                <div className="kl-section">Urządzenia</div>
                <div className="kl-group">
                  {DEVICES.map(({ icon: Glyph, name, model }) => (
                    <Row
                      key={name}
                      className="kl-device"
                      lead={<span className="kl-tile"><Glyph size={20} weight="fill" /></span>}
                      title={name}
                      subtitle={<Text filler>{model}</Text>}
                    >
                      <span className="kl-chev"><CaretRight size={16} weight="bold" /></span>
                    </Row>
                  ))}
                </div>

                <nav className="kl-tabs">
                  {TABS.map(({ icon: Glyph, label }, i) => (
                    <span key={label} className="kl-tab" data-on={i === 0 || undefined}>
                      <Glyph size={26} weight="fill" />
                      <span className="kl-tab__label">{label}</span>
                    </span>
                  ))}
                </nav>
              </div>

              {/* The visit card and its detail are one element */}
              <div className="kl-press" style={{ transformOrigin: `50% ${CARD.top + CARD.h / 2}px` }}>
                <Expand className="kl-detail" open={s.open} from={rect('card')} radius={22} duration={620}>
                  <div className="kl-detail__inner" style={{ transform: `translateY(${s.open ? 0 : CARD.h - HEADER}px)` }}>
                    <div className="kl-hero kl-art" style={{ clipPath: s.open ? 'inset(0px 0px 0px 0px round 0px 0px 0px 0px)' : `inset(0px ${CARD.x}px 0px ${CARD.x}px round 0px 0px 22px 22px)` }}>
                      <span className="kl-close" data-target="close">
                        <X size={14} weight="bold" />
                      </span>
                      <span className="kl-hero__text" style={{ transform: `translateX(${s.open ? 0 : CARD.x}px)` }}>
                        <span className="kl-hero__eyebrow">Najbliższa wizyta</span>
                        <span className="kl-hero__title">Przegląd pompy ciepła</span>
                        <span className="kl-hero__sub">wt 9 gru · 8:00–10:00</span>
                      </span>
                    </div>
                    <div className="kl-body">
                      <div className="kl-panel">
                        <div className="kl-about" data-hide={confirmed || undefined}>
                          <div className="kl-stats">
                            {[
                              ['Czas', 'ok. 1,5 h'],
                              ['Adres', 'Lipowa 12'],
                              ['Gwarancja', 'do 2029'],
                            ].map(([label, value]) => (
                              <span key={label} className="kl-stat">
                                <span className="kl-stat__label">{label}</span>
                                <span className="kl-stat__value">{value}</span>
                              </span>
                            ))}
                          </div>
                          <span className="kl-note">
                            <Info size={16} weight="fill" />
                            <Text filler>Zapewnij dostęp do jednostki zewnętrznej.</Text>
                          </span>
                        </div>
                        <div className="kl-tech" data-show={confirmed || undefined}>
                          <span className="kl-tech__label">Twój technik</span>
                          <span className="kl-tech__row">
                            <Avatar name="Marek Wiśniewski" size={44} />
                            <span className="kl-tech__name">Marek Wiśniewski</span>
                          </span>
                        </div>
                      </div>
                      <span className="kl-confirm" data-target="confirm" data-phase={s.phase}>
                        <span className="kl-confirm__mark" data-show={s.phase !== 'idle' || undefined}>
                          <Check on={confirmed} pending={s.phase === 'pending'} size={16} />
                        </span>
                        <States value={confirmed ? 'done' : 'idle'} states={{ idle: 'Potwierdź termin', done: 'Potwierdzono' }} />
                      </span>
                      <div className="kl-steps">
                        <span className="kl-steps__title">Przebieg</span>
                        {STEPS.map((step) => (
                          <span key={step.name} className="kl-step">
                            <span className="kl-step__dot" data-state={step.state === 'now' && confirmed ? 'done' : step.state} />
                            <Text filler className="kl-step__name">{step.name}</Text>
                            <Text filler className="kl-step__when">{step.when}</Text>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </Expand>
              </div>
            </Phone>
          </>
        )
      }}
    </Stage>
  )
}

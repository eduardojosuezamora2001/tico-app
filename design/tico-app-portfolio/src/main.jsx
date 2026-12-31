import React, { useState, useEffect, useRef } from "react"
import { createRoot } from "react-dom/client"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  FavouriteIcon,
  Search01Icon,
  Location01Icon,
  Store01Icon,
  ShoppingBag01Icon,
  Message01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Moon02Icon,
  Sun03Icon,
  RefreshIcon,
  Maximize01Icon,
  Minimize01Icon,
  Cancel01Icon,
  Tick02Icon,
  Add01Icon,
  Remove01Icon,
  ChefHatIcon,
  Coffee02Icon,
  ScissorIcon,
  Leaf01Icon,
  ShoppingBasket01Icon,
  ToolsIcon,
  AiMagicIcon,
  WhatsappIcon,
  ArrowDown01Icon,
  UserIcon,
} from "@hugeicons/core-free-icons"
import {
  areas,
  sample,
  money,
  steps,
  clean,
  findStores,
  initial,
} from "./data.js"

const icon = (icon, size = 18) => (
  <HugeiconsIcon icon={icon} size={size} strokeWidth={1.8} aria-hidden="true" />
)
const marks = [
  ChefHatIcon,
  Coffee02Icon,
  ScissorIcon,
  Leaf01Icon,
  ShoppingBasket01Icon,
  ToolsIcon,
]
const photo = (k, alt = "") => <img src={photos[k]} alt={alt} />
function Tool({ symbol, title, onClick }) {
  return (
    <button
      className="tool"
      type="button"
      aria-label={title}
      title={title}
      onClick={onClick}
    >
      {icon(symbol)}
    </button>
  )
}
function Tabs({ list, selected, onPick }) {
  return (
    <nav className="tabs">
      {list.map((t) => (
        <button key={t} aria-pressed={t === selected} onClick={() => onPick(t)}>
          {t}
        </button>
      ))}
    </nav>
  )
}
function Empty({ label, back }) {
  return (
    <div className="empty">
      <h3>{label}</h3>
      <button className="light" onClick={back}>
        Explorar comercios
      </button>
    </div>
  )
}
const entities = [
  "Explorar",
  "Mis pedidos",
  "Mensajes",
  "Mi negocio",
  "Administración",
]
const areasList = [...new Set(sample.map((b) => b.province))]
const stamp = () =>
  new Date().toLocaleTimeString("es-CR", { hour: "2-digit", minute: "2-digit" })
function Demo() {
  const [state, save] = useState(initial)
  const [view, setView] = useState("Explorar")
  const [shop, pick] = useState(0)
  const [panel, section] = useState("Oferta")
  const [query, change] = useState("")
  const [province, locate] = useState("")
  const [cats, filter] = useState([])
  const [night, dark] = useState(false)
  const [expanded, expand] = useState(false)
  const [alert, notify] = useState("")
  const [dialog, setDialog] = useState("")
  const [mode, setMode] = useState("Propietaria")
  const timer = useRef()
  const { shops, cart, orders, likes, threads } = state
  const current = shops[shop]
  const active = entities.includes(view) ? view : "Explorar"
  const result = findStores(shops, query).filter(
    (b) =>
      (!province || province === b.province) &&
      (!cats.length || cats.includes(b.cat)) &&
      (panel !== "Favoritos" || likes.includes(b.id))
  )
  function patch(data) {
    save((old) => ({ ...old, ...data }))
  }
  function flash(msg) {
    clearTimeout(timer.current)
    notify(msg)
    timer.current = setTimeout(() => notify(""), 2900)
  }
  function go(next, tab = "Oferta") {
    setView(next)
    section(next==="Mi negocio"&&tab==="Oferta"?"Pedidos":tab)
    setDialog("")
    window.scrollTo(0, 0)
  }
  function visit(b) {
    pick(shops.indexOf(b))
    go("Local")
  }
  function clear() {
    change("")
    locate("")
    filter([])
    section("Oferta")
  }
  function reset() {
    save(initial())
    clear()
    pick(0)
    setMode("Propietaria")
    go("Explorar")
    flash("Demo reiniciada")
  }
  function resize() {
    if (window.parent !== window)
      parent.postMessage(
        { gym: expanded ? "close" : "expand" },
        location.origin
      )
    else if (document.fullscreenElement) document.exitFullscreen()
    else
      document.documentElement
        .requestFullscreen()
        .catch(() => flash("Pantalla completa no disponible"))
  }
  useEffect(() => {
    function receive(event) {
      if (
        event.source === parent &&
        event.origin === location.origin &&
        event.data?.gym === "expanded"
      )
        expand(event.data.value)
    }
    function screen() {
      expand(!!document.fullscreenElement)
    }
    function escape(e) {
      if (
        e.key === "Escape" &&
        expanded &&
        parent !== window &&
        !document.querySelector("dialog[open]")
      )
        parent.postMessage({ gym: "close" }, location.origin)
    }
    window.addEventListener("message", receive)
    document.addEventListener("fullscreenchange", screen)
    document.addEventListener("keydown", escape)
    return () => {
      window.removeEventListener("message", receive)
      document.removeEventListener("fullscreenchange", screen)
      document.removeEventListener("keydown", escape)
      clearTimeout(timer.current)
    }
  }, [expanded])
  function setShop(values) {
    patch({
      shops: shops.map((b) => (b === current ? { ...b, ...values } : b)),
    })
  }
  function updateItem(item, values) {
    setShop({
      items: current.items.map((x) =>
        x === item ? { ...item, ...values } : x
      ),
    })
  }
  function openChat(key) {
    patch({ chatId: key })
    go("Mensajes")
  }
  function toggled(x) {
    return likes.includes(x.id)
  }
  function like(b) {
    patch({
      likes: toggled(b) ? likes.filter((id) => id !== b.id) : [...likes, b.id],
    })
  }
  function lines(b) {
    return b.items.filter((item) => cart[item.key])
  }
  function quantity(b) {
    return lines(b).reduce((n, item) => n + cart[item.key], 0)
  }
  function adjust(item, diff) {
    patch({
      cart: {
        ...cart,
        [item.key]: Math.min(9, Math.max(0, (cart[item.key] || 0) + diff)),
      },
    })
  }
  function chooseService(item) {
    const updated = { ...cart }
    current.items.forEach((x) => delete updated[x.key])
    updated[item.key] = 1
    patch({ cart: updated })
  }
  function price(b) {
    return lines(b).reduce((n, item) => n + item.price * cart[item.key], 0)
  }
  function submit(note, slot) {
    const items = lines(current)
    if (!items.length || !current.visible || items.some((x) => !x.available))
      return flash("Revisá la disponibilidad del catálogo")
    if (
      slot &&
      orders.some(
        (o) => o.id === current.id && o.slot === slot && o.step !== -1
      )
    )
      return flash("Elegí otro horario")
    const code = String(1000 + Math.floor(Math.random() * 9000))
    const o = {
      number: 1041 + orders.length,
      customer: "Daniela Mora",
      id: current.id,
      total: price(current),
      label: items
        .map((item) => cart[item.key] + " × " + item.label)
        .join(", "),
      code,
      note,
      step: 0,
      slot,
      at: stamp(),
    }
    const rest = { ...cart }
    items.forEach((x) => delete rest[x.key])
    patch({ orders: [o, ...orders], cart: rest })
    go("Mis pedidos")
  }
  function advance(o, action) {
    patch({
      orders: orders.map((row) => (o === row ? { ...row, step: action } : row)),
    })
    flash(action < 0 ? "Solicitud cancelada" : steps[action])
  }
  function search(e) {
    change(e.target.value)
    if (view !== "Explorar") go("Explorar")
  }
  function resetStart() {
    clear()
    go("Explorar")
  }
  function mark(b) {
    return (
      <button
        className="like"
        aria-label={"Favorito: " + b.name}
        aria-pressed={toggled(b)}
        onClick={() => like(b)}
      >
        {icon(FavouriteIcon, 19)}
      </button>
    )
  }
  function showBusiness(b) {
    const match =
      query &&
      b.items.find(
        (it) => it.available && clean(it.label).includes(clean(query))
      )
    return (
      <article className="card" key={b.id}>
        <div className="picture">
          {photo(b.id)}
          <span>{b.id==="pan"?"Panadería":areas[b.cat][0]}</span>
          {mark(b)}
        </div>
        <div className="copy">
          <h3>
            <button className="coverlink" onClick={() => visit(b)}>
              {b.name}
              {icon(ArrowRight01Icon, 19)}
            </button>
          </h3>
          <small>
            {icon(Location01Icon, 15)} {b.district}, {b.province} ·{" "}
            {b.km.toLocaleString("es-CR")} km
          </small>
          <p>{match ? "Encontramos: " + match.label : b.desc}</p>
        </div>
      </article>
    )
  }
  return (
    <div className={night ? "app night" : "app"}>
      <div className="bar">
        <div className="row">
          <button className="brand" onClick={resetStart}>
            <b>T</b>TicoApp
          </button>
          <label className="search">
            {icon(Search01Icon)}
            <input
              aria-label="Buscar comercios"
              placeholder="Buscá un local, producto o servicio"
              value={query}
              onChange={search}
            />
            {query && (
              <Tool
                symbol={Cancel01Icon}
                title="Borrar búsqueda"
                onClick={() => change("")}
              />
            )}
          </label>
          <nav>
            {[
              [Message01Icon, "Mensajes"],
              [ShoppingBag01Icon, "Mis pedidos"],
              [Store01Icon, "Mi negocio"],
            ].map(([sym, name]) => (
              <button
                aria-pressed={active === name} aria-label={name} title={name}
                key={name}
                onClick={() => go(name)}
              >
                {icon(sym, 19)}
                <span>{name}</span>
                {name === "Mis pedidos" &&
                  orders.some((o) => o.step >= 0 && o.step < 3) && <i />}
              </button>
            ))}
          </nav>
          <Tool
            symbol={night ? Sun03Icon : Moon02Icon}
            title={night ? "Tema claro" : "Tema oscuro"}
            onClick={() => dark(!night)}
          />
          <button
            className="avatar"
            aria-label="Cambiar perfil"
            onClick={() => setDialog("Perfil")}
          >
            DM
          </button>
        </div>
      </div>
      <main>
        {view === "Explorar" ? (
          <>
            <div className="hero">
              <p>Plaza de comercios de Costa Rica</p>
              <h1>
                Encontrá <em>negocios locales</em> cerca de vos
              </h1>
            </div>
            <div className="rack">
              <h2>Categorías</h2>
              <button className="text" onClick={clear}>
                Ver todas
              </button>
            </div>
            <div className="areas">
              {areas.map(([tag, title], i) => (
                <button
                  key={title}
                  style={{
                    "--tint": [
                      "#df620e",
                      "#b67516",
                      "#d84b7a",
                      "#138e69",
                      "#3377ca",
                      "#7952cf",
                    ][i],
                  }}
                  aria-pressed={cats.includes(i)}
                  onClick={() =>
                    filter(
                      cats.includes(i)
                        ? cats.filter((v) => v !== i)
                        : [...cats, i]
                    )
                  }
                >
                  <span>{icon(marks[i], 24)}</span>
                  {title}
                </button>
              ))}
            </div>
            <div className="rack directory">
              <h2>
                {panel === "Favoritos" ? "Mis favoritos" : "Comercios"}{" "}
                <small>{result.length}</small>
              </h2>
              <div className="tools">
                <button
                  className="subtle"
                  aria-pressed={panel === "Favoritos"}
                  onClick={() =>
                    section(panel === "Favoritos" ? "Oferta" : "Favoritos")
                  }
                >
                  {icon(FavouriteIcon, 16)} Favoritos
                </button>
                <label className="select">
                  {icon(Location01Icon, 16)}
                  <select
                    aria-label="Provincia"
                    value={province}
                    onChange={(e) => locate(e.target.value)}
                  >
                    <option value="">Todas las provincias</option>
                    {areasList.map((z) => (
                      <option key={z}>{z}</option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
            <div className="cards">{result.map(showBusiness)}</div>
            {!result.length && (
              <Empty
                label="No encontramos comercios con estos filtros"
                back={clear}
              />
            )}
          </>
        ) : (
          <>
            <button className="back" onClick={resetStart}>
              {icon(ArrowLeft01Icon, 16)} Volver a la plaza
            </button>
            {view === "Local" && (
              <Shop
                {...{
                  current,
                  state,
                  chooseService,
                  panel,
                  section,
                  mark,
                  openChat,
                  lines,
                  price,
                  adjust,
                  quantity,
                  setDialog,
                }}
              />
            )}
            {view === "Mis pedidos" && (
              <>
                <h1>Mis pedidos</h1>
                <p className="hint">
                  Para atender una solicitud, abrí Mi negocio y elegí el local
                  correspondiente.
                </p>
                {!orders.length && (
                  <Empty label="Todavía no tenés pedidos" back={resetStart} />
                )}
                {orders.map((o) => (
                  <Order
                    key={o.number}
                    {...{ o, shops, advance, openChat, state, patch }}
                  />
                ))}
              </>
            )}
            {view === "Mi negocio" && (
              <Merchant
                {...{
                  current,
                  shops,
                  setShop,
                  pick,
                  panel,
                  section,
                  updateItem,
                  orders,
                  openChat,
                  advance,
                  state,
                  patch,
                  mode,
                  setMode,
                  flash,
                }}
              />
            )}
            {view === "Mensajes" && (
              <Inbox {...{ state, patch, openChat, visit, flash }} />
            )}
            {view === "Administración" && (
              <Admin {...{ state, patch, panel, section, flash }} />
            )}
          </>
        )}
      </main>
      <div className="foot">
        <div className="row">
          <span>Demo interactiva · Datos ficticios</span>
          <button onClick={() => go("Administración")}>Administración</button>
          <Tool symbol={RefreshIcon} title="Reiniciar demo" onClick={reset} />
          <Tool
            symbol={expanded ? Minimize01Icon : Maximize01Icon}
            title="Ampliar o reducir"
            onClick={resize}
          />
        </div>
      </div>
      {view !== "Mensajes" && (
        <button
          className="assistant"
          aria-label="Asistente TicoApp"
          onClick={() => openChat("assistant")}
        >
          {icon(AiMagicIcon, 24)} Asistente
        </button>
      )}
      {dialog && (
        <Modal title={dialog} close={() => setDialog("")}>
          {dialog === "Perfil" ? (
            <div className="group">
              {entities.map((v) => (
                <button className="light" key={v} onClick={() => go(v)}>
                  {v}
                  {icon(ArrowRight01Icon)}
                </button>
              ))}
              <button className="light" onClick={reset}>
                Reiniciar demo
              </button>
            </div>
          ) : (
            <Checkout
              {...{
                current,
                orders,
                submit,
                lines,
                adjust,
                price,
                cart,
                dialog,
                flash,
              }}
            />
          )}
        </Modal>
      )}
      {alert && (
        <div role="status" className="notice">
          {alert}
        </div>
      )}
    </div>
  )
}

function Modal({ title, close, children }) {
  const ref = useRef()
  useEffect(() => {
    const el = ref.current
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog ref={ref} onCancel={close} aria-labelledby="dialog-title">
      <div className="rack">
        <h2 id="dialog-title">{title}</h2>
        <Tool title="Cerrar" symbol={Cancel01Icon} onClick={close} />
      </div>
      {children}
    </dialog>
  )
}

function Shop({
  current: b,
  state,
  panel,
  section,
  mark,
  openChat,
  lines,
  price,
  adjust,
  quantity,
  setDialog,
  chooseService,
}) {
  const service = !!b.items[0].minutes
  return (
    <>
      <div className="store">
        <div className="banner">{photo(b.id)}</div>
        <div className="storetext">
          <div className="rack">
            <h1>{b.name}</h1>
            {mark(b)}
          </div>
          <small>
            {icon(Location01Icon, 16)}
            {b.district}, {b.province} · {b.km.toLocaleString("es-CR")} km
          </small>
          <p>{b.desc}</p>
          <div className="tools">
            <button className="primary" onClick={() => openChat(b.id)}>
              {icon(Message01Icon)} Escribir al local
            </button>
            <button className="light wa" onClick={() => setDialog("WhatsApp")}>
              {icon(WhatsappIcon)} WhatsApp
            </button>
          </div>
        </div>
      </div>
      <Tabs
        list={["Oferta", "Fotos", "Eventos", "Reseñas", "Info"]}
        selected={panel}
        onPick={section}
      />
      {panel === "Oferta" && (
        <div className="split">
          <section>
            <h2>
              {service ? "Servicios" : b.cat < 2 ? "Menú del día" : "Productos"}
            </h2>
            {b.items.map((item) => (
              <div key={item.key} className="line">
                {photo(item.img)}
                <div className="grow">
                  <h3>{item.label}</h3>
                  <p>
                    {item.detail} {item.minutes && item.minutes + " min"}
                  </p>
                  <strong>{money(item.price)}</strong>
                </div>
                {item.available ? (
                  service ? (
                    <button
                      className="light"
                      onClick={() => {
                        chooseService(item)
                        setDialog(item.key)
                      }}
                    >
                      Agendar
                    </button>
                  ) : (
                    <Qty {...{ item, adjust, n: quantityFor(item) }} />
                  )
                ) : (
                  <small>Agotado</small>
                )}
              </div>
            ))}
          </section>
          <aside>
            <h2>{service ? "Tu cita" : "Tu pedido"}</h2>
            {lines(b).length ? (
              <>
                {lines(b).map((x) => (
                  <p className="rack" key={x.key}>
                    {quantityFor(x)} × {x.label}{" "}
                    <strong>{money(x.price * quantityFor(x))}</strong>
                  </p>
                ))}
                <div className="rack total">
                  Total <b>{money(price(b))}</b>
                </div>
                <button
                  className="primary full"
                  onClick={() =>
                    setDialog(service ? lines(b)[0].key : "Revisar pedido")
                  }
                >
                  Revisar pedido {icon(ArrowRight01Icon)}
                </button>
              </>
            ) : (
              <p>
                {service
                  ? "Elegí un servicio para consultar horarios."
                  : "Agregá productos para coordinar el retiro con " +
                    b.name +
                    "."}
              </p>
            )}
          </aside>
        </div>
      )}
      {panel === "Fotos" && (
        <div className="cards">
          {[...new Set([b.id, ...b.items.map((item) => item.img)])].map((k) => (
            <figure key={k}>{photo(k, b.name)}</figure>
          ))}
        </div>
      )}
      {panel === "Eventos" && (
        <div className="box">
          <h2>{service ? "Jornada de asesoría" : "Feria del barrio"}</h2>
          <p>Próximo sábado · 10:00 a. m. · {b.district}</p>
          <button className="text" onClick={() => openChat(b.id)}>
            Consultar al local →
          </button>
        </div>
      )}
      {panel === "Reseñas" && (
        <div className="box">
          {state.reviews
            .filter((x) => x.id === b.id)
            .map((r) => (
              <article key={r.number}>
                <h3>Daniela Mora</h3>
                <p>{r.text}</p>
              </article>
            ))}
          <h3>Paula Solano</h3>
          <p>
            {service
              ? "Me ayudaron a elegir el servicio que necesitaba y respetaron mi hora."
              : "Me avisaron por el chat cuando el pedido estuvo listo. Pude recogerlo de camino a casa."}
          </p>
        </div>
      )}
      {panel === "Info" && (
        <div className="box">
          <h2>¿Cómo llegar?</h2>
          <p>
            {b.district}, {b.province}, Costa Rica. 100 m al este del parque,
            frente a la escuela.
          </p>
          <h3>Horario</h3>
          <p>Lunes a sábado · 8:00 a. m. a 6:00 p. m.</p>
        </div>
      )}
    </>
  )
  function quantityFor(item) {
    return state.cart[item.key] || 0
  }
}

function Qty({ item, n, adjust }) {
  return n ? (
    <div className="qty">
      <Tool
        title={"Quitar " + item.label}
        symbol={Remove01Icon}
        onClick={() => adjust(item, -1)}
      />
      <b>{n}</b>
      <Tool
        title={"Sumar " + item.label}
        symbol={Add01Icon}
        onClick={() => adjust(item, 1)}
      />
    </div>
  ) : (
    <button className="light" onClick={() => adjust(item, 1)}>
      {icon(Add01Icon, 16)} Agregar
    </button>
  )
}

function Checkout({
  current: b,
  orders,
  submit,
  lines,
  adjust,
  price,
  cart,
  dialog,
  flash,
}) {
  const service = b.items.find((i) => i.key === dialog)
  if (dialog === "WhatsApp")
    return (
      <div className="group">
        <p>Vista previa · No se envían mensajes reales.</p>
        <textarea
          defaultValue={
            "¡Hola, " +
            b.name +
            "! Quisiera consultar por " +
            (lines(b)
              .map((i) => i.label)
              .join(", ") || b.items[0].label) +
            "."
          }
          aria-label="Mensaje de WhatsApp"
        />
        <button
          className="primary"
          onClick={async (e) => {
            try {
              await navigator.clipboard.writeText(
                e.currentTarget.previousElementSibling.value
              )
              flash("Texto copiado")
            } catch {
              flash("Seleccioná el texto para copiarlo")
            }
          }}
        >
          Copiar mensaje
        </button>
      </div>
    )
  return (
    <form
      className="group"
      onSubmit={(e) => {
        e.preventDefault()
        const f = new FormData(e.currentTarget)
        submit(f.get("note").trim(), f.get("slot"))
      }}
    >
      <h3>{b.name}</h3>
      {lines(b).map((i) => (
        <div className="rack" key={i.key}>
          {i.label}
          {!service && <Qty n={cart[i.key]} item={i} adjust={adjust} />}
          <strong>{money(i.price * cart[i.key])}</strong>
        </div>
      ))}
      {service ? (
        <label>
          Horario de mañana · {service.minutes} min
          <select name="slot" required>
            <option value="">Elegí una hora</option>
            {["09:00", "10:00", "11:00", "13:00", "14:00", "16:00"].map((h) => (
              <option
                disabled={orders.some(
                  (o) => o.slot === h && o.id === b.id && o.step >= 0
                )}
                key={h}
              >
                {h}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <p>Retiro en el local · Pago en mostrador</p>
      )}
      <label>
        Nota para el negocio
        <input
          name="note"
          placeholder={
            service ? "Preferencias para la cita" : "Por ejemplo, sin azúcar"
          }
          maxLength={150}
        />
      </label>
      <div className="rack total">
        Total <b>{money(price(b))}</b>
      </div>
      <button className="primary" disabled={!price(b)}>
        {service ? "Solicitar cita" : "Enviar pedido"}
      </button>
    </form>
  )
}

function Order({
  o,
  shops,
  advance,
  openChat,
  merchant = false,
  state,
  patch,
}) {
  const [error, fail] = useState(false)
  const b = shops.find((x) => x.id === o.id)
  const labels = o.slot ? ["Pendiente", "Cita confirmada", "Atendida"] : steps
  const closed = o.step === labels.length - 1 || o.step < 0
  const rated = state.reviews.find((r) => r.number === o.number)
  return (
    <article className="box order">
      <div className="rack">
        <h3>
          {merchant ? o.customer : b.name} · #{o.number}
        </h3>
        <span className="tag">{o.step < 0 ? "Cancelado" : labels[o.step]}</span>
      </div>
      <p>
        {o.label} · {money(o.total)} · {o.at}
      </p>
      {o.slot && <p>Para mañana a las {o.slot}</p>}
      {o.note && <blockquote>{o.note}</blockquote>}
      {o.step >= 0 && (
        <ol className="progress">
          {labels.map((label, i) => (
            <li key={label} data-done={o.step >= i}>
              {label}
            </li>
          ))}
        </ol>
      )}
      {!merchant && o.step === 2 && !o.slot && (
        <div className="pickup">
          Código de retiro <b>{o.code}</b>Mostralo en el local al retirar.
        </div>
      )}
      <div className="tools">
        {merchant &&
          !closed &&
          (o.step === 2 ? (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (e.target.elements.pin.value !== o.code) return fail(true)
                advance(o, 3)
              }}
            >
              <input
                name="pin"
                inputMode="numeric"
                maxLength={4}
                pattern="[0-9]{4}"
                aria-label="Código de retiro"
                placeholder="4 dígitos"
                required
              />
              <button className="primary">Verificar retiro</button>
              {error && (
                <small role="alert">
                  Código incorrecto. Revisá los cuatro dígitos.
                </small>
              )}
            </form>
          ) : (
            <button className="primary" onClick={() => advance(o, o.step + 1)}>
              {o.step === 0
                ? o.slot
                  ? "Confirmar cita"
                  : "Aceptar pedido"
                : o.slot
                  ? "Completar cita"
                  : "Marcar listo"}
            </button>
          ))}
        {o.step === 0 && (
          <button className="light" onClick={() => advance(o, -1)}>
            {merchant ? "Rechazar" : "Cancelar solicitud"}
          </button>
        )}
        {!merchant && (
          <button className="light" onClick={() => openChat(o.id)}>
            {icon(Message01Icon)} Escribir
          </button>
        )}
      </div>
      {!merchant && o.step === labels.length - 1 && !rated && (
        <form
          className="inline"
          onSubmit={(e) => {
            e.preventDefault()
            const input = e.target.elements.review
            if (!input.value.trim()) return
            patch({
              reviews: [
                ...state.reviews,
                { number: o.number, text: input.value.trim(), id: o.id },
              ],
            })
          }}
        >
          <input
            name="review"
            placeholder="¿Cómo fue tu experiencia?"
            maxLength={240}
            required
          />
          <button className="primary">Publicar reseña</button>
        </form>
      )}
      {rated && <p>{rated.text}</p>}
    </article>
  )
}
function Merchant({
  current: b,
  shops,
  setShop,
  pick,
  panel,
  section,
  updateItem,
  orders,
  openChat,
  advance,
  state,
  patch,
  mode,
  setMode,
  flash,
}) {
  const [unit, unitTo] = useState("Semana")
  const [newItem, edit] = useState(false)
  const list = orders.filter((o) => o.id === b.id)
  const owner = mode !== "Empleado"
  const revenue = list
    .filter((o) => o.step === (o.slot ? 2 : 3))
    .reduce((v, o) => v + o.total, 0)
  const base = [63000, 91500, 84700, 95600, 109000, 135500, 97600].map((n) =>
    Math.round(n * (1 + shops.indexOf(b) * 0.11))
  )
  const series =
    unit === "Semana"
      ? base
      : [...base.slice(1), Math.round(base.reduce((s, n) => s + n, 0) / 7)]
  const total = series.reduce((s, n) => s + n, 0)
  const pending = list.filter(
    (o) => o.step >= 0 && o.step < (o.slot ? 2 : 3)
  ).length
  return (
    <>
      <div className="rack">
        <h1>Mi negocio</h1>
        <div className="tools">
          <label className="select">
            {icon(Store01Icon)}
            <select
              aria-label="Local administrado"
              value={shops.indexOf(b)}
              onChange={(e) => pick(+e.target.value)}
            >
              {shops.map((r, n) => (
                <option key={r.id} value={n}>
                  {r.name}
                </option>
              ))}
            </select>
          </label>
          <label className="select">
            {icon(UserIcon)}
            <select
              aria-label="Permisos"
              value={mode}
              onChange={(e) => {
                setMode(e.target.value)
                section("Pedidos")
              }}
            >
              {["Propietaria", "Encargado", "Empleado"].map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <Tabs
        list={[
          "Pedidos",
          "Catálogo",
          "Mensajes",
          ...(owner ? ["Ventas", "Ficha del negocio", "Equipo"] : []),
        ]}
        selected={panel}
        onPick={(v) => (v === "Mensajes" ? openChat(b.id) : section(v))}
      />
      {panel === "Pedidos" && (
        <>
          <div className="rack">
            <h2>
              Solicitudes de {b.name} ({pending})
            </h2>
            <button className="text" onClick={() => section("Bandeja")}>
              Todos los locales
            </button>
          </div>
          {!list.length && (
            <Empty
              label="Enviá un pedido o reservá una cita desde la plaza"
              back={() => section("Bandeja")}
            />
          )}
          {list.map((o) => (
            <Order
              key={o.number}
              merchant
              {...{ o, shops, advance, openChat, state, patch }}
            />
          ))}
        </>
      )}
      {panel === "Bandeja" && (
        <div className="box">
          <h2>Bandeja por local</h2>
          {shops.map((s, i) => (
            <button
              className="line full"
              key={s.id}
              onClick={() => {
                pick(i)
                section("Pedidos")
              }}
            >
              {photo(s.id)}
              <b>{s.name}</b>
              <small>
                {orders.filter((o) => o.id === s.id).length} solicitudes
              </small>
              {icon(ArrowRight01Icon)}
            </button>
          ))}
        </div>
      )}
      {panel === "Catálogo" && (
        <section className="box">
          <div className="rack">
            <h2>Oferta publicada</h2>
            <button className="primary" onClick={() => edit(true)}>
              {icon(Add01Icon)} Agregar
            </button>
          </div>
          {b.items.map((x) => (
            <div className="line" key={x.key}>
              {photo(x.img)}
              <div className="grow">
                <h3>{x.label}</h3>
                <small>
                  {money(x.price)} · {x.available ? "Disponible" : "Oculto"}
                </small>
              </div>
              <button className="light" onClick={() => edit(x)}>
                Editar
              </button>
            </div>
          ))}
          {newItem && (
            <Modal
              title={newItem === true ? "Agregar al catálogo" : "Editar oferta"}
              close={() => edit(false)}
            >
              <form
                className="group"
                onSubmit={(e) => {
                  e.preventDefault()
                  const val = new FormData(e.currentTarget)
                  const values = {
                    label: val.get("name").trim(),
                    price: Number(val.get("price")),
                    detail: val.get("text").trim(),
                    available: val.has("on"),
                    minutes: Number(val.get("duration")) || undefined,
                  }
                  if (!values.label) return
                  if (newItem === true)
                    setShop({
                      items: [
                        ...b.items,
                        { key: b.id + b.items.length, img: b.id, ...values },
                      ],
                    })
                  else updateItem(newItem, values)
                  edit(false)
                  flash("Catálogo actualizado")
                }}
              >
                <label>
                  Nombre
                  <input
                    required
                    name="name"
                    maxLength={55}
                    defaultValue={newItem.label}
                  />
                </label>
                <label>
                  Precio en colones
                  <input
                    required
                    type="number"
                    name="price"
                    min="1"
                    max="10000000"
                    defaultValue={newItem.price}
                  />
                </label>
                {b.items[0].minutes && (
                  <label>
                    Minutos
                    <input
                      name="duration"
                      required
                      type="number"
                      min="15"
                      step="15"
                      max="60"
                      defaultValue={newItem.minutes || 30}
                    />
                  </label>
                )}
                <label>
                  Descripción
                  <input
                    name="text"
                    maxLength={110}
                    defaultValue={newItem.detail}
                  />
                </label>
                <label>
                  <input
                    type="checkbox"
                    name="on"
                    defaultChecked={newItem.available ?? true}
                  />{" "}
                  Disponible para clientes
                </label>
                <button className="primary">Guardar cambios</button>
              </form>
            </Modal>
          )}
        </section>
      )}
      {panel === "Ventas" && (
        <>
          <div className="rack">
            <h2>Ventas de {b.name}</h2>
            <button
              className="light"
              onClick={() =>
                unitTo(unit === "Semana" ? "Proyección" : "Semana")
              }
            >
              {unit === "Semana" ? "Proyectar 7 días" : "Ver últimos 7 días"}{" "}
              {icon(ArrowRight01Icon)}
            </button>
          </div>
          <div className="stats">
            {[
              ["Últimos 7 días", money(base.reduce((a, x) => a + x, 0))],
              ["Ventas de esta sesión", money(revenue)],
              ["Pedidos abiertos", pending],
            ].map(([label, value]) => (
              <div className="box" key={label}>
                <small>{label}</small>
                <h2>{value}</h2>
              </div>
            ))}
          </div>
          <div className="box">
            <h2>
              {unit === "Semana"
                ? "Ventas por día"
                : "Próximos 7 días · " + money(total)}
            </h2>
            <div className="chart">
              {series.map((v, i) => (
                <div key={i}>
                  <small>{money(v)}</small>
                  <b style={{ height: (v / Math.max(...series)) * 70 + "%" }} />
                  <small>
                    {["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"][i]}
                  </small>
                </div>
              ))}
            </div>
            <p>
              {unit === "Semana"
                ? "Historial ficticio de lunes a domingo. Los pedidos de esta sesión se contabilizan aparte."
                : "Estimación de ejemplo basada en el promedio móvil. El sábado concentra la mayor demanda. Revisá el inventario y los turnos del viernes."}
            </p>
          </div>
        </>
      )}
      {panel === "Ficha del negocio" && (
        <form
          key={b.id}
          className="box group"
          onSubmit={(e) => {
            e.preventDefault()
            const data = new FormData(e.currentTarget)
            if (data.get("name").trim()) {
              setShop({
                name: data.get("name").trim(),
                desc: data.get("desc").trim(),
              })
              flash("Ficha actualizada")
            }
          }}
        >
          <label>
            Nombre del comercio
            <input required name="name" maxLength={45} defaultValue={b.name} />
          </label>
          <label>
            Descripción
            <textarea
              required
              maxLength={160}
              name="desc"
              defaultValue={b.desc}
            />
          </label>
          <button className="primary">Guardar ficha</button>
        </form>
      )}
      {panel === "Equipo" && (
        <div className="box">
          <h2>Equipo de trabajo</h2>
          <p>
            El personal de atención gestiona el catálogo y los pedidos. Solo la
            propietaria y el encargado acceden a las ventas y al equipo.
          </p>
          {state.team.map((x, i) => (
            <div className="line" key={x.name}>
              <b className="grow">{x.name}</b>
              {i && mode === "Propietaria" ? (
                <select
                  aria-label={"Permisos de " + x.name}
                  value={x.role}
                  onChange={(e) =>
                    patch({
                      team: state.team.map((m) =>
                        m === x ? { ...m, role: e.target.value } : m
                      ),
                    })
                  }
                >
                  <option>Empleado</option>
                  <option>Encargado</option>
                </select>
              ) : (
                x.role
              )}
            </div>
          ))}
        </div>
      )}
    </>
  )
}
function Inbox({ state, patch, openChat, visit, flash }) {
  const { chatId: key, shops, threads } = state
  const b = shops.find((r) => r.id === key)
  const [asStaff, staff] = useState(false)
  const [draft, write] = useState("")
  const log = useRef()
  const messages = threads[key] || []
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }, [messages.length, key])
  function send(str) {
    const s = str.trim()
    if (!s) return
    const matches = findStores(shops, s.replace(/[?¿!.]/g, ""))
    const reply = matches.length
      ? {
          text: "Encontré estos locales en el directorio publicado.",
          links: matches.map((r) => r.id),
        }
      : {
          text: "No encontré ese dato en la plaza. Probá con un producto o escribile a soporte.",
        }
    patch({
      threads: {
        ...threads,
        [key]: [
          ...messages,
          { text: s, mine: !asStaff && key !== "support", at: stamp() },
          ...(key === "assistant" ? [{ ...reply, at: stamp() }] : []),
        ],
      },
      ...(key === "support"
        ? { tickets: [...state.tickets, { text: s, done: false }] }
        : {}),
    })
    write("")
    if (key === "support") flash("Consulta registrada en Administración")
  }
  return (
    <>
      <h1>Mensajes</h1>
      <div className="inbox">
        <aside>
          <h2>Conversaciones</h2>
          {[
            ["assistant", "Asistente TicoApp"],
            ["support", "Soporte"],
            ...shops.map((s) => [s.id, s.name]),
          ].map(([id, label]) => (
            <button
              key={id}
              className="thread"
              aria-pressed={key === id}
              onClick={() => {
                openChat(id)
                staff(false)
                write("")
              }}
            >
              {id === "assistant"
                ? icon(AiMagicIcon)
                : id === "support"
                  ? icon(UserIcon)
                  : photo(id)}
              {label}
            </button>
          ))}
        </aside>
        <section className="box chat">
          <div className="rack">
            <h2>
              {b?.name || (key === "support" ? "Soporte" : "Asistente TicoApp")}
            </h2>
            {b && (
              <select
                aria-label="Escribir como"
                value={asStaff ? "Local" : "Cliente"}
                onChange={(e) => staff(e.target.value === "Local")}
              >
                <option>Cliente</option>
                <option>Local</option>
              </select>
            )}
          </div>
          <div ref={log} className="log">
            <p className="bubble">
              {b
                ? "¡Hola! Soy del equipo de " +
                  b.name +
                  ". ¿En qué te puedo ayudar?"
                : key === "support"
                  ? "Te atiende el equipo de la plataforma. Podés responder desde Administración."
                  : "¿Qué estás buscando? Puedo consultar comercios, productos y servicios de la plaza. En la demo uso respuestas locales."}
            </p>
            {messages.map((m, i) => (
              <div key={i} className={"bubble " + (m.mine ? "mine" : "")}>
                {m.text}
                {m.links?.map((id) => {
                  const local = shops.find((r) => r.id === id)
                  return local.visible ? (
                    <button
                      key={id}
                      className="text full"
                      onClick={() => visit(local)}
                    >
                      {local.name} →
                    </button>
                  ) : null
                })}
                <small>{m.at}</small>
              </div>
            ))}
          </div>
          {key === "assistant" && (
            <div className="tools">
              {["Café en San José", "Barbería", "Plantas", "Pizza"].map((x) => (
                <button className="light" key={x} onClick={() => send(x)}>
                  {x}
                </button>
              ))}
              <button className="text" onClick={() => openChat("support")}>
                Hablar con soporte
              </button>
            </div>
          )}
          <form
            className="inline"
            onSubmit={(e) => {
              e.preventDefault()
              send(draft)
            }}
          >
            <input
              aria-label="Mensaje"
              maxLength={320}
              required
              placeholder="Escribí un mensaje…"
              value={draft}
              onChange={(e) => write(e.target.value)}
            />
            <button className="primary">Enviar</button>
          </form>
        </section>
      </div>
    </>
  )
}
function Admin({ state, patch, panel, section, flash }) {
  return (
    <>
      <h1>Administración de la plaza</h1>
      <Tabs
        selected={panel === "Oferta" ? "Comercios" : panel}
        onPick={section}
        list={["Comercios", "Soporte"]}
      />
      {panel !== "Soporte" ? (
        <section className="box">
          <h2>Visibilidad en el directorio</h2>
          {state.shops.map((b) => (
            <div key={b.id} className="line">
              {photo(b.id)}
              <div className="grow">
                <h3>{b.name}</h3>
                <small>
                  {areas[b.cat][0]} · {b.province}
                </small>
              </div>
              <button
                className="light"
                onClick={() =>
                  patch({
                    shops: state.shops.map((x) =>
                      b === x ? { ...x, visible: !x.visible } : x
                    ),
                  })
                }
              >
                {b.visible ? "Suspender" : "Reactivar"}
              </button>
            </div>
          ))}
        </section>
      ) : (
        <section>
          <h2>Consultas de soporte</h2>
          {!state.tickets.length && (
            <p>Las consultas del canal Soporte aparecerán aquí.</p>
          )}
          {state.tickets.map((ticket, i) => (
            <div key={i} className="box">
              <h3>Daniela Mora</h3>
              <p>{ticket.text}</p>
              {ticket.done ? (
                <span className="tag">Resuelta</span>
              ) : (
                <form
                  className="inline"
                  onSubmit={(e) => {
                    e.preventDefault()
                    const value = e.target.elements.answer.value.trim()
                    if (!value) return
                    patch({
                      tickets: state.tickets.map((t) =>
                        t === ticket ? { ...t, done: true } : t
                      ),
                      threads: {
                        ...state.threads,
                        support: [
                          ...(state.threads.support || []),
                          { text: value, at: stamp() },
                        ],
                      },
                    })
                    flash("Respuesta enviada a Soporte")
                  }}
                >
                  <input
                    name="answer"
                    required
                    aria-label="Respuesta"
                    placeholder="Respuesta de soporte"
                  />
                  <button className="primary">Responder</button>
                </form>
              )}
            </div>
          ))}
        </section>
      )}
    </>
  )
}
createRoot(document.getElementById("root")).render(<Demo />)

export const areas = [
  ["Comida", "Sodas", "Casados y almuerzos"],
  ["Cafeterías", "Café y pan", "Repostería y desayunos"],
  ["Belleza", "Belleza", "Barbería y estética"],
  ["Hogar", "Hogar", "Jardines y flores"],
  ["Pulperías", "Pulperías", "Frutas y abarrotes"],
  ["Servicios", "Servicios", "Oficios y reparaciones"],
]

const seed = [
  [
    "cafe",
    "Café Niebla",
    1,
    "San José",
    "Barrio Escalante",
    1.2,
    "Café de especialidad, tostadas y repostería artesanal.",
    [
      ["Latte de la casa", 2100, "latte", "Doble espresso, leche y canela."],
      [
        "Croissant de mantequilla",
        1650,
        "croissant",
        "Hojaldre horneado cada mañana.",
      ],
      [
        "Tostada de aguacate",
        3500,
        "tostada",
        "Pan campesino, limón y semillas.",
      ],
      ["Café frío", 2300, "cold", "Café de Tarrazú infusionado por 16 horas."],
    ],
  ],
  [
    "pan",
    "Panadería La Espiga",
    1,
    "Heredia",
    "San Francisco",
    4.8,
    "Masa madre, panes artesanales y bollería fresca.",
    [
      [
        "Pan de masa madre",
        3200,
        "pan",
        "Hogaza de 650 g, fermentación lenta.",
      ],
      ["Croissant clásico", 1450, "croissant", "Hojaldre de mantequilla."],
    ],
  ],
  [
    "barber",
    "Barbería Central",
    2,
    "San José",
    "San Pedro",
    2.4,
    "Cortes clásicos, degradados y cuidado de barba.",
    [
      ["Corte clásico", 6500, "barber", "Incluye lavado y peinado.", 30],
      [
        "Corte y barba",
        9500,
        "barber",
        "Corte, perfilado y toalla caliente.",
        60,
      ],
    ],
  ],
  [
    "plantas",
    "Vivero Raíz",
    3,
    "Cartago",
    "Tres Ríos",
    9.2,
    "Plantas de interior, macetas y asesoría para tu jardín.",
    [
      ["Monstera joven", 8500, "plantas", "Maceta de 18 cm. Luz indirecta."],
      ["Suculenta de mesa", 3000, "plantas", "Incluye maceta de barro."],
    ],
  ],
  [
    "frutas",
    "Mercadito del Valle",
    4,
    "Alajuela",
    "El Coyol",
    18.5,
    "Frutas de temporada y verduras de productores locales.",
    [
      [
        "Canasta de la semana",
        6500,
        "frutas",
        "Selección de frutas de temporada.",
      ],
      ["Aguacate", 850, "tostada", "Precio por unidad."],
    ],
  ],
  [
    "pizza",
    "Pizzería Leña",
    0,
    "San José",
    "Los Yoses",
    1.9,
    "Pizza al horno de leña para llevar.",
    [
      [
        "Pizza margarita",
        5800,
        "pizza",
        "Tomate, mozzarella y albahaca fresca.",
      ],
      [
        "Pizza familiar",
        8900,
        "pizza",
        "Ocho porciones con hongos y aceitunas.",
      ],
    ],
  ],
  [
    "flores",
    "Floristería Abril",
    3,
    "Heredia",
    "Barva",
    11.7,
    "Ramos de estación para regalar y decorar.",
    [
      [
        "Ramo de temporada",
        12500,
        "flores",
        "Preparado con flores de la zona.",
      ],
      ["Centro de mesa", 9000, "flores", "Arreglo bajo con follaje."],
    ],
  ],
  [
    "taller",
    "Taller Solís",
    5,
    "Alajuela",
    "Grecia",
    27.9,
    "Reparación y mantenimiento para el hogar.",
    [
      [
        "Visita de diagnóstico",
        9500,
        "taller",
        "Evaluación del trabajo y presupuesto.",
        30,
      ],
      [
        "Instalación de repisas",
        14500,
        "taller",
        "Montaje de hasta tres repisas.",
        60,
      ],
    ],
  ],
]
export const sample = seed.map(
  ([id, name, cat, province, district, km, desc, items]) => ({
    id,
    name,
    cat,
    province,
    district,
    km,
    desc,
    visible: true,
    items: items.map(([label, price, img, detail, minutes], i) => ({
      key: id + i,
      label,
      price,
      img,
      detail,
      minutes,
      available: true,
    })),
  })
)
export const money = (n) => "₡" + new Intl.NumberFormat("es-CR").format(n)
export const steps = [
  "Pendiente",
  "En preparación",
  "Listo para retirar",
  "Entregado",
]
export const clean = (t) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
export function findStores(stores, query) {
  const words = clean(query)
    .split(/\s+/)
    .filter(
      (w) =>
        ![
          "en",
          "el",
          "la",
          "de",
          "hay",
          "donde",
          "busco",
          "quiero",
          "un",
          "una",
          "cerca",
          "que",
          "me",
          "comprar",
        ].includes(w)
    )
  return stores.filter(
    (b) =>
      b.visible &&
      words.every((w) =>
        clean(
          [
            b.name,
            areas[b.cat].join(" "),
            b.province,
            b.district,
            b.desc,
            ...b.items
              .filter((i) => i.available)
              .map((i) => i.label + " " + i.detail),
          ].join(" ")
        ).includes(w)
      )
  )
}
export function initial() {
  return {
    shops: structuredClone(sample),
    orders: [],
    cart: {},
    likes: [],
    reviews: [],
    team: [
      { name: "Andrea Mora", role: "Propietaria" },
      { name: "Diego Rojas", role: "Encargado" },
      { name: "Camila León", role: "Empleado" },
    ],
    tickets: [],
    threads: {},
    chatId: "assistant",
  }
}

/**
 * The sample data of the page "Pages/EditableList": the services of a beauty
 * studio. Every name is made up. The page edits a copy of this list in React state.
 */

export type Service = {
  id: number;
  name: string;
  category: string;
  /** The person who does the service. */
  professional: string;
  /** The price, in reais. The page writes it as text with "formatPrice". */
  price: number;
  /** How long the service takes, in minutes. */
  durationMinutes: number;
  active: boolean;
  /** A short note for the team. It is not shown to the client. */
  note: string;
  /** The text shown to the client, in Markdown. */
  description: string;
  /** The day of the last change, as text. */
  updatedAt: string;
};

export const serviceCategories = ["Hair", "Face", "Body", "Nails"] as const;

export const professionals = ["Ana Pires", "Bruno Lemos", "Carla Dias", "Davi Rocha"] as const;

/** The price as the text the page shows, for example "R$ 120,00". */
export function formatPrice(price: number): string {
  const [whole, decimals] = price.toFixed(2).split(".");
  const wholeWithDots = (whole ?? "0").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `R$ ${wholeWithDots},${decimals ?? "00"}`;
}

/** 14 services, so the table has 2 pages of 10 rows. */
export const services: Service[] = [
  {
    id: 1,
    name: "Haircut",
    category: "Hair",
    professional: "Ana Pires",
    price: 90,
    durationMinutes: 45,
    active: true,
    note: "Ask about the length before the wash.",
    description: "A cut with a wash and a dry.\n\n- Short, medium or long hair\n- Includes a finish with a brush",
    updatedAt: "2026-11-28",
  },
  {
    id: 2,
    name: "Hair color",
    category: "Hair",
    professional: "Ana Pires",
    price: 260,
    durationMinutes: 120,
    active: true,
    note: "A test of the color is done 48 hours before the first time.",
    description: "A full color with a product without ammonia.\n\n**The price is for hair up to the shoulders.**",
    updatedAt: "2026-11-27",
  },
  {
    id: 3,
    name: "Beard trim",
    category: "Hair",
    professional: "Bruno Lemos",
    price: 50,
    durationMinutes: 30,
    active: true,
    note: "",
    description: "A trim with a razor and a hot towel.",
    updatedAt: "2026-11-25",
  },
  {
    id: 4,
    name: "Deep cleansing",
    category: "Face",
    professional: "Carla Dias",
    price: 180,
    durationMinutes: 60,
    active: true,
    note: "Not for a client with a sunburn.",
    description: "A cleansing of the skin in 5 steps, with a mask at the end.",
    updatedAt: "2026-11-24",
  },
  {
    id: 5,
    name: "Eyebrow design",
    category: "Face",
    professional: "Carla Dias",
    price: 60,
    durationMinutes: 30,
    active: true,
    note: "",
    description: "The design with a thread or a wax, as the client prefers.",
    updatedAt: "2026-11-20",
  },
  {
    id: 6,
    name: "Relaxing massage",
    category: "Body",
    professional: "Davi Rocha",
    price: 220,
    durationMinutes: 60,
    active: true,
    note: "Room 2 has the warm table.",
    description: "A massage of the whole body with warm oil.\n\n1. 10 minutes of back\n2. 40 minutes of body\n3. 10 minutes of head",
    updatedAt: "2026-11-19",
  },
  {
    id: 7,
    name: "Hot stones massage",
    category: "Body",
    professional: "Davi Rocha",
    price: 280,
    durationMinutes: 75,
    active: false,
    note: "The stones are at the supplier for a repair.",
    description: "A massage with warm stones of basalt.",
    updatedAt: "2026-11-10",
  },
  {
    id: 8,
    name: "Manicure",
    category: "Nails",
    professional: "Carla Dias",
    price: 55,
    durationMinutes: 40,
    active: true,
    note: "",
    description: "The nails of the hands, with a polish of the client's choice.",
    updatedAt: "2026-11-18",
  },
  {
    id: 9,
    name: "Pedicure",
    category: "Nails",
    professional: "Carla Dias",
    price: 65,
    durationMinutes: 45,
    active: true,
    note: "",
    description: "The nails of the feet, with a foot bath.",
    updatedAt: "2026-11-18",
  },
  {
    id: 10,
    name: "Gel nails",
    category: "Nails",
    professional: "Ana Pires",
    price: 140,
    durationMinutes: 90,
    active: true,
    note: "The lamp of room 1 is the new one.",
    description: "A gel finish that lasts up to 3 weeks.",
    updatedAt: "2026-11-15",
  },
  {
    id: 11,
    name: "Hair treatment",
    category: "Hair",
    professional: "Ana Pires",
    price: 150,
    durationMinutes: 60,
    active: true,
    note: "",
    description: "A treatment with keratin for dry hair.",
    updatedAt: "2026-11-12",
  },
  {
    id: 12,
    name: "Kids haircut",
    category: "Hair",
    professional: "Bruno Lemos",
    price: 60,
    durationMinutes: 30,
    active: true,
    note: "A chair with the car shape is in room 3.",
    description: "A cut for a child up to 10 years old.",
    updatedAt: "2026-11-08",
  },
  {
    id: 13,
    name: "Waxing legs",
    category: "Body",
    professional: "Carla Dias",
    price: 95,
    durationMinutes: 45,
    active: false,
    note: "Paused until the new wax arrives.",
    description: "Waxing of the whole legs with warm wax.",
    updatedAt: "2026-10-30",
  },
  {
    id: 14,
    name: "Scalp massage",
    category: "Body",
    professional: "Davi Rocha",
    price: 80,
    durationMinutes: 30,
    active: true,
    note: "",
    description: "A massage of the head and the neck, seated.",
    updatedAt: "2026-10-22",
  },
];

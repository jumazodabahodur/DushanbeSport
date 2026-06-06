import path from 'node:path'
import { PrismaClient } from '@prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'

const adapter = new PrismaBetterSqlite3({
  url: `file:${path.join(process.cwd(), 'prisma', 'dev.db')}`,
})
const prisma = new PrismaClient({ adapter })

const j = (arr: string[]) => JSON.stringify(arr)

const venues = [
  // ── Real venues from sportzone.tj ──────────────────────────────────────
  {
    id: 1,
    name: 'Мини футбольное поле на Профсоюзе',
    address: 'проспект А Сино, Душанбе',
    lat: 38.5672, lng: 68.7549,
    priceSomoni: 50,
    workingHours: '08:00 - 23:00',
    surface: 'artificial',
    availableSlots: j(['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00']),
    images: j([
      'https://sportzone.tj/uploads/images/2021-09-21/fDM4VK4yGy7rMQylR08HENYeHsQgR6bkVcdmiBaU.jpg',
      'https://sportzone.tj/uploads/images/2021-09-21/nejQ40cHF6strVeQIxUEGmkZbZeXNYWAagfjF32H.jpg',
      'https://sportzone.tj/uploads/images/2021-09-21/zMQU1AwKD4JI3lKDAil2ZN9dWouXnPkTnOrX7EfS.jpg',
      'https://sportzone.tj/uploads/images/2021-09-21/NoVlRT37wt8v3rcLJ6eOpAKiVieLFauwLalxRJrK.jpg',
      'https://sportzone.tj/uploads/images/2021-09-21/IU3pJj9xt4yIrOzhNSFlIMihcfwo57NyANGDHZZ4.jpg',
      'https://sportzone.tj/uploads/images/2021-09-21/BpuyvQ8HjoapSrFU33rkQuLjMtXlECuqFxpPkitb.jpg',
    ]),
  },
  {
    id: 2,
    name: 'Универсальная площадка на ул. Айни',
    address: 'ул. Айни 50, Душанбе',
    lat: 38.5613, lng: 68.8009,
    priceSomoni: 0,
    workingHours: '00:00 - 00:00',
    surface: 'hard',
    availableSlots: j(['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00']),
    images: j([
      'https://sportzone.tj/uploads/images/2021-09-04/qQemL6Cd9n8Czg04Qr3nYqfsCCoPCYkEJo0t8O4Z.jpg',
      'https://sportzone.tj/uploads/images/2021-09-04/rxdt22H4gc8fTkLva6twixcmA3EVeo99wzHbHHiN.jpg',
      'https://sportzone.tj/uploads/images/2021-09-04/EgCzUZ2kBwHIqiO4wk2veDkUIcjzAKCoOX9kmLL4.jpg',
      'https://sportzone.tj/uploads/images/2021-09-04/DTb4SVPJ1OnLm2NSA3eaGMN1th1eHbHYqVRDu6HC.jpg',
      'https://sportzone.tj/uploads/images/2021-09-04/gbX2wMURvI7l198LjhuPyBQLbk69biXAPbAtYKPE.jpg',
    ]),
  },
  {
    id: 3,
    name: 'Универсальная площадка на пр. Маяковского',
    address: 'пр. Маяковского, Душанбе',
    lat: 38.5588, lng: 68.7483,
    priceSomoni: 0,
    workingHours: '16:00 - 22:00',
    surface: 'hard',
    availableSlots: j(['16:00', '17:00', '18:00', '19:00', '20:00', '21:00']),
    images: j([
      'https://sportzone.tj/uploads/images/2021-09-30/kp84ACJ1VGCmSYXiYLI4EvnA18BvmoRjAxEXOeRV.jpg',
      'https://sportzone.tj/uploads/images/2021-09-30/JXWOhB6s9cGViqBnH8gThOnCXmPqRErqchQHRVBw.jpg',
      'https://sportzone.tj/uploads/images/2021-09-30/OwPdtKmQRGqFClx4vf81UsQ7eDPNMDUg07jplpks.jpg',
      'https://sportzone.tj/uploads/images/2021-09-30/xtFGqBLg6UdNVhb0eIWITsLBmoz4oJ4NtUQ4L7zJ.jpg',
    ]),
  },
  {
    id: 4,
    name: 'Универсальная площадка на 92мкр',
    address: 'проспект Б Гафурова, Душанбе',
    lat: 38.5691, lng: 68.7912,
    priceSomoni: 0,
    workingHours: '16:00 - 22:00',
    surface: 'hard',
    availableSlots: j(['16:00', '17:00', '18:00', '19:00', '20:00', '21:00']),
    images: j([
      'https://sportzone.tj/uploads/images/2021-09-30/kp84ACJ1VGCmSYXiYLI4EvnA18BvmoRjAxEXOeRV.jpg',
      'https://sportzone.tj/uploads/images/2021-09-30/JXWOhB6s9cGViqBnH8gThOnCXmPqRErqchQHRVBw.jpg',
      'https://sportzone.tj/uploads/images/2021-09-30/OwPdtKmQRGqFClx4vf81UsQ7eDPNMDUg07jplpks.jpg',
      'https://sportzone.tj/uploads/images/2021-09-30/xtFGqBLg6UdNVhb0eIWITsLBmoz4oJ4NtUQ4L7zJ.jpg',
      'https://sportzone.tj/uploads/images/2021-09-30/9off4oSIjYlSeS5za2wekgc0Xh893lxehXhERC8w.jpg',
    ]),
  },
  {
    id: 5,
    name: 'Универсальная площадка у школы №31',
    address: 'ул. А Дониш, Душанбе',
    lat: 38.5291, lng: 68.7505,
    priceSomoni: 0,
    workingHours: '16:00 - 22:00',
    surface: 'hard',
    availableSlots: j(['16:00', '17:00', '18:00', '19:00', '20:00', '21:00']),
    images: j([
      'https://sportzone.tj/uploads/images/2021-10-16/FdnRUU7OA9AzdzmDqzm135OUEbgdzZwcQqvRKPgP.jpg',
      'https://sportzone.tj/uploads/images/2021-10-16/hNj9asOjeqllk4Jv8rL9r3AjX4elNMxRwBcy8a6c.jpg',
      'https://sportzone.tj/uploads/images/2021-10-16/1ETotHffZzH84uIyqs0hd5EePSs6nGIvQdSVm1CK.jpg',
      'https://sportzone.tj/uploads/images/2021-10-16/a081jHBirTJAaeRgBY23P5PpQlgUmoF0eD9XDPoR.jpg',
      'https://sportzone.tj/uploads/images/2021-10-16/qdTWZkUHzToIWgpeRx90q5L69ZzjABsx7ftTFQQH.jpg',
    ]),
  },
  {
    id: 6,
    name: 'Футбольное поле в спорткомплексе "Фрунзе"',
    address: 'ул. И. Сомони 45, Душанбе',
    lat: 38.5845, lng: 68.7552,
    priceSomoni: 100,
    workingHours: '17:00 - 22:00',
    surface: 'artificial',
    availableSlots: j(['17:00', '18:00', '19:00', '20:00', '21:00']),
    images: j([
      'https://sportzone.tj/uploads/images/2021-09-15/MrSrROA7bvVEOy1REdXTZ9o2g2aJ43OAGo7xJ2eh.jpg',
      'https://sportzone.tj/uploads/images/2021-09-15/U0UBqbefcYtQPANF1j9yrlvkohJaFUYKZzwtOYfz.jpg',
      'https://sportzone.tj/uploads/images/2021-09-15/RjPOGyPjFJHuZu2hCtZwuvGvyicLklfi1vk4V8GH.jpg',
      'https://sportzone.tj/uploads/images/2021-09-15/4iTZELegKywupIDRoHvsYk37JNBfcokfXWyAiDjq.jpg',
      'https://sportzone.tj/uploads/images/2021-09-15/Ue9QoJkxRd2wFBodjcDT2duxzPgXPTPYLqbj0V0q.jpg',
    ]),
  },
  {
    id: 7,
    name: 'Футбольный манеж на Яккачинаре',
    address: 'ул. Рахмона Набиева, Яккачинар, Душанбе',
    lat: 38.5417, lng: 68.7461,
    priceSomoni: 100,
    workingHours: '00:00 - 23:00',
    surface: 'hard',
    availableSlots: j(['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00']),
    images: j([
      'https://sportzone.tj/uploads/images/2021-09-22/pnAjWKP0ElBRBKYPrGilq9M349vtHyoD36TVbDt9.jpg',
      'https://sportzone.tj/uploads/images/2021-09-22/5E1NF7XtBzNYkLY3FMDspqI7doKGQY97m5YNjERy.jpg',
      'https://sportzone.tj/uploads/images/2021-09-22/4DZoE4cp3C2zmAACxizfKcGScMHWz6QS4Ruds4rV.jpg',
      'https://sportzone.tj/uploads/images/2021-09-22/5nCt9tKANMNaMesTcH7hJwufCuGVKGZOnOBc6KzG.jpg',
      'https://sportzone.tj/uploads/images/2021-09-22/uLhfia6MJTbQNjrjrmrR5IqAe4N1TzwUyzlZ09cg.jpg',
      'https://sportzone.tj/uploads/images/2021-09-22/Z79JpNBqNswG0F3j0oAvnVljHcIHvmfJFFfi3PIX.jpg',
    ]),
  },
  {
    id: 8,
    name: 'Универсальный зал в новом спорткомплексе',
    address: 'ул. Каромова 115, Душанбе',
    lat: 38.5793, lng: 68.7694,
    priceSomoni: 150,
    workingHours: '08:00 - 20:00',
    surface: 'hard',
    availableSlots: j(['08:00', '10:00', '12:00', '14:00', '16:00', '18:00']),
    images: j([
      'https://sportzone.tj/uploads/images/2021-09-15/tIpLOzZvlisZsHt3V8FBriSXpbLIKDu4I2XoUnla.jpg',
      'https://sportzone.tj/uploads/images/2021-09-15/GB6nrFyiG3TTNqtFurIu17hdPvZKlSUM4vUxj7Gt.jpg',
      'https://sportzone.tj/uploads/images/2021-09-15/LDreEhlRovRwEUOYHXXsQEIzPg39bpndFQxDLoEw.jpg',
      'https://sportzone.tj/uploads/images/2021-09-15/qwfUWO0JPi01ZB7a8uH9tjiIEYMrEnWsWEcUk6WZ.jpg',
      'https://sportzone.tj/uploads/images/2021-09-15/w40JJGfXpFCp4eZCAJte4mrlg1H1kgvyDSuvQESt.jpg',
    ]),
  },
  {
    id: 9,
    name: 'Футбольный манеж в фитнес-клубе "X-Fit"',
    address: 'ул. Колхозная, Душанбе',
    lat: 38.5700, lng: 68.7920,
    priceSomoni: 300,
    workingHours: '08:00 - 22:00',
    surface: 'artificial',
    availableSlots: j(['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00']),
    images: j([
      'https://sportzone.tj/uploads/images/2021-09-23/7PzwsFOOqvjM4n4sIsmX6bWH9a8kTsRegV9vRYLm.jpg',
      'https://sportzone.tj/uploads/images/2021-09-23/KJmCFTcd9GiIKJDc9aj9l3eKfbzPVpINJdjDK4lt.jpg',
      'https://sportzone.tj/uploads/images/2021-09-23/ztTxJkYt4TQu0oJr3k0ZBH9SRNwP2sSQdys2pVFQ.jpg',
      'https://sportzone.tj/uploads/images/2021-09-23/tj5K7N3U3xmXlaRMKcdvcIkr0sY71ZAnTBioE6K8.jpg',
      'https://sportzone.tj/uploads/images/2021-09-23/AtlFQo2MyxIa6pjytI4sRPTSOCxd3yODQYJ29QDy.jpg',
    ]),
  },
  // ── Additional Dushanbe venues ───────────────────────────────────────────
  {
    id: 10,
    name: "Арена 'Сомони'",
    address: 'мкр. Сомони, ул. Бустонсаро, Душанбе',
    lat: 38.5815, lng: 68.7512,
    priceSomoni: 150,
    workingHours: '08:00 - 23:00',
    surface: 'artificial',
    availableSlots: j(['18:00', '19:00', '21:00']),
    images: j([
      'https://sportzone.tj/uploads/images/2021-09-21/fDM4VK4yGy7rMQylR08HENYeHsQgR6bkVcdmiBaU.jpg',
      'https://sportzone.tj/uploads/images/2021-09-15/MrSrROA7bvVEOy1REdXTZ9o2g2aJ43OAGo7xJ2eh.jpg',
    ]),
  },
  {
    id: 11,
    name: "Поле 'Зарафшон'",
    address: 'мкр. Зарафшон, за поликлиникой №14, Душанбе',
    lat: 38.5855, lng: 68.7391,
    priceSomoni: 120,
    workingHours: '07:00 - 00:00',
    surface: 'natural',
    availableSlots: j(['20:00', '22:00', '23:00']),
    images: j([
      'https://sportzone.tj/uploads/images/2021-09-23/7PzwsFOOqvjM4n4sIsmX6bWH9a8kTsRegV9vRYLm.jpg',
      'https://sportzone.tj/uploads/images/2021-09-22/pnAjWKP0ElBRBKYPrGilq9M349vtHyoD36TVbDt9.jpg',
    ]),
  },
  {
    id: 12,
    name: "Спорткомплекс 'Пойтахт'",
    address: '112-й микрорайон, Душанбе',
    lat: 38.5780, lng: 68.7450,
    priceSomoni: 180,
    workingHours: '06:00 - 23:00',
    surface: 'artificial',
    availableSlots: j(['16:00', '17:00']),
    images: j([
      'https://sportzone.tj/uploads/images/2021-09-15/tIpLOzZvlisZsHt3V8FBriSXpbLIKDu4I2XoUnla.jpg',
      'https://sportzone.tj/uploads/images/2021-09-22/5E1NF7XtBzNYkLY3FMDspqI7doKGQY97m5YNjERy.jpg',
    ]),
  },
  {
    id: 13,
    name: "Стадион 'Автоцентр'",
    address: '33-й микрорайон, Душанбе',
    lat: 38.5689, lng: 68.7612,
    priceSomoni: 140,
    workingHours: '08:00 - 00:00',
    surface: 'natural',
    availableSlots: j(['10:00', '14:00', '21:00']),
    images: j([
      'https://sportzone.tj/uploads/images/2021-09-22/pnAjWKP0ElBRBKYPrGilq9M349vtHyoD36TVbDt9.jpg',
      'https://sportzone.tj/uploads/images/2021-09-21/zMQU1AwKD4JI3lKDAil2ZN9dWouXnPkTnOrX7EfS.jpg',
    ]),
  },
  {
    id: 14,
    name: "Арена 'Фирдавси'",
    address: 'ул. Н. Карабаева, Рынок Султони Кабир, Душанбе',
    lat: 38.5410, lng: 68.7601,
    priceSomoni: 100,
    workingHours: '08:00 - 22:00',
    surface: 'artificial',
    availableSlots: j(['15:00', '16:00']),
    images: j([
      'https://sportzone.tj/uploads/images/2021-09-15/MrSrROA7bvVEOy1REdXTZ9o2g2aJ43OAGo7xJ2eh.jpg',
      'https://sportzone.tj/uploads/images/2021-09-15/Ue9QoJkxRd2wFBodjcDT2duxzPgXPTPYLqbj0V0q.jpg',
    ]),
  },
  {
    id: 15,
    name: "Арена 'Цирк'",
    address: 'пр. С. Шерози, за зданием Цирка, Душанбе',
    lat: 38.5634, lng: 68.7750,
    priceSomoni: 170,
    workingHours: '09:00 - 00:00',
    surface: 'artificial',
    availableSlots: j(['21:00', '22:00']),
    images: j([
      'https://sportzone.tj/uploads/images/2021-09-15/GB6nrFyiG3TTNqtFurIu17hdPvZKlSUM4vUxj7Gt.jpg',
      'https://sportzone.tj/uploads/images/2021-09-22/Z79JpNBqNswG0F3j0oAvnVljHcIHvmfJFFfi3PIX.jpg',
    ]),
  },
  {
    id: 16,
    name: "Стадион 'Локомотив'",
    address: 'Южный, район Ж/Д вокзала, Душанбе',
    lat: 38.5350, lng: 68.7955,
    priceSomoni: 150,
    workingHours: '08:00 - 23:00',
    surface: 'natural',
    availableSlots: j(['19:00', '20:00', '21:00']),
    images: j([
      'https://sportzone.tj/uploads/images/2021-10-16/FdnRUU7OA9AzdzmDqzm135OUEbgdzZwcQqvRKPgP.jpg',
      'https://sportzone.tj/uploads/images/2021-10-16/qdTWZkUHzToIWgpeRx90q5L69ZzjABsx7ftTFQQH.jpg',
    ]),
  },
  {
    id: 17,
    name: "Поле 'Гипрозем'",
    address: 'Городок Гипрозем, Душанбе',
    lat: 38.5280, lng: 68.7500,
    priceSomoni: 120,
    workingHours: '07:00 - 22:00',
    surface: 'hard',
    availableSlots: j(['17:00', '18:00']),
    images: j([
      'https://sportzone.tj/uploads/images/2021-09-30/OwPdtKmQRGqFClx4vf81UsQ7eDPNMDUg07jplpks.jpg',
      'https://sportzone.tj/uploads/images/2021-09-15/LDreEhlRovRwEUOYHXXsQEIzPg39bpndFQxDLoEw.jpg',
    ]),
  },
  {
    id: 18,
    name: "Арена 'Рудаки'",
    address: 'пр. Рудаки, напротив ЦУМа, Душанбе',
    lat: 38.5739, lng: 68.7846,
    priceSomoni: 220,
    workingHours: '08:00 - 00:00',
    surface: 'artificial',
    availableSlots: j(['22:00', '23:00']),
    images: j([
      'https://sportzone.tj/uploads/images/2021-09-23/KJmCFTcd9GiIKJDc9aj9l3eKfbzPVpINJdjDK4lt.jpg',
      'https://sportzone.tj/uploads/images/2021-09-15/qwfUWO0JPi01ZB7a8uH9tjiIEYMrEnWsWEcUk6WZ.jpg',
    ]),
  },
  {
    id: 19,
    name: "Спорткомплекс 'Шохмансур'",
    address: 'ул. Айни, возле поворота в Аэропорт, Душанбе',
    lat: 38.5667, lng: 68.8050,
    priceSomoni: 200,
    workingHours: '08:00 - 00:00',
    surface: 'artificial',
    availableSlots: j(['20:00', '21:00']),
    images: j([
      'https://sportzone.tj/uploads/images/2021-09-23/ztTxJkYt4TQu0oJr3k0ZBH9SRNwP2sSQdys2pVFQ.jpg',
      'https://sportzone.tj/uploads/images/2021-09-21/BpuyvQ8HjoapSrFU33rkQuLjMtXlECuqFxpPkitb.jpg',
    ]),
  },
  {
    id: 20,
    name: "Поле 'Луч'",
    address: 'Лучоб, возле реки Душанбинки, Душанбе',
    lat: 38.5910, lng: 68.7450,
    priceSomoni: 150,
    workingHours: '08:00 - 00:00',
    surface: 'natural',
    availableSlots: j(['18:00', '19:00', '20:00', '21:00']),
    images: j([
      'https://sportzone.tj/uploads/images/2021-09-22/uLhfia6MJTbQNjrjrmrR5IqAe4N1TzwUyzlZ09cg.jpg',
      'https://sportzone.tj/uploads/images/2021-09-30/9off4oSIjYlSeS5za2wekgc0Xh893lxehXhERC8w.jpg',
    ]),
  },
]

const reviews = [
  { venueId: 1, guestName: 'Довудджон Рустамов', rating: 5, text: 'Отличное поле! Искусственный газон в хорошем состоянии, освещение работает. Играем здесь каждую пятницу.' },
  { venueId: 1, guestName: 'Фаридун Назаров', rating: 4, text: 'Хорошее место для игры, цена доступная. Раздевалок нет, но в целом всё устраивает.' },
  { venueId: 1, guestName: 'Баходур Каримов', rating: 5, text: 'Лучшее поле в районе Сино. Газон ровный, ворота нормальные, парковка есть.' },
  { venueId: 2, guestName: 'Шерали Мухамадов', rating: 4, text: 'Бесплатная площадка с резиновым покрытием. Подходит и для футбола, и для баскетбола. Иногда людно.' },
  { venueId: 2, guestName: 'Умед Холматов', rating: 3, text: 'Площадка нормальная, но по вечерам много людей. Освещение хорошее, приходим с детьми.' },
  { venueId: 3, guestName: 'Камол Рахимов', rating: 4, text: 'Хорошая бесплатная площадка рядом с домом. Освещение есть, бетонное покрытие немного жёсткое.' },
  { venueId: 3, guestName: 'Сарвар Махмудов', rating: 3, text: 'Неплохое место, но покрытие бетонное — колени берегите. Зато бесплатно и близко к центру.' },
  { venueId: 4, guestName: 'Зафар Азизов', rating: 4, text: 'Отличная площадка в 92-м микрорайоне. Покрытие резиновое, не скользит. Бесплатно!' },
  { venueId: 4, guestName: 'Нодир Юсупов', rating: 5, text: 'Играем тут с пацанами каждые выходные. Поле чистое, сетки на воротах целые.' },
  { venueId: 5, guestName: 'Рустам Саидов', rating: 3, text: 'Площадка неплохая, но освещения нет — вечером совсем темно. Днём хорошо играть.' },
  { venueId: 5, guestName: 'Тимур Ахмадов', rating: 4, text: 'Удобное расположение рядом со школой. Покрытие резиновое, дети играют безопасно.' },
  { venueId: 6, guestName: 'Алишер Давлатов', rating: 5, text: 'Профессиональное поле с искусственным газоном. Организация на уровне, есть инвентарь.' },
  { venueId: 6, guestName: 'Бехруз Мирзоев', rating: 4, text: 'Хороший спорткомплекс. Газон в идеальном состоянии, администраторы вежливые.' },
  { venueId: 6, guestName: 'Санжар Эргашев', rating: 5, text: 'Лучшее место для серьёзной игры в районе Сомони. Поле всегда подготовлено.' },
  { venueId: 7, guestName: 'Максуд Раджабов', rating: 4, text: 'Крытый манеж, работает почти круглосуточно. Паркетное покрытие хорошее для футзала.' },
  { venueId: 7, guestName: 'Лочинбек Орипов', rating: 4, text: 'Хорошее место для ночных игр. 100 сомони в час — нормальная цена за крытый манеж.' },
  { venueId: 7, guestName: 'Джамолиддин Турсунов', rating: 5, text: 'Уже второй год арендуем этот манеж каждую субботу. Всё нравится, без нареканий.' },
  { venueId: 8, guestName: 'Хуршед Назаров', rating: 5, text: 'Новый спорткомплекс с паркетным покрытием. Идеально для футбола, баскетбола и волейбола.' },
  { venueId: 8, guestName: 'Парвиз Шарипов', rating: 4, text: 'Отличный зал! Паркет хорошего качества, есть раздевалки. Работает до 20:00 — немного рано.' },
  { venueId: 9, guestName: 'Элдор Исмонов', rating: 5, text: 'Топ поле в Душанбе! Искусственный газон, профессиональное оборудование. Цена высокая, но качество соответствует.' },
  { venueId: 9, guestName: 'Джамшед Холов', rating: 5, text: 'X-Fit — лучший манеж в городе. Газон ухоженный, раздевалки чистые, душ есть.' },
  { venueId: 9, guestName: 'Отабек Каримов', rating: 4, text: 'Очень хорошее поле, но 300 сомони дороговато. Зато инфраструктура на высшем уровне.' },
]

// Seed open game requests (dates in the near future)
const today = new Date()
const d = (offset: number) => {
  const dt = new Date(today)
  dt.setDate(dt.getDate() + offset)
  return dt.toISOString().split('T')[0]
}

const gameRequests = [
  { venueId: 1, organizerName: 'Алишер К.', organizerPhone: '+992900001111', date: d(1), timeSlot: '19:00', totalPlayers: 10, level: 'any',          note: 'Берём мяч, нужны бутсы' },
  { venueId: 6, organizerName: 'Бехруз М.', organizerPhone: '+992900002222', date: d(2), timeSlot: '18:00', totalPlayers: 10, level: 'intermediate',  note: null },
  { venueId: 9, organizerName: 'Санжар Э.', organizerPhone: '+992900003333', date: d(3), timeSlot: '20:00', totalPlayers: 12, level: 'advanced',       note: 'Серьёзная игра, опоздания не принимаем' },
  { venueId: 7, organizerName: 'Максуд Р.', organizerPhone: '+992900004444', date: d(1), timeSlot: '21:00', totalPlayers: 8,  level: 'beginner',       note: null },
]

async function main() {
  console.log('🌱 Starting seed...')

  for (const venue of venues) {
    await prisma.venue.upsert({
      where: { id: venue.id },
      update: {
        name: venue.name,
        address: venue.address,
        lat: venue.lat,
        lng: venue.lng,
        priceSomoni: venue.priceSomoni,
        workingHours: venue.workingHours,
        surface: venue.surface,
        availableSlots: venue.availableSlots,
        images: venue.images,
      },
      create: venue,
    })
  }
  console.log(`✅ Upserted ${venues.length} venues`)

  await prisma.review.deleteMany({ where: { userId: null } })
  for (const review of reviews) {
    await prisma.review.create({ data: review })
  }
  console.log(`✅ Created ${reviews.length} seed reviews`)

  await prisma.gameParticipant.deleteMany({})
  await prisma.gameRequest.deleteMany({})
  for (const gr of gameRequests) {
    await prisma.gameRequest.create({ data: gr })
  }
  console.log(`✅ Created ${gameRequests.length} seed game requests`)
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

export type PlanetId =
  | "mercury"
  | "venus"
  | "earth"
  | "mars"
  | "jupiter"
  | "saturn"
  | "uranus"
  | "neptune";

export interface AtmosphereSpec {
  color: string;
  intensity: number;
  power: number;
}

/** Translatable copy for a planet. Physics values live outside this block. */
export interface PlanetLocale {
  name: string;
  type: string;
  tagline: string;
  summary: string;
  facts: string[];
  distanceKm: string;
  orbitalPeriod: string;
  dayLength: string;
  temp: string;
}

export interface PlanetData {
  id: PlanetId;
  name: string;
  numeral: string;
  type: string;
  accent: string;
  /** Short poetic label shown in the header */
  tagline: string;
  summary: string;
  facts: string[];
  radiusKm: number;
  distanceAu: number;
  distanceKm: string;
  orbitalPeriod: string;
  dayLength: string;
  moons: number;
  temp: string;
  gravity: string;
  /** Three.js scene radius (not to scale) */
  sceneRadius: number;
  /** Three.js orbital radius */
  orbitRadius: number;
  /** Seconds for one full orbit in the scene */
  orbitPeriod: number;
  /** Seconds for one full axial rotation (negative = retrograde) */
  spinPeriod: number;
  axialTilt: number;
  atmosphere: AtmosphereSpec;
  hasRings?: boolean;
  /** Russian translation of the display copy */
  ru?: PlanetLocale;
}

export const PLANETS: PlanetData[] = [
  {
    id: "mercury",
    name: "Mercury",
    numeral: "I",
    type: "Terrestrial",
    accent: "#c2b8ac",
    tagline: "Scorched messenger",
    summary:
      "The smallest planet and the closest to the Sun. Mercury has almost no atmosphere, so its surface swings between blistering days and freezing nights, and its cratered crust has barely changed in billions of years.",
    facts: [
      "A single Mercury day lasts two Mercury years — it rotates three times for every two orbits.",
      "Its iron core fills roughly 85% of the planet's radius.",
      "Temperatures range from −173 °C at night to 427 °C at noon.",
    ],
    radiusKm: 2439.7,
    distanceAu: 0.39,
    distanceKm: "57.9 million km",
    orbitalPeriod: "88 days",
    dayLength: "58.6 Earth days",
    moons: 0,
    temp: "−173 to 427 °C",
    gravity: "3.7 m/s²",
    sceneRadius: 0.62,
    orbitRadius: 8.4,
    orbitPeriod: 14.7,
    spinPeriod: 40,
    axialTilt: 0.03,
    atmosphere: { color: "#8f8a86", intensity: 0.35, power: 4.0 },
    ru: {
      name: "Меркурий",
      type: "Земная группа",
      tagline: "Опалённый вестник",
      summary:
        "Самая маленькая планета и ближайшая к Солнцу. Атмосферы у Меркурия почти нет, поэтому поверхность раскаляется днём и промерзает ночью, а испещрённая кратерами кора почти не менялась миллиарды лет.",
      facts: [
        "Сутки на Меркурии длятся два меркурианских года — планета делает три оборота вокруг оси за два витка вокруг Солнца.",
        "Железное ядро занимает около 85% радиуса планеты.",
        "Температура колеблется от −173 °C ночью до 427 °C в полдень.",
      ],
      distanceKm: "57,9 млн км",
      orbitalPeriod: "88 суток",
      dayLength: "58,6 земных суток",
      temp: "от −173 до 427 °C",
    },
  },
  {
    id: "venus",
    name: "Venus",
    numeral: "II",
    type: "Terrestrial",
    accent: "#e8c07a",
    tagline: "The veiled furnace",
    summary:
      "Earth's twin in size, Venus is a runaway greenhouse world. A dense carbon-dioxide atmosphere and clouds of sulphuric acid trap heat until the surface glows hot enough to melt lead.",
    facts: [
      "Surface pressure is 92 times Earth's — like standing 900 m underwater.",
      "Venus spins backwards, so the Sun rises in the west.",
      "Its day (243 Earth days) is longer than its year (225 Earth days).",
    ],
    radiusKm: 6051.8,
    distanceAu: 0.72,
    distanceKm: "108.2 million km",
    orbitalPeriod: "224.7 days",
    dayLength: "243 Earth days",
    moons: 0,
    temp: "464 °C average",
    gravity: "8.87 m/s²",
    sceneRadius: 1.05,
    orbitRadius: 11.6,
    orbitPeriod: 23.5,
    spinPeriod: -60,
    axialTilt: 177.4,
    atmosphere: { color: "#f0cf90", intensity: 1.15, power: 2.6 },
    ru: {
      name: "Венера",
      type: "Земная группа",
      tagline: "Раскалённая вуаль",
      summary:
        "Сестра Земли по размеру, Венера — мир необратимого парникового эффекта. Плотная углекислотная атмосфера и облака серной кислоты удерживают тепло так, что поверхность раскаляется сильнее, чем нужно для плавления свинца.",
      facts: [
        "Давление на поверхности в 92 раза выше земного — как на глубине 900 м под водой.",
        "Венера вращается в обратную сторону, поэтому Солнце там восходит на западе.",
        "Её сутки (243 земных дня) длиннее года (225 земных дней).",
      ],
      distanceKm: "108,2 млн км",
      orbitalPeriod: "224,7 суток",
      dayLength: "243 земных дня",
      temp: "в среднем 464 °C",
    },
  },
  {
    id: "earth",
    name: "Earth",
    numeral: "III",
    type: "Terrestrial",
    accent: "#5aa9ff",
    tagline: "The blue anomaly",
    summary:
      "The only world known to harbour life. Liquid water covers 71% of its surface, a nitrogen–oxygen atmosphere shields it from radiation, and a magnetic field deflects the solar wind.",
    facts: [
      "Earth is the densest planet in the Solar System.",
      "Its magnetic field extends up to 60,000 km into space.",
      "The Moon is slowly drifting away — about 3.8 cm per year.",
    ],
    radiusKm: 6371,
    distanceAu: 1,
    distanceKm: "149.6 million km",
    orbitalPeriod: "365.25 days",
    dayLength: "23 h 56 m",
    moons: 1,
    temp: "−88 to 58 °C",
    gravity: "9.81 m/s²",
    sceneRadius: 1.12,
    orbitRadius: 15,
    orbitPeriod: 30,
    spinPeriod: 12,
    axialTilt: 23.44,
    atmosphere: { color: "#4f9dff", intensity: 1.55, power: 2.9 },
    ru: {
      name: "Земля",
      type: "Земная группа",
      tagline: "Голубая аномалия",
      summary:
        "Единственный известный мир, где существует жизнь. Жидкая вода покрывает 71% поверхности, азотно-кислородная атмосфера защищает от радиации, а магнитное поле отклоняет солнечный ветер.",
      facts: [
        "Земля — самая плотная планета Солнечной системы.",
        "Её магнитное поле уходит в космос на 60 000 км.",
        "Луна медленно удаляется — примерно на 3,8 см в год.",
      ],
      distanceKm: "149,6 млн км",
      orbitalPeriod: "365,25 суток",
      dayLength: "23 ч 56 мин",
      temp: "от −88 до 58 °C",
    },
  },
  {
    id: "mars",
    name: "Mars",
    numeral: "IV",
    type: "Terrestrial",
    accent: "#e2703a",
    tagline: "The rust frontier",
    summary:
      "A cold desert world of iron oxide dust. Mars hosts the tallest volcano and the deepest canyon in the Solar System, and ancient riverbeds hint at a much wetter past.",
    facts: [
      "Olympus Mons rises 22 km — nearly three times the height of Everest.",
      "Valles Marineris stretches over 4,000 km across the planet.",
      "Mars has two tiny moons: Phobos and Deimos.",
    ],
    radiusKm: 3389.5,
    distanceAu: 1.52,
    distanceKm: "227.9 million km",
    orbitalPeriod: "687 days",
    dayLength: "24 h 37 m",
    moons: 2,
    temp: "−125 to 20 °C",
    gravity: "3.72 m/s²",
    sceneRadius: 0.82,
    orbitRadius: 18.4,
    orbitPeriod: 41,
    spinPeriod: 12.5,
    axialTilt: 25.19,
    atmosphere: { color: "#ff8b5a", intensity: 0.7, power: 3.2 },
    ru: {
      name: "Марс",
      type: "Земная группа",
      tagline: "Ржавая граница",
      summary:
        "Холодный пустынный мир из пыли оксида железа. На Марсе находятся самый высокий вулкан и самый глубокий каньон Солнечной системы, а древние русла рек напоминают о куда более влажном прошлом.",
      facts: [
        "Олимп поднимается на 22 км — почти в три раза выше Эвереста.",
        "Долина Маринер тянется больше чем на 4 000 км.",
        "У Марса два крошечных спутника: Фобос и Деймос.",
      ],
      distanceKm: "227,9 млн км",
      orbitalPeriod: "687 суток",
      dayLength: "24 ч 37 мин",
      temp: "от −125 до 20 °C",
    },
  },
  {
    id: "jupiter",
    name: "Jupiter",
    numeral: "V",
    type: "Gas giant",
    accent: "#d8a878",
    tagline: "King of storms",
    summary:
      "A gas giant so massive that all other planets could fit inside it. Jupiter's banded clouds are driven by jet streams hundreds of kilometres per hour, and its Great Red Spot has raged for centuries.",
    facts: [
      "The Great Red Spot is a storm wider than the Earth itself.",
      "Jupiter has the shortest day of any planet — under 10 hours.",
      "Its moon Ganymede is larger than the planet Mercury.",
    ],
    radiusKm: 69911,
    distanceAu: 5.2,
    distanceKm: "778.5 million km",
    orbitalPeriod: "11.86 years",
    dayLength: "9 h 56 m",
    moons: 95,
    temp: "−110 °C cloud tops",
    gravity: "24.79 m/s²",
    sceneRadius: 2.95,
    orbitRadius: 25.2,
    orbitPeriod: 103,
    spinPeriod: 6,
    axialTilt: 3.13,
    atmosphere: { color: "#f0cba0", intensity: 0.85, power: 2.8 },
    ru: {
      name: "Юпитер",
      type: "Газовый гигант",
      tagline: "Король бурь",
      summary:
        "Газовый гигант такой массивный, что внутри него поместились бы все остальные планеты. Полосы облаков разгоняют реактивные течения в сотни километров в час, а Большое красное пятно бушует уже столетия.",
      facts: [
        "Большое красное пятно — буря шире Земли.",
        "У Юпитера самые короткие сутки в Солнечной системе — меньше 10 часов.",
        "Его спутник Ганимед больше планеты Меркурий.",
      ],
      distanceKm: "778,5 млн км",
      orbitalPeriod: "11,86 года",
      dayLength: "9 ч 56 мин",
      temp: "−110 °C на облаках",
    },
  },
  {
    id: "saturn",
    name: "Saturn",
    numeral: "VI",
    type: "Gas giant",
    accent: "#e8d5a0",
    tagline: "The ringed jewel",
    summary:
      "Famous for its dazzling ring system, Saturn is the least dense planet in the Solar System — it would float in water. Its rings are made of billions of ice particles, from grains to boulders.",
    facts: [
      "Saturn's rings span 282,000 km but are often only 10–100 m thick.",
      "A hexagonal jet stream encircles its north pole.",
      "One of its moons, Enceladus, vents water into space.",
    ],
    radiusKm: 58232,
    distanceAu: 9.5,
    distanceKm: "1.43 billion km",
    orbitalPeriod: "29.45 years",
    dayLength: "10 h 42 m",
    moons: 146,
    temp: "−140 °C cloud tops",
    gravity: "10.44 m/s²",
    sceneRadius: 2.3,
    orbitRadius: 33.6,
    orbitPeriod: 163,
    spinPeriod: 7,
    axialTilt: 26.73,
    atmosphere: { color: "#f6e5b8", intensity: 0.8, power: 3.0 },
    hasRings: true,
    ru: {
      name: "Сатурн",
      type: "Газовый гигант",
      tagline: "Окольцованная жемчужина",
      summary:
        "Знаменитый своим ослепительным кольцом, Сатурн — самая рыхлая планета Солнечной системы: он плавал бы в воде. Кольца состоят из миллиардов ледяных частиц — от пылинок до валунов.",
      facts: [
        "Кольца Сатурна простираются на 282 000 км, но обычно не толще 10–100 м.",
        "Над его северным полюсом кружит течение шестиугольной формы.",
        "Один из спутников, Энцелад, выбрасывает воду в космос.",
      ],
      distanceKm: "1,43 млрд км",
      orbitalPeriod: "29,45 года",
      dayLength: "10 ч 42 мин",
      temp: "−140 °C на облаках",
    },
  },
  {
    id: "uranus",
    name: "Uranus",
    numeral: "VII",
    type: "Ice giant",
    accent: "#7fe3e0",
    tagline: "The tilted world",
    summary:
      "An ice giant tipped almost onto its side, likely by an ancient collision. Uranus rolls around the Sun, giving each pole 42 years of continuous sunlight and 42 years of darkness.",
    facts: [
      "Its axial tilt of 98° makes it rotate on its side.",
      "Methane in the upper atmosphere gives it a cyan hue.",
      "It was the first planet discovered with a telescope, in 1781.",
    ],
    radiusKm: 25362,
    distanceAu: 19.2,
    distanceKm: "2.87 billion km",
    orbitalPeriod: "84 years",
    dayLength: "17 h 14 m",
    moons: 28,
    temp: "−195 °C",
    gravity: "8.69 m/s²",
    sceneRadius: 1.65,
    orbitRadius: 40.8,
    orbitPeriod: 275,
    spinPeriod: 9,
    axialTilt: 97.77,
    atmosphere: { color: "#9df3f0", intensity: 1.1, power: 2.7 },
    hasRings: true,
    ru: {
      name: "Уран",
      type: "Ледяной гигант",
      tagline: "Опрокинутый мир",
      summary:
        "Ледяной гигант, почти лежащий на боку — вероятно, после древнего столкновения. Уран катится вокруг Солнца, и каждый полюс получает 42 года непрерывного света, а затем 42 года тьмы.",
      facts: [
        "Наклон оси в 98° заставляет планету вращаться «лёжа».",
        "Метан в верхних слоях атмосферы придаёт ей бирюзовый оттенок.",
        "В 1781 году Уран стал первой планетой, открытой с помощью телескопа.",
      ],
      distanceKm: "2,87 млрд км",
      orbitalPeriod: "84 года",
      dayLength: "17 ч 14 мин",
      temp: "−195 °C",
    },
  },
  {
    id: "neptune",
    name: "Neptune",
    numeral: "VIII",
    type: "Ice giant",
    accent: "#4a6fe0",
    tagline: "Winds of the deep",
    summary:
      "The most distant planet, found through mathematics before it was ever seen. Neptune is a deep blue ice giant with the fastest winds in the Solar System, tearing through its atmosphere at supersonic speed.",
    facts: [
      "Winds reach 2,100 km/h — faster than the speed of sound.",
      "One Neptune year lasts almost 165 Earth years.",
      "Its large moon Triton orbits backwards and may be a captured world.",
    ],
    radiusKm: 24622,
    distanceAu: 30.1,
    distanceKm: "4.5 billion km",
    orbitalPeriod: "164.8 years",
    dayLength: "16 h 6 m",
    moons: 16,
    temp: "−201 °C",
    gravity: "11.15 m/s²",
    sceneRadius: 1.6,
    orbitRadius: 47.2,
    orbitPeriod: 385,
    spinPeriod: 9,
    axialTilt: 28.32,
    atmosphere: { color: "#5b8cff", intensity: 1.35, power: 2.8 },
    ru: {
      name: "Нептун",
      type: "Ледяной гигант",
      tagline: "Ветры глубины",
      summary:
        "Самая далёкая планета, найденная математикой прежде, чем её увидели. Нептун — тёмно-синий ледяной гигант с самыми быстрыми ветрами Солнечной системы, разгоняющимися до сверхзвуковых скоростей.",
      facts: [
        "Ветер достигает 2 100 км/ч — быстрее скорости звука.",
        "Год на Нептуне длится почти 165 земных лет.",
        "Крупный спутник Тритон движется в обратную сторону и, возможно, захвачен извне.",
      ],
      distanceKm: "4,5 млрд км",
      orbitalPeriod: "164,8 года",
      dayLength: "16 ч 6 мин",
      temp: "−201 °C",
    },
  },
];

export const PLANET_MAP: Record<PlanetId, PlanetData> = PLANETS.reduce(
  (acc, planet) => {
    acc[planet.id] = planet;
    return acc;
  },
  {} as Record<PlanetId, PlanetData>,
);

export const SUN = {
  name: "Sun",
  sceneRadius: 3.7,
  summary:
    "A G-type main-sequence star holding 99.86% of the Solar System's mass. Its core fuses 600 million tonnes of hydrogen every second.",
  facts: [
    "The Sun's surface is about 5,500 °C; its corona exceeds 1,000,000 °C.",
    "Light from the Sun takes 8 minutes 20 seconds to reach Earth.",
    "It is roughly 4.6 billion years old — about halfway through its life.",
  ],
  ru: {
    name: "Солнце",
    summary:
      "Звезда главной последовательности класса G, в которой сосредоточено 99,86% массы Солнечной системы. Её ядро каждую секунду синтезирует 600 млн тонн водорода.",
    facts: [
      "Поверхность Солнца нагрета примерно до 5 500 °C, а корона — свыше 1 000 000 °C.",
      "Свет идёт от Солнца до Земли 8 минут 20 секунд.",
      "Солнцу около 4,6 млрд лет — примерно половина его жизни.",
    ],
  },
};

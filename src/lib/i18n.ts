"use client";

import { PLANET_MAP, SUN, type PlanetData, type PlanetId } from "./planets";
import { useNebula, type Lang, type Quality } from "./store";

export type { Lang };

export interface Dictionary {
  brandSub: string;
  sceneView: string;
  system: string;
  galaxy: string;
  audioOn: string;
  audioOff: string;
  fullscreenEnter: string;
  fullscreenExit: string;
  settingsOpen: string;
  settingsTitle: string;
  settingsClose: string;
  language: string;
  switcher: string;
  graphics: string;
  quality: Record<Quality, { name: string; copy: string }>;
  qualityLocked: string;
  qualityAuto: string;
  sound: string;
  soundSwitch: string;
  volume: string;
  soundNote: string;
  dock: string;
  overview: string;
  stats: {
    radius: string;
    fromSun: string;
    orbital: string;
    day: string;
    moons: string;
    temperature: string;
  };
  fieldNotes: string;
  back: string;
  closeDetails: string;
  hints: {
    drag: string;
    scroll: string;
    click: string;
    esc: string;
    rotate: string;
    zoom: string;
    orbitPlanet: string;
    release: string;
    backToSystem: string;
    aPlanet: string;
  };
  loader: {
    eyebrow: string;
    tagline: string;
    loading: string;
    status: [string, string, string, string, string];
  };
  fallback: {
    eyebrow: string;
    reason: string;
    body: string;
    tips: [string, string, string];
    retry: string;
  };
  toast: {
    audio: string;
    fullscreenUnsupported: string;
    fullscreenBlocked: string;
    textures: string;
    performance: (quality: string) => string;
    sun: (name: string, fact: string) => string;
  };
}

export const UI: Record<Lang, Dictionary> = {
  en: {
    brandSub: "Interactive galaxy",
    sceneView: "Scene view",
    system: "Solar System",
    galaxy: "Galaxy",
    audioOn: "Mute ambient sound",
    audioOff: "Enable ambient sound",
    fullscreenEnter: "Enter fullscreen",
    fullscreenExit: "Exit fullscreen",
    settingsOpen: "Graphics and sound settings",
    settingsTitle: "Settings",
    settingsClose: "Close settings",
    language: "Language",
    switcher: "Choose language",
    graphics: "Graphics quality",
    quality: {
      low: { name: "Low", copy: "Lightest — fewer stars, simpler geometry." },
      medium: { name: "Medium", copy: "Balanced — ideal for laptops and tablets." },
      high: { name: "High", copy: "Full detail — 88k galaxy stars at 2× pixel ratio." },
    },
    qualityLocked: "Manual override active. Quality auto-tuning is paused.",
    qualityAuto: "Quality is tuned automatically if the frame rate drops.",
    sound: "Ambient sound",
    soundSwitch: "Ambient sound",
    volume: "Ambient sound volume",
    soundNote: "Synthesised live — no audio files are downloaded.",
    dock: "Solar system planets",
    overview: "Overview",
    stats: {
      radius: "Radius",
      fromSun: "From the Sun",
      orbital: "Orbital period",
      day: "Day length",
      moons: "Moons",
      temperature: "Temperature",
    },
    fieldNotes: "Field notes",
    back: "Back to the system",
    closeDetails: "Close planet details",
    hints: {
      drag: "Drag",
      scroll: "Scroll",
      click: "Click",
      esc: "Esc",
      rotate: "rotate",
      zoom: "zoom",
      orbitPlanet: "orbit planet",
      release: "release",
      backToSystem: "back to system",
      aPlanet: "a planet",
    },
    loader: {
      eyebrow: "Deep field transmission",
      tagline: "An interactive galaxy, drawn in real time from procedural noise.",
      loading: "Loading experience",
      status: [
        "Igniting core",
        "Painting planetary surfaces",
        "Seeding nebulae",
        "Establishing orbit",
        "Entering the void",
      ],
    },
    fallback: {
      eyebrow: "Signal lost",
      reason: "WebGL could not be initialised on this device.",
      body: "The 3D galaxy needs WebGL 2. Try a recent version of Chrome, Edge, Firefox or Safari, and make sure hardware acceleration is enabled in your browser settings.",
      tips: [
        "Enable “Use hardware acceleration when available”",
        "Update your graphics drivers",
        "Disable battery-saver GPU throttling",
      ],
      retry: "Retry",
    },
    toast: {
      audio: "Audio could not start in this browser",
      fullscreenUnsupported: "Fullscreen is not supported on this device",
      fullscreenBlocked: "Fullscreen was blocked by the browser",
      textures: "Surface maps failed to generate — using fallback colours",
      performance: (quality) => `Performance mode engaged · ${quality} quality`,
      sun: (name, fact) => `${name} · ${fact}`,
    },
  },

  ru: {
    brandSub: "Интерактивная галактика",
    sceneView: "Вид сцены",
    system: "Солнечная система",
    galaxy: "Галактика",
    audioOn: "Выключить фоновый звук",
    audioOff: "Включить фоновый звук",
    fullscreenEnter: "На весь экран",
    fullscreenExit: "Выйти из полноэкранного режима",
    settingsOpen: "Настройки графики и звука",
    settingsTitle: "Настройки",
    settingsClose: "Закрыть настройки",
    language: "Язык",
    switcher: "Выбор языка",
    graphics: "Качество графики",
    quality: {
      low: { name: "Низкое", copy: "Самое лёгкое — меньше звёзд, проще геометрия." },
      medium: { name: "Среднее", copy: "Баланс — подходит ноутбукам и планшетам." },
      high: { name: "Высокое", copy: "Полная детализация — 88 тыс. звёзд при 2× плотности пикселей." },
    },
    qualityLocked: "Ручной режим. Автоподстройка качества приостановлена.",
    qualityAuto: "Качество подстраивается автоматически при падении частоты кадров.",
    sound: "Фоновый звук",
    soundSwitch: "Фоновый звук",
    volume: "Громкость фонового звука",
    soundNote: "Синтезируется на лету — аудиофайлы не скачиваются.",
    dock: "Планеты Солнечной системы",
    overview: "Обзор",
    stats: {
      radius: "Радиус",
      fromSun: "От Солнца",
      orbital: "Период обращения",
      day: "Длина суток",
      moons: "Спутники",
      temperature: "Температура",
    },
    fieldNotes: "Заметки",
    back: "Назад к системе",
    closeDetails: "Закрыть описание планеты",
    hints: {
      drag: "Мышь",
      scroll: "Колесо",
      click: "Клик",
      esc: "Esc",
      rotate: "вращать",
      zoom: "масштаб",
      orbitPlanet: "облёт планеты",
      release: "отпустить",
      backToSystem: "к системе",
      aPlanet: "по планете",
    },
    loader: {
      eyebrow: "Передача из глубокого космоса",
      tagline: "Интерактивная галактика, нарисованная процедурным шумом в реальном времени.",
      loading: "Загрузка",
      status: [
        "Зажигаем ядро",
        "Раскрашиваем планеты",
        "Высеваем туманности",
        "Выводим на орбиту",
        "Входим в пустоту",
      ],
    },
    fallback: {
      eyebrow: "Сигнал потерян",
      reason: "Не удалось запустить WebGL на этом устройстве.",
      body: "Для трёхмерной галактики нужен WebGL 2. Попробуйте свежие версии Chrome, Edge, Firefox или Safari и включите аппаратное ускорение в настройках браузера.",
      tips: [
        "Включите «Использовать аппаратное ускорение»",
        "Обновите драйверы видеокарты",
        "Отключите энергосбережение для GPU",
      ],
      retry: "Повторить",
    },
    toast: {
      audio: "Браузер не смог запустить звук",
      fullscreenUnsupported: "Полноэкранный режим не поддерживается",
      fullscreenBlocked: "Браузер заблокировал полноэкранный режим",
      textures: "Не удалось построить карты поверхности — используем резервные цвета",
      performance: (quality) => `Режим производительности · качество «${quality}»`,
      sun: (name, fact) => `${name} · ${fact}`,
    },
  },
};

/** Dictionary for the active language, reactive to the store. */
export function useT(): Dictionary {
  const lang = useNebula((state) => state.lang);
  return UI[lang];
}

export function useLang(): Lang {
  return useNebula((state) => state.lang);
}

const planetCache = new Map<string, PlanetData>();

/** Planet copy for the active language; material data stays untouched. */
export function localizedPlanet(id: PlanetId, lang: Lang): PlanetData {
  const base = PLANET_MAP[id];
  if (lang === "en" || !base.ru) return base;

  const key = `${id}:${lang}`;
  const cached = planetCache.get(key);
  if (cached) return cached;

  const localized: PlanetData = { ...base, ...base.ru };
  planetCache.set(key, localized);
  return localized;
}

export function localizedSun(lang: Lang) {
  return lang === "ru" ? { ...SUN, ...SUN.ru } : SUN;
}

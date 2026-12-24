// Real recordings of real cars, by engine. Times are in seconds within each file: the cold start, a seamless
// idle, the climb to full revs with its seamless loop at the top ("hold"), and the revs dropping again.
//   climb: how much further the pitch rises while the throttle stays open (quiet recordings only rev gently)
//   No "start": the shared starter motor is used. No "rev": the computed engine takes over when revving.
// Sources are CC BY 3.0, so the credits must stay on the site (see SoundCredits.jsx).
export const RECORDINGS = {
  flat6: {
    file: '/sound/cars/porsche.mp3',
    car: 'Porsche 911 (991) Carrera S',
    author: 'ThePetrolHeart',
    source: 'https://commons.wikimedia.org/wiki/File:Porsche_991_-_engine_and_exhaust_sound_(YouTube_dIqHpt2gySA).opus',
    start: [0.25, 3.15],
    idle: [3.4, 6.24],
    rev: [6.64, 7.7641],
    hold: [7.14, 7.7641],
    fall: [8.1641, 10.9641],
    rpm: [900, 7600],
    climb: 1.12,
    fallRate: 1
  },
  v8tt: {
    file: '/sound/cars/bmw.mp3',
    car: 'BMW M5 (F90)',
    author: 'mjrk.39 - oniks_design',
    source: 'https://commons.wikimedia.org/wiki/File:BMW_M5_F90_-_engine_and_exhaust_sound_(YouTube_GMtRzIc0tP4).opus',
    // The M5 recording has no revs, so those come from an M6 with the same V8 family.
    revs: {
      car: 'BMW M6 Gran Coupé',
      author: 'Alfisti J',
      source: 'https://commons.wikimedia.org/wiki/File:BMW_M6_-_engine_and_exhaust_sound_(YouTube_hjcMJ_qDYUA).opus'
    },
    start: [0.25, 5.2],
    idle: [5.45, 10.8883],
    rev: [11.2883, 13.4016],
    hold: [12.6787, 13.4016],
    fall: [13.8016, 15.1916],
    rpm: [800, 7000],
    climb: 1.5,
    fallRate: 1.95
  },
  v8sc: {
    file: '/sound/cars/cadillac.mp3',
    car: 'Cadillac CTS-V (2005)',
    author: 'Whiep',
    source: 'https://commons.wikimedia.org/wiki/File:Cadillac_CTS-V_-_engine_and_exhaust_sound_(YouTube_Hy_3QD_QdCg).opus',
    start: [0.25, 4.9],
    idle: [5.15, 9.7918],
    rev: [10.1918, 13.0808],
    hold: [11.9418, 13.0808],
    fall: [13.4808, 16.0808],
    rpm: [700, 5600],
    climb: 1.18,
    fallRate: 1
  },
  i6: {
    file: '/sound/cars/mercedes.mp3',
    car: 'Mercedes-AMG E 53 (W213)',
    author: 'FiExhaust',
    source: 'https://commons.wikimedia.org/wiki/File:Mercedes-Benz_E_53_AMG_(W213)_with_Fi_Exhaust_-_engine_and_exhaust_sound_(YouTube-_dB4XDRMv0A).opus',
    idle: [0.25, 3.1896],
    rev: [3.5896, 5.8617],
    hold: [5.3396, 5.8617],
    fall: [6.2617, 7.6617],
    rpm: [950, 6500],
    climb: 1.0,
    fallRate: 1.6
  },
  v8am: {
    file: '/sound/cars/aston.mp3',
    car: 'Aston Martin Vantage (2018)',
    author: 'Calvin MotorSport',
    source: 'https://commons.wikimedia.org/wiki/File:Aston_Martin_Vantage_(2018)_-_engine_and_exhaust_sound_(YouTube_NOHsXHrkzYI).opus',
    start: [0.25, 4.87],
    idle: [5.12, 7.2539],
    rev: [7.6539, 8.2565],
    hold: [7.8539, 8.2565],
    fall: [8.6565, 10.2365],
    rpm: [850, 6200],
    climb: 1.75,
    fallRate: 1.75
  },
  v10: {
    file: '/sound/cars/huracan.mp3',
    car: 'Lamborghini Huracán Performante',
    author: 'Auto-chippen.nl (chiptuning)',
    source: 'https://commons.wikimedia.org/wiki/File:Lamborghini_Huracan_Performante_with_modified_exhaust_-_engine_and_exhaust_sound_(YouTube_2kZ3XTsrgbA).opus',
    idle: [0.25, 1.8859],
    rev: [2.2859, 4.3059],
    hold: [3.9459, 4.3059],
    rpm: [1150, 8300],
    climb: 1.3,
    fallRate: 1.3
  },
  v12: {
    file: '/sound/cars/aventador.mp3',
    car: 'Lamborghini Aventador SV',
    author: 'Chester Ng',
    source: 'https://commons.wikimedia.org/wiki/File:Lamborghini_Aventador_SV_-_engine_and_exhaust_sound_(YouTube_rhVwG9PpGgQ).opus',
    start: [0.25, 3.97],
    idle: [4.22, 9.6225],
    rev: [10.0225, 11.0885],
    hold: [10.3325, 11.0885],
    fall: [11.4885, 12.4885],
    rpm: [1100, 8500],
    climb: 1.7,
    fallRate: 1.7
  }
};

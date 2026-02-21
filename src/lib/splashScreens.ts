interface SplashDevice {
  name: string;
  w: number;
  h: number;
  dpr: number;
  cssW: number;
  cssH: number;
}

const DEVICES: SplashDevice[] = [
  { name: 'iPhone_16_Pro_Max', w: 1320, h: 2868, dpr: 3, cssW: 440, cssH: 956 },
  { name: 'iPhone_16_Pro',     w: 1206, h: 2622, dpr: 3, cssW: 402, cssH: 874 },
  { name: 'iPhone_16_Plus',    w: 1290, h: 2796, dpr: 3, cssW: 430, cssH: 932 },
  { name: 'iPhone_16',         w: 1179, h: 2556, dpr: 3, cssW: 393, cssH: 852 },
  { name: 'iPhone_14_Plus',    w: 1284, h: 2778, dpr: 3, cssW: 428, cssH: 926 },
  { name: 'iPhone_14',         w: 1170, h: 2532, dpr: 3, cssW: 390, cssH: 844 },
  { name: 'iPhone_13_mini',    w: 1080, h: 2340, dpr: 3, cssW: 360, cssH: 780 },
  { name: 'iPhone_11_Pro_Max', w: 1242, h: 2688, dpr: 3, cssW: 414, cssH: 896 },
  { name: 'iPhone_XR',         w: 828,  h: 1792, dpr: 2, cssW: 414, cssH: 896 },
  { name: 'iPhone_X',          w: 1125, h: 2436, dpr: 3, cssW: 375, cssH: 812 },
  { name: 'iPhone_8_Plus',     w: 1242, h: 2208, dpr: 3, cssW: 414, cssH: 736 },
  { name: 'iPhone_SE',         w: 750,  h: 1334, dpr: 2, cssW: 375, cssH: 667 },
  { name: 'iPad_Pro_12_9',     w: 2048, h: 2732, dpr: 2, cssW: 1024, cssH: 1366 },
  { name: 'iPad_Pro_11',       w: 1668, h: 2388, dpr: 2, cssW: 834, cssH: 1194 },
  { name: 'iPad_Air_10_9',     w: 1640, h: 2360, dpr: 2, cssW: 820, cssH: 1180 },
  { name: 'iPad_mini_8_3',     w: 1488, h: 2266, dpr: 2, cssW: 744, cssH: 1133 },
  { name: 'iPad_10_5',         w: 1668, h: 2224, dpr: 2, cssW: 834, cssH: 1112 },
  { name: 'iPad_9_7',          w: 1536, h: 2048, dpr: 2, cssW: 768, cssH: 1024 },
];

export const SPLASH_STARTUP_IMAGES = DEVICES.flatMap(d => [
  {
    url: `/splash/splash-${d.name}-light.jpg`,
    media: `(device-width: ${d.cssW}px) and (device-height: ${d.cssH}px) and (-webkit-device-pixel-ratio: ${d.dpr}) and (prefers-color-scheme: light)`,
  },
  {
    url: `/splash/splash-${d.name}-dark.jpg`,
    media: `(device-width: ${d.cssW}px) and (device-height: ${d.cssH}px) and (-webkit-device-pixel-ratio: ${d.dpr}) and (prefers-color-scheme: dark)`,
  },
]);

/**
 * Reads runtime CSS custom properties from :root so canvas and procedural SVG
 * visualizations follow the central semantic color palette.
 */
export function getThemePalette() {
  if (typeof window === 'undefined') {
    return {
      background: '#090c10',
      surface: '#0e1318',
      surfaceDeep: '#050709',
      text: '#f1e6d2',
      accent: '#f0a43a',
      highlightWarm: '#f6c77a',
      highlightCoral: '#e3725a',
      secondary: '#7fa3ae',
      skylineStroke: '#e8d6b6',
      skyTop: '#040608',
      skyBottom: '#0d151e',
      waterTop: '#0b1219',
      waterBottom: '#05080b',
      sceneHill: '#070b10',
      sceneBuilding: '#0e1319',
      sceneBuildingEdge: '#1e2730',
      sceneWindowOff: '#151d26',
      sceneBranch: '#10161d',
      sceneViaduct: '#0d1218',
      sceneArchDark: '#070a0e',
      sceneHall: '#111820',
      sceneHallWindowOff: '#16202a',
      sceneHallDoorOff: '#0b0f14',
      sceneQuay: '#0a0e14',
      sceneQuayLine: '#2a343f',
      sceneLampPost: '#3b4652',
      sceneLampOff: '#2b343e',
      sceneBoat: '#0c1117',
    }
  }

  const styles = getComputedStyle(document.documentElement)
  const readVar = (name, fallback) => styles.getPropertyValue(name).trim() || fallback

  return {
    background: readVar('--color-background', '#090c10'),
    surface: readVar('--color-surface', '#0e1318'),
    surfaceDeep: readVar('--color-surface-deep', '#050709'),
    text: readVar('--color-text', '#f1e6d2'),
    accent: readVar('--color-accent', '#f0a43a'),
    highlightWarm: readVar('--color-highlight-warm', '#f6c77a'),
    highlightCoral: readVar('--color-highlight-coral', '#e3725a'),
    secondary: readVar('--color-secondary', '#7fa3ae'),
    skylineStroke: readVar('--color-skyline-stroke', '#e8d6b6'),
    skyTop: readVar('--color-sky-top', '#040608'),
    skyBottom: readVar('--color-sky-bottom', '#0d151e'),
    waterTop: readVar('--color-water-top', '#0b1219'),
    waterBottom: readVar('--color-water-bottom', '#05080b'),
    sceneHill: readVar('--color-scene-hill', '#070b10'),
    sceneBuilding: readVar('--color-scene-building', '#0e1319'),
    sceneBuildingEdge: readVar('--color-scene-building-edge', '#1e2730'),
    sceneWindowOff: readVar('--color-scene-window-off', '#151d26'),
    sceneBranch: readVar('--color-scene-branch', '#10161d'),
    sceneViaduct: readVar('--color-scene-viaduct', '#0d1218'),
    sceneArchDark: readVar('--color-scene-arch-dark', '#070a0e'),
    sceneHall: readVar('--color-scene-hall', '#111820'),
    sceneHallWindowOff: readVar('--color-scene-hall-window-off', '#16202a'),
    sceneHallDoorOff: readVar('--color-scene-hall-door-off', '#0b0f14'),
    sceneQuay: readVar('--color-scene-quay', '#0a0e14'),
    sceneQuayLine: readVar('--color-scene-quay-line', '#2a343f'),
    sceneLampPost: readVar('--color-scene-lamp-post', '#3b4652'),
    sceneLampOff: readVar('--color-scene-lamp-off', '#2b343e'),
    sceneBoat: readVar('--color-scene-boat', '#0c1117'),
    sceneSignBg: readVar('--color-scene-sign-bg', '#24180a'),
    sceneDoorWarm: readVar('--color-scene-door-warm', '#ffd9a0'),
    sceneViaductBody: readVar('--color-scene-viaduct-body', '#1b1716'),
    sceneViaductCap: readVar('--color-scene-viaduct-cap', '#231d1b'),
    sceneMoon: readVar('--color-scene-moon', '#e9dfcb'),
  }
}

export function hexToRgbTuple(color) {
  const clean = color.replace('#', '').trim()
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ]
  }
  if (clean.length === 6) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ]
  }
  return [240, 164, 58]
}

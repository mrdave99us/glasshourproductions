// How a bulb comes on. Shared by the headline and the Showpieces box; it must stay free of anything that touches the page.
export const FLICK = .62
// how bright the bulb is, t seconds after the switch: a spark, a stumble, then on (two flashes, never a strobe)
export const strike = t => t <= 0 ? 0 : t < .07 ? t / .07 * .75 : t < .2 ? .75 - (t - .07) / .13 * .68 : t < .34 ? .07 : t < .42 ? .07 + (t - .34) / .08 * 1.13 : t < FLICK ? 1.2 - (t - .42) / (FLICK - .42) * .2 : 1

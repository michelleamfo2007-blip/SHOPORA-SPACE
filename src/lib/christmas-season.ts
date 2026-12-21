/** Shop-wide festive storefront styling (Dec 1 – Jan 6). */
export function christmasSeasonIsLive(now = new Date()) {
  const month = now.getMonth()
  const day = now.getDate()
  if (month === 11) return true
  if (month === 0 && day <= 6) return true
  return false
}

export const CHRISTMAS_ANNOUNCEMENT = "Christmas collection — festive picks & gifts for the season"

export const SHOPORA_FESTIVE_ANNOUNCEMENT =
  "Festive season on Shopora — Christmas-ready storefronts for every seller"
// SPDX-License-Identifier: AGPL-3.0-only
//
// The ways to give in the Support Author sheet (HN-SUP-2, -4; D-3, D-22, D-23), in the site's
// order, then PayPal as in the owner's other games. The site's four also live in the site repo
// (`oursharedcode.github.io/content.mjs` and its home page): change them there first, then here. The scheme and brand names stay in Latin script in
// every language, as on the site.

export const SUPPORT = {
  /** Where a browser without popovers goes instead: the site's own sheet. */
  siteSheet: 'https://www.oursharedcode.com/#support',
  payId: 'markwebtools@oursharedcode.com',
  sponsorsUrl: 'https://github.com/sponsors/oursharedcode',
  lightningAddress: 'curvyhockey439@walletofsatoshi.com',
  /** The wallet link, as the site's lightning.mjs makes it from the address. */
  lightningUrl:
    'lightning:LNURL1DP68GURN8GHJ7AMPD3KX2AR0VEEKZAR0WD5XJTNRDAKJ7TNHV4KXCTTTDEHHWM30D3H82UNVWQHKXATJWEUKSMMRDDJHJDPN8YWCRK6L',
  kofiUrl: 'https://ko-fi.com/markwebtools',
  /** A PayPal payment link at one set price, US$20; it takes cards too (D-23). Not on the site. */
  paypalUrl: 'https://www.paypal.com/ncp/payment/WCUKDPNUHUBE8',
} as const;

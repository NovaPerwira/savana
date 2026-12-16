import { Matches } from 'class-validator';

/**
 * A link an admin can type that ends up in an `href` on the website: a web address, mailto:, tel:, a path on the
 * site (`/about`) or an anchor (`#treatments`). Anything else, such as `javascript:` or `//other.site`, is rejected.
 * Same rule as the link fields of the Bakul CMS.
 */
export const SAFE_LINK = /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i;

export const SafeLink = () =>
  Matches(SAFE_LINK, { message: '$property must be a web address (https://…), mailto:, tel:, a /path on the site or an #anchor' });

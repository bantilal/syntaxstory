/*
  ADS CONFIGURATION
  To change the ad account, replace the snippet between the backticks with the new one
  from AdSense (Ads > Get code), save, commit and push. Nothing else needs editing:
  the head script, account meta tag, ad units and ads.txt are all built from it.

  Optional: the ADSENSE_CLIENT environment variable overrides this file
  (a ca-pub-... ID, or "off" to switch ads off). Leave it unset to use the snippet.
*/
export const ADSENSE_SNIPPET = `
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3066636654932578"
     crossorigin="anonymous"></script>
`;

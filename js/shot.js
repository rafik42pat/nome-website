/* NOMĒ photographic preview: prints any band onto the photographed gift box.
   Photo units 810 x 530. Used by the gift designer; the occasion pictures are rendered with the same code. */
(function () {
  const B = window.NOME_BANDS, V = '?v=1';
  const FOIL = { him: ['FOR HIM', '#D9DBE0', 'No.1 BLACK BIRCH · No.2 AMBER LEAF', 44], her: ['FOR HER', '#D9A79A', 'No.3 ROSE PETAL · No.4 SAFFRON AMBER', 44], both: ['FOR HIM &amp; HER', '#D9DBE0', 'No.2 AMBER LEAF · No.4 SAFFRON AMBER', 76] };
  let n = 0;
  window.NOME_SHOT = function (o) {      // {design, name, line, header, gift, view:'x y w h', base}
    const id = 'sh' + (++n), base = o.base || 'images/', bg = (B.BY_ID[o.design] || {}).bg || '#141417';
    const band = B.bandSVG(o.design, o.name || '', o.line || '', 'front', o.header).replace('<svg ', '<svg x="0" y="0" width="210" height="40" ');
    const f = FOIL[o.gift || 'him'];
    return `<svg class="shot-svg" xmlns="http://www.w3.org/2000/svg" viewBox="${o.view || '0 0 810 530'}" preserveAspectRatio="xMidYMid slice" direction="ltr" aria-hidden="true">
<defs><clipPath id="${id}"><path d="M78.6 330.8 738.9 322.1 746.6 453.7 81.8 461.6Z"/></clipPath></defs>
<image href="${base}preview-box.webp${V}" width="810" height="530" preserveAspectRatio="none"/>
<path d="M80.5 330.6 74.5 334.4 70 346 71.4 505.4 76.4 505.4 80 462 84 461Z" fill="${bg}"/>
<g clip-path="url(#${id})"><g transform="matrix(3.167 -.0395 .13 3.27 76.05 330.8)">${band}</g></g>
<image href="${base}preview-light.webp${V}" width="810" height="530" preserveAspectRatio="none"/>
<g transform="rotate(-.72 412 306)" fill="${f[1]}" text-anchor="middle"><text x="413" y="306" font-family="NSD,serif" font-weight="400" font-size="15.5" letter-spacing="2.4">${f[0]}</text><text x="412" y="317.4" font-family="'DM Sans',sans-serif" font-weight="500" font-size="5.4" letter-spacing=".7" opacity=".85">${f[2]}</text><path d="M${412 - f[3] - 34} 300.5h28v.8h-28zM${412 + f[3] + 6} 300.5h28v.8h-28z"/></g>
</svg>`;
  };
})();

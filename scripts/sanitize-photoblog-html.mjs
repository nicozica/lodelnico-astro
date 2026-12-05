import sanitizeHtml from 'sanitize-html';

const allowedTags = [
  'p', 'br', 'hr', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'strong', 'b', 'em', 'i', 'u', 's', 'del', 'mark',
  'a', 'img', 'figure', 'figcaption', 'div', 'span',
  'ul', 'ol', 'li', 'blockquote', 'pre', 'code', 'table',
  'thead', 'tbody', 'tr', 'th', 'td', 'iframe'
];

/**
 * Sanitise rendered WordPress post HTML before it becomes static site markup.
 * The policy keeps the editorial structures used by the photoblog while
 * rejecting executable markup and non-web URI schemes.
 */
export function sanitizePhotoblogHtml(html = '') {
  if (!html) return '';

  return sanitizeHtml(html, {
    allowedTags,
    allowedAttributes: {
      '*': ['class', 'id'],
      a: ['href', 'title', 'target', 'rel', 'class', 'id'],
      img: ['src', 'srcset', 'sizes', 'alt', 'title', 'width', 'height', 'loading', 'decoding', 'class', 'id', 'data-recalc-dims', 'data-caption', 'style'],
      iframe: ['src', 'width', 'height', 'title', 'loading', 'allow', 'allowfullscreen', 'frameborder', 'referrerpolicy'],
      figure: ['class', 'id', 'aria-describedby'],
      figcaption: ['class', 'id'],
      div: ['class', 'id'],
      span: ['class', 'id'],
      table: ['class'],
      th: ['colspan', 'rowspan', 'scope'],
      td: ['colspan', 'rowspan']
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    allowedSchemesByTag: {
      img: ['http', 'https'],
      iframe: ['http', 'https']
    },
    allowProtocolRelative: false,
    allowedStyles: {
      img: {
        'max-width': [/^\d+(?:\.\d+)?(?:px|%|em|rem|vw)$/],
        height: [/^(?:auto|\d+(?:\.\d+)?(?:px|%|em|rem|vh))$/]
      }
    },
    allowedIframeHostnames: ['www.youtube.com', 'www.youtube-nocookie.com', 'player.vimeo.com'],
    transformTags: {
      img: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          loading: 'lazy',
          decoding: 'async',
          class: [attribs.class, 'responsive-image'].filter(Boolean).join(' ')
        }
      })
    }
  }).trim();
}

export function removeFirstImageTag(html = '') {
  return html.replace(/<img\b[^>]*>/i, '');
}

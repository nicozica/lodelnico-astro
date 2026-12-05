import assert from 'node:assert/strict';
import { removeFirstImageTag, sanitizePhotoblogHtml } from './sanitize-photoblog-html.mjs';

const editorial = sanitizePhotoblogHtml(`
  <figure class="wp-block-image"><a href="https://example.com/photo">
  <img src="https://images.example/photo.jpg" srcset="https://images.example/photo-640.jpg 640w" sizes="(max-width: 640px) 100vw, 640px" alt="A photograph" width="640" height="480" data-recalc-dims="1"></a>
  <figcaption class="wp-element-caption">A caption</figcaption></figure><p class="wp-block-paragraph">Text</p>
  <p><strong>Editorial</strong> <a href="https://example.com" target="_blank">link</a></p>
  <iframe src="https://www.youtube.com/embed/example" title="Video" loading="lazy"></iframe>
`);

assert.match(editorial, /<figure class="wp-block-image">/);
assert.match(editorial, /<p class="wp-block-paragraph">Text<\/p>/);
assert.match(editorial, /srcset="https:\/\/images\.example\/photo-640\.jpg 640w"/);
assert.match(editorial, /sizes="\(max-width: 640px\) 100vw, 640px"/);
assert.match(editorial, /width="640" height="480"/);
assert.match(editorial, /loading="lazy"/);
assert.match(editorial, /decoding="async"/);
assert.match(editorial, /www\.youtube\.com\/embed\/example/);
assert.doesNotMatch(removeFirstImageTag(editorial), /<img\b/i);

const hostile = sanitizePhotoblogHtml(`
  <p onclick=alert(1)>safe text</p><script>alert(1)</script>
  <img src="javascript:alert(1)" onerror="alert(1)">
  <a href="javascript:alert(1)">bad link</a>
  <iframe src="https://evil.example/embed"></iframe><object data="https://evil.example"></object>
  <svg onload="alert(1)"><script>alert(1)</script></svg>
`);

assert.doesNotMatch(hostile, /<script|onclick|onerror|javascript:|<object|<svg/i);
assert.doesNotMatch(hostile, /evil\.example/);
assert.match(hostile, /safe text/);

console.log('sanitize-photoblog-html: all regression fixtures passed');

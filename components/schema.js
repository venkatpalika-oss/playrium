/**
 * Playrium — JSON-LD Structured Data Component
 * Requires: components/experiences-data.js loaded first.
 * Reads: window.PAGE_META = { slug: '...' }
 * Injects a <script type="application/ld+json"> into <head>. Produces no visible output.
 */
(function () {
  function getMetaTag(name, isProperty) {
    var sel = isProperty ? 'meta[property="' + name + '"]' : 'meta[name="' + name + '"]';
    var el = document.querySelector(sel);
    return el ? el.getAttribute('content') : null;
  }

  function canonicalURL(href) {
    return 'https://www.playrium.fun/' + href.replace(/^index\.html/, '').replace(/\.html(?=#|$)/, '');
  }

  function render() {
    var meta = window.PAGE_META || {};
    var exp = meta.slug ? window.PLAYRIUM_getExperience(meta.slug) : null;
    if (!exp) return;

    var url = canonicalURL(exp.href);
    var image = getMetaTag('og:image', true) || 'https://www.playrium.fun/og-image.png';
    var description = getMetaTag('description', false) || exp.tagline;

    var breadcrumbItems = [
      { name: window.PLAYRIUM_HOME.title, item: canonicalURL(window.PLAYRIUM_HOME.href) }
    ];
    var hub = window.PLAYRIUM_getHub(exp.country);
    if (hub) breadcrumbItems.push({ name: hub.title, item: canonicalURL(hub.href) });
    breadcrumbItems.push({ name: exp.title, item: url });

    var breadcrumbList = {
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbItems.map(function (b, i) {
        return { '@type': 'ListItem', position: i + 1, name: b.name, item: b.item };
      })
    };

    var gameEntity = {
      '@type': 'Game',
      name: exp.title,
      description: description,
      url: url,
      image: image,
      genre: exp.tags,
      isFamilyFriendly: true,
      inLanguage: 'en',
      isPartOf: { '@type': 'WebSite', name: 'Playrium', url: 'https://www.playrium.fun/' }
    };

    var graph = { '@context': 'https://schema.org', '@graph': [gameEntity, breadcrumbList] };

    var script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(graph);
    document.head.appendChild(script);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }
})();

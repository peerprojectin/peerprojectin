import { placeFloatingLink } from '../floating-link.js';

const updates = document.querySelector('#updates');
const status = document.querySelector('#updates-status');
const subscribe = document.querySelector('#rss-subscribe');
const dateFormat = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' });

const main = document.querySelector('main');
const placeSubscribe = () => placeFloatingLink(subscribe, '.guide-header a, .guide-logo', { above: main });

function updateLinks(item, url) {
    const commits = new Map();
    const pages = new Map([[url.href, url.pathname]]);
    for (const related of item.getElementsByTagNameNS('http://www.w3.org/2005/Atom', 'link')) {
        if (related.getAttribute('rel') !== 'related') continue;
        const href = related.getAttribute('href') ?? '';
        const sha = href.match(/^https:\/\/github\.com\/peerprojectin\/peerprojectin\/commit\/([a-f0-9]{40})$/)?.[1];
        if (sha) {
            commits.set(href, sha.slice(0, 7));
        } else {
            const page = URL.parse(href);
            if (page?.origin === 'https://peerproject.in') pages.set(page.href, page.pathname);
        }
    }

    const details = document.createElement('p');
    const appendLinks = (label, links) => {
        details.append(label);
        let separator = '';
        for (const [href, text] of links) {
            const link = document.createElement('a');
            link.href = href;
            link.textContent = text;
            details.append(separator, link);
            separator = ' / ';
        }
    };
    if (commits.size) {
        appendLinks('commit: ', commits);
        details.append(' | ');
    }
    appendLinks('relevant-links: ', pages);
    return details;
}

async function loadUpdates() {
    status.textContent = 'loading updates…';
    const response = await fetch(subscribe.href);
    if (!response.ok) throw new Error(`RSS returned ${response.status}`);

    const feed = new DOMParser().parseFromString(await response.text(), 'application/xml');
    const channel = feed.querySelector('rss > channel');
    if (!channel || feed.querySelector('parsererror')) throw new Error('invalid RSS feed');

    const entries = document.createDocumentFragment();
    for (const item of channel.querySelectorAll('item')) {
        const title = item.querySelector('title')?.textContent.trim();
        const url = URL.parse(item.querySelector('link')?.textContent.trim() ?? '');
        if (!title || url?.protocol !== 'https:') continue;

        const article = document.createElement('article');
        const heading = document.createElement('h2');
        heading.className = 'guide-heads';
        const link = document.createElement('a');
        link.href = url.href;
        link.textContent = title;
        heading.append(link);
        article.append(heading);

        const published = new Date(item.querySelector('pubDate')?.textContent);
        if (Number.isFinite(published.getTime())) {
            const time = document.createElement('time');
            time.dateTime = published.toISOString();
            time.textContent = dateFormat.format(published);
            article.append(time);
        }

        const summary = document.createElement('p');
        summary.textContent = item.querySelector('description')?.textContent.trim() ?? '';
        if (summary.textContent) article.append(summary);

        article.append(updateLinks(item, url));
        entries.append(article);
    }

    status.textContent = entries.childElementCount ? '' : 'no updates yet.';
    updates.replaceChildren(entries);
}

placeSubscribe();
window.addEventListener('resize', placeSubscribe);
loadUpdates().catch(() => {
    status.textContent = 'could not load updates. try the RSS link above.';
});

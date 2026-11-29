function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function initial(name) {
  const ch = [...name.trim()].find((c) => /[\p{L}\p{N}]/u.test(c));
  return (ch || "?").toUpperCase();
}

function shuffle(list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function detailFor(person) {
  return person.mentored ? el("p", "contributor-detail", person.mentored) : null;
}

function contributionsFor(person, cardId) {
  if (!person.work || !person.work.length) return null;
  const wrap = el("div", "contributor-more");

  const button = el("button", "contributor-toggle", "contributions");
  button.type = "button";
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-controls", cardId + "-contributions");

  const panel = el("div", "contributor-panel");
  panel.id = cardId + "-contributions";
  const inner = el("div", "contributor-panel-inner");
  const list = el("ol", "contributor-contributions");
  person.work.forEach((w) => {
    const li = el("li");
    if (w.url) {
      const a = el("a", null, w.label);
      a.href = w.url;
      li.appendChild(a);
    } else {
      li.textContent = w.label;
    }
    list.appendChild(li);
  });
  inner.appendChild(list);
  panel.appendChild(inner);

  button.addEventListener("click", () => {
    const open = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!open));
    wrap.classList.toggle("is-open", !open);
  });

  wrap.appendChild(button);
  wrap.appendChild(panel);
  return wrap;
}

function renderCard(person, idPrefix) {
  const card = el("li", "contributor");
  card.id = idPrefix + person.id;

  const photo = el("span", "contributor-photo");
  if (person.photo) {
    const img = el("img");
    img.src = person.photo;
    img.alt = "";
    img.loading = "lazy";
    img.onerror = () => img.remove();
    photo.appendChild(img);
  }
  photo.appendChild(el("span", "contributor-initial", initial(person.name)));
  card.appendChild(photo);

  card.appendChild(el("span", "contributor-name", person.name));
  const detail = detailFor(person);
  if (detail) card.appendChild(detail);

  if (person.link && person.link.url) {
    const a = el("a", "contributor-link", person.link.label);
    a.href = person.link.url;
    a.target = "_blank";
    a.rel = "noopener nofollow";
    card.appendChild(a);
  } else {
    const blank = el("span", "contributor-link is-empty", " ");
    blank.setAttribute("aria-hidden", "true");
    card.appendChild(blank);
  }


  const more = contributionsFor(person, card.id);
  if (more) card.appendChild(more);
  return card;
}

function renderGroup(parent, people, unlisted, idPrefix) {
  const list = el("ul", "contributor-list");
  shuffle(people || []).forEach((p) => list.appendChild(renderCard(p, idPrefix)));
  parent.appendChild(list);

  const rest = el("p", "contributor-unlisted");
  if (!list.children.length && !unlisted) {
    rest.textContent = "Nobody's up here yet. We're still asking everyone how they'd like to be listed.";
  } else if (unlisted) {
    rest.textContent = (list.children.length ? "and " : "") + unlisted + (unlisted === 1 ? " other who'd" : " others who'd") + " rather not be listed.";
  }
  parent.appendChild(rest);
}

function renderCohorts(root, data) {
  (data.cohorts || []).forEach((cohort) => {
    const h2 = el("h2", "guide-heads", cohort.title + " ");
    h2.id = cohort.id;
    h2.appendChild(el("span", "brand-color", "// " + cohort.tag));
    root.appendChild(h2);
    if (cohort.intro) root.appendChild(el("p", null, cohort.intro));
    renderGroup(root, cohort.people, cohort.unlisted || 0, "");
  });
}

function renderContributors(root, data) {
  renderGroup(root, data.people, data.unlisted || 0, "");
}

async function renderPeople() {
  const root = document.querySelector("[data-people]");
  if (!root) return;
  let data;
  try {
    const res = await fetch(root.dataset.people, { cache: "no-cache" });
    data = await res.json();
  } catch (e) {
    document.querySelector("[data-error]").hidden = false;
    return;
  }

  if (root.dataset.layout === "cohorts") renderCohorts(root, data);
  else renderContributors(root, data);

  if (location.hash) {
    const target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView({ block: "center" });
  }
}

document.addEventListener("DOMContentLoaded", renderPeople);

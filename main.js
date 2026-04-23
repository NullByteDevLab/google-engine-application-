let currentTab = "all";

window.onscroll = () => {
  const nav = document.getElementById('navbar');
  nav.classList.toggle('scrolled', window.scrollY > 20);
};

function toggleDark() {
  document.body.classList.toggle('dark');
}



const debouncedSuggest = debounce(() => {
  const q = document.getElementById('searchInput').value;
  if (q.length < 2) {
    document.getElementById('suggestions').style.display = 'none';
    return;
  }
  fetchSuggestions(q);
}, 200);

async function fetchSuggestions(q) {
  const res = await fetch(
    `https://en.wikipedia.org/w/api.php?action=opensearch&search=${q}&limit=5&format=json&origin=*`
  );
  const data = await res.json();

  const box = document.getElementById('suggestions');
  box.innerHTML = data[1].map(item =>
    `<div class="suggestion" onclick="selectItem('${item}')">🔍 ${item}</div>`
  ).join('');

  box.style.display = 'block';
}

function selectItem(val) {
  document.getElementById('searchInput').value = val;
  document.getElementById('suggestions').style.display = 'none';
  startSearch();
}

function startSearch() {
  const q = document.getElementById('searchInput').value;
  if (!q) return;

  document.getElementById('searchArea').style.display = 'none';
  document.getElementById('resultsSection').classList.remove('hidden');

  if (currentTab === 'all') fetchAll(q);
  else if (currentTab === 'images') fetchImages(q);
  else fetchAI(q);
}



async function fetchAll(q) {
  const res = await fetch(
    `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${q}&srlimit=10&format=json&origin=*`
  );

  const data = await res.json();
  const results = data.query.search;

  document.getElementById('content').innerHTML = results.map(r => `
    <div class="result">
      <a href="https://en.wikipedia.org/wiki/${encodeURIComponent(r.title)}" target="_blank">
        ${r.title}
      </a>
      <div class="snippet">${r.snippet}...</div>
    </div>
  `).join('');
}



function fetchImages(q) {
  document.getElementById('content').innerHTML = `
    <div class="image-grid">
      ${Array.from({length:12}).map((_,i)=>`
        <img src="https://picsum.photos/seed/${q+i}/400/300"/>
      `).join('')}
    </div>
  `;
}



async function fetchAI(q) {
  document.getElementById('content').innerHTML =
    `<div class="ai-card">Thinking...</div>`;

  try {
    const res = await fetch("https://api-inference.huggingface.co/models/google/flan-t5-base", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ inputs: q })
    });

    const data = await res.json();
    const answer = data[0]?.generated_text || "No AI response.";

    document.getElementById('content').innerHTML = `
      <div class="ai-card">${answer}</div>
    `;
  } catch {
    document.getElementById('content').innerHTML =
      `<div class="ai-card">AI error</div>`;
  }
}



function switchTab(tab, el) {
  currentTab = tab;
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  startSearch();
}



function debounce(fn, delay) {
  let t;
  return function (...args) {
    clearTimeout(t);
    t = setTimeout(() => fn.apply(this, args), delay);
  };
}

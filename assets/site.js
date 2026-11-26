// Fills the download button from the latest public GitHub release and sets the Discord links.
// Edit CONFIG only; the pages work without JS (links fall back to the releases page).
const CONFIG = {
  releasesRepo: 'DubskySteam/uberexile-releases',
  discordInvite: 'https://discord.gg/sPABykE3js',
};

const releasesPage = `https://github.com/${CONFIG.releasesRepo}/releases/latest`;

function setDiscordLinks() {
  for (const a of document.querySelectorAll('[data-discord]')) a.href = CONFIG.discordInvite;
}

function formatSize(bytes) {
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, { dateStyle: 'medium' });
}

async function fillDownload() {
  const buttons = document.querySelectorAll('[data-download]');
  const metas = document.querySelectorAll('[data-download-meta]');
  if (buttons.length === 0) return;
  const setMeta = (text) => {
    for (const m of metas) m.textContent = text;
  };
  try {
    const res = await fetch(`https://api.github.com/repos/${CONFIG.releasesRepo}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (res.status === 404) {
      setMeta('The first public release is on its way. Join the Discord to hear when it lands.');
      return;
    }
    if (!res.ok) return;
    const release = await res.json();
    const setup = release.assets.find((a) => /-setup\.exe$/i.test(a.name));
    if (!setup) return;
    for (const b of buttons) b.href = setup.browser_download_url;
    setMeta(
      `${release.tag_name}, ${formatSize(setup.size)}, released ${formatDate(release.published_at)}. Windows 10 and 11.`,
    );
  } catch {
    // Offline or rate limited: the button keeps pointing at the releases page.
  }
}

for (const b of document.querySelectorAll('[data-download]')) b.href = releasesPage;
setDiscordLinks();
fillDownload();

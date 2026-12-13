export function initializeMap() {
  const embed = document.querySelector('.map-embed');
  embed?.querySelector('button').addEventListener('click', () => {
    embed.replaceChildren(embed.querySelector('template').content);
    embed.querySelector('iframe').focus();
  });
}

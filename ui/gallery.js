for (const image of document.querySelectorAll('.portal-image img')) {
  const showUnavailable = () => {
    image.hidden = true;
    image.previousElementSibling.hidden = false;
  };
  image.addEventListener('error', showUnavailable);
  if (image.complete && image.naturalWidth === 0) showUnavailable();
}

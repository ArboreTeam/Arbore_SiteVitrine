const fields = [...document.querySelectorAll('fieldset input')];
const total = document.querySelector('#total');
const detail = document.querySelector('#detail');
const plan = document.querySelector('#plan');
const caption = document.querySelector('#caption');
const format = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 6 });

// Work in whole millimetres so that e.g. 1.2 m / 40 cm yields exactly 3.
function millimetres(field) {
  const value = field.value.trim().replace(',', '.');
  const scale = field.id === 'spacing' ? 10 : 1000;
  const mm = Number(value) * scale;
  const valid = /^\d+(\.\d+)?$/.test(value) && mm >= 1 && mm <= 1000 * scale
    && Math.abs(mm - Math.round(mm)) < 1e-8;
  field.setAttribute('aria-invalid', String(!valid));
  return valid ? Math.round(mm) : 0;
}

function update() {
  const [length, width, spacing] = fields.map(millimetres);
  plan.hidden = true;
  caption.hidden = true;
  if (!length || !width || !spacing) {
    total.textContent = 'Dimensions à vérifier';
    detail.textContent = 'Utilisez des valeurs positives jusqu’à 1 000 dans chaque champ, au millimètre près.';
    return;
  }

  const columns = Math.floor(length / spacing);
  const rows = Math.floor(width / spacing);
  const count = columns * rows;
  total.textContent = format.format(count) + (count > 1 ? ' plants' : ' plant');
  if (!count) {
    detail.textContent = 'Le massif est trop étroit pour garder un demi-espacement sur chaque bord.';
    return;
  }

  detail.textContent = format.format(rows) + (rows > 1 ? ' rangées de ' : ' rangée de ')
    + format.format(columns) + (columns > 1 ? ' plants' : ' plant')
    + ' sur ' + format.format(length * width / 1000000) + ' m²';
  // Limit the diagram to legible grids. The numeric result remains available.
  if (Math.max(rows, columns) <= 32) {
    plan.style.aspectRatio = columns + ' / ' + rows;
    plan.style.width = 'min(100%, ' + Math.min(360, 220 * columns / rows) + 'px)';
    plan.style.setProperty('--step', (100 / columns) + '% ' + (100 / rows) + '%');
    plan.hidden = false;
    caption.hidden = false;
  }
}

fields.forEach(field => field.addEventListener('input', update));
update();

const JOURNEY_CONFIG_PATH = '/hdfc/journey-config.json';

export default async function decorate(fieldDiv) {
  const select = fieldDiv.querySelector('select');
  if (!select) return fieldDiv;

  try {
    const response = await fetch(JOURNEY_CONFIG_PATH);
    if (!response.ok) throw new Error(`Failed to fetch journey config: ${response.status}`);

    const json = await response.json();
    const journeys = (json.data || []).filter((j) => j.Active?.toLowerCase() === 'true');

    // Clear any placeholder options rendered from the sheet
    select.innerHTML = '<option value="">Select a journey</option>';

    journeys.forEach((journey) => {
      const option = document.createElement('option');
      option.value = journey['Journey Code'] || journey['Journey Name'];
      option.textContent = journey['Journey Name'];
      select.appendChild(option);
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('journey-select: could not load journey config', err);
  }

  return fieldDiv;
}

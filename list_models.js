async function listModels() {
  const apiKey = 'AIzaSyA-gIuweGIucoPBu1SXnviTCvTrI0xD0Cc';
  const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
  const data = await resp.json();
  if (data.models) {
    data.models.forEach(m => {
      if (m.name.includes('gemini-3')) console.log(m.name);
    });
  }
}
listModels();

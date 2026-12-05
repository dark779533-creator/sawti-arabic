export default async (req) => {
  if (req.method !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const { text } = JSON.parse(req.body || "{}");

    if (!text || !text.trim()) {
      return { statusCode: 400, body: "النص فارغ" };
    }

    const chunks = text.match(/[\s\S]{1,180}/g) || [];
    const audioParts = [];

    for (const chunk of chunks) {
      const url =
        "https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ar&q=" +
        encodeURIComponent(chunk);

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("تعذر إنشاء الصوت");
      }

      const audio = await response.arrayBuffer();
      audioParts.push(Buffer.from(audio));
    }

    const result = Buffer.concat(audioParts);

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Disposition": "attachment; filename=audio.mp3"
      },
      isBase64Encoded: true,
      body: result.toString("base64")
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
